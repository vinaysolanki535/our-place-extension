import { YouTubeAdapter } from './YouTubeAdapter';
import { NetflixAdapter } from './NetflixAdapter';
import { PrimeAdapter } from './PrimeAdapter';
import { DisneyAdapter } from './DisneyAdapter';
import { HotstarAdapter } from './HotstarAdapter';
import type { MediaProvider } from './types';

/**
 * Registered providers, in priority order (first match wins). Adding a new
 * streaming site = add its adapter here (and its host to the manifest matches).
 */
export const PROVIDERS: readonly MediaProvider[] = [
  new YouTubeAdapter(),
  new NetflixAdapter(),
  new PrimeAdapter(),
  new DisneyAdapter(),
  new HotstarAdapter(),
];

/** Resolve the provider for a hostname, or null if none handles it. */
export function resolveProvider(
  host: string = location.hostname,
): MediaProvider | null {
  return PROVIDERS.find((provider) => provider.matches(host)) ?? null;
}
