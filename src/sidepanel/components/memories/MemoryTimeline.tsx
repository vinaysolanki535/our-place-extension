import { formatMonth } from '@lib/memory-recap';
import { MemoryCard } from './MemoryCard';
import type { MovieMemory } from '@/types/memory';

interface MonthGroup {
  label: string;
  memories: MovieMemory[];
}

function groupByMonth(memories: MovieMemory[]): MonthGroup[] {
  const groups: MonthGroup[] = [];
  for (const memory of memories) {
    const label = formatMonth(memory.watchedAt);
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.memories.push(memory);
    else groups.push({ label, memories: [memory] });
  }
  return groups;
}

/**
 * Chronological timeline of memories, grouped by month with a soft spine.
 * Expects memories already sorted newest-first.
 */
export function MemoryTimeline({ memories }: { memories: MovieMemory[] }) {
  const groups = groupByMonth(memories);
  let cardIndex = 0;

  return (
    <div className="space-y-5">
      {groups.map((group) => (
        <section key={group.label} className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-300/70" />
            <h4 className="text-xs font-medium uppercase tracking-[0.18em] text-white/40">
              {group.label}
            </h4>
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <div className="space-y-3 border-l border-white/10 pl-3">
            {group.memories.map((memory) => (
              <MemoryCard key={memory.id} memory={memory} index={cardIndex++} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
