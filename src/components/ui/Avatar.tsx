import { cn } from '@lib/cn';
import type { Presence } from '@/types/presence';

interface AvatarProps {
  name: string;
  src?: string;
  /** Pixel diameter. */
  size?: number;
  presence?: Presence;
  className?: string;
}

/** Warm glow color per presence, layered as an outer box-shadow. */
const GLOW: Record<Presence, string> = {
  'in-room': 'shadow-[0_0_44px_-4px_rgba(251,113,133,0.7)]',
  online: 'shadow-[0_0_34px_-6px_rgba(52,211,153,0.6)]',
  away: 'shadow-[0_0_28px_-8px_rgba(251,191,36,0.5)]',
  offline: 'shadow-none',
};

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((w) => w[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

/** Stable hue derived from the name, for a pleasant gradient fallback. */
function hue(name: string): number {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}

/**
 * Circular avatar with a presence-tinted glow. Falls back to initials over a
 * name-derived warm gradient when no image is provided.
 */
export function Avatar({
  name,
  src,
  size = 72,
  presence = 'offline',
  className,
}: AvatarProps) {
  const h = hue(name);
  return (
    <div
      className={cn(
        'relative grid shrink-0 place-items-center overflow-hidden rounded-full',
        'border border-white/20',
        GLOW[presence],
        className,
      )}
      style={{ width: size, height: size }}
    >
      {src ? (
        <img
          src={src}
          alt={name}
          className="h-full w-full object-cover"
          draggable={false}
        />
      ) : (
        <span
          className="flex h-full w-full items-center justify-center font-semibold text-white/90"
          style={{
            fontSize: size * 0.36,
            backgroundImage: `linear-gradient(140deg, hsl(${h} 75% 62%), hsl(${(h + 40) % 360} 70% 48%))`,
          }}
        >
          {initials(name)}
        </span>
      )}
    </div>
  );
}
