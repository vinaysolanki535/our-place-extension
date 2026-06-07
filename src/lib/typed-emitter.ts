/**
 * A tiny, fully-typed event emitter. `Events` maps event name -> payload type.
 * Works in any context (no DOM/chrome dependency), so it backs both the
 * background managers and the typed message bus.
 */
export type EmitterListener<T> = (payload: T) => void;

export class TypedEmitter<Events extends Record<string, unknown>> {
  private readonly listeners = new Map<
    keyof Events,
    Set<EmitterListener<unknown>>
  >();

  /** Subscribe. Returns an unsubscribe function. */
  on<K extends keyof Events>(
    event: K,
    listener: EmitterListener<Events[K]>,
  ): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(listener as EmitterListener<unknown>);
    return () => {
      this.listeners.get(event)?.delete(listener as EmitterListener<unknown>);
    };
  }

  emit<K extends keyof Events>(event: K, payload: Events[K]): void {
    const set = this.listeners.get(event);
    if (!set) return;
    for (const listener of set) {
      (listener as EmitterListener<Events[K]>)(payload);
    }
  }

  clear(): void {
    this.listeners.clear();
  }
}
