import { VideoController } from './VideoController';
import { SyncController } from './SyncController';
import { VideoDetector } from './VideoDetector';
import { NavigationWatcher } from './NavigationWatcher';
import { AdWatcher } from './AdWatcher';
import { SurfaceWatcher } from './SurfaceWatcher';
import { HEALTH_CHECK_MS } from './constants';
import { MessageType, type RuntimeMessage } from '@/types/messages';
import type {
  PlaybackSurface,
  VideoEvent,
  VideoEventType,
  VideoPlaybackState,
} from '@/types/video';
import type { SyncSignal } from '@/types/sync';
import type { MediaProvider } from '../providers/types';
import { createLogger } from '@lib/logger';

const log = createLogger('media');

const EMPTY_STATE: VideoPlaybackState = {
  currentTime: 0,
  duration: 0,
  paused: true,
  ended: false,
  playbackRate: 1,
  progress: 0,
};

/**
 * Provider-agnostic session orchestrator. Composes the detector (find/replace/
 * reattach), navigation, ad, and surface watchers with a {@link VideoController}
 * and {@link SyncController}, and emits a normalized {@link VideoEvent} stream.
 *
 * Hardening:
 *  - video replacement → detector reattaches; controller + sync re-bind
 *  - page nav / playlist transitions → re-scan + re-evaluate ad/surface
 *  - ads → suppress sync + emit ad_started/ad_ended
 *  - shorts/miniplayer/fullscreen → surface_changed + re-scan
 *  - recovery → poll-based re-scan + a health check that re-attaches when the
 *    bound element silently detaches
 */
export class MediaSession {
  private readonly detector = new VideoDetector();
  private readonly navigation = new NavigationWatcher();
  private readonly ads = new AdWatcher();
  private readonly surfaces = new SurfaceWatcher();
  private readonly sync = new SyncController((signal) =>
    this.sendSignal(signal),
  );
  private controller: VideoController | null = null;
  private healthTimer: ReturnType<typeof setInterval> | null = null;

  constructor(private readonly provider: MediaProvider) {}

  start(): void {
    log.info('session start', this.provider.id);
    this.detector.start(
      () => this.provider.findVideo(),
      (video) => this.handleVideoChange(video),
    );
    this.navigation.start(this.provider.navigationEvents, (url) =>
      this.handleNavigate(url),
    );
    this.ads.start(
      () => this.provider.isAdPlaying(),
      (isAd) => this.handleAd(isAd),
    );
    this.surfaces.start(
      () => this.provider.getSurface(),
      (surface) => this.handleSurface(surface),
    );
    chrome.runtime.onMessage.addListener(this.onRuntimeMessage);
    window.addEventListener('pagehide', this.stop, { once: true });
    this.healthTimer = setInterval(() => this.healthCheck(), HEALTH_CHECK_MS);
  }

  private readonly onRuntimeMessage = (message: RuntimeMessage): void => {
    if (message.type === MessageType.SYNC_COMMAND) {
      this.sync.applyRemote(message.payload);
    } else if (message.type === MessageType.SYNC_SESSION) {
      this.sync.setSession(message.payload);
    }
  };

  /** Video appeared / disappeared / was replaced. */
  private handleVideoChange(video: HTMLVideoElement | null): void {
    if (this.controller && this.controller.element === video) return;
    this.controller?.destroy();

    if (!video) {
      this.controller = null;
      this.sync.detach();
      log.debug('video gone');
      this.emit('removed', EMPTY_STATE);
      return;
    }

    this.controller = new VideoController(video, (type) =>
      this.emitController(type),
    );
    this.sync.attach(video);
    log.info('video attached', {
      id: this.provider.getContentId(),
      surface: this.surfaces.current,
    });
    this.emitController('detected');
  }

  /** SPA navigation or playlist transition. */
  private handleNavigate(url: string): void {
    log.debug('navigate', url);
    this.detector.recheck();
    this.ads.recheck();
    this.surfaces.recheck();
    if (this.controller) this.emitController('navigate');
  }

  private handleAd(isAd: boolean): void {
    log.info(isAd ? 'ad started' : 'ad ended');
    this.sync.setSuppressed(isAd);
    this.emit(isAd ? 'ad_started' : 'ad_ended', this.snapshot(), { isAd });
  }

  private handleSurface(surface: PlaybackSurface): void {
    log.info('surface', surface);
    // A surface change (e.g. into the miniplayer) can swap the element.
    this.detector.recheck();
    this.emit('surface_changed', this.snapshot(), { surface });
  }

  /** Recovery: re-scan if the bound element silently detached. */
  private healthCheck(): void {
    if (this.controller && !this.controller.element.isConnected) {
      log.warn('bound element detached — recovering');
      this.detector.recheck();
    }
  }

  private emitController(type: VideoEventType): void {
    if (!this.controller) return;
    this.emit(type, this.controller.getPlaybackState());
  }

  private snapshot(): VideoPlaybackState {
    return this.controller ? this.controller.getPlaybackState() : EMPTY_STATE;
  }

  private emit(
    type: VideoEventType,
    state: VideoPlaybackState,
    extra?: { surface?: PlaybackSurface; isAd?: boolean },
  ): void {
    const event: VideoEvent = {
      type,
      state,
      videoId: this.provider.getContentId(),
      url: location.href,
      at: Date.now(),
      provider: this.provider.id,
      title: this.provider.getTitle(),
      surface: extra?.surface ?? this.surfaces.current,
      isAd: extra?.isAd ?? this.ads.active,
    };
    void chrome.runtime
      .sendMessage({ type: MessageType.VIDEO_EVENT, payload: event })
      .catch(() => {});
  }

  private sendSignal(signal: SyncSignal): void {
    void chrome.runtime
      .sendMessage({ type: MessageType.SYNC_SIGNAL, payload: signal })
      .catch(() => {});
  }

  readonly stop = (): void => {
    this.controller?.destroy();
    this.controller = null;
    this.sync.detach();
    this.detector.stop();
    this.navigation.stop();
    this.ads.stop();
    this.surfaces.stop();
    if (this.healthTimer !== null) clearInterval(this.healthTimer);
    chrome.runtime.onMessage.removeListener(this.onRuntimeMessage);
    log.info('session stopped');
  };
}
