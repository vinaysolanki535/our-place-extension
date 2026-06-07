import type { MoodKey, Presence, PresenceActivity } from '@/types/presence';

/**
 * Human, tender phrasings for each presence state — never technical. `{name}`
 * is interpolated with the partner's name. Multiple variants per state keep the
 * room feeling alive; a stable seed picks one per transition.
 */
export const PRESENCE_PHRASES: Record<PresenceActivity, readonly string[]> = {
  watching: [
    '{name} is watching',
    '{name} is watching along 🎬',
    "{name}'s eyes are on the screen 👀",
    '{name} is right here with you 💛',
  ],
  typing: [
    '{name} is typing…',
    '{name} is saying something…',
    "{name}'s got something to tell you 💬",
  ],
  away: [
    '{name} stepped away',
    '{name} will be right back',
    '{name} slipped out for a moment',
  ],
  idle: [
    '{name} drifted off 😴',
    '{name} got quiet 🌙',
    '{name} is somewhere else right now',
  ],
  joined: [
    '{name} just joined 💫',
    '{name} slipped in beside you 💛',
    '{name} is here 🤍',
  ],
  left: [
    '{name} headed out 🌙',
    '{name} stepped out for now',
    '{name} wandered off',
  ],
  movie_started: [
    '{name} pressed play ▶️',
    "the movie's on — together now 🎬",
    "it's starting 🍿",
  ],
  movie_paused: [
    '{name} paused for snacks 🍿',
    '{name} hit pause — back in a sec',
    'paused… grab a blanket 🤍',
  ],
};

/** Avatar glow (coarse presence) implied by each activity. */
export const PRESENCE_GLOW: Record<PresenceActivity, Presence> = {
  watching: 'in-room',
  typing: 'in-room',
  joined: 'in-room',
  movie_started: 'in-room',
  movie_paused: 'in-room',
  away: 'away',
  idle: 'away',
  left: 'offline',
};

/** A fitting mood for each activity, so the mood bubble stays coherent. */
export const ACTIVITY_MOOD: Record<PresenceActivity, MoodKey> = {
  watching: 'happy',
  typing: 'excited',
  joined: 'loving',
  movie_started: 'excited',
  movie_paused: 'happy',
  away: 'calm',
  idle: 'sleepy',
  left: 'missing',
};
