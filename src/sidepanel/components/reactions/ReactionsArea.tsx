import { motion } from 'framer-motion';
import { GlassPanel } from '@/components/ui';
import { REACTIONS } from '@constants/reactions';
import { SPRING_BOUNCY, SPRING_SOFT } from '@constants/motion';
import { useReactions } from '@hooks/useReactions';

/**
 * The interactive reaction bar pinned to the bottom of the panel. Tapping a
 * reaction sends it (and spawns a floating emoji via the overlay).
 */
export function ReactionsArea() {
  const { send } = useReactions();

  return (
    <motion.div
      initial={{ y: 28, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={SPRING_SOFT}
      className="px-4 pb-4 pt-2"
    >
      <GlassPanel className="flex items-center justify-between gap-0.5 px-2.5 py-2">
        {REACTIONS.map((reaction) => (
          <motion.button
            key={reaction.key}
            type="button"
            onClick={() => send(reaction.key)}
            aria-label={`Send ${reaction.label}`}
            whileTap={{ scale: 0.78 }}
            whileHover={{ scale: 1.22, y: -3 }}
            transition={SPRING_BOUNCY}
            className="grid h-11 w-11 place-items-center rounded-full text-xl transition-colors hover:bg-white/10"
          >
            <span className="drop-shadow-[0_0_10px_rgba(255,255,255,0.15)]">
              {reaction.emoji}
            </span>
          </motion.button>
        ))}
      </GlassPanel>
    </motion.div>
  );
}
