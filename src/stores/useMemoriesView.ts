import { create } from 'zustand';

interface MemoriesViewState {
  open: boolean;
}
interface MemoriesViewActions {
  setOpen: (open: boolean) => void;
  toggle: () => void;
  close: () => void;
}

/** UI state for the Movie Memories screen (kept separate from the data). */
export const useMemoriesView = create<MemoriesViewState & MemoriesViewActions>(
  (set) => ({
    open: false,
    setOpen: (open) => set({ open }),
    toggle: () => set((s) => ({ open: !s.open })),
    close: () => set({ open: false }),
  }),
);
