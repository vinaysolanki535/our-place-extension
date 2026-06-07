import { useCallback, useRef } from 'react';
import { useReactionsStore } from '@stores/useReactionsStore';
import { backgroundClient } from '@services/background.service';
import type { ReactionKey } from '@/types/presence';

/** Minimum gap between sends (anti-spam) — keeps the feed calm. */
const SEND_COOLDOWN_MS = 350;

/**
 * Sends a reaction from the current user: shows the local float immediately
 * (optimistic) and broadcasts it to the partner via the background → socket.
 * A short cooldown prevents button-mashing from spamming the channel.
 */
export function useReactions() {
  const push = useReactionsStore((s) => s.push);
  const lastSentAt = useRef(0);

  const send = useCallback(
    (key: ReactionKey) => {
      const now = Date.now();
      if (now - lastSentAt.current < SEND_COOLDOWN_MS) return;
      lastSentAt.current = now;

      push(key, true); // optimistic local animation
      void backgroundClient.sendReaction(key); // realtime (no-op when not in a room)
    },
    [push],
  );

  return { send } as const;
}
