import type { PlaybackSurface } from '@/types/video';

/**
 * A streaming-site adapter. Each provider knows *only* how to read its own
 * page; all lifecycle/recovery logic lives in the provider-agnostic core
 * (MediaSession + watchers). Add a new site by implementing this and
 * registering it — no core changes required.
 */
export interface MediaProvider {
  /** Stable id ('youtube', 'netflix', …). */
  readonly id: string;
  /** Human label. */
  readonly label: string;

  /** Does this provider handle the given hostname? */
  matches(host: string): boolean;

  /** Provider-specific SPA navigation DOM events to listen for (may be empty). */
  readonly navigationEvents: readonly string[];

  /** Locate the primary content <video> (most-specific selector first). */
  findVideo(): HTMLVideoElement | null;

  /** Stable content id for the current page, or null. */
  getContentId(): string | null;

  /** Best-effort human title. */
  getTitle(): string | null;

  /** Is an ad currently playing (usually on the same <video>)? */
  isAdPlaying(): boolean;

  /** Current playback surface (watch / shorts / miniplayer / fullscreen). */
  getSurface(): PlaybackSurface;
}
