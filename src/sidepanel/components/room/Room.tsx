import { motion } from 'framer-motion';
import { PartnerStatus } from '../partner/PartnerStatus';
import { MoodPicker } from '../partner/MoodPicker';
import { usePresenceStore } from '@stores/usePresenceStore';
import { EASE_OUT } from '@constants/motion';

/**
 * The shared space. Deliberately airy and centered — one face, one feeling,
 * room to breathe. The partner is the focus; your own mood sits quietly below.
 */
export function Room() {
  const selfMood = usePresenceStore((s) => s.selfMood);
  const setSelfMood = usePresenceStore((s) => s.setSelfMood);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 px-5 py-4 text-center">
      {/* Space heading */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE_OUT }}
        className="space-y-1"
      >
        <h1 className="bg-gradient-to-b from-white to-white/60 bg-clip-text font-serif text-2xl font-medium tracking-tight text-transparent">
          Our Place
        </h1>
        <p className="text-xs tracking-wide text-white/45">
          Wherever you are, I&apos;m here
        </p>
      </motion.div>

      {/* Partner centerpiece */}
      <PartnerStatus />

      {/* Your own mood */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15, ease: EASE_OUT }}
        className="flex flex-col items-center gap-2"
      >
        <span className="text-[11px] uppercase tracking-[0.18em] text-white/40">
          You&apos;re feeling
        </span>
        <MoodPicker value={selfMood} onSelect={setSelfMood} />
      </motion.div>
    </div>
  );
}
