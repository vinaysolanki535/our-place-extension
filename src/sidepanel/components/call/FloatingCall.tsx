import { type RefObject } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GlassPanel, VideoCallIcon } from '@/components/ui';
import { useLiveKitRoom } from '@hooks/useLiveKitRoom';
import { useParticipants } from '@hooks/useParticipants';
import { SPRING_SOFT } from '@constants/motion';
import { ParticipantBubble } from './ParticipantBubble';
import { CallControls } from './CallControls';
import { RoomAudio } from './RoomAudio';

interface FloatingCallProps {
  constraintsRef: RefObject<HTMLDivElement>;
}

/**
 * The FaceTime-style floating call. Draggable, bounded to the panel. Renders a
 * launcher bubble when idle, a connecting state, and — when connected — the
 * partner's video with a small self-view inset and a control cluster. Remote
 * audio is always rendered (hidden) so the call is audible.
 */
export function FloatingCall({ constraintsRef }: FloatingCallProps) {
  const {
    isConnected,
    isConnecting,
    status,
    error,
    micEnabled,
    cameraEnabled,
    connect,
    disconnect,
    toggleMic,
    toggleCamera,
  } = useLiveKitRoom();
  const { local, partner, all } = useParticipants();

  return (
    <motion.div
      drag
      dragConstraints={constraintsRef}
      dragElastic={0.12}
      dragMomentum={false}
      whileDrag={{ scale: 1.04 }}
      initial={{ opacity: 0, scale: 0.8, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={SPRING_SOFT}
      className="absolute bottom-28 right-4 z-30 cursor-grab active:cursor-grabbing"
    >
      <RoomAudio participants={all} />

      <AnimatePresence mode="popLayout">
        {!isConnected && !isConnecting && (
          <motion.button
            key="launcher"
            type="button"
            onPointerDownCapture={(e) => e.stopPropagation()}
            onClick={() => void connect()}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.92 }}
            className="grid h-14 w-14 place-items-center rounded-full border border-white/15 bg-rose-500/85 text-white shadow-[0_12px_36px_-10px_rgba(244,63,94,0.8)] backdrop-blur-xl"
            aria-label="Start video call"
            title={error ?? 'Start call'}
          >
            <VideoCallIcon width={22} height={22} />
          </motion.button>
        )}

        {isConnecting && (
          <motion.div
            key="connecting"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
          >
            <GlassPanel className="flex h-14 w-14 items-center justify-center rounded-full">
              <motion.span
                className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white/90"
                animate={{ rotate: 360 }}
                transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
              />
            </GlassPanel>
          </motion.div>
        )}

        {isConnected && (
          <motion.div
            key="call"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex flex-col items-center gap-2"
          >
            <div className="relative">
              {partner ? (
                <ParticipantBubble participant={partner} size="lg" />
              ) : (
                <GlassPanel className="grid h-36 w-28 place-items-center rounded-[26px] text-center text-xs text-white/55">
                  Waiting for
                  <br />
                  your partner…
                </GlassPanel>
              )}

              {local && (
                <div className="absolute -bottom-3 -right-3">
                  <ParticipantBubble participant={local} size="sm" mirror />
                </div>
              )}
            </div>

            <div onPointerDownCapture={(e) => e.stopPropagation()}>
              <CallControls
                micEnabled={micEnabled}
                cameraEnabled={cameraEnabled}
                onToggleMic={() => void toggleMic()}
                onToggleCamera={() => void toggleCamera()}
                onEnd={() => void disconnect()}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {status === 'reconnecting' && (
        <p className="mt-1 text-center text-[10px] text-amber-300/80">
          Reconnecting…
        </p>
      )}
    </motion.div>
  );
}
