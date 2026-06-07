/** Shared application-domain types used across UI surfaces and stores. */

export type Theme = 'light' | 'dark' | 'system';

export type ConnectionStatus =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'disconnected'
  | 'error';

export interface SessionUser {
  id: string;
  name: string;
  email?: string;
  avatarUrl?: string;
}

export interface ActiveTabInfo {
  id?: number;
  url?: string;
  title?: string;
  favIconUrl?: string;
}
