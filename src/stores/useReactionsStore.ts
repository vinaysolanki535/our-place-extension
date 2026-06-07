import { create } from 'zustand';
import type { FloatingReactionItem, ReactionKey } from '@/types/presence';
import { REACTION_MAP } from '@constants/reactions';
import { randomBetween, uid } from '@lib/random';

/** Safety cap so a burst of reactions stays subtle and never floods the DOM. */
const MAX_ACTIVE = 14;

interface ReactionsState {
  items: FloatingReactionItem[];
}

interface ReactionsActions {
  /** Spawn a floating reaction. `fromSelf` distinguishes you vs your partner. */
  push: (key: ReactionKey, fromSelf: boolean) => void;
  remove: (id: string) => void;
  clear: () => void;
}

export const useReactionsStore = create<ReactionsState & ReactionsActions>(
  (set) => ({
    items: [],
    push: (key, fromSelf) =>
      set((s) => {
        const def = REACTION_MAP[key];
        if (!def) return s; // unknown key (e.g. version skew) — ignore
        const item: FloatingReactionItem = {
          id: uid(),
          key,
          emoji: def.emoji,
          // Self reactions drift up the right, partner's up the left — so a
          // glance tells you who's reaching out.
          x: fromSelf ? randomBetween(0.55, 0.85) : randomBetween(0.15, 0.45),
          fromSelf,
          createdAt: Date.now(),
        };
        const next = [...s.items, item];
        return { items: next.slice(-MAX_ACTIVE) };
      }),
    remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
    clear: () => set({ items: [] }),
  }),
);
