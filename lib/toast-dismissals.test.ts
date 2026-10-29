import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDismissals, type Clock } from "./toast-dismissals";

const clock: Clock = {
  set: (fn, ms) => setTimeout(fn, ms) as unknown as number,
  clear: (handle) => clearTimeout(handle as unknown as ReturnType<typeof setTimeout>),
};

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("toast dismissals", () => {
  it("dismisses each shown toast once after the delay", () => {
    const dismiss = vi.fn();
    const d = createDismissals(clock, 4000, dismiss);
    d.sync([1, 2]);
    d.sync([1, 2]);
    vi.advanceTimersByTime(3999);
    expect(dismiss).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(dismiss.mock.calls).toEqual([[1], [2]]);
  });

  it("re-arms toasts kept across a Strict Mode cleanup and setup", () => {
    // A toast queued before the lazy chunk mounted is drained on the first
    // setup. Strict Mode then runs cleanup (clearAll) and setup again with
    // the same items still on screen; they must still auto-dismiss.
    const dismiss = vi.fn();
    const d = createDismissals(clock, 4000, dismiss);
    d.sync([7]);
    d.clearAll();
    d.sync([7]);
    vi.advanceTimersByTime(4000);
    expect(dismiss.mock.calls).toEqual([[7]]);
  });

  it("drops the timer of a toast closed by hand", () => {
    const dismiss = vi.fn();
    const d = createDismissals(clock, 4000, dismiss);
    d.sync([1, 2]);
    d.sync([2]);
    vi.advanceTimersByTime(4000);
    expect(dismiss.mock.calls).toEqual([[2]]);
  });

  it("fires nothing after unmount", () => {
    const dismiss = vi.fn();
    const d = createDismissals(clock, 4000, dismiss);
    d.sync([1]);
    d.clearAll();
    vi.advanceTimersByTime(10_000);
    expect(dismiss).not.toHaveBeenCalled();
  });
});
