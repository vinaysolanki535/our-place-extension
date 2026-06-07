import type { CoupleHistory, MovieMemory } from '@/types/memory';

/** "2h 49m" / "49m" / "2h". */
export function formatWatchTime(ms: number): string {
  const totalMin = Math.max(1, Math.round(ms / 60000));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h}h`;
  return `${m}m`;
}

/** Coarser total for the couple-history header. */
export function formatTotalTime(ms: number): string {
  const h = Math.floor(ms / 3600000);
  if (h >= 1) return `${h}h`;
  return `${Math.max(1, Math.round(ms / 60000))}m`;
}

const dateFmt = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});
const monthFmt = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
});

export function formatDate(ts: number): string {
  return dateFmt.format(new Date(ts));
}
export function formatMonth(ts: number): string {
  return monthFmt.format(new Date(ts));
}

function hash(str: string): number {
  let h = 0;
  for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

/** Stable hue for a movie's poster gradient. */
export function accentHue(title: string): number {
  return hash(title) % 360;
}

type Template = (title: string, dur: string, partner: string) => string;

const BASE: Template[] = [
  (t, d) => `You watched ${t} together for ${d} ❤️`,
  (t, d) => `${d} of ${t}, side by side 🍿`,
  (t, d) => `${t}, just the two of you · ${d} 🌙`,
];
const WITH_PARTNER: Template[] = [
  ...BASE,
  (t, d, p) => `You and ${p} shared ${t} — ${d} ✨`,
];

/**
 * Turn a memory into a warm, human recap line, e.g.
 * "You watched Interstellar together for 2h 49m ❤️". Deterministic per memory.
 */
export function recapLine(memory: MovieMemory, partnerName?: string): string {
  const dur = formatWatchTime(memory.durationMs);
  const name = memory.partnerName ?? partnerName;
  const list = name ? WITH_PARTNER : BASE;
  const template = list[hash(memory.id) % list.length] ?? list[0]!;
  return template(memory.title, dur, name ?? 'your love');
}

export function summarizeHistory(items: MovieMemory[]): CoupleHistory {
  const count = items.length;
  const totalMs = items.reduce((acc, m) => acc + m.durationMs, 0);
  const totalReactions = items.reduce((acc, m) => acc + m.reactionCount, 0);
  const since = count ? Math.min(...items.map((m) => m.watchedAt)) : null;
  return { count, totalMs, totalReactions, since };
}
