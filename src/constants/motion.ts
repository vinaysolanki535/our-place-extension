import type { Transition } from 'framer-motion';

/**
 * Shared animation presets so motion feels consistent and intentional across
 * the whole side panel. Prefer these over ad-hoc transitions in components.
 */

export const SPRING_SOFT: Transition = {
  type: 'spring',
  stiffness: 170,
  damping: 22,
  mass: 0.9,
};

export const SPRING_GENTLE: Transition = {
  type: 'spring',
  stiffness: 110,
  damping: 20,
};

export const SPRING_BOUNCY: Transition = {
  type: 'spring',
  stiffness: 300,
  damping: 18,
};

/** Cinematic ease-out curve (expo-ish) for entrances. */
export const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const DURATION = {
  fast: 0.18,
  base: 0.32,
  slow: 0.6,
  ambient: 18,
} as const;
