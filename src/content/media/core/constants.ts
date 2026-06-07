/** Provider-agnostic tuning for the content core. */

/** Native media events relayed as playback telemetry. */
export const MEDIA_EVENTS = [
  'play',
  'pause',
  'seeking',
  'seeked',
  'ratechange',
] as const;

/** Debounce for re-scanning the DOM after mutations (ms). */
export const DETECT_DEBOUNCE_MS = 150;

/** Safety re-scan cadence in case mutations are missed (ms). */
export const DETECT_POLL_MS = 2000;

/** Throttle for current-time `timeupdate` ticks (ms). */
export const TIMEUPDATE_THROTTLE_MS = 1000;

/** Ad-state poll cadence (ms). */
export const AD_POLL_MS = 500;

/** Surface (fullscreen/miniplayer/shorts) poll cadence (ms). */
export const SURFACE_POLL_MS = 1200;

/** Health-check cadence for recovery (ms). */
export const HEALTH_CHECK_MS = 3000;

/** Guards against double-injection in one document. */
export const INJECTION_FLAG = '__ourplace_media_injected__';
