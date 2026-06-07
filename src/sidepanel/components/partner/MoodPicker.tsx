import { motion } from 'framer-motion';
import { MOOD_LIST } from '@constants/reactions';
import { SPRING_BOUNCY } from '@constants/motion';
import { cn } from '@lib/cn';
import type { MoodKey } from '@/types/presence';

interface MoodPickerProps {
  value: MoodKey;
  onSelect: (mood: MoodKey) => void;
  className?: string;
}

/**
 * A compact row of moods. Reusable for the current user (and later, anywhere a
 * mood needs picking). The active mood lifts and glows.
 */
export function MoodPicker({ value, onSelect, className }: MoodPickerProps) {
  return (
    <div className={cn('flex items-center gap-1', className)}>
      {MOOD_LIST.map((mood) => {
        const active = mood.key === value;
        return (
          <motion.button
            key={mood.key}
            type="button"
            onClick={() => onSelect(mood.key)}
            aria-label={mood.label}
            aria-pressed={active}
            whileTap={{ scale: 0.85 }}
            whileHover={{ scale: 1.15, y: -2 }}
            transition={SPRING_BOUNCY}
            className={cn(
              'grid h-9 w-9 place-items-center rounded-full text-lg transition-colors',
              active
                ? 'bg-white/15 shadow-[0_0_18px_-4px_rgba(251,113,133,0.7)] ring-1 ring-white/30'
                : 'opacity-50 hover:opacity-100',
            )}
          >
            {mood.emoji}
          </motion.button>
        );
      })}
    </div>
  );
}
