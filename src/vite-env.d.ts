/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_SOCKET_URL: string;
  readonly VITE_LIVEKIT_URL: string;
  readonly VITE_LIVEKIT_TOKEN_ENDPOINT: string;
  readonly VITE_LOG_LEVEL: 'debug' | 'info' | 'warn' | 'error' | 'silent';
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
