import { useEffect, useMemo } from 'react';
import { useMemoriesStore } from '@stores/useMemoriesStore';
import { summarizeHistory } from '@lib/memory-recap';
import type { CoupleHistory, MovieMemory } from '@/types/memory';

export interface MemoriesView {
  memories: MovieMemory[];
  history: CoupleHistory;
}

/** Hydrated memories + derived couple history (newest first). */
export function useMemories(): MemoriesView {
  const items = useMemoriesStore((s) => s.items);
  const hydrate = useMemoriesStore((s) => s.hydrate);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return useMemo(() => {
    const memories = [...items].sort((a, b) => b.watchedAt - a.watchedAt);
    return { memories, history: summarizeHistory(items) };
  }, [items]);
}
