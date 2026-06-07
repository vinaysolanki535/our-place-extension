import { createLogger } from '@lib/logger';
import type { ReactionEvent, ReactionKey } from '@/types/presence';
import type { SocketManager } from './SocketManager';
import type { BackgroundStore } from '../state/BackgroundStore';
import type { PortHub } from '../messaging/PortHub';

const log = createLogger('bg:reaction');

/** Anti-spam: at most MAX_PER_WINDOW outbound reactions per WINDOW_MS. */
const WINDOW_MS = 2000;
const MAX_PER_WINDOW = 5;

/**
 * Relays emotional reactions between the side panel and the room:
 *  - outbound: side panel -> socket `reaction:send` (rate-limited)
 *  - inbound:  socket `reaction:event` -> side panel port (echoes dropped)
 */
export class ReactionManager {
  private windowStart = 0;
  private windowCount = 0;

  constructor(
    private readonly socket: SocketManager,
    private readonly store: BackgroundStore,
    private readonly ports: PortHub,
  ) {
    this.socket.on('reaction:event', (event) => this.onRemote(event));
  }

  /** Broadcast a local reaction to the room (if we're in one, within limits). */
  send(key: ReactionKey): void {
    const room = this.store.get().room;
    if (room.status !== 'in-room') {
      log.debug('reaction dropped — not in a room', key);
      return;
    }
    if (!this.allow()) {
      log.debug('reaction rate-limited', key);
      return;
    }
    this.socket.emitReaction(key);
    log.debug('-> reaction', key);
  }

  private onRemote(event: ReactionEvent): void {
    // Drop our own reactions echoed back by the server.
    if (event.from === this.store.get().room.selfId) return;
    this.ports.push({ kind: 'reaction', event });
    log.debug('<- reaction', event.key, 'from', event.from);
  }

  /** Sliding-window limiter. */
  private allow(): boolean {
    const now = Date.now();
    if (now - this.windowStart > WINDOW_MS) {
      this.windowStart = now;
      this.windowCount = 0;
    }
    if (this.windowCount >= MAX_PER_WINDOW) return false;
    this.windowCount += 1;
    return true;
  }
}
