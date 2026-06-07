import { useEffect } from 'react';
import { usePresenceStore } from '@stores/usePresenceStore';
import { useReactionsStore } from '@stores/useReactionsStore';
import { useConnectionStore } from '@stores/useConnectionStore';
import { REACTIONS } from '@constants/reactions';
import { sample } from '@lib/random';
import type { PresenceActivity } from '@/types/presence';

/**
 * MOCK liveliness. Stands in for the realtime presence/room signals so the side
 * panel feels alive in development: it "connects", the partner joins, and then
 * drifts through a believable sequence of emotional presence states.
 *
 * Replace with real signals (room join/leave, sync play/pause, video playing,
 * activity/idle detection) feeding `setPartnerActivity` — the UI stays the same.
 */

/** A natural evening together: each step is [activity, dwell-ms]. */
const PRESENCE_SEQUENCE: ReadonlyArray<readonly [PresenceActivity, number]> = [
  ['watching', 9000],
  ['typing', 3500],
  ['watching', 8000],
  ['movie_started', 3000],
  ['watching', 10000],
  ['movie_paused', 6000],
  ['watching', 8000],
  ['away', 7000],
  ['idle', 9000],
  ['watching', 7000],
  ['left', 4500],
  ['joined', 3000],
];

export function usePresenceSimulation() {
  const setPartner = usePresenceStore((s) => s.setPartner);
  const setPartnerActivity = usePresenceStore((s) => s.setPartnerActivity);
  const pushReaction = useReactionsStore((s) => s.push);
  const setSocket = useConnectionStore((s) => s.setSocketStatus);
  const setLivekit = useConnectionStore((s) => s.setLivekitStatus);

  useEffect(() => {
    setSocket('connecting');
    setPartner({
      id: 'partner-1',
      name: 'Sarah',
      presence: 'away',
      mood: 'missing',
      lastSeen: Date.now() - 1000 * 60 * 4,
    });

    let stepTimer: ReturnType<typeof setTimeout> | null = null;

    const runStep = (index: number) => {
      const step = PRESENCE_SEQUENCE[index % PRESENCE_SEQUENCE.length];
      if (!step) return;
      const [activity, dwell] = step;
      setPartnerActivity(activity);
      stepTimer = setTimeout(() => runStep(index + 1), dwell);
    };

    const connectTimer = setTimeout(() => {
      setSocket('connected');
      setLivekit('connected');
      setPartnerActivity('joined'); // "Sarah just joined 💫"
      stepTimer = setTimeout(() => runStep(0), 3000);
    }, 1600);

    const reactionTimer = setInterval(() => {
      pushReaction(sample(REACTIONS).key, false);
    }, 7000);

    return () => {
      clearTimeout(connectTimer);
      if (stepTimer) clearTimeout(stepTimer);
      clearInterval(reactionTimer);
    };
  }, [setPartner, setPartnerActivity, pushReaction, setSocket, setLivekit]);
}
