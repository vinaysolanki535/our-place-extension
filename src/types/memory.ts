/** A saved movie-night memory and aggregate couple history. */

export interface MovieMemory {
  id: string;
  title: string;
  /** Watched duration in ms. */
  durationMs: number;
  reactionCount: number;
  /** Epoch ms of the night. */
  watchedAt: number;
  partnerName?: string;
  /** Hue (0–360) for the poster gradient. */
  accent?: number;
}

export interface CoupleHistory {
  count: number;
  totalMs: number;
  totalReactions: number;
  /** Epoch ms of the earliest memory, or null when there are none. */
  since: number | null;
}
