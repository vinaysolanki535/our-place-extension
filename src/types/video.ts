/** Types describing the watched media element and the events it emits. */

export type VideoEventType =
  | 'detected' // a (new) video element was found and attached to
  | 'play'
  | 'pause'
  | 'seeking'
  | 'seeked'
  | 'ratechange'
  | 'timeupdate' // throttled current-time tick
  | 'navigate' // SPA navigation changed the playing video
  | 'removed' // the video element went away
  | 'ad_started' // an ad began on the same element
  | 'ad_ended' // the ad finished
  | 'surface_changed'; // watch ↔ shorts ↔ miniplayer ↔ fullscreen

/** Where playback is currently happening. */
export type PlaybackSurface =
  | 'watch'
  | 'shorts'
  | 'miniplayer'
  | 'fullscreen'
  | 'unknown';

/** A snapshot of the player at a moment in time. */
export interface VideoPlaybackState {
  currentTime: number;
  duration: number;
  paused: boolean;
  ended: boolean;
  playbackRate: number;
  /** Fraction watched 0..1 (0 when duration is unknown). */
  progress: number;
}

/** Event sent from a streaming content script to the background. */
export interface VideoEvent {
  type: VideoEventType;
  state: VideoPlaybackState;
  /** Provider content id (e.g. YouTube ?v= / /shorts/<id>), when known. */
  videoId: string | null;
  url: string;
  /** Epoch ms when the event was captured. */
  at: number;
  /** Provider id ('youtube', 'netflix', …). */
  provider?: string;
  /** Best-effort content title. */
  title?: string | null;
  /** Current playback surface. */
  surface?: PlaybackSurface;
  /** Whether an ad is currently playing. */
  isAd?: boolean;
}
