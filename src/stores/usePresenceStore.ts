import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { ACTIVITY_MOOD, PRESENCE_GLOW } from '@constants/presence-phrases';
import type {
  MoodKey,
  Partner,
  PartnerPresence,
  Presence,
  PresenceActivity,
} from '@/types/presence';

interface PresenceState {
  partner: Partner | null;
  /** The partner's current emotional presence (activity + phrasing seed). */
  partnerPresence: PartnerPresence | null;
  /** The signed-in user's own mood, shared back to the partner. */
  selfMood: MoodKey;
}

interface PresenceActions {
  setPartner: (partner: Partner | null) => void;
  patchPartner: (patch: Partial<Partner>) => void;
  setPartnerPresence: (presence: Presence) => void;
  setPartnerMood: (mood: MoodKey) => void;
  /**
   * Set the partner's emotional activity. Keeps the avatar glow and mood
   * bubble coherent, and stamps a fresh phrasing seed.
   */
  setPartnerActivity: (activity: PresenceActivity, detail?: string) => void;
  setSelfMood: (mood: MoodKey) => void;
}

const initialState: PresenceState = {
  partner: null,
  partnerPresence: null,
  selfMood: 'loving',
};

/**
 * Holds the partner's presence/mood and the user's own mood. Transport layers
 * (Socket.io) write into this; the UI only reads from it.
 */
export const usePresenceStore = create<PresenceState & PresenceActions>()(
  devtools(
    (set) => ({
      ...initialState,
      setPartner: (partner) => set({ partner }, false, 'setPartner'),
      patchPartner: (patch) =>
        set(
          (s) => ({ partner: s.partner ? { ...s.partner, ...patch } : null }),
          false,
          'patchPartner',
        ),
      setPartnerPresence: (presence) =>
        set(
          (s) => ({ partner: s.partner ? { ...s.partner, presence } : null }),
          false,
          'setPartnerPresence',
        ),
      setPartnerMood: (mood) =>
        set(
          (s) => ({ partner: s.partner ? { ...s.partner, mood } : null }),
          false,
          'setPartnerMood',
        ),
      setPartnerActivity: (activity, detail) =>
        set(
          (s) => {
            const presence: PartnerPresence = {
              activity,
              since: Date.now(),
              seed: Math.floor(Math.random() * 1_000_000),
              detail,
            };
            const glow = PRESENCE_GLOW[activity];
            const mood = ACTIVITY_MOOD[activity];
            return {
              partnerPresence: presence,
              partner: s.partner
                ? { ...s.partner, presence: glow, mood, lastSeen: Date.now() }
                : s.partner,
            };
          },
          false,
          'setPartnerActivity',
        ),
      setSelfMood: (selfMood) => set({ selfMood }, false, 'setSelfMood'),
    }),
    { name: 'PresenceStore', enabled: import.meta.env.DEV },
  ),
);
