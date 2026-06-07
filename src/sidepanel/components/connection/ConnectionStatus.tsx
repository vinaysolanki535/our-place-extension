import { motion } from 'framer-motion';
import { useConnectionStore } from '@stores/useConnectionStore';
import { SPRING_SOFT } from '@constants/motion';
import { cn } from '@lib/cn';
import type { ConnectionStatus as Status } from '@/types/app';

const LABEL: Record<Status, string> = {
  idle: 'Offline',
  connecting: 'Finding each other…',
  connected: 'Together',
  reconnecting: 'Reconnecting…',
  disconnected: 'Drifted apart',
  error: 'Connection lost',
};

const DOT: Record<Status, string> = {
  idle: 'bg-white/40',
  connecting: 'bg-amber-300',
  connected: 'bg-emerald-400',
  reconnecting: 'bg-amber-300',
  disconnected: 'bg-white/40',
  error: 'bg-rose-400',
};

/**
 * A quiet, warm presence pill at the top of the panel. It frames connection in
 * relational terms ("Together") rather than technical jargon.
 */
export function ConnectionStatus() {
  const status = useConnectionStore((s) => s.socket);
  const pulsing = status === 'connecting' || status === 'reconnecting';

  return (
    <div className="flex justify-center pt-3">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRING_SOFT}
        className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-white/70 backdrop-blur-xl"
      >
        <motion.span
          className={cn('h-2 w-2 rounded-full', DOT[status])}
          animate={pulsing ? { opacity: [1, 0.3, 1] } : { opacity: 1 }}
          transition={
            pulsing
              ? { duration: 1.2, repeat: Infinity, ease: 'easeInOut' }
              : undefined
          }
        />
        <span className="tracking-wide">{LABEL[status]}</span>
      </motion.div>
    </div>
  );
}
