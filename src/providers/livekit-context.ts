import { createContext } from 'react';
import type { CallStatus, MediaParticipant } from '@/types/media';

/** Options for starting a call (token endpoint mints for room + identity). */
export interface CallSession {
  room?: string;
  identity?: string;
  name?: string;
}

export interface LiveKitContextValue {
  status: CallStatus;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  micEnabled: boolean;
  cameraEnabled: boolean;
  participants: MediaParticipant[];
  connect: (session?: CallSession) => Promise<void>;
  disconnect: () => Promise<void>;
  toggleMic: () => Promise<void>;
  toggleCamera: () => Promise<void>;
}

export const LiveKitContext = createContext<LiveKitContextValue | null>(null);
