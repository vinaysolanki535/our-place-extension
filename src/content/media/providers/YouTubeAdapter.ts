import { firstConnectedVideo } from '../core/utils';
import type { MediaProvider } from './types';
import type { PlaybackSurface } from '@/types/video';

/**
 * Ordered, most-specific-first. Covers the main watch player, Shorts, the
 * active reel, and embeds — with a generic fallback. YouTube reuses one
 * <video> for content *and* ads, so ad-vs-content is decided separately.
 */
const SELECTORS = [
  'video.html5-main-video',
  '#movie_player video',
  '#shorts-player video',
  'ytd-reel-video-renderer[is-active] video',
  'video.video-stream',
  'video',
] as const;

/** Full YouTube adapter — watch, Shorts, ads, miniplayer, fullscreen, SPA nav. */
export class YouTubeAdapter implements MediaProvider {
  readonly id = 'youtube';
  readonly label = 'YouTube';
  readonly navigationEvents = [
    'yt-navigate-finish',
    'yt-page-data-updated',
  ] as const;

  matches(host: string): boolean {
    return host === 'youtu.be' || /(^|\.)youtube\.com$/.test(host);
  }

  findVideo(): HTMLVideoElement | null {
    return firstConnectedVideo(SELECTORS);
  }

  getContentId(): string | null {
    try {
      const url = new URL(location.href);
      const v = url.searchParams.get('v');
      if (v) return v;
      const shorts = url.pathname.match(/^\/shorts\/([^/?#]+)/);
      if (shorts) return shorts[1] ?? null;
      const embed = url.pathname.match(/^\/embed\/([^/?#]+)/);
      if (embed) return embed[1] ?? null;
      return null;
    } catch {
      return null;
    }
  }

  getTitle(): string | null {
    const heading = document
      .querySelector(
        'h1.ytd-watch-metadata, h1.title.ytd-video-primary-info-renderer',
      )
      ?.textContent?.trim();
    return heading || document.title.replace(/ - YouTube$/, '') || null;
  }

  isAdPlaying(): boolean {
    // The main player carries `ad-showing` / `ad-interrupting` while an ad runs.
    const player = document.querySelector('#movie_player');
    return (
      !!player &&
      (player.classList.contains('ad-showing') ||
        player.classList.contains('ad-interrupting'))
    );
  }

  getSurface(): PlaybackSurface {
    if (document.fullscreenElement) return 'fullscreen';
    if (location.pathname.startsWith('/shorts/')) return 'shorts';
    if (document.querySelector('ytd-miniplayer[active]')) return 'miniplayer';
    if (document.querySelector('#movie_player')) return 'watch';
    return 'unknown';
  }
}
