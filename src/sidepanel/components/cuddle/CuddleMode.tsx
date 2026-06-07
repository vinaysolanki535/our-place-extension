import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { HeartIcon } from '@/components/ui';
import { useCuddleStore } from '@stores/useCuddleStore';

/** A few slow-rising embers — deterministic so they don't reshuffle. */
const EMBERS = [
  { x: 22, duration: 9, delay: 0 },
  { x: 38, duration: 11, delay: 2.4 },
  { x: 54, duration: 10, delay: 1.2 },
  { x: 68, duration: 12, delay: 3.6 },
  { x: 80, duration: 9.5, delay: 0.8 },
];

/**
 * Cuddle Mode: a warm, dim, intimate wash over the whole panel.
 *
 * Layers (all pointer-events-none, blended as *light* rather than a curtain so
 * faces stay readable):
 *  - a soft-light warm tone over the scene (shared lighting)
 *  - a blurred vertical beam linking the partner (top) and you (bottom)
 *  - drifting amber/rose blooms
 *  - a heartbeat-rhythm glow behind the partner, with a faint heart silhouette
 *  - slow embers + a cozy vignette
 *
 * Restraint is the point — low opacities, slow timings, no literal sparkle.
 */
export function CuddleMode() {
  const active = useCuddleStore((s) => s.active);
  const reduce = useReducedMotion();

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key="cuddle"
          className="pointer-events-none absolute inset-0 z-[15] overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        >
          {/* Shared warm tone over everything */}
          <motion.div
            className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_32%,rgba(251,146,60,0.5),rgba(244,63,94,0.26)_45%,transparent_80%)] mix-blend-soft-light"
            animate={reduce ? {} : { opacity: [0.7, 0.92, 0.7] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* Shared light beam — links the two of you, top to bottom */}
          <div className="absolute left-1/2 top-0 h-full w-2/3 -translate-x-1/2 bg-[linear-gradient(to_bottom,rgba(251,191,36,0.12),rgba(251,113,133,0.1)_50%,rgba(251,191,36,0.12))] mix-blend-screen blur-3xl" />

          {/* Drifting warm blooms */}
          <motion.div
            className="absolute -left-10 top-12 h-56 w-56 rounded-full bg-amber-400/20 mix-blend-screen blur-[80px]"
            animate={reduce ? {} : { x: [0, 20, 0], y: [0, 16, 0] }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute -right-8 bottom-20 h-56 w-56 rounded-full bg-rose-500/20 mix-blend-screen blur-[80px]"
            animate={reduce ? {} : { x: [0, -18, 0], y: [0, -12, 0] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* Heart pulse — heartbeat rhythm behind the partner */}
          <motion.div
            className="absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2"
            animate={
              reduce
                ? { scale: 1, opacity: 0.5 }
                : {
                    scale: [1, 1.07, 1.0, 1.06, 1],
                    opacity: [0.45, 0.72, 0.52, 0.7, 0.45],
                  }
            }
            transition={
              reduce
                ? {}
                : {
                    duration: 3.6,
                    times: [0, 0.12, 0.22, 0.34, 1],
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }
            }
          >
            <div className="h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(251,113,133,0.55),transparent_65%)] blur-2xl" />
            <HeartIcon
              className="absolute inset-0 m-auto text-rose-400/10 blur-[2px]"
              width={120}
              height={120}
            />
          </motion.div>

          {/* Embers */}
          {!reduce &&
            EMBERS.map((ember, i) => (
              <motion.span
                key={i}
                className="absolute h-1 w-1 rounded-full bg-amber-200/40 blur-[1px]"
                style={{ left: `${ember.x}%`, bottom: '8%' }}
                animate={{ y: [0, -170], opacity: [0, 0.6, 0] }}
                transition={{
                  duration: ember.duration,
                  delay: ember.delay,
                  repeat: Infinity,
                  ease: 'easeOut',
                }}
              />
            ))}

          {/* Cozy vignette */}
          <div className="absolute inset-0 bg-[radial-gradient(110%_100%_at_50%_45%,transparent_55%,rgba(18,8,22,0.55))]" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
