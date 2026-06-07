import { useEffect, type PropsWithChildren } from 'react';
import { useTheme } from '@hooks/useTheme';
import { useAppStore } from '@stores/useAppStore';
import { createLogger } from '@lib/logger';

const log = createLogger('app-provider');

/**
 * Root provider for every React UI surface (side panel + popup).
 *
 * Owns app-wide bootstrap concerns: theming, readiness, and (later) auth/
 * realtime session wiring. Add context providers here as the app grows.
 */
export function AppProvider({ children }: PropsWithChildren) {
  useTheme();
  const setReady = useAppStore((s) => s.setReady);

  useEffect(() => {
    log.debug('AppProvider mounted');
    setReady(true);
    return () => setReady(false);
  }, [setReady]);

  return <>{children}</>;
}
