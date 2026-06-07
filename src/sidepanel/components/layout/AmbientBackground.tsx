import { motion } from 'framer-motion';

/**
 * The cinematic backdrop: a warm dusk gradient with slow-drifting light blooms,
 * a bottom vignette, and a faint film grain. Purely decorative — it never
 * intercepts pointer events.
 */

// Compact film-grain texture (feTurbulence) as an inline data URI.
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

interface BlobProps {
  className: string;
  animate: { x: number[]; y: number[]; scale: number[] };
  duration: number;
}

function Blob({ className, animate, duration }: BlobProps) {
  return (
    <motion.div
      className={className}
      animate={animate}
      transition={{ duration, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
}

export function AmbientBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Base dusk gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(125%_80%_at_50%_-10%,#43203f_0%,#241333_42%,#130b1c_100%)]" />

      {/* Drifting warm light blooms */}
      <Blob
        className="absolute -left-20 top-[-8%] h-72 w-72 rounded-full bg-rose-500/30 blur-[90px]"
        animate={{
          x: [0, 34, -12, 0],
          y: [0, 26, 48, 0],
          scale: [1, 1.18, 1.05, 1],
        }}
        duration={19}
      />
      <Blob
        className="absolute -right-16 top-1/3 h-72 w-72 rounded-full bg-amber-400/25 blur-[90px]"
        animate={{
          x: [0, -28, 10, 0],
          y: [0, -20, 24, 0],
          scale: [1, 1.12, 0.96, 1],
        }}
        duration={23}
      />
      <Blob
        className="absolute -bottom-24 left-1/4 h-80 w-80 rounded-full bg-fuchsia-600/25 blur-[100px]"
        animate={{
          x: [0, 20, -18, 0],
          y: [0, -16, 8, 0],
          scale: [1, 1.1, 1.04, 1],
        }}
        duration={27}
      />

      {/* Bottom vignette to anchor the reaction bar */}
      <div className="absolute inset-0 bg-[radial-gradient(110%_90%_at_50%_120%,rgba(0,0,0,0.6),transparent_55%)]" />

      {/* Film grain */}
      <div
        className="absolute inset-0 opacity-[0.05] mix-blend-soft-light"
        style={{ backgroundImage: GRAIN }}
      />
    </div>
  );
}
