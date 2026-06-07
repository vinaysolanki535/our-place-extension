import { DETECT_DEBOUNCE_MS, DETECT_POLL_MS } from './constants';

type FindVideo = () => HTMLVideoElement | null;
type ChangeFn = (video: HTMLVideoElement | null) => void;

/**
 * Watches the DOM for the provider's primary <video> and reports when it
 * appears, disappears, or is *replaced* (reattachment). Backed by a debounced
 * MutationObserver plus a low-frequency poll as a recovery safety net for
 * mutations that slip through (miniplayer swaps, playlist transitions, etc.).
 */
export class VideoDetector {
  private observer: MutationObserver | null = null;
  private pollTimer: ReturnType<typeof setInterval> | null = null;
  private debounceTimer: ReturnType<typeof setTimeout> | null = null;
  private current: HTMLVideoElement | null = null;
  private findVideo: FindVideo = () => null;
  private onChange: ChangeFn = () => {};

  start(findVideo: FindVideo, onChange: ChangeFn): void {
    this.findVideo = findVideo;
    this.onChange = onChange;

    this.observer = new MutationObserver(() => this.schedule());
    this.observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });

    this.pollTimer = setInterval(() => this.check(), DETECT_POLL_MS);
    this.check();
  }

  /** Force an immediate re-scan (e.g. after navigation / surface change). */
  recheck(): void {
    this.check();
  }

  private schedule(): void {
    if (this.debounceTimer !== null) return;
    this.debounceTimer = setTimeout(() => {
      this.debounceTimer = null;
      this.check();
    }, DETECT_DEBOUNCE_MS);
  }

  private check(): void {
    const found = this.findVideo();

    // Same live element — nothing changed.
    if (found && found === this.current && found.isConnected) return;

    // Current element detached and nothing replaced it.
    if (!found && this.current) {
      this.current = null;
      this.onChange(null);
      return;
    }

    // A different element is now in play (new or replacement).
    if (found && found !== this.current) {
      this.current = found;
      this.onChange(found);
    }
  }

  stop(): void {
    if (this.debounceTimer !== null) clearTimeout(this.debounceTimer);
    if (this.pollTimer !== null) clearInterval(this.pollTimer);
    this.debounceTimer = null;
    this.pollTimer = null;
    this.observer?.disconnect();
    this.observer = null;
    this.current = null;
  }
}
