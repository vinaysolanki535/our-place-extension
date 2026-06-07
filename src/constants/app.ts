/** Static, non-secret application constants. */

export const APP_NAME = 'OurPlace';

/** chrome.storage keys (namespaced to avoid collisions). */
export const StorageKey = {
  THEME: 'ourplace:theme',
  SESSION: 'ourplace:session',
  SETTINGS: 'ourplace:settings',
  ROOM: 'ourplace:room',
  MEMORIES: 'ourplace:memories',
} as const;

/** chrome.alarms names (used to keep the MV3 service worker warm). */
export const Alarm = {
  KEEPALIVE: 'ourplace:keepalive',
} as const;

/** Keepalive cadence. ~24s stays under MV3's idle-termination window. */
export const KEEPALIVE_PERIOD_MIN = 0.4;

/** Long-lived port names for chrome.runtime.connect channels. */
export const PortName = {
  SIDEPANEL: 'sidepanel',
  CONTENT: 'content',
} as const;

/** Socket.io event channel names. */
export const SocketEvent = {
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  ERROR: 'connect_error',
} as const;

export const RECONNECT = {
  attempts: 5,
  delayMs: 1_000,
  maxDelayMs: 10_000,
} as const;
