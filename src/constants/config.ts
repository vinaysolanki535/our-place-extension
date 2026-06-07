/**
 * Centralized, typed runtime configuration sourced from build-time env vars.
 * Import `config` everywhere instead of touching `import.meta.env` directly.
 */

function required(value: string | undefined, key: string): string {
  if (!value) {
    // Surfaced loudly during development; in production builds these should be
    // provided via `.env`. We don't throw so the extension still loads.
    console.warn(`[config] Missing env var ${key}. Using empty string.`);
    return '';
  }
  return value;
}

export const config = {
  apiBaseUrl: required(import.meta.env.VITE_API_BASE_URL, 'VITE_API_BASE_URL'),
  socketUrl: required(import.meta.env.VITE_SOCKET_URL, 'VITE_SOCKET_URL'),
  livekit: {
    url: required(import.meta.env.VITE_LIVEKIT_URL, 'VITE_LIVEKIT_URL'),
    tokenEndpoint: required(
      import.meta.env.VITE_LIVEKIT_TOKEN_ENDPOINT,
      'VITE_LIVEKIT_TOKEN_ENDPOINT',
    ),
  },
  logLevel: import.meta.env.VITE_LOG_LEVEL ?? 'info',
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
} as const;

export type AppConfig = typeof config;
