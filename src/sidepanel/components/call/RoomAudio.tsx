import { useEffect, useRef } from 'react';
import type { Track } from 'livekit-client';
import type { MediaParticipant } from '@/types/media';

/** Attaches one remote audio track to a hidden <audio> element. */
function AudioTrackElement({ track }: { track: Track }) {
  const ref = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    track.attach(el);
    return () => {
      track.detach(el);
    };
  }, [track]);
  return <audio ref={ref} autoPlay className="hidden" />;
}

/**
 * Renders hidden audio sinks for every remote participant so their voice plays
 * regardless of where the video bubbles are. Local audio is never rendered.
 */
export function RoomAudio({
  participants,
}: {
  participants: MediaParticipant[];
}) {
  return (
    <>
      {participants
        .filter((p) => !p.isLocal && p.audioTrack)
        .map((p) => (
          <AudioTrackElement key={p.identity} track={p.audioTrack as Track} />
        ))}
    </>
  );
}
