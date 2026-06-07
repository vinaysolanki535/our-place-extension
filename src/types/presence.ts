/** Domain types for the shared "room" — presence, moods, and reactions. */

export type Presence = 'in-room' | 'online' | 'away' | 'offline';

export type MoodKey =
  | 'loving'
  | 'happy'
  | 'calm'
  | 'missing'
  | 'sleepy'
  | 'excited';

export interface Mood {
  key: MoodKey;
  emoji: string;
  label: string;
}

export interface Partner {
  id: string;
  name: string;
  avatarUrl?: string;
  presence: Presence;
  mood: MoodKey;
  /** A short, human status line — "Thinking of you 🤍". */
  statusMessage?: string;
  /** Epoch ms of last activity. */
  lastSeen?: number;
}

/**
 * What the partner is emotionally "doing" right now. Drives the natural-language
 * presence line (e.g. "Sarah paused for snacks 🍿"). Sustained states
 * (watching/typing/away/idle) persist; moment states (joined/left/movie_*)
 * are shown until the next transition.
 */
export type PresenceActivity =
  | 'watching'
  | 'typing'
  | 'away'
  | 'idle'
  | 'joined'
  | 'left'
  | 'movie_started'
  | 'movie_paused';

/** The partner's current presence, with a stable seed for phrase selection. */
export interface PartnerPresence {
  activity: PresenceActivity;
  /** Epoch ms this activity began. */
  since: number;
  /** Stable per-transition seed so the chosen phrasing doesn't flicker. */
  seed: number;
  /** Optional extra context (e.g. a typed snippet). */
  detail?: string;
}

/** The emotional reaction set. */
export type ReactionKey = 'heart' | 'laugh' | 'cry' | 'plead' | 'popcorn';

export interface ReactionDef {
  key: ReactionKey;
  emoji: string;
  label: string;
}

/** A reaction relayed over the realtime channel. */
export interface ReactionEvent {
  key: ReactionKey;
  /** Sender's room member id (used to attribute / ignore echoes). */
  from: string;
  at: number;
}

/** A single reaction currently floating across the panel. */
export interface FloatingReactionItem {
  id: string;
  key: ReactionKey;
  emoji: string;
  /** Horizontal anchor across the panel, 0..1. */
  x: number;
  fromSelf: boolean;
  createdAt: number;
}
