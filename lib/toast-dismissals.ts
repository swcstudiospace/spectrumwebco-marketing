// Auto-dismiss timers for the toast stack, kept outside React so the timer
// rules are testable without a DOM. The component calls sync() with the ids
// it shows after every render and clearAll() on unmount. Because sync() arms
// a timer for any shown id that lacks one, a Strict Mode cleanup followed by
// setup re-arms retained toasts instead of leaving them on screen forever.

export type Clock = {
  set: (fn: () => void, ms: number) => number;
  clear: (handle: number) => void;
};

export type Dismissals = {
  sync: (ids: readonly number[]) => void;
  clearAll: () => void;
};

export function createDismissals(clock: Clock, ms: number, dismiss: (id: number) => void): Dismissals {
  const timers = new Map<number, number>();
  return {
    sync(ids) {
      const shown = new Set(ids);
      for (const [id, handle] of timers) {
        if (!shown.has(id)) {
          clock.clear(handle);
          timers.delete(id);
        }
      }
      for (const id of shown) {
        if (timers.has(id)) continue;
        timers.set(
          id,
          clock.set(() => {
            timers.delete(id);
            dismiss(id);
          }, ms),
        );
      }
    },
    clearAll() {
      for (const handle of timers.values()) clock.clear(handle);
      timers.clear();
    },
  };
}
