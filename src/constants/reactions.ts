import type { Mood, MoodKey, ReactionDef, ReactionKey } from '@/types/presence';

/** The emotional reaction set shown in the reaction bar. */
export const REACTIONS: readonly ReactionDef[] = [
  { key: 'heart', emoji: '❤️', label: 'Love' },
  { key: 'laugh', emoji: '😂', label: 'Haha' },
  { key: 'cry', emoji: '😭', label: 'Sob' },
  { key: 'plead', emoji: '🥺', label: 'Aww' },
  { key: 'popcorn', emoji: '🍿', label: 'Popcorn' },
] as const;

export const REACTION_MAP: Record<ReactionKey, ReactionDef> = REACTIONS.reduce(
  (acc, r) => {
    acc[r.key] = r;
    return acc;
  },
  {} as Record<ReactionKey, ReactionDef>,
);

/** Moods a person can be feeling. */
export const MOODS: Record<MoodKey, Mood> = {
  loving: { key: 'loving', emoji: '🥰', label: 'Loving' },
  happy: { key: 'happy', emoji: '😊', label: 'Happy' },
  calm: { key: 'calm', emoji: '😌', label: 'Calm' },
  missing: { key: 'missing', emoji: '🥺', label: 'Missing you' },
  sleepy: { key: 'sleepy', emoji: '😴', label: 'Sleepy' },
  excited: { key: 'excited', emoji: '🤩', label: 'Excited' },
};

export const MOOD_LIST: readonly Mood[] = Object.values(MOODS);
