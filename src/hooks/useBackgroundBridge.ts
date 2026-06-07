import { useCallback, useEffect, useState } from 'react';
import { backgroundClient } from '@services/background.service';
import type { BackgroundState } from '@/types/background';
import type { SyncEvent } from '@/types/sync';

/**
 * Connects the side panel to the background worker: subscribes to pushed state
 * + sync events and exposes typed room/auth commands. This is the side-panel
 * end of the message-passing architecture (background owns the truth).
 *
 * Not yet mounted by the cinematic UI (which still runs on the dev mock) —
 * swap `usePresenceSimulation` for this hook to drive the panel from real
 * background state.
 */
export function useBackgroundBridge() {
  const [state, setState] = useState<BackgroundState | null>(null);
  const [lastSync, setLastSync] = useState<SyncEvent | null>(null);

  useEffect(() => {
    const disconnect = backgroundClient.connect({
      onState: setState,
      onSync: setLastSync,
    });
    // Hydrate immediately in case the port snapshot races the first render.
    void backgroundClient.getState().then((res) => {
      if (res.ok && res.data) setState(res.data);
    });
    return disconnect;
  }, []);

  const createRoom = useCallback(
    (name?: string) => backgroundClient.createRoom(name ? { name } : {}),
    [],
  );
  const joinRoom = useCallback(
    (roomId: string) => backgroundClient.joinRoom({ roomId }),
    [],
  );
  const leaveRoom = useCallback(() => backgroundClient.leaveRoom(), []);

  return { state, lastSync, createRoom, joinRoom, leaveRoom } as const;
}
