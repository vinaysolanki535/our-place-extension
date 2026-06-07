import { AnimatePresence } from 'framer-motion';
import { useReactionsStore } from '@stores/useReactionsStore';
import { FloatingReaction } from './FloatingReaction';

/**
 * Full-panel, non-interactive layer that renders every in-flight reaction.
 * Mounted once at the layout root so emojis can float across the whole stage.
 */
export function ReactionsOverlay() {
  const items = useReactionsStore((s) => s.items);
  const remove = useReactionsStore((s) => s.remove);

  return (
    <div className="pointer-events-none absolute inset-0 z-40 overflow-hidden">
      <AnimatePresence>
        {items.map((reaction) => (
          <FloatingReaction
            key={reaction.id}
            reaction={reaction}
            onDone={remove}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
