import { useContext } from 'react';
import {
  LiveKitContext,
  type LiveKitContextValue,
} from '@providers/livekit-context';

/**
 * Access the LiveKit call: connection status + media controls (connect,
 * disconnect, mute, camera toggle). Must be used within `LiveKitProvider`.
 */
export function useLiveKitRoom(): LiveKitContextValue {
  const ctx = useContext(LiveKitContext);
  if (!ctx) {
    throw new Error('useLiveKitRoom must be used within a LiveKitProvider');
  }
  return ctx;
}
