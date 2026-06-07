import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Avatar, MicOffIcon } from '@/components/ui';
import { cn } from '@lib/cn';
import type { MediaParticipant } from '@/types/media';

interface ParticipantBubbleProps {
  participant: MediaParticipant;
  size?: 'lg' | 'sm';
  /** Mirror the video (used for the local self-view). */
  mirror?: boolean;
}

const SIZES = {
  lg: 'h-36 w-28 rounded-[26px]',
  sm: 'h-20 w-14 rounded-2xl',
} as const;

/**
 * A single FaceTime-style bubble: live video when the camera is on, otherwise
 * the participant's avatar. Shows a speaking halo and a muted-mic badge.
 */
export function ParticipantBubble({
  participant,
  size = 'lg',
  mirror = false,
}: ParticipantBubbleProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const showVideo = participant.cameraEnabled && !!participant.videoTrack;

  // Attach/detach the LiveKit video track to the element directly.
  useEffect(() => {
    const el = videoRef.current;
    const track = participant.videoTrack;
    if (!el || !track || !showVideo) return;
    track.attach(el);
    return () => {
      track.detach(el);
    };
  }, [participant.videoTrack, showVideo]);

  return (
    <div className="relative">
      {/* Speaking halo */}
      {participant.isSpeaking && (
        <motion.div
          className={cn(
            'absolute -inset-1 rounded-[30px] ring-2 ring-emerald-400/80',
            size === 'sm' && 'rounded-3xl',
          )}
          animate={{ opacity: [0.5, 1, 0.5], scale: [1, 1.03, 1] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      <div
        className={cn(
          'relative overflow-hidden border border-white/15 bg-black/50 shadow-[0_14px_40px_-16px_rgba(0,0,0,0.8)]',
          SIZES[size],
        )}
      >
        {showVideo ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted={participant.isLocal}
            className={cn(
              'h-full w-full object-cover',
              mirror && '-scale-x-100',
            )}
          />
        ) : (
          <div className="grid h-full w-full place-items-center bg-[radial-gradient(120%_120%_at_50%_0%,rgba(251,113,133,0.3),rgba(0,0,0,0.5))]">
            <Avatar
              name={participant.name}
              size={size === 'lg' ? 56 : 32}
              presence={participant.isSpeaking ? 'online' : 'offline'}
            />
          </div>
        )}

        {/* Muted-mic badge */}
        {!participant.micEnabled && (
          <div className="absolute bottom-1.5 right-1.5 grid h-5 w-5 place-items-center rounded-full bg-black/55 text-rose-300 backdrop-blur-sm">
            <MicOffIcon width={12} height={12} />
          </div>
        )}

        {/* Name (large bubble only) */}
        {size === 'lg' && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent px-2 py-1">
            <p className="truncate text-[11px] font-medium text-white/90">
              {participant.isLocal ? 'You' : participant.name}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
