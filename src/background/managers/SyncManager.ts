import { MessageType } from '@/types/messages';
import { createLogger } from '@lib/logger';
import type { BackgroundState } from '@/types/background';
import type { RoomRole } from '@/types/room';
import type { SyncCommand, SyncEvent, SyncSignal } from '@/types/sync';
import type { SocketManager } from './SocketManager';
import type { BackgroundStore } from '../state/BackgroundStore';
import type { PortHub } from '../messaging/PortHub';

const log = createLogger('bg:sync');

const YOUTUBE_TABS: chrome.tabs.QueryInfo = { url: ['*://*.youtube.com/*'] };

/**
 * Relays playback synchronization between the host and partners.
 *
 *  - Host signal (content -> bg): broadcast to the room as a SyncEvent.
 *  - Remote SyncEvent (server -> bg): applied to the page via SYNC_COMMAND and
 *    surfaced to the side panel. Echoes are dropped by `originId`.
 *  - Session: pushes SYNC_SESSION (enabled + role) to YouTube tabs whenever the
 *    room membership changes, so the content SyncController knows whether it's
 *    host or guest.
 *
 * Drift correction is intentionally out of scope (only play/pause/seek).
 */
export class SyncManager {
  private lastEnabled = false;
  private lastRole: RoomRole | null = null;

  constructor(
    private readonly socket: SocketManager,
    private readonly store: BackgroundStore,
    private readonly ports: PortHub,
  ) {
    this.socket.on('sync:event', (event) => {
      void this.applyRemote(event);
    });
    this.store.onChange((state) => {
      void this.syncSession(state);
    });
  }

  /** A host's local action arrived from the content script — relay it. */
  onHostSignal(signal: SyncSignal): void {
    const room = this.store.get().room;
    if (room.status !== 'in-room' || !room.room) {
      log.debug('host signal ignored — not in a room');
      return;
    }
    const event: SyncEvent = {
      action: signal.action,
      videoId: null,
      currentTime: signal.currentTime,
      playbackRate: signal.playbackRate,
      paused: signal.action === 'pause',
      originId: room.selfId ?? 'self',
      at: signal.at,
    };
    this.socket.emitSync(event);
    log.debug('host signal -> sync:emit', signal.action);
  }

  private async applyRemote(event: SyncEvent): Promise<void> {
    // Ignore our own actions echoed back by the server.
    if (event.originId === this.store.get().room.selfId) {
      log.debug('ignoring own echoed sync event', event.action);
      return;
    }

    const command: SyncCommand = {
      action: event.action,
      currentTime: event.currentTime,
      playbackRate: event.playbackRate,
      paused: event.paused,
    };

    const tabs = await chrome.tabs.query(YOUTUBE_TABS);
    await Promise.all(
      tabs.map((tab) =>
        tab.id != null
          ? chrome.tabs
              .sendMessage(tab.id, {
                type: MessageType.SYNC_COMMAND,
                payload: command,
              })
              .catch(() => undefined)
          : Promise.resolve(),
      ),
    );

    this.ports.push({ kind: 'sync', event });
    log.debug('sync:event -> SYNC_COMMAND', event.action, {
      tabs: tabs.length,
    });
  }

  /** Push the current sync session (enabled + role) to YouTube tabs. */
  private async syncSession(state: BackgroundState): Promise<void> {
    const room = state.room;
    const enabled = room.status === 'in-room' && !!room.room;
    const role: RoomRole =
      room.room && room.selfId === room.room.hostId ? 'host' : 'guest';

    if (enabled === this.lastEnabled && role === this.lastRole) return;
    this.lastEnabled = enabled;
    this.lastRole = role;

    const tabs = await chrome.tabs.query(YOUTUBE_TABS);
    await Promise.all(
      tabs.map((tab) =>
        tab.id != null
          ? chrome.tabs
              .sendMessage(tab.id, {
                type: MessageType.SYNC_SESSION,
                payload: { enabled, role },
              })
              .catch(() => undefined)
          : Promise.resolve(),
      ),
    );
    log.debug('SYNC_SESSION pushed', { enabled, role, tabs: tabs.length });
  }
}
