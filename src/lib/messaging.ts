import type { RuntimeMessage, RuntimeResponse } from '@/types/messages';

/**
 * Typed `chrome.runtime.sendMessage` wrapper. Resolves with the standard
 * `RuntimeResponse` envelope and never rejects on lastError — it surfaces
 * the failure through `ok: false` instead.
 */
export async function sendMessage<T = unknown>(
  message: RuntimeMessage,
): Promise<RuntimeResponse<T>> {
  try {
    const response = (await chrome.runtime.sendMessage(
      message,
    )) as RuntimeResponse<T>;
    if (chrome.runtime.lastError) {
      return { ok: false, error: chrome.runtime.lastError.message };
    }
    return response ?? { ok: false, error: 'No response' };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
