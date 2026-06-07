import type { Track } from 'livekit-client';

/** Call connection state owned by the LiveKit provider. */
export type CallStatus =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'disconnected'
  | 'error';

/**
 * A flattened, render-friendly view of a LiveKit participant. The UI attaches
 * `videoTrack` / `audioTrack` to media elements directly.
 */
export interface MediaParticipant {
  identity: string;
  name: string;
  isLocal: boolean;
  isSpeaking: boolean;
  micEnabled: boolean;
  cameraEnabled: boolean;
  videoTrack: Track | null;
  audioTrack: Track | null;
}
