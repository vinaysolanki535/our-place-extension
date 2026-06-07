import { firstConnectedVideo } from '../core/utils';
import type { MediaProvider } from './types';
import type { PlaybackSurface } from '@/types/video';

/** Prime Video scaffold (primevideo.com and amazon.* watch pages). */
export class PrimeAdapter implements MediaProvider {
  readonly id = 'prime';
  readonly label = 'Prime Video';
  readonly navigationEvents: readonly string[] = [];

  matches(host: string): boolean {
    return (
      /(^|\.)primevideo\.com$/.test(host) || /(^|\.)amazon\.[a-z.]+$/.test(host)
    );
  }

  findVideo(): HTMLVideoElement | null {
    // TODO: target the Prime web player video (`.webPlayerSDKContainer video`).
    return firstConnectedVideo(['.webPlayerSDKContainer video', 'video']);
  }

  getContentId(): string | null {
    const url = new URL(location.href);
    return (
      url.searchParams.get('gti') ??
      location.pathname.match(/\/detail\/([A-Z0-9]+)/)?.[1] ??
      null
    );
  }

  getTitle(): string | null {
    return document.title || null;
  }

  isAdPlaying(): boolean {
    return false; // TODO: Prime ad-break detection.
  }

  getSurface(): PlaybackSurface {
    return document.fullscreenElement ? 'fullscreen' : 'watch';
  }
}
