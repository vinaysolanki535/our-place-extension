import { AD_POLL_MS } from './constants';

type AdProbe = () => boolean;
type AdChangeFn = (isAd: boolean) => void;

/**
 * Polls the provider's ad state and emits on transitions. Polling (rather than
 * observing site-specific class changes) keeps it provider-agnostic and robust.
 */
export class AdWatcher {
  private timer: ReturnType<typeof setInterval> | null = null;
  private probe: AdProbe = () => false;
  private onChange: AdChangeFn = () => {};
  private isAd = false;

  start(probe: AdProbe, onChange: AdChangeFn): void {
    this.probe = probe;
    this.onChange = onChange;
    this.timer = setInterval(() => this.tick(), AD_POLL_MS);
    this.tick();
  }

  recheck(): void {
    this.tick();
  }

  get active(): boolean {
    return this.isAd;
  }

  private tick(): void {
    const next = this.probe();
    if (next !== this.isAd) {
      this.isAd = next;
      this.onChange(next);
    }
  }

  stop(): void {
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
  }
}
