import { io, type Socket } from 'socket.io-client';
import { RECONNECT } from '@constants/app';
import { createLogger } from '@lib/logger';
import { TypedEmitter } from '@lib/typed-emitter';
import type { ConnectionStatus } from '@/types/app';
import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from '@/types/socket-events';
import type { SyncEvent } from '@/types/sync';
import type { ReactionKey } from '@/types/presence';

const log = createLogger('bg:socket');

type ServerEvent = keyof ServerToClientEvents;
type ServerHandler = (payload: unknown) => void;

/**
 * Owns the one persistent Socket.io connection inside the service worker.
 *
 * - Survives SW restarts: callers re-`connect()` on wake (the keepalive alarm
 *   + WebSocket activity keep the worker warm in between).
 * - Re-binds server handlers across reconnects, so RoomManager/SyncManager
 *   register once and stay wired.
 * - Reflects transport status through `onStatus` (mirrored into the store).
 */
export class SocketManager {
  private socket: Socket | null = null;
  private status: ConnectionStatus = 'idle';
  private readonly statusEmitter = new TypedEmitter<{
    change: ConnectionStatus;
  }>();
  private readonly handlers: Array<{
    event: ServerEvent;
    handler: ServerHandler;
  }> = [];

  get connected(): boolean {
    return this.socket?.connected ?? false;
  }

  get currentStatus(): ConnectionStatus {
    return this.status;
  }

  onStatus(listener: (status: ConnectionStatus) => void): () => void {
    return this.statusEmitter.on('change', listener);
  }

  connect(url: string, token: string): void {
    if (!url) {
      log.warn('no socket url configured; staying offline');
      this.setStatus('error');
      return;
    }

    // Already have a socket — refresh auth and ensure it's open.
    if (this.socket) {
      this.socket.auth = { token };
      if (!this.socket.connected) this.socket.connect();
      return;
    }

    this.setStatus('connecting');
    this.socket = io(url, {
      transports: ['websocket'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: RECONNECT.attempts,
      reconnectionDelay: RECONNECT.delayMs,
      reconnectionDelayMax: RECONNECT.maxDelayMs,
      auth: { token },
    });

    this.socket.on('connect', () => {
      log.info('connected', this.socket?.id);
      this.setStatus('connected');
    });
    this.socket.on('disconnect', (reason) => {
      log.warn('disconnected', reason);
      this.setStatus('disconnected');
    });
    this.socket.io.on('reconnect_attempt', () =>
      this.setStatus('reconnecting'),
    );
    this.socket.on('connect_error', (err) => {
      log.error('connect_error', err.message);
      this.setStatus('error');
    });

    this.bindHandlers();
  }

  disconnect(): void {
    this.socket?.removeAllListeners();
    this.socket?.disconnect();
    this.socket = null;
    this.setStatus('idle');
  }

  /** Register a server-event handler. Survives reconnects/new sockets. */
  on<K extends ServerEvent>(event: K, handler: ServerToClientEvents[K]): void {
    const wrapped = handler as ServerHandler;
    this.handlers.push({ event, handler: wrapped });
    // Widen the event name so the typed conditional listener resolves to the
    // untyped `(...args) => void` form our wrapped handler satisfies.
    this.socket?.on(event as string, wrapped);
  }

  /** Emit a fire-and-forget sync signal. */
  emitSync(event: SyncEvent): void {
    this.socket?.emit('sync:emit', event);
  }

  /** Emit a reaction to the room. */
  emitReaction(key: ReactionKey): void {
    this.socket?.emit('reaction:send', { key });
  }

  /** Emit an ack-based request and await the typed acknowledgement. */
  async request<T>(
    event: keyof ClientToServerEvents,
    payload: unknown,
  ): Promise<T> {
    if (!this.socket || !this.socket.connected) {
      throw new Error('Socket not connected');
    }
    return this.socket.emitWithAck(event, payload) as Promise<T>;
  }

  private bindHandlers(): void {
    if (!this.socket) return;
    for (const { event, handler } of this.handlers) {
      this.socket.on(event, handler);
    }
  }

  private setStatus(status: ConnectionStatus): void {
    if (this.status === status) return;
    this.status = status;
    this.statusEmitter.emit('change', status);
  }
}
