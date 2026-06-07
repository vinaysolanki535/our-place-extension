import type { ActiveTabInfo } from '@/types/app';

/**
 * Promise-based facade over the chrome.* APIs the UI needs. Keeps direct
 * `chrome.*` access out of components and stores.
 */
export const chromeService = {
  async getActiveTab(): Promise<ActiveTabInfo | null> {
    const [tab] = await chrome.tabs.query({
      active: true,
      lastFocusedWindow: true,
    });
    if (!tab) return null;
    return {
      id: tab.id,
      url: tab.url,
      title: tab.title,
      favIconUrl: tab.favIconUrl,
    };
  },

  async openSidePanel(tabId?: number): Promise<void> {
    const target =
      tabId ??
      (await chrome.tabs.query({ active: true, lastFocusedWindow: true }))[0]
        ?.id;
    if (target === undefined) return;
    await chrome.sidePanel.open({ tabId: target });
  },

  /** Listen for active-tab changes (switch + navigation). Returns cleanup fn. */
  onActiveTabChanged(cb: (tab: ActiveTabInfo | null) => void): () => void {
    const handler = () => {
      void this.getActiveTab().then(cb);
    };
    chrome.tabs.onActivated.addListener(handler);
    chrome.tabs.onUpdated.addListener(handler);
    return () => {
      chrome.tabs.onActivated.removeListener(handler);
      chrome.tabs.onUpdated.removeListener(handler);
    };
  },
};
