/**
 * Typed message contracts for cross-context communication
 * (content script <-> background <-> side panel / popup).
 *
 * Every message is a discriminated union keyed on `type`, which keeps the
 * runtime router and the UI senders fully type-safe.
 */

import type { VideoEvent } from './video';
import type { AuthSession } from './auth';
import type { CreateRoomPayload, JoinRoomPayload } from './room';
import type { SyncCommand, SyncSession, SyncSignal } from './sync';
import type { ReactionKey } from './presence';

export const MessageType = {
  // Generic
  PING: 'PING',
  OPEN_SIDE_PANEL: 'OPEN_SIDE_PANEL',
  GET_ACTIVE_TAB: 'GET_ACTIVE_TAB',
  CONTENT_EVENT: 'CONTENT_EVENT',
  VIDEO_EVENT: 'VIDEO_EVENT',
  // Background commands (request/response via sendMessage)
  STATE_GET: 'STATE_GET',
  AUTH_SET: 'AUTH_SET',
  AUTH_CLEAR: 'AUTH_CLEAR',
  ROOM_CREATE: 'ROOM_CREATE',
  ROOM_JOIN: 'ROOM_JOIN',
  ROOM_LEAVE: 'ROOM_LEAVE',
  // Background -> content
  SYNC_COMMAND: 'SYNC_COMMAND',
  SYNC_SESSION: 'SYNC_SESSION',
  // Content -> background
  SYNC_SIGNAL: 'SYNC_SIGNAL',
  // Side panel -> background
  REACTION_SEND: 'REACTION_SEND',
} as const;

export type MessageType = (typeof MessageType)[keyof typeof MessageType];

export interface PingMessage {
  type: typeof MessageType.PING;
}

export interface OpenSidePanelMessage {
  type: typeof MessageType.OPEN_SIDE_PANEL;
  tabId?: number;
}

export interface GetActiveTabMessage {
  type: typeof MessageType.GET_ACTIVE_TAB;
}

export interface ContentEventMessage {
  type: typeof MessageType.CONTENT_EVENT;
  payload: {
    url: string;
    title: string;
    event: string;
  };
}

export interface VideoEventMessage {
  type: typeof MessageType.VIDEO_EVENT;
  payload: VideoEvent;
}

export interface StateGetMessage {
  type: typeof MessageType.STATE_GET;
}

export interface AuthSetMessage {
  type: typeof MessageType.AUTH_SET;
  payload: AuthSession;
}

export interface AuthClearMessage {
  type: typeof MessageType.AUTH_CLEAR;
}

export interface RoomCreateMessage {
  type: typeof MessageType.ROOM_CREATE;
  payload: CreateRoomPayload;
}

export interface RoomJoinMessage {
  type: typeof MessageType.ROOM_JOIN;
  payload: JoinRoomPayload;
}

export interface RoomLeaveMessage {
  type: typeof MessageType.ROOM_LEAVE;
}

export interface SyncCommandMessage {
  type: typeof MessageType.SYNC_COMMAND;
  payload: SyncCommand;
}

export interface SyncSessionMessage {
  type: typeof MessageType.SYNC_SESSION;
  payload: SyncSession;
}

export interface SyncSignalMessage {
  type: typeof MessageType.SYNC_SIGNAL;
  payload: SyncSignal;
}

export interface ReactionSendMessage {
  type: typeof MessageType.REACTION_SEND;
  payload: { key: ReactionKey };
}

/** Union of every message that can flow through the runtime. */
export type RuntimeMessage =
  | PingMessage
  | OpenSidePanelMessage
  | GetActiveTabMessage
  | ContentEventMessage
  | VideoEventMessage
  | StateGetMessage
  | AuthSetMessage
  | AuthClearMessage
  | RoomCreateMessage
  | RoomJoinMessage
  | RoomLeaveMessage
  | SyncCommandMessage
  | SyncSessionMessage
  | SyncSignalMessage
  | ReactionSendMessage;

/** Standard envelope for responses from the background router. */
export interface RuntimeResponse<T = unknown> {
  ok: boolean;
  data?: T;
  error?: string;
}
