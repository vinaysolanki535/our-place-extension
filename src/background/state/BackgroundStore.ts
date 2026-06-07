import { TypedEmitter } from '@lib/typed-emitter';
import type { ConnectionStatus } from '@/types/app';
import type { AuthState } from '@/types/auth';
import type { RoomState } from '@/types/room';
import type { BackgroundState } from '@/types/background';

const INITIAL: BackgroundState = {
  auth: { status: 'unauthenticated', user: null },
  socket: 'idle',
  room: { status: 'none', room: null, members: [], selfId: null, error: null },
};

/**
 * The background worker's single source of truth. Managers mutate it through
 * the typed setters; subscribers (PortHub) get the new immutable snapshot on
 * every change and fan it out to the side panel.
 */
export class BackgroundStore {
  private state: BackgroundState = INITIAL;
  private readonly emitter = new TypedEmitter<{ change: BackgroundState }>();

  get(): BackgroundState {
    return this.state;
  }

  onChange(listener: (state: BackgroundState) => void): () => void {
    return this.emitter.on('change', listener);
  }

  setAuth(auth: AuthState): void {
    this.commit({ ...this.state, auth });
  }

  setSocket(socket: ConnectionStatus): void {
    this.commit({ ...this.state, socket });
  }

  setRoom(room: RoomState): void {
    this.commit({ ...this.state, room });
  }

  patchRoom(patch: Partial<RoomState>): void {
    this.commit({ ...this.state, room: { ...this.state.room, ...patch } });
  }

  private commit(next: BackgroundState): void {
    this.state = next;
    this.emitter.emit('change', next);
  }
}
