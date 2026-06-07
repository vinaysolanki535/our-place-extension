import { AnimatePresence, motion } from 'framer-motion';
import { Avatar } from '@/components/ui';
import { usePresenceStore } from '@stores/usePresenceStore';
import { usePartnerPresence } from '@hooks/usePartnerPresence';
import { MOODS } from '@constants/reactions';
import { SPRING_SOFT } from '@constants/motion';

/** Three softly pulsing dots shown while the partner is typing. */
function TypingDots() {
  return (
    <span className="ml-1 inline-flex items-end gap-0.5">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-1 w-1 rounded-full bg-rose-200/80"
          animate={{ opacity: [0.3, 1, 0.3], y: [0, -1.5, 0] }}
          transition={{
            duration: 1,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: i * 0.18,
          }}
        />
      ))}
    </span>
  );
}

/**
 * The emotional centerpiece: the partner's face, lit by a breathing glow, their
 * mood, and a natural presence line ("Sarah paused for snacks 🍿"). Everything
 * animates softly between states.
 */
export function PartnerStatus() {
  const partner = usePresenceStore((s) => s.partner);
  const { line, isTyping } = usePartnerPresence();

  if (!partner) {
    return (
      <div className="flex flex-col items-center gap-3 text-white/50">
        <div className="h-[120px] w-[120px] animate-pulse rounded-full bg-white/5" />
        <p className="text-sm">Reaching out…</p>
      </div>
    );
  }

  const mood = MOODS[partner.mood];
  const glowing =
    partner.presence === 'in-room' || partner.presence === 'online';

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative grid place-items-center">
        {/* Breathing glow halo */}
        {glowing && (
          <motion.div
            className="absolute h-[150px] w-[150px] rounded-full bg-[radial-gradient(circle,rgba(251,113,133,0.45),transparent_65%)] blur-xl"
            animate={{ scale: [1, 1.12, 1], opacity: [0.7, 0.95, 0.7] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={SPRING_SOFT}
        >
          <Avatar
            name={partner.name}
            src={partner.avatarUrl}
            presence={partner.presence}
            size={120}
          />
        </motion.div>

        {/* Mood bubble tucked at the avatar's edge */}
        <AnimatePresence mode="popLayout">
          <motion.div
            key={partner.mood}
            initial={{ scale: 0, opacity: 0, y: 6 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={SPRING_SOFT}
            className="absolute -bottom-1 right-1 grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-black/30 text-lg backdrop-blur-md"
            title={mood.label}
          >
            {mood.emoji}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex min-h-[3.5rem] flex-col items-center gap-1 text-center">
        <h2 className="text-xl font-semibold tracking-tight text-white">
          {partner.name}
        </h2>

        {/* Natural presence line — the emotional heartbeat of the room. */}
        <AnimatePresence mode="wait">
          <motion.p
            key={line}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.4 }}
            className="flex items-center text-sm italic text-rose-200/85"
          >
            {line || mood.label}
            {isTyping && <TypingDots />}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
