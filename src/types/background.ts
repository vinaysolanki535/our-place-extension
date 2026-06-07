import type { ConnectionStatus } from './app';
import type { AuthState } from './auth';
import type { RoomState } from './room';
import type { SyncEvent } from './sync';
import type { ReactionEvent } from './presence';

/**
 * The full, UI-safe snapshot the background worker owns and broadcasts. It
 * contains no secrets (the auth token stays in the background).
 */
export interface BackgroundState {
  auth: AuthState;
  socket: ConnectionStatus;
  room: RoomState;
}

/** Messages pushed from the background to side-panel ports. */
export type BackgroundPushEvent =
  | { kind: 'state'; state: BackgroundState }
  | { kind: 'sync'; event: SyncEvent }
  | { kind: 'reaction'; event: ReactionEvent };
