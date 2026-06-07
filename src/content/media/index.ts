import { resolveProvider } from './providers/registry';
import { MediaSession } from './core/MediaSession';
import { INJECTION_FLAG } from './core/constants';
import { createLogger } from '@lib/logger';

const log = createLogger('media');

/**
 * Streaming content-script entry point.
 *
 * Resolves the right {@link MediaProvider} for this host and starts a single
 * provider-agnostic {@link MediaSession}. Guards against double-injection.
 */
const win = window as unknown as Record<string, unknown>;

if (!win[INJECTION_FLAG]) {
  win[INJECTION_FLAG] = true;
  const provider = resolveProvider(location.hostname);
  if (provider) {
    new MediaSession(provider).start();
  } else {
    log.debug('no media provider for', location.hostname);
  }
}
