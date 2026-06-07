import { motion } from 'framer-motion';
import { GlassPanel } from '@/components/ui';
import { formatMonth, formatTotalTime } from '@lib/memory-recap';
import type { CoupleHistory as History } from '@/types/memory';

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="bg-gradient-to-b from-white to-white/60 bg-clip-text text-lg font-semibold text-transparent">
        {value}
      </span>
      <span className="text-[10px] uppercase tracking-[0.16em] text-white/40">
        {label}
      </span>
    </div>
  );
}

/** Aggregate "your story so far" header above the timeline. */
export function CoupleHistory({ history }: { history: History }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <GlassPanel className="rounded-3xl p-4">
        <div className="grid grid-cols-3 gap-2">
          <Stat value={String(history.count)} label="nights" />
          <Stat value={formatTotalTime(history.totalMs)} label="together" />
          <Stat value={String(history.totalReactions)} label="reactions" />
        </div>
        {history.since && (
          <p className="mt-3 text-center text-xs text-white/45">
            Together since {formatMonth(history.since)} 🤍
          </p>
        )}
      </GlassPanel>
    </motion.div>
  );
}
