import { PRESENCE_PHRASES } from '@constants/presence-phrases';
import type { PartnerPresence } from '@/types/presence';

/**
 * Turn a partner's presence into a natural, human sentence
 * (e.g. "Sarah paused for snacks 🍿"). The phrase is chosen deterministically
 * from the presence `seed`, so it stays stable until the activity changes.
 */
export function describePartnerPresence(
  name: string,
  presence: PartnerPresence,
): string {
  const variants = PRESENCE_PHRASES[presence.activity];
  const phrase = variants[presence.seed % variants.length] ?? variants[0] ?? '';
  return phrase.replace('{name}', name);
}
