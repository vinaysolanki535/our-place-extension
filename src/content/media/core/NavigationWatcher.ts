type NavigateFn = (url: string) => void;

/**
 * Detects SPA navigation (no full reload): provider-supplied custom events,
 * `popstate`/`hashchange`, and patched `history.pushState`/`replaceState`.
 * Fires `onNavigate` only when the URL actually changes — covering page
 * navigation and playlist transitions.
 */
export class NavigationWatcher {
  private onNavigate: NavigateFn = () => {};
  private events: readonly string[] = [];
  private lastUrl = location.href;
  private readonly handler = (): void => this.handle();
  private originalPushState: typeof history.pushState | null = null;
  private originalReplaceState: typeof history.replaceState | null = null;

  start(events: readonly string[], onNavigate: NavigateFn): void {
    this.events = events;
    this.onNavigate = onNavigate;

    for (const name of events) {
      document.addEventListener(name, this.handler as EventListener, true);
    }
    window.addEventListener('popstate', this.handler);
    window.addEventListener('hashchange', this.handler);
    this.patchHistory();
  }

  private patchHistory(): void {
    this.originalPushState = history.pushState.bind(history);
    this.originalReplaceState = history.replaceState.bind(history);

    history.pushState = (...args: Parameters<typeof history.pushState>) => {
      this.originalPushState?.(...args);
      this.handle();
    };
    history.replaceState = (
      ...args: Parameters<typeof history.replaceState>
    ) => {
      this.originalReplaceState?.(...args);
      this.handle();
    };
  }

  private handle(): void {
    if (location.href === this.lastUrl) return;
    this.lastUrl = location.href;
    this.onNavigate(location.href);
  }

  stop(): void {
    for (const name of this.events) {
      document.removeEventListener(name, this.handler as EventListener, true);
    }
    window.removeEventListener('popstate', this.handler);
    window.removeEventListener('hashchange', this.handler);
    if (this.originalPushState) history.pushState = this.originalPushState;
    if (this.originalReplaceState) {
      history.replaceState = this.originalReplaceState;
    }
  }
}
