import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { RoomEvent, Track, type Participant, type Room } from 'livekit-client';
import { livekitService } from '@services/livekit.service';
import { config } from '@constants/config';
import { createLogger } from '@lib/logger';
import { uid } from '@lib/random';
import type { CallStatus, MediaParticipant } from '@/types/media';
import {
  LiveKitContext,
  type CallSession,
  type LiveKitContextValue,
} from './livekit-context';

const log = createLogger('livekit');

const DEFAULT_ROOM = 'ourplace';
const MAX_RECONNECT_ATTEMPTS = 4;

/** Room events that should trigger a participant-snapshot refresh. */
const REFRESH_EVENTS: RoomEvent[] = [
  RoomEvent.ParticipantConnected,
  RoomEvent.ParticipantDisconnected,
  RoomEvent.TrackSubscribed,
  RoomEvent.TrackUnsubscribed,
  RoomEvent.TrackMuted,
  RoomEvent.TrackUnmuted,
  RoomEvent.LocalTrackPublished,
  RoomEvent.LocalTrackUnpublished,
  RoomEvent.ActiveSpeakersChanged,
];

function snapshot(room: Room): MediaParticipant[] {
  const build = (p: Participant, isLocal: boolean): MediaParticipant => {
    const camera = p.getTrackPublication(Track.Source.Camera);
    const mic = p.getTrackPublication(Track.Source.Microphone);
    return {
      identity: p.identity,
      name: p.name || p.identity || (isLocal ? 'You' : 'Guest'),
      isLocal,
      isSpeaking: p.isSpeaking,
      micEnabled: p.isMicrophoneEnabled,
      cameraEnabled: p.isCameraEnabled,
      videoTrack: camera?.videoTrack ?? null,
      // Never play our own mic back (echo); only remote audio.
      audioTrack: isLocal ? null : (mic?.audioTrack ?? null),
    };
  };

  const list: MediaParticipant[] = [build(room.localParticipant, true)];
  room.remoteParticipants.forEach((p) => list.push(build(p, false)));
  return list;
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : 'Call failed';
}

/**
 * Owns the LiveKit Room for the side panel: connection lifecycle, local media
 * (mic/camera), a reactive participant snapshot, and a recovery layer on top of
 * LiveKit's own auto-reconnect (re-fetches a token and reconnects on hard
 * failures, with capped backoff).
 */
export function LiveKitProvider({ children }: PropsWithChildren) {
  const [status, setStatus] = useState<CallStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [micEnabled, setMicEnabled] = useState(false);
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [participants, setParticipants] = useState<MediaParticipant[]>([]);

  const desiredRef = useRef(false);
  const sessionRef = useRef<CallSession>({});
  const attemptsRef = useRef(0);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const boundHandlers = useRef<Array<[RoomEvent, () => void]>>([]);

  const refresh = useCallback(() => {
    const room = livekitService.instance;
    if (!room) {
      setParticipants([]);
      return;
    }
    setParticipants(snapshot(room));
    setMicEnabled(room.localParticipant.isMicrophoneEnabled);
    setCameraEnabled(room.localParticipant.isCameraEnabled);
  }, []);

  const unbind = useCallback(() => {
    const room = livekitService.instance;
    for (const [event, handler] of boundHandlers.current) {
      room?.off(event, handler);
    }
    boundHandlers.current = [];
  }, []);

  const clearReconnect = useCallback(() => {
    if (reconnectTimer.current) {
      clearTimeout(reconnectTimer.current);
      reconnectTimer.current = null;
    }
  }, []);

  const scheduleReconnect = useCallback(() => {
    if (!desiredRef.current) return;
    if (attemptsRef.current >= MAX_RECONNECT_ATTEMPTS) {
      setStatus('error');
      setError('Could not reconnect to the call');
      log.error('giving up after max reconnect attempts');
      return;
    }
    attemptsRef.current += 1;
    const delay = Math.min(1000 * 2 ** attemptsRef.current, 10_000);
    setStatus('reconnecting');
    log.warn(`reconnecting in ${delay}ms (attempt ${attemptsRef.current})`);
    reconnectTimer.current = setTimeout(() => {
      void connect(sessionRef.current);
    }, delay);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const bindRoom = useCallback(
    (room: Room) => {
      unbind();
      const handler = () => refresh();
      for (const event of REFRESH_EVENTS) {
        room.on(event, handler);
        boundHandlers.current.push([event, handler]);
      }

      const onReconnecting = () => setStatus('reconnecting');
      const onReconnected = () => {
        setStatus('connected');
        refresh();
      };
      const onDisconnected = () => {
        setStatus('disconnected');
        refresh();
        scheduleReconnect();
      };
      room.on(RoomEvent.Reconnecting, onReconnecting);
      room.on(RoomEvent.Reconnected, onReconnected);
      room.on(RoomEvent.Disconnected, onDisconnected);
      boundHandlers.current.push(
        [RoomEvent.Reconnecting, onReconnecting],
        [RoomEvent.Reconnected, onReconnected],
        [RoomEvent.Disconnected, onDisconnected],
      );
    },
    [refresh, unbind, scheduleReconnect],
  );

  const connect = useCallback(
    async (session?: CallSession) => {
      if (status === 'connected' || status === 'connecting') return;
      desiredRef.current = true;
      sessionRef.current = session ?? sessionRef.current;
      clearReconnect();
      setError(null);
      setStatus('connecting');

      try {
        const resolved = {
          room: sessionRef.current.room ?? DEFAULT_ROOM,
          identity: sessionRef.current.identity ?? `guest-${uid().slice(0, 8)}`,
          name: sessionRef.current.name ?? 'You',
        };
        sessionRef.current = resolved;

        const token = await fetchAccessToken(
          config.livekit.tokenEndpoint,
          resolved,
        );
        const room = await livekitService.connect(token);
        bindRoom(room);

        // Audio call by default; camera stays off until toggled.
        await room.localParticipant.setMicrophoneEnabled(true);
        attemptsRef.current = 0;
        setStatus('connected');
        refresh();
        log.info('call connected', resolved.room);
      } catch (err) {
        const message = errorMessage(err);
        setError(message);
        log.error('connect failed', message);
        scheduleReconnect();
        if (attemptsRef.current === 0) setStatus('error');
      }
    },
    [status, bindRoom, refresh, clearReconnect, scheduleReconnect],
  );

  const disconnect = useCallback(async () => {
    desiredRef.current = false;
    attemptsRef.current = 0;
    clearReconnect();
    unbind();
    await livekitService.disconnect();
    setParticipants([]);
    setMicEnabled(false);
    setCameraEnabled(false);
    setError(null);
    setStatus('idle');
    log.info('call ended');
  }, [clearReconnect, unbind]);

  const toggleMic = useCallback(async () => {
    const room = livekitService.instance;
    if (!room) return;
    const next = !room.localParticipant.isMicrophoneEnabled;
    await room.localParticipant.setMicrophoneEnabled(next);
    setMicEnabled(next);
    refresh();
    log.debug('mic', next ? 'on' : 'off');
  }, [refresh]);

  const toggleCamera = useCallback(async () => {
    const room = livekitService.instance;
    if (!room) return;
    const next = !room.localParticipant.isCameraEnabled;
    await room.localParticipant.setCameraEnabled(next);
    setCameraEnabled(next);
    refresh();
    log.debug('camera', next ? 'on' : 'off');
  }, [refresh]);

  // Clean up on unmount.
  useEffect(() => {
    return () => {
      desiredRef.current = false;
      clearReconnect();
      unbind();
      void livekitService.disconnect();
    };
  }, [clearReconnect, unbind]);

  const value = useMemo<LiveKitContextValue>(
    () => ({
      status,
      isConnected: status === 'connected',
      isConnecting: status === 'connecting' || status === 'reconnecting',
      error,
      micEnabled,
      cameraEnabled,
      participants,
      connect,
      disconnect,
      toggleMic,
      toggleCamera,
    }),
    [
      status,
      error,
      micEnabled,
      cameraEnabled,
      participants,
      connect,
      disconnect,
      toggleMic,
      toggleCamera,
    ],
  );

  return (
    <LiveKitContext.Provider value={value}>{children}</LiveKitContext.Provider>
  );
}

/**
 * Fetch a LiveKit access token from the configured endpoint. The endpoint
 * should mint a token for `{ room, identity, name }`. Returns the JWT string.
 */
async function fetchAccessToken(
  endpoint: string,
  session: { room: string; identity: string; name: string },
): Promise<string> {
  if (!endpoint) {
    throw new Error('No LiveKit token endpoint configured');
  }
  const url = new URL(endpoint);
  url.searchParams.set('room', session.room);
  url.searchParams.set('identity', session.identity);
  url.searchParams.set('name', session.name);

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Token endpoint returned ${res.status}`);

  const data: unknown = await res.json().catch(() => null);
  const token =
    typeof data === 'string'
      ? data
      : ((data as { token?: string } | null)?.token ?? '');
  if (!token) throw new Error('Token endpoint returned no token');
  return token;
}
