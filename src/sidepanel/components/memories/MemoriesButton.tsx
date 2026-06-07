import { motion } from 'framer-motion';
import { FilmIcon } from '@/components/ui';
import { useMemoriesView } from '@stores/useMemoriesView';

/** Opens the Movie Memories screen. */
export function MemoriesButton() {
  const toggle = useMemoriesView((s) => s.toggle);

  return (
    <motion.button
      type="button"
      onClick={toggle}
      aria-label="Open movie memories"
      title="Movie memories"
      whileTap={{ scale: 0.9 }}
      whileHover={{ scale: 1.06 }}
      className="pointer-events-auto grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.06] text-white/55 backdrop-blur-xl transition-colors hover:text-white/80"
    >
      <FilmIcon width={16} height={16} />
    </motion.button>
  );
}
