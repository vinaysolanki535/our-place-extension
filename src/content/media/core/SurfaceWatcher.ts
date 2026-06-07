import { SURFACE_POLL_MS } from './constants';
import type { PlaybackSurface } from '@/types/video';

type SurfaceProbe = () => PlaybackSurface;
type SurfaceChangeFn = (surface: PlaybackSurface) => void;

/**
 * Tracks the playback surface — watch / shorts / miniplayer / fullscreen.
 * Reacts to `fullscreenchange` + `resize` immediately and polls for DOM/URL
 * transitions the events don't cover (miniplayer, shorts).
 */
export class SurfaceWatcher {
  private timer: ReturnType<typeof setInterval> | null = null;
  private probe: SurfaceProbe = () => 'unknown';
  private onChange: SurfaceChangeFn = () => {};
  private surface: PlaybackSurface = 'unknown';
  private readonly handler = (): void => this.tick();

  start(probe: SurfaceProbe, onChange: SurfaceChangeFn): void {
    this.probe = probe;
    this.onChange = onChange;
    document.addEventListener('fullscreenchange', this.handler);
    window.addEventListener('resize', this.handler);
    this.timer = setInterval(() => this.tick(), SURFACE_POLL_MS);
    this.tick();
  }

  recheck(): void {
    this.tick();
  }

  get current(): PlaybackSurface {
    return this.surface;
  }

  private tick(): void {
    const next = this.probe();
    if (next !== this.surface) {
      this.surface = next;
      this.onChange(next);
    }
  }

  stop(): void {
    document.removeEventListener('fullscreenchange', this.handler);
    window.removeEventListener('resize', this.handler);
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
  }
}
