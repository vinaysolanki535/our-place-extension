import { useCuddleStore } from '@stores/useCuddleStore';

/** Read + control Cuddle Mode. */
export function useCuddleMode() {
  const active = useCuddleStore((s) => s.active);
  const toggle = useCuddleStore((s) => s.toggle);
  const setActive = useCuddleStore((s) => s.setActive);
  return { active, toggle, setActive } as const;
}
