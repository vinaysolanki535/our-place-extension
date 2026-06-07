import { motion } from 'framer-motion';
import { GlassPanel, HeartIcon } from '@/components/ui';
import { usePresenceStore } from '@stores/usePresenceStore';
import {
  accentHue,
  formatDate,
  formatWatchTime,
  recapLine,
} from '@lib/memory-recap';
import type { MovieMemory } from '@/types/memory';

/** A single saved movie night — poster, emotional recap, and the small facts. */
export function MemoryCard({
  memory,
  index = 0,
}: {
  memory: MovieMemory;
  index?: number;
}) {
  const partner = usePresenceStore((s) => s.partner);
  const hue = memory.accent ?? accentHue(memory.title);
  const recap = recapLine(memory, partner?.name);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.4) }}
    >
      <GlassPanel className="overflow-hidden rounded-3xl">
        {/* Poster */}
        <div
          className="relative flex h-20 items-center justify-center px-8"
          style={{
            backgroundImage: `linear-gradient(135deg, hsl(${hue} 70% 52%), hsl(${(hue + 35) % 360} 60% 34%))`,
          }}
        >
          {/* Film perforations */}
          <div className="absolute inset-y-0 left-0 flex w-3 flex-col justify-around py-1.5">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="mx-auto h-1.5 w-1.5 rounded-sm bg-black/30"
              />
            ))}
          </div>
          <div className="absolute inset-y-0 right-0 flex w-3 flex-col justify-around py-1.5">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="mx-auto h-1.5 w-1.5 rounded-sm bg-black/30"
              />
            ))}
          </div>

          <h3 className="text-center text-base font-semibold tracking-tight text-white drop-shadow">
            {memory.title}
          </h3>

          <span className="absolute right-4 top-2 rounded-full bg-black/30 px-2 py-0.5 text-[10px] font-medium text-white/90 backdrop-blur-sm">
            {formatWatchTime(memory.durationMs)}
          </span>
        </div>

        {/* Recap + facts */}
        <div className="space-y-1.5 px-3.5 py-3">
          <p className="text-sm italic leading-snug text-rose-200/85">
            {recap}
          </p>
          <div className="flex items-center justify-between text-xs text-white/45">
            <span>{formatDate(memory.watchedAt)}</span>
            <span className="inline-flex items-center gap-1 text-rose-300/70">
              <HeartIcon width={12} height={12} />
              {memory.reactionCount}
            </span>
          </div>
        </div>
      </GlassPanel>
    </motion.div>
  );
}
