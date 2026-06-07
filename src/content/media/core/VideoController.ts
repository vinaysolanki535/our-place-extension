import { MEDIA_EVENTS, TIMEUPDATE_THROTTLE_MS } from './constants';
import { clamp } from './utils';
import type { VideoEventType, VideoPlaybackState } from '@/types/video';

type EmitFn = (type: VideoEventType) => void;

/**
 * Wraps a single <video> element: owns the media listeners and exposes
 * imperative controls + state getters. Provider-agnostic.
 */
export class VideoController {
  readonly element: HTMLVideoElement;

  private readonly emit: EmitFn;
  private readonly bound: Array<[string, EventListener]> = [];
  private lastTimeUpdate = 0;

  constructor(element: HTMLVideoElement, emit: EmitFn) {
    this.element = element;
    this.emit = emit;
    this.attach();
  }

  private attach(): void {
    for (const name of MEDIA_EVENTS) {
      this.bind(name, () => this.emit(name));
    }
    this.bind('timeupdate', () => this.handleTimeUpdate());
  }

  private bind(name: string, handler: EventListener): void {
    this.element.addEventListener(name, handler);
    this.bound.push([name, handler]);
  }

  private handleTimeUpdate(): void {
    const now = Date.now();
    if (now - this.lastTimeUpdate < TIMEUPDATE_THROTTLE_MS) return;
    this.lastTimeUpdate = now;
    this.emit('timeupdate');
  }

  async play(): Promise<void> {
    try {
      await this.element.play();
    } catch {
      // Autoplay/gesture restrictions — ignore.
    }
  }

  pause(): void {
    this.element.pause();
  }

  seek(time: number): void {
    const duration = this.getDuration();
    this.element.currentTime = duration
      ? clamp(time, 0, duration)
      : Math.max(0, time);
  }

  getCurrentTime(): number {
    return this.element.currentTime;
  }

  getDuration(): number {
    return Number.isFinite(this.element.duration) ? this.element.duration : 0;
  }

  getPlaybackState(): VideoPlaybackState {
    const duration = this.getDuration();
    const currentTime = this.element.currentTime;
    return {
      currentTime,
      duration,
      paused: this.element.paused,
      ended: this.element.ended,
      playbackRate: this.element.playbackRate,
      progress: duration > 0 ? clamp(currentTime / duration, 0, 1) : 0,
    };
  }

  destroy(): void {
    for (const [name, handler] of this.bound) {
      this.element.removeEventListener(name, handler);
    }
    this.bound.length = 0;
  }
}
