import { create } from 'zustand';
import { storage } from '@lib/chrome-storage';
import { accentHue } from '@lib/memory-recap';
import { uid } from '@lib/random';
import { StorageKey } from '@constants/app';
import type { MovieMemory } from '@/types/memory';

/** A believable couple history for previewing the timeline in dev. */
function buildDemo(): MovieMemory[] {
  const now = Date.now();
  const day = 86_400_000;
  return [
    {
      id: 'demo-1',
      title: 'Interstellar',
      durationMs: (2 * 60 + 49) * 60000,
      reactionCount: 14,
      watchedAt: now - 2 * day,
      accent: 222,
    },
    {
      id: 'demo-2',
      title: 'La La Land',
      durationMs: (2 * 60 + 8) * 60000,
      reactionCount: 21,
      watchedAt: now - 9 * day,
      accent: 35,
    },
    {
      id: 'demo-3',
      title: 'Spirited Away',
      durationMs: (2 * 60 + 5) * 60000,
      reactionCount: 18,
      watchedAt: now - 26 * day,
      accent: 160,
    },
    {
      id: 'demo-4',
      title: 'The Notebook',
      durationMs: (2 * 60 + 3) * 60000,
      reactionCount: 33,
      watchedAt: now - 54 * day,
      accent: 340,
    },
  ];
}

interface MemoriesState {
  items: MovieMemory[];
  hydrated: boolean;
  /** True while showing dev demo data (replaced on first real save). */
  isDemo: boolean;
}

interface MemoriesActions {
  hydrate: () => Promise<void>;
  add: (memory: Omit<MovieMemory, 'id'> & { id?: string }) => void;
  remove: (id: string) => void;
  clear: () => void;
}

/**
 * Persistent store of movie-night memories (chrome.storage). In dev it shows a
 * demo history until the first real memory is saved.
 */
export const useMemoriesStore = create<MemoriesState & MemoriesActions>(
  (set, get) => ({
    items: [],
    hydrated: false,
    isDemo: false,

    hydrate: async () => {
      if (get().hydrated) return;
      const stored = await storage.get<MovieMemory[]>(StorageKey.MEMORIES);
      if (stored && stored.length > 0) {
        set({ items: stored, hydrated: true, isDemo: false });
      } else if (import.meta.env.DEV) {
        set({ items: buildDemo(), hydrated: true, isDemo: true });
      } else {
        set({ hydrated: true, isDemo: false });
      }
    },

    add: (memory) => {
      const full: MovieMemory = {
        id: memory.id ?? uid(),
        title: memory.title,
        durationMs: memory.durationMs,
        reactionCount: memory.reactionCount,
        watchedAt: memory.watchedAt,
        partnerName: memory.partnerName,
        accent: memory.accent ?? accentHue(memory.title),
      };
      set((s) => {
        const items = s.isDemo ? [full] : [full, ...s.items];
        void storage.set(StorageKey.MEMORIES, items);
        return { items, isDemo: false };
      });
    },

    remove: (id) =>
      set((s) => {
        const items = s.items.filter((m) => m.id !== id);
        if (!s.isDemo) void storage.set(StorageKey.MEMORIES, items);
        return { items };
      }),

    clear: () => {
      void storage.remove(StorageKey.MEMORIES);
      set({ items: [], isDemo: false });
    },
  }),
);
