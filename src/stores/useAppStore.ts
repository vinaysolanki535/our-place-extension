import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { ActiveTabInfo, SessionUser, Theme } from '@/types/app';

interface AppState {
  ready: boolean;
  theme: Theme;
  user: SessionUser | null;
  activeTab: ActiveTabInfo | null;
}

interface AppActions {
  setReady: (ready: boolean) => void;
  setTheme: (theme: Theme) => void;
  setUser: (user: SessionUser | null) => void;
  setActiveTab: (tab: ActiveTabInfo | null) => void;
  reset: () => void;
}

const initialState: AppState = {
  ready: false,
  theme: 'system',
  user: null,
  activeTab: null,
};

/**
 * Root application store. Keep this lean — feature state belongs in
 * feature-scoped stores (see `useConnectionStore`) so the tree stays modular.
 */
export const useAppStore = create<AppState & AppActions>()(
  devtools(
    (set) => ({
      ...initialState,
      setReady: (ready) => set({ ready }, false, 'setReady'),
      setTheme: (theme) => set({ theme }, false, 'setTheme'),
      setUser: (user) => set({ user }, false, 'setUser'),
      setActiveTab: (activeTab) => set({ activeTab }, false, 'setActiveTab'),
      reset: () => set(initialState, false, 'reset'),
    }),
    { name: 'AppStore', enabled: import.meta.env.DEV },
  ),
);
