import { AnimatePresence, motion } from 'framer-motion';
import { IconButton, CloseIcon } from '@/components/ui';
import { useMemories } from '@hooks/useMemories';
import { useMemoriesView } from '@stores/useMemoriesView';
import { SPRING_SOFT } from '@constants/motion';
import { CoupleHistory } from './CoupleHistory';
import { MemoryTimeline } from './MemoryTimeline';

/**
 * The Movie Memories screen — slides up over the room. Shows the couple history
 * header and the memory timeline, or a gentle empty state.
 */
export function MemoriesView() {
  const open = useMemoriesView((s) => s.open);
  const close = useMemoriesView((s) => s.close);
  const { memories, history } = useMemories();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="absolute inset-0 z-50 flex flex-col bg-[#130b1c]/95 backdrop-blur-xl"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={SPRING_SOFT}
        >
          {/* Header */}
          <header className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div>
              <h1 className="font-serif text-lg font-medium tracking-tight text-white">
                Movie Memories
              </h1>
              <p className="text-xs text-white/45">the nights you shared</p>
            </div>
            <IconButton
              onClick={close}
              aria-label="Close memories"
              className="h-9 w-9 bg-white/[0.06]"
            >
              <CloseIcon width={18} height={18} />
            </IconButton>
          </header>

          {/* Body */}
          <div className="flex-1 space-y-5 overflow-y-auto p-4">
            {memories.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-white/50">
                <span className="text-3xl">🍿</span>
                <p className="text-sm">Your first memory is waiting.</p>
                <p className="text-xs text-white/35">
                  Watch something together and it&apos;ll live here.
                </p>
              </div>
            ) : (
              <>
                <CoupleHistory history={history} />
                <MemoryTimeline memories={memories} />
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
