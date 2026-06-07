import {
  MessageType,
  type RuntimeMessage,
  type RuntimeResponse,
} from '@/types/messages';
import { createLogger } from '@lib/logger';
import type { AuthManager } from './managers/AuthManager';
import type { RoomManager } from './managers/RoomManager';
import type { SyncManager } from './managers/SyncManager';
import type { ReactionManager } from './managers/ReactionManager';
import type { BackgroundStore } from './state/BackgroundStore';

const log = createLogger('bg:router');

export interface RouterDeps {
  auth: AuthManager;
  room: RoomManager;
  sync: SyncManager;
  reactions: ReactionManager;
  store: BackgroundStore;
}

type Handler = (
  message: RuntimeMessage,
  sender: chrome.runtime.MessageSender,
) => Promise<RuntimeResponse>;

/**
 * Builds the typed request/response router for `chrome.runtime.onMessage`.
 * Every branch is narrowed by the discriminated `RuntimeMessage` union.
 */
export function createRouter(deps: RouterDeps): Handler {
  const { auth, room, sync, reactions, store } = deps;

  return async function handle(message, sender): Promise<RuntimeResponse> {
    switch (message.type) {
      case MessageType.PING:
        return { ok: true, data: 'pong' };

      case MessageType.OPEN_SIDE_PANEL: {
        const tabId = message.tabId ?? sender.tab?.id;
        if (tabId === undefined) return { ok: false, error: 'No tab id' };
        await chrome.sidePanel.open({ tabId });
        return { ok: true };
      }

      case MessageType.GET_ACTIVE_TAB: {
        const [tab] = await chrome.tabs.query({
          active: true,
          lastFocusedWindow: true,
        });
        return { ok: true, data: tab ?? null };
      }

      case MessageType.CONTENT_EVENT:
        return { ok: true };

      case MessageType.VIDEO_EVENT:
        // General playback telemetry. Sync now flows through SYNC_SIGNAL.
        return { ok: true };

      case MessageType.SYNC_SIGNAL:
        sync.onHostSignal(message.payload);
        return { ok: true };

      case MessageType.REACTION_SEND:
        reactions.send(message.payload.key);
        return { ok: true };

      case MessageType.STATE_GET:
        return { ok: true, data: store.get() };

      case MessageType.AUTH_SET:
        await auth.setSession(message.payload);
        return { ok: true, data: store.get() };

      case MessageType.AUTH_CLEAR:
        await auth.signOut();
        return { ok: true };

      case MessageType.ROOM_CREATE: {
        const ack = await room.create(message.payload);
        return ack.ok
          ? { ok: true, data: ack }
          : { ok: false, error: ack.error };
      }

      case MessageType.ROOM_JOIN: {
        const ack = await room.join(message.payload);
        return ack.ok
          ? { ok: true, data: ack }
          : { ok: false, error: ack.error };
      }

      case MessageType.ROOM_LEAVE:
        await room.leave();
        return { ok: true };

      case MessageType.SYNC_COMMAND:
        // Background -> content only; not expected inbound here.
        return { ok: true };

      default:
        log.warn('unhandled message', message);
        return { ok: false, error: 'Unknown message type' };
    }
  };
}
