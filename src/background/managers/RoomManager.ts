import { StorageKey } from '@constants/app';
import { storage } from '@lib/chrome-storage';
import { createLogger } from '@lib/logger';
import type {
  CreateRoomPayload,
  JoinRoomPayload,
  Room,
  RoomMember,
} from '@/types/room';
import type { OkAck, RoomAck } from '@/types/socket-events';
import type { SocketManager } from './SocketManager';
import type { BackgroundStore } from '../state/BackgroundStore';

const log = createLogger('bg:room');

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

/**
 * Room lifecycle: create / join / leave, plus reacting to server-pushed room
 * events (members joining/leaving, room closed). The current room id is
 * persisted so we can auto-rejoin after a worker restart.
 */
export class RoomManager {
  constructor(
    private readonly socket: SocketManager,
    private readonly store: BackgroundStore,
  ) {
    this.socket.on('room:state', (room) => this.onRoomState(room));
    this.socket.on('room:member_joined', (member) =>
      this.onMemberJoined(member),
    );
    this.socket.on('room:member_left', ({ memberId }) =>
      this.onMemberLeft(memberId),
    );
    this.socket.on('room:closed', () => {
      void this.reset();
    });
  }

  async create(payload: CreateRoomPayload): Promise<RoomAck> {
    if (!this.socket.connected) return this.fail('Not connected');
    this.store.patchRoom({ status: 'creating', error: null });
    try {
      const ack = await this.socket.request<RoomAck>('room:create', payload);
      if (ack.ok) this.enter(ack.room, ack.selfId);
      else this.store.patchRoom({ status: 'error', error: ack.error });
      return ack;
    } catch (err) {
      return this.fail(errorMessage(err));
    }
  }

  async join(payload: JoinRoomPayload): Promise<RoomAck> {
    if (!this.socket.connected) return this.fail('Not connected');
    this.store.patchRoom({ status: 'joining', error: null });
    try {
      const ack = await this.socket.request<RoomAck>('room:join', payload);
      if (ack.ok) this.enter(ack.room, ack.selfId);
      else this.store.patchRoom({ status: 'error', error: ack.error });
      return ack;
    } catch (err) {
      return this.fail(errorMessage(err));
    }
  }

  async leave(): Promise<OkAck> {
    const current = this.store.get().room.room;
    if (!current) return { ok: true };
    this.store.patchRoom({ status: 'leaving' });
    try {
      await this.socket.request<OkAck>('room:leave', { roomId: current.id });
    } catch (err) {
      log.warn('leave ack failed', errorMessage(err));
    }
    await this.reset();
    return { ok: true };
  }

  /** Auto-rejoin a persisted room once the socket is back. */
  async rejoin(): Promise<void> {
    const roomId = await storage.get<string>(StorageKey.ROOM);
    const status = this.store.get().room.status;
    if (roomId && this.socket.connected && status !== 'in-room') {
      log.info('auto-rejoining', roomId);
      await this.join({ roomId });
    }
  }

  // --- server-pushed updates ----------------------------------------------

  private onRoomState(room: Room): void {
    this.store.patchRoom({ room, members: room.members });
  }

  private onMemberJoined(member: RoomMember): void {
    const { room, members } = this.store.get().room;
    if (!room || members.some((m) => m.id === member.id)) return;
    const next = [...members, member];
    this.store.patchRoom({ members: next, room: { ...room, members: next } });
  }

  private onMemberLeft(memberId: string): void {
    const { room, members } = this.store.get().room;
    if (!room) return;
    const next = members.filter((m) => m.id !== memberId);
    this.store.patchRoom({ members: next, room: { ...room, members: next } });
  }

  // --- helpers ------------------------------------------------------------

  private enter(room: Room, selfId: string): void {
    this.store.setRoom({
      status: 'in-room',
      room,
      members: room.members,
      selfId,
      error: null,
    });
    void storage.set(StorageKey.ROOM, room.id);
    log.info('entered room', room.id);
  }

  private async reset(): Promise<void> {
    this.store.setRoom({
      status: 'none',
      room: null,
      members: [],
      selfId: null,
      error: null,
    });
    await storage.remove(StorageKey.ROOM);
  }

  private fail(error: string): RoomAck {
    this.store.patchRoom({ status: 'error', error });
    return { ok: false, error };
  }
}
