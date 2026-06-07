/** Room domain types for the shared co-watching space. */

export type RoomRole = 'host' | 'guest';

export interface RoomMember {
  id: string;
  name: string;
  role: RoomRole;
  joinedAt: number;
}

export interface Room {
  id: string;
  name: string;
  hostId: string;
  members: RoomMember[];
  createdAt: number;
}

export type RoomStatus =
  | 'none'
  | 'creating'
  | 'joining'
  | 'in-room'
  | 'leaving'
  | 'error';

export interface RoomState {
  status: RoomStatus;
  room: Room | null;
  members: RoomMember[];
  /** This client's member id within the room. */
  selfId: string | null;
  error?: string | null;
}

export interface CreateRoomPayload {
  name?: string;
}

export interface JoinRoomPayload {
  roomId: string;
}
