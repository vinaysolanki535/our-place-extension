import { firstConnectedVideo } from '../core/utils';
import type { MediaProvider } from './types';
import type { PlaybackSurface } from '@/types/video';

/** Hotstar / JioHotstar scaffold. */
export class HotstarAdapter implements MediaProvider {
  readonly id = 'hotstar';
  readonly label = 'Hotstar';
  readonly navigationEvents: readonly string[] = [];

  matches(host: string): boolean {
    return /(^|\.)hotstar\.com$/.test(host);
  }

  findVideo(): HTMLVideoElement | null {
    // TODO: target the Hotstar (Shaka) player video element.
    return firstConnectedVideo(['video']);
  }

  getContentId(): string | null {
    return location.pathname.match(/\/(\d{6,})(?:$|[/?#])/)?.[1] ?? null;
  }

  getTitle(): string | null {
    return document.title || null;
  }

  isAdPlaying(): boolean {
    return false; // TODO: Hotstar ad-break detection.
  }

  getSurface(): PlaybackSurface {
    return document.fullscreenElement ? 'fullscreen' : 'watch';
  }
}
