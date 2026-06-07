import { useRef, type PropsWithChildren } from 'react';
import { AmbientBackground } from './AmbientBackground';
import { ReactionsOverlay } from '../reactions/ReactionsOverlay';
import { FloatingCall } from '../call/FloatingCall';
import { CuddleMode } from '../cuddle/CuddleMode';
import { CuddleToggle } from '../cuddle/CuddleToggle';
import { MemoriesButton } from '../memories/MemoriesButton';
import { MemoriesView } from '../memories/MemoriesView';

/**
 * Root shell for the side panel. Owns the full-bleed cinematic stage and the
 * two app-level overlays (floating reactions + floating video) that need to be
 * anchored to the panel bounds.
 *
 * `children` is the scrollable content column (connection → room → reactions).
 */
export function AppLayout({ children }: PropsWithChildren) {
  const stageRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={stageRef}
      className="relative h-full w-full select-none overflow-hidden bg-[#130b1c] font-sans text-white/90 antialiased"
    >
      <AmbientBackground />

      {/* Content column */}
      <div className="relative z-10 flex h-full flex-col">{children}</div>

      {/* Cuddle Mode — warm intimate wash over the scene */}
      <CuddleMode />

      {/* Top controls — memories (left) and cuddle (right) */}
      <div className="absolute left-3 top-3 z-20">
        <MemoriesButton />
      </div>
      <div className="absolute right-3 top-3 z-20">
        <CuddleToggle />
      </div>

      {/* App-level overlays, bounded to the stage */}
      <FloatingCall constraintsRef={stageRef} />
      <ReactionsOverlay />

      {/* Movie Memories screen (slides up over everything) */}
      <MemoriesView />
    </div>
  );
}
