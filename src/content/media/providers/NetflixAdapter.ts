import { firstConnectedVideo } from '../core/utils';
import type { MediaProvider } from './types';
import type { PlaybackSurface } from '@/types/video';

/**
 * Netflix scaffold. Structure is complete; the provider-specific selectors,
 * ad detection, and title scraping are TODOs (Netflix renders the player in a
 * React tree with `data-uia` hooks).
 */
export class NetflixAdapter implements MediaProvider {
  readonly id = 'netflix';
  readonly label = 'Netflix';
  readonly navigationEvents: readonly string[] = []; // history-based SPA

  matches(host: string): boolean {
    return /(^|\.)netflix\.com$/.test(host);
  }

  findVideo(): HTMLVideoElement | null {
    // TODO: tighten to the Netflix player video (avoid preview/trailer videos).
    return firstConnectedVideo(['video']);
  }

  getContentId(): string | null {
    return location.pathname.match(/\/watch\/(\d+)/)?.[1] ?? null;
  }

  getTitle(): string | null {
    return (
      document.querySelector('[data-uia="video-title"]')?.textContent?.trim() ||
      document.title ||
      null
    );
  }

  isAdPlaying(): boolean {
    return false; // TODO: detect Netflix ad-tier playback.
  }

  getSurface(): PlaybackSurface {
    return document.fullscreenElement ? 'fullscreen' : 'watch';
  }
}
