import { create } from 'zustand';

interface CuddleState {
  active: boolean;
}

interface CuddleActions {
  setActive: (active: boolean) => void;
  toggle: () => void;
}

/**
 * Cuddle Mode — an intimate ambient state for the side panel. Kept tiny and
 * separate so any surface can read/toggle it. (A realtime layer could later
 * share it between partners so the warmth is felt on both sides.)
 */
export const useCuddleStore = create<CuddleState & CuddleActions>((set) => ({
  active: false,
  setActive: (active) => set({ active }),
  toggle: () => set((s) => ({ active: !s.active })),
}));
