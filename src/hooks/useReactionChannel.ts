import { useEffect } from 'react';
import { useReactionsStore } from '@stores/useReactionsStore';
import { backgroundClient } from '@services/background.service';

/**
 * Opens the background port and streams the partner's reactions into the
 * floating-reaction store. Mount once near the top of the side panel.
 *
 * (In dev without a backend this simply receives nothing; the mock simulation
 * provides partner reactions instead.)
 */
export function useReactionChannel(): void {
  const push = useReactionsStore((s) => s.push);

  useEffect(() => {
    const disconnect = backgroundClient.connect({
      onReaction: (event) => push(event.key, false),
    });
    return disconnect;
  }, [push]);
}
