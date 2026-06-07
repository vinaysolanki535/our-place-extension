/** Co-watching synchronization types. */

export type SyncAction = 'play' | 'pause' | 'seek' | 'rate' | 'state';

/** The discrete playback actions the sync layer handles (no drift correction). */
export type PlaybackAction = 'play' | 'pause' | 'seek';

/**
 * A local playback action the host emits to the background, which relays it to
 * the room. The host is the source of truth; partners follow.
 */
export interface SyncSignal {
  action: PlaybackAction;
  currentTime: number;
  playbackRate: number;
  at: number;
}

/** Sync session context the background pushes to the content script. */
export interface SyncSession {
  /** Whether sync is active (i.e. we're in a room). */
  enabled: boolean;
  /** This client's role — only the host broadcasts local actions. */
  role: 'host' | 'guest';
}

/** A sync signal broadcast to the room over the socket. */
export interface SyncEvent {
  action: SyncAction;
  videoId: string | null;
  currentTime: number;
  playbackRate: number;
  paused: boolean;
  /** Room member id that originated the action (used to ignore echoes). */
  originId: string;
  at: number;
}

/** A command the background sends to a content script to apply locally. */
export interface SyncCommand {
  action: SyncAction;
  currentTime?: number;
  playbackRate?: number;
  paused?: boolean;
}
