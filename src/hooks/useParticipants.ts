import { useContext, useMemo } from 'react';
import { LiveKitContext } from '@providers/livekit-context';
import type { MediaParticipant } from '@/types/media';

export interface Participants {
  all: MediaParticipant[];
  local: MediaParticipant | null;
  /** Remote participants; `partner` is the first (1:1 co-watching). */
  remote: MediaParticipant[];
  partner: MediaParticipant | null;
}

/**
 * Reactive participant view for the call UI. Must be used within
 * `LiveKitProvider`.
 */
export function useParticipants(): Participants {
  const ctx = useContext(LiveKitContext);
  if (!ctx) {
    throw new Error('useParticipants must be used within a LiveKitProvider');
  }

  const { participants } = ctx;
  return useMemo(() => {
    const local = participants.find((p) => p.isLocal) ?? null;
    const remote = participants.filter((p) => !p.isLocal);
    return { all: participants, local, remote, partner: remote[0] ?? null };
  }, [participants]);
}
