/** Authentication state shared across contexts. */

export type AuthStatus = 'unauthenticated' | 'authenticating' | 'authenticated';

export interface AuthUser {
  id: string;
  name: string;
  email?: string;
  avatarUrl?: string;
}

/** Public auth state (no token — secrets never leave the background worker). */
export interface AuthState {
  status: AuthStatus;
  user: AuthUser | null;
}

/** Persisted session, including the bearer token (background-only). */
export interface AuthSession {
  user: AuthUser;
  token: string;
}
