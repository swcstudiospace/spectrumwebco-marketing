import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const engine = vi.hoisted(() => ({
  paused: false,
  pause() {
    this.paused = true;
  },
  resume() {
    this.paused = false;
  },
}));
vi.mock("animejs", () => ({ engine }));

import { setupIdle, wake } from "./idle";

let now = 0;
let check: () => void = () => {};
const toggle = vi.fn();

beforeEach(() => {
  now = 0;
  engine.paused = false;
  toggle.mockClear();
  vi.spyOn(performance, "now").mockImplementation(() => now);
  vi.stubGlobal("window", {
    setInterval: (fn: () => void) => {
      check = fn;
      return 1;
    },
    clearInterval: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
  });
  vi.stubGlobal("document", { hidden: false, documentElement: { classList: { toggle } }, addEventListener: () => {}, removeEventListener: () => {} });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("wake", () => {
  it("resumes a sleeping engine and holds sleep until released", () => {
    const stop = setupIdle();
    now = 7000;
    check();
    expect(engine.paused).toBe(true);

    const release = wake();
    expect(engine.paused).toBe(false);
    expect(toggle).toHaveBeenLastCalledWith("is-paused", false);

    // However long the held motion takes, the page stays awake.
    now = 60000;
    check();
    expect(engine.paused).toBe(false);

    // Release restarts the idle clock, so the next sleep waits a full idle period from there.
    release();
    release();
    now = 65000;
    check();
    expect(engine.paused).toBe(false);
    now = 66000;
    check();
    expect(engine.paused).toBe(true);
    stop();
  });

  it("does nothing once idle is torn down", () => {
    setupIdle()();
    engine.paused = true;
    wake()();
    expect(engine.paused).toBe(true);
  });
});
