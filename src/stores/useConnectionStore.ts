import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { ConnectionStatus } from '@/types/app';

interface ConnectionState {
  socket: ConnectionStatus;
  livekit: ConnectionStatus;
  lastError: string | null;
}

interface ConnectionActions {
  setSocketStatus: (status: ConnectionStatus) => void;
  setLivekitStatus: (status: ConnectionStatus) => void;
  setError: (message: string | null) => void;
  reset: () => void;
}

const initialState: ConnectionState = {
  socket: 'idle',
  livekit: 'idle',
  lastError: null,
};

/**
 * Tracks realtime transport health (Socket.io + LiveKit) so any UI surface
 * can render connection state without owning the underlying clients.
 */
export const useConnectionStore = create<ConnectionState & ConnectionActions>()(
  devtools(
    (set) => ({
      ...initialState,
      setSocketStatus: (socket) => set({ socket }, false, 'setSocketStatus'),
      setLivekitStatus: (livekit) =>
        set({ livekit }, false, 'setLivekitStatus'),
      setError: (lastError) => set({ lastError }, false, 'setError'),
      reset: () => set(initialState, false, 'reset'),
    }),
    { name: 'ConnectionStore', enabled: import.meta.env.DEV },
  ),
);
