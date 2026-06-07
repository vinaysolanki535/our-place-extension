export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Return the first connected <video> matching the ordered selectors. Adapters
 * pass most-specific selectors first, with a generic `video` fallback.
 */
export function firstConnectedVideo(
  selectors: readonly string[],
): HTMLVideoElement | null {
  for (const selector of selectors) {
    const el = document.querySelector<HTMLVideoElement>(selector);
    if (el && el.tagName === 'VIDEO' && el.isConnected) return el;
  }
  return null;
}
