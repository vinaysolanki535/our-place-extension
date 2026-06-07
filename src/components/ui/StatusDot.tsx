import { motion } from 'framer-motion';
import { cn } from '@lib/cn';
import type { Presence } from '@/types/presence';

const COLOR: Record<Presence, string> = {
  'in-room': 'bg-rose-400',
  online: 'bg-emerald-400',
  away: 'bg-amber-400',
  offline: 'bg-white/30',
};

interface StatusDotProps {
  presence: Presence;
  className?: string;
  /** Emit a soft radar pulse (disabled when offline). */
  pulse?: boolean;
}

/** A small presence dot with an optional breathing pulse halo. */
export function StatusDot({
  presence,
  className,
  pulse = true,
}: StatusDotProps) {
  const showPulse = pulse && presence !== 'offline';
  return (
    <span className={cn('relative inline-flex h-2.5 w-2.5', className)}>
      {showPulse && (
        <motion.span
          className={cn('absolute inset-0 rounded-full', COLOR[presence])}
          initial={{ scale: 1, opacity: 0.55 }}
          animate={{ scale: 2.4, opacity: 0 }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
        />
      )}
      <span
        className={cn(
          'relative h-2.5 w-2.5 rounded-full ring-2 ring-black/20',
          COLOR[presence],
        )}
      />
    </span>
  );
}
