import { usePresenceStore } from '@stores/usePresenceStore';
import { describePartnerPresence } from '@lib/presence-language';
import type { PresenceActivity } from '@/types/presence';

export interface PartnerPresenceView {
  activity: PresenceActivity | null;
  /** Natural-language line, e.g. "Sarah paused for snacks 🍿". */
  line: string;
  isTyping: boolean;
  since: number | null;
}

/**
 * Derives the partner's presence as a ready-to-render, human sentence plus a
 * couple of UI flags. Reads from the presence store; a realtime source (or the
 * dev simulation) feeds it via `setPartnerActivity`.
 */
export function usePartnerPresence(): PartnerPresenceView {
  const partner = usePresenceStore((s) => s.partner);
  const presence = usePresenceStore((s) => s.partnerPresence);

  if (!presence) {
    return { activity: null, line: '', isTyping: false, since: null };
  }

  const name = partner?.name ?? 'Your partner';
  return {
    activity: presence.activity,
    line: describePartnerPresence(name, presence),
    isTyping: presence.activity === 'typing',
    since: presence.since,
  };
}
