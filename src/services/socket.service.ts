import { io, type Socket } from 'socket.io-client';
import { config } from '@constants/config';
import { RECONNECT } from '@constants/app';
import { createLogger } from '@lib/logger';
import { useConnectionStore } from '@stores/useConnectionStore';

const log = createLogger('socket');

/**
 * Thin singleton around the Socket.io client. Owns the connection lifecycle
 * and mirrors transport state into `useConnectionStore` so the UI stays in
 * sync without importing socket internals.
 *
 * No feature events are wired here yet — call `socketService.connect()` from a
 * provider when you're ready, then add typed listeners.
 */
class SocketService {
  private socket: Socket | null = null;

  get instance(): Socket | null {
    return this.socket;
  }

  connect(token?: string): Socket {
    if (this.socket?.connected) return this.socket;

    const { setSocketStatus, setError } = useConnectionStore.getState();
    setSocketStatus('connecting');

    this.socket = io(config.socketUrl, {
      transports: ['websocket'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: RECONNECT.attempts,
      reconnectionDelay: RECONNECT.delayMs,
      reconnectionDelayMax: RECONNECT.maxDelayMs,
      auth: token ? { token } : undefined,
    });

    this.socket.on('connect', () => {
      log.info('connected', this.socket?.id);
      setSocketStatus('connected');
      setError(null);
    });

    this.socket.on('disconnect', (reason) => {
      log.warn('disconnected', reason);
      setSocketStatus('disconnected');
    });

    this.socket.io.on('reconnect_attempt', () =>
      setSocketStatus('reconnecting'),
    );

    this.socket.on('connect_error', (err) => {
      log.error('connect_error', err.message);
      setSocketStatus('error');
      setError(err.message);
    });

    return this.socket;
  }

  disconnect(): void {
    this.socket?.removeAllListeners();
    this.socket?.disconnect();
    this.socket = null;
    useConnectionStore.getState().setSocketStatus('idle');
  }
}

export const socketService = new SocketService();
