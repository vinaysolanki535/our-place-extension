import { firstConnectedVideo } from '../core/utils';
import type { MediaProvider } from './types';
import type { PlaybackSurface } from '@/types/video';

/** Disney+ scaffold. */
export class DisneyAdapter implements MediaProvider {
  readonly id = 'disney';
  readonly label = 'Disney+';
  readonly navigationEvents: readonly string[] = [];

  matches(host: string): boolean {
    return /(^|\.)disneyplus\.com$/.test(host);
  }

  findVideo(): HTMLVideoElement | null {
    // TODO: target the Disney+ BAM player video element.
    return firstConnectedVideo(['video']);
  }

  getContentId(): string | null {
    return (
      location.pathname.match(/\/(?:video|play)\/([a-z0-9-]+)/i)?.[1] ?? null
    );
  }

  getTitle(): string | null {
    return document.title || null;
  }

  isAdPlaying(): boolean {
    return false; // TODO: Disney+ ad-tier detection.
  }

  getSurface(): PlaybackSurface {
    return document.fullscreenElement ? 'fullscreen' : 'watch';
  }
}
