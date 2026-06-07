import { useEffect } from 'react';
import { motion } from 'framer-motion';
import type { FloatingReactionItem } from '@/types/presence';

/** How long a reaction lives before it's cleaned up (ms). */
const LIFETIME = 3400;

interface FloatingReactionProps {
  reaction: FloatingReactionItem;
  onDone: (id: string) => void;
}

/**
 * A single emoji that rises slowly, sways, and fades — soft blur in/out and a
 * restrained opacity peak keep it cinematic rather than loud. Self-cleans via
 * `onDone` after its lifetime.
 */
export function FloatingReaction({ reaction, onDone }: FloatingReactionProps) {
  useEffect(() => {
    const t = setTimeout(() => onDone(reaction.id), LIFETIME);
    return () => clearTimeout(t);
  }, [reaction.id, onDone]);

  // Subtle drift + sway away from the spawn anchor.
  const drift = (reaction.x - 0.5) * 48;
  const sway = reaction.x >= 0.5 ? 8 : -8;

  return (
    <motion.div
      className="absolute bottom-24 text-[26px] will-change-transform"
      style={{ left: `${reaction.x * 100}%` }}
      initial={{ y: 0, x: 0, opacity: 0, scale: 0.5 }}
      animate={{
        y: [0, -90, -210, -260],
        x: [0, drift * 0.4 + sway, drift * 0.85, drift],
        opacity: [0, 0.85, 0.85, 0],
        scale: [0.5, 1.05, 1, 0.92],
        rotate: [0, sway * -0.4, sway * 0.3, sway * 0.5],
        filter: ['blur(6px)', 'blur(0px)', 'blur(0px)', 'blur(5px)'],
      }}
      transition={{
        duration: LIFETIME / 1000,
        ease: [0.22, 1, 0.36, 1],
        times: [0, 0.2, 0.85, 1],
      }}
    >
      <span className="block drop-shadow-[0_0_12px_rgba(251,113,133,0.45)]">
        {reaction.emoji}
      </span>
    </motion.div>
  );
}
