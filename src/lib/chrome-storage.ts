/**
 * Promise-based, typed wrapper around `chrome.storage.local`.
 * Falls back to an in-memory map when the chrome API is unavailable
 * (e.g. unit tests, non-extension contexts).
 */

const memoryFallback = new Map<string, unknown>();

const hasChromeStorage =
  typeof chrome !== 'undefined' && !!chrome?.storage?.local;

export const storage = {
  async get<T>(key: string): Promise<T | undefined> {
    if (!hasChromeStorage) return memoryFallback.get(key) as T | undefined;
    const result = await chrome.storage.local.get(key);
    return result[key] as T | undefined;
  },

  async set<T>(key: string, value: T): Promise<void> {
    if (!hasChromeStorage) {
      memoryFallback.set(key, value);
      return;
    }
    await chrome.storage.local.set({ [key]: value });
  },

  async remove(key: string): Promise<void> {
    if (!hasChromeStorage) {
      memoryFallback.delete(key);
      return;
    }
    await chrome.storage.local.remove(key);
  },

  /** Subscribe to changes for a single key. Returns an unsubscribe function. */
  subscribe<T>(key: string, cb: (value: T | undefined) => void): () => void {
    if (!hasChromeStorage) return () => {};
    const listener = (
      changes: Record<string, chrome.storage.StorageChange>,
      area: string,
    ) => {
      if (area === 'local' && key in changes) {
        cb(changes[key]?.newValue as T | undefined);
      }
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  },
};
