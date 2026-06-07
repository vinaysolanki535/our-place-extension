import { useCallback, useEffect, useRef } from 'react';
import { useMemoriesStore } from '@stores/useMemoriesStore';
import { useReactionsStore } from '@stores/useReactionsStore';

interface ActiveSession {
  title: string;
  startedAt: number;
  reactions: number;
}

/**
 * Captures a watch session and saves it as a {@link MovieMemory} when it ends —
 * the "after session" recorder. Reaction count accumulates from reactions that
 * float by while recording.
 *
 * Integration: call `startSession(title)` when a movie begins (e.g. on
 * `movie_started`) and `endSession()` when the night ends (room left / closed).
 */
export function useSessionRecorder() {
  const add = useMemoriesStore((s) => s.add);
  const session = useRef<ActiveSession | null>(null);

  // Tally reactions that appear while a session is active.
  useEffect(() => {
    return useReactionsStore.subscribe((state, prev) => {
      const active = session.current;
      if (active && state.items.length > prev.items.length) {
        active.reactions += state.items.length - prev.items.length;
      }
    });
  }, []);

  const startSession = useCallback((title: string) => {
    session.current = {
      title: title.trim() || 'your movie',
      startedAt: Date.now(),
      reactions: 0,
    };
  }, []);

  const endSession = useCallback(
    (partnerName?: string): boolean => {
      const active = session.current;
      if (!active) return false;
      session.current = null;
      add({
        title: active.title,
        durationMs: Date.now() - active.startedAt,
        reactionCount: active.reactions,
        watchedAt: Date.now(),
        partnerName,
      });
      return true;
    },
    [add],
  );

  return {
    startSession,
    endSession,
    isRecording: () => session.current !== null,
  } as const;
}
