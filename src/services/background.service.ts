import { PortName } from '@constants/app';
import { sendMessage } from '@lib/messaging';
import { MessageType } from '@/types/messages';
import type { AuthSession } from '@/types/auth';
import type { CreateRoomPayload, JoinRoomPayload } from '@/types/room';
import type { BackgroundPushEvent, BackgroundState } from '@/types/background';
import type { SyncEvent } from '@/types/sync';
import type { ReactionEvent, ReactionKey } from '@/types/presence';

export interface BackgroundSubscription {
  onState?: (state: BackgroundState) => void;
  onSync?: (event: SyncEvent) => void;
  onReaction?: (event: ReactionEvent) => void;
}

/**
 * Side-panel-facing client for the background worker.
 *
 * - `connect()` opens a long-lived port for pushed state/sync updates.
 * - The command methods use request/response messaging and resolve with the
 *   standard `RuntimeResponse` envelope.
 */
export const backgroundClient = {
  connect(subscription: BackgroundSubscription): () => void {
    const port = chrome.runtime.connect({ name: PortName.SIDEPANEL });
    const listener = (raw: unknown): void => {
      const event = raw as BackgroundPushEvent;
      if (event.kind === 'state') subscription.onState?.(event.state);
      else if (event.kind === 'sync') subscription.onSync?.(event.event);
      else if (event.kind === 'reaction')
        subscription.onReaction?.(event.event);
    };
    port.onMessage.addListener(listener);
    return () => {
      try {
        port.disconnect();
      } catch {
        // already gone
      }
    };
  },

  getState() {
    return sendMessage<BackgroundState>({ type: MessageType.STATE_GET });
  },

  setAuth(session: AuthSession) {
    return sendMessage({ type: MessageType.AUTH_SET, payload: session });
  },

  signOut() {
    return sendMessage({ type: MessageType.AUTH_CLEAR });
  },

  createRoom(payload: CreateRoomPayload = {}) {
    return sendMessage({ type: MessageType.ROOM_CREATE, payload });
  },

  joinRoom(payload: JoinRoomPayload) {
    return sendMessage({ type: MessageType.ROOM_JOIN, payload });
  },

  leaveRoom() {
    return sendMessage({ type: MessageType.ROOM_LEAVE });
  },

  sendReaction(key: ReactionKey) {
    return sendMessage({ type: MessageType.REACTION_SEND, payload: { key } });
  },
};
