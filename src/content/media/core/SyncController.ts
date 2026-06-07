import { createLogger } from '@lib/logger';
import type {
  PlaybackAction,
  SyncCommand,
  SyncSession,
  SyncSignal,
} from '@/types/sync';

const log = createLogger('media:sync');

const GUARD_TIMEOUT_MS = 1000;
const SEEK_EPSILON = 0.25;

type Role = SyncSession['role'];
type SendSignal = (signal: SyncSignal) => void;

/**
 * Playback synchronization (host controls, partners follow) with an
 * `isRemoteAction` guard to prevent feedback loops. Provider-agnostic — it owns
 * media listeners on whatever element it's attached to.
 *
 * `setSuppressed(true)` (used during ads) pauses all sync in/out so ad playback
 * never leaks between partners.
 */
export class SyncController {
  private video: HTMLVideoElement | null = null;
  private enabled = false;
  private suppressed = false;
  private role: Role = 'guest';

  private isRemoteAction = false;
  private guardAction: PlaybackAction | null = null;
  private guardTimer: ReturnType<typeof setTimeout> | null = null;

  private readonly bound: Array<[string, EventListener]> = [];

  constructor(private readonly sendSignal: SendSignal) {}

  setSession(session: SyncSession): void {
    const changed =
      this.enabled !== session.enabled || this.role !== session.role;
    this.enabled = session.enabled;
    this.role = session.role;
    if (changed)
      log.info('session', { enabled: this.enabled, role: this.role });
    if (!this.enabled) this.releaseGuard('session-disabled');
  }

  /** Pause/resume all sync (e.g. during ads). */
  setSuppressed(suppressed: boolean): void {
    if (this.suppressed === suppressed) return;
    this.suppressed = suppressed;
    if (suppressed) this.releaseGuard('suppressed');
    log.debug('suppressed', suppressed);
  }

  attach(video: HTMLVideoElement): void {
    if (this.video === video) return;
    this.detach();
    this.video = video;
    this.bind('play', () => this.onLocalEvent('play'));
    this.bind('pause', () => this.onLocalEvent('pause'));
    this.bind('seeked', () => this.onLocalEvent('seek'));
    log.info('attached', { enabled: this.enabled, role: this.role });
  }

  detach(): void {
    if (!this.video) return;
    for (const [name, handler] of this.bound) {
      this.video.removeEventListener(name, handler);
    }
    this.bound.length = 0;
    this.releaseGuard('detach');
    this.video = null;
  }

  private bind(name: string, handler: EventListener): void {
    this.video?.addEventListener(name, handler);
    this.bound.push([name, handler]);
  }

  applyRemote(command: SyncCommand): void {
    if (this.suppressed) {
      log.debug('ignoring remote (suppressed)', command.action);
      return;
    }
    const action = command.action;
    if (action !== 'play' && action !== 'pause' && action !== 'seek') return;
    if (!this.video) {
      log.warn('cannot apply remote — no video', action);
      return;
    }

    log.info('REMOTE', action, { time: command.currentTime });
    this.engageGuard(action);

    try {
      switch (action) {
        case 'play':
          if (this.video.paused) {
            void this.video
              .play()
              .catch((err) => log.warn('play() rejected', err));
          } else {
            this.releaseGuard('noop-play');
          }
          break;
        case 'pause':
          if (!this.video.paused) this.video.pause();
          else this.releaseGuard('noop-pause');
          break;
        case 'seek': {
          if (command.currentTime == null) {
            this.releaseGuard('noop-seek');
            break;
          }
          const delta = Math.abs(this.video.currentTime - command.currentTime);
          if (delta > SEEK_EPSILON)
            this.video.currentTime = command.currentTime;
          else this.releaseGuard('noop-seek');
          break;
        }
      }
    } catch (err) {
      log.error('applyRemote failed', err);
      this.releaseGuard('error');
    }
  }

  private onLocalEvent(action: PlaybackAction): void {
    const video = this.video;
    if (!video) return;

    if (this.isRemoteAction) {
      log.debug('GUARD suppress local', action);
      if (this.guardAction === action) this.releaseGuard(`event:${action}`);
      return;
    }
    if (this.suppressed || !this.enabled) return;
    if (this.role !== 'host') return;

    const signal: SyncSignal = {
      action,
      currentTime: video.currentTime,
      playbackRate: video.playbackRate,
      at: Date.now(),
    };
    log.info('HOST broadcast', action, { time: signal.currentTime });
    this.sendSignal(signal);
  }

  private engageGuard(action: PlaybackAction): void {
    this.isRemoteAction = true;
    this.guardAction = action;
    if (this.guardTimer) clearTimeout(this.guardTimer);
    this.guardTimer = setTimeout(
      () => this.releaseGuard('timeout'),
      GUARD_TIMEOUT_MS,
    );
  }

  private releaseGuard(reason: string): void {
    if (!this.isRemoteAction && this.guardTimer == null) return;
    this.isRemoteAction = false;
    this.guardAction = null;
    if (this.guardTimer) {
      clearTimeout(this.guardTimer);
      this.guardTimer = null;
    }
    log.debug('GUARD released', reason);
  }
}
