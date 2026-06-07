/* eslint-disable no-console -- this module is the sanctioned console wrapper */
import { config } from '@constants/config';

type Level = 'debug' | 'info' | 'warn' | 'error' | 'silent';

const ORDER: Record<Level, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
  silent: 100,
};

const threshold = ORDER[(config.logLevel as Level) ?? 'info'];

function should(level: Level): boolean {
  return ORDER[level] >= threshold;
}

/**
 * Tiny leveled logger with a tagged prefix. Prefer this over raw `console.*`
 * so log volume is controlled by VITE_LOG_LEVEL and output is consistent
 * across the background worker, content script, and UI surfaces.
 */
export function createLogger(scope: string) {
  const prefix = `[${scope}]`;
  return {
    debug: (...args: unknown[]) =>
      should('debug') && console.debug(prefix, ...args),
    info: (...args: unknown[]) =>
      should('info') && console.info(prefix, ...args),
    warn: (...args: unknown[]) =>
      should('warn') && console.warn(prefix, ...args),
    error: (...args: unknown[]) =>
      should('error') && console.error(prefix, ...args),
  };
}

export type Logger = ReturnType<typeof createLogger>;
