import { useEffect } from 'react';
import { useAppStore } from '@stores/useAppStore';
import { storage } from '@lib/chrome-storage';
import { StorageKey } from '@constants/app';
import type { Theme } from '@/types/app';

function resolveDark(theme: Theme): boolean {
  if (theme === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  return theme === 'dark';
}

/**
 * Applies the current theme to <html class="dark"> and persists changes to
 * chrome.storage. Hydrates from storage on first mount.
 */
export function useTheme() {
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);

  // Hydrate persisted theme once.
  useEffect(() => {
    void storage.get<Theme>(StorageKey.THEME).then((saved) => {
      if (saved) setTheme(saved);
    });
  }, [setTheme]);

  // Apply + persist on change.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolveDark(theme));
    void storage.set(StorageKey.THEME, theme);
  }, [theme]);

  return { theme, setTheme } as const;
}
