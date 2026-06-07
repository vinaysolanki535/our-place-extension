import { useEffect } from 'react';
import { chromeService } from '@services/chrome.service';
import { useAppStore } from '@stores/useAppStore';
import type { ActiveTabInfo } from '@/types/app';

/**
 * Keeps the store's `activeTab` synced with the browser's active tab and
 * returns the current value. Safe in any extension UI context.
 */
export function useActiveTab(): ActiveTabInfo | null {
  const activeTab = useAppStore((s) => s.activeTab);
  const setActiveTab = useAppStore((s) => s.setActiveTab);

  useEffect(() => {
    void chromeService.getActiveTab().then(setActiveTab);
    const unsubscribe = chromeService.onActiveTabChanged(setActiveTab);
    return unsubscribe;
  }, [setActiveTab]);

  return activeTab;
}
