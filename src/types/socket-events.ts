import type {
  CreateRoomPayload,
  JoinRoomPayload,
  Room,
  RoomMember,
} from './room';
import type { SyncEvent } from './sync';
import type { ReactionEvent, ReactionKey } from './presence';

/** Generic acknowledgement envelope returned by request/response socket calls. */
export type Ack<T> = ({ ok: true } & T) | { ok: false; error: string };

export type RoomAck = Ack<{ room: Room; selfId: string }>;
export type OkAck = Ack<Record<never, never>>;

/** Events the server pushes to this client. */
export interface ServerToClientEvents {
  'room:state': (room: Room) => void;
  'room:member_joined': (member: RoomMember) => void;
  'room:member_left': (payload: { memberId: string }) => void;
  'room:closed': (payload: { roomId: string }) => void;
  'sync:event': (event: SyncEvent) => void;
  'reaction:event': (event: ReactionEvent) => void;
}

/** Events this client sends to the server (ack-based where applicable). */
export interface ClientToServerEvents {
  'auth:identify': (
    payload: { token: string },
    ack: (res: OkAck) => void,
  ) => void;
  'room:create': (
    payload: CreateRoomPayload,
    ack: (res: RoomAck) => void,
  ) => void;
  'room:join': (payload: JoinRoomPayload, ack: (res: RoomAck) => void) => void;
  'room:leave': (
    payload: { roomId: string },
    ack: (res: OkAck) => void,
  ) => void;
  'sync:emit': (event: SyncEvent) => void;
  'reaction:send': (payload: { key: ReactionKey }) => void;
}
