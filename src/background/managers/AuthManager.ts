import { config } from '@constants/config';
import { StorageKey } from '@constants/app';
import { storage } from '@lib/chrome-storage';
import { createLogger } from '@lib/logger';
import type { AuthSession } from '@/types/auth';
import type { SocketManager } from './SocketManager';
import type { BackgroundStore } from '../state/BackgroundStore';

const log = createLogger('bg:auth');

/**
 * Owns auth state + the bearer token (which never leaves the worker). Persists
 * the session so the worker can silently reconnect after an MV3 restart, and
 * drives the socket connection lifecycle.
 */
export class AuthManager {
  private token: string | null = null;

  constructor(
    private readonly socket: SocketManager,
    private readonly store: BackgroundStore,
  ) {}

  get isAuthenticated(): boolean {
    return this.token !== null;
  }

  getToken(): string | null {
    return this.token;
  }

  /** Restore a persisted session on worker startup and reconnect. */
  async hydrate(): Promise<void> {
    const session = await storage.get<AuthSession>(StorageKey.SESSION);
    if (!session?.token) return;
    this.token = session.token;
    this.store.setAuth({ status: 'authenticated', user: session.user });
    log.info('session restored', session.user.id);
    this.connect();
  }

  async setSession(session: AuthSession): Promise<void> {
    this.token = session.token;
    await storage.set(StorageKey.SESSION, session);
    this.store.setAuth({ status: 'authenticated', user: session.user });
    log.info('session set', session.user.id);
    this.connect();
  }

  async signOut(): Promise<void> {
    this.token = null;
    await storage.remove(StorageKey.SESSION);
    this.store.setAuth({ status: 'unauthenticated', user: null });
    this.socket.disconnect();
    log.info('signed out');
  }

  /** Reconnect if we should be connected but aren't (keepalive hook). */
  ensureConnected(): void {
    if (this.token && !this.socket.connected) this.connect();
  }

  private connect(): void {
    if (this.token) this.socket.connect(config.socketUrl, this.token);
  }
}
