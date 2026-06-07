import { motion } from 'framer-motion';
import { HeartIcon } from '@/components/ui';
import { useCuddleMode } from '@hooks/useCuddleMode';
import { cn } from '@lib/cn';

/**
 * Small heart toggle that enters/leaves Cuddle Mode. When active it glows warm
 * and the heart beats gently.
 */
export function CuddleToggle() {
  const { active, toggle } = useCuddleMode();

  return (
    <motion.button
      type="button"
      onClick={toggle}
      aria-pressed={active}
      aria-label={active ? 'Leave cuddle mode' : 'Enter cuddle mode'}
      title={active ? 'Cuddle mode on' : 'Cuddle mode'}
      whileTap={{ scale: 0.9 }}
      whileHover={{ scale: 1.06 }}
      className={cn(
        'pointer-events-auto grid h-9 w-9 place-items-center rounded-full border backdrop-blur-xl transition-colors',
        active
          ? 'border-rose-300/40 bg-rose-500/20 text-rose-300 shadow-[0_0_22px_-4px_rgba(251,113,133,0.75)]'
          : 'border-white/10 bg-white/[0.06] text-white/45 hover:text-white/75',
      )}
    >
      <motion.span
        animate={active ? { scale: [1, 1.18, 1] } : { scale: 1 }}
        transition={
          active
            ? { duration: 1.6, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.2 }
        }
      >
        <HeartIcon width={16} height={16} />
      </motion.span>
    </motion.button>
  );
}
