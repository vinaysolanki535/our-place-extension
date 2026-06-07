import { Room, RoomEvent, type RoomOptions } from 'livekit-client';
import { config } from '@constants/config';
import { createLogger } from '@lib/logger';
import { useConnectionStore } from '@stores/useConnectionStore';

const log = createLogger('livekit');

/**
 * Singleton wrapper around a LiveKit `Room`. Manages connect/disconnect and
 * reflects connection state into `useConnectionStore`. Media track handling
 * is intentionally left to feature code.
 */
class LiveKitService {
  private room: Room | null = null;

  get instance(): Room | null {
    return this.room;
  }

  private createRoom(options?: RoomOptions): Room {
    const room = new Room({
      adaptiveStream: true,
      dynacast: true,
      ...options,
    });

    const { setLivekitStatus, setError } = useConnectionStore.getState();

    room
      .on(RoomEvent.Connected, () => {
        log.info('room connected', room.name);
        setLivekitStatus('connected');
        setError(null);
      })
      .on(RoomEvent.Reconnecting, () => setLivekitStatus('reconnecting'))
      .on(RoomEvent.Reconnected, () => setLivekitStatus('connected'))
      .on(RoomEvent.Disconnected, (reason) => {
        log.warn('room disconnected', reason);
        setLivekitStatus('disconnected');
      });

    return room;
  }

  /**
   * Connect to a room with a pre-minted access token. Fetch the token from
   * `config.livekit.tokenEndpoint` in your feature/provider code.
   */
  async connect(token: string, options?: RoomOptions): Promise<Room> {
    if (this.room) await this.disconnect();

    useConnectionStore.getState().setLivekitStatus('connecting');
    this.room = this.createRoom(options);

    try {
      await this.room.connect(config.livekit.url, token);
      return this.room;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      log.error('connect failed', message);
      useConnectionStore.getState().setLivekitStatus('error');
      useConnectionStore.getState().setError(message);
      throw err;
    }
  }

  async disconnect(): Promise<void> {
    await this.room?.disconnect();
    this.room = null;
    useConnectionStore.getState().setLivekitStatus('idle');
  }
}

export const livekitService = new LiveKitService();
