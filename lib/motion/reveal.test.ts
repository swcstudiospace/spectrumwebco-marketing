import { afterEach, describe, expect, it, vi } from "vitest";

type Call = { el: unknown; params: { autoplay: { target: unknown }; y: { from?: number; duration: number }[]; opacity: { duration: number }[] } };
const anime = vi.hoisted(() => ({ calls: [] as Call[] }));
vi.mock("animejs", () => ({
  animate: (el: unknown, params: Call["params"]) => anime.calls.push({ el, params }),
  onScroll: (options: unknown) => options,
  splitText: () => ({ words: [], revert() {} }),
  stagger: () => 0,
  utils: { set() {} },
  engine: { paused: false, pause() {}, resume() {} },
}));

import { createReveals, createSettler, revealTrigger, risesOnEntry } from "./reveal";

// A container's children in order, linked as element siblings. Each spec is the selector the child matches, optionally
// followed by "|" and one class selector it also matches.
type Node = { kind: string; cls: string; offsetHeight: number; nextElementSibling: Node | null; matches: (selector: string) => boolean };

function row(...kinds: string[]): Node[] {
  const nodes: Node[] = kinds.map((spec, i) => {
    const [kind, cls = ""] = spec.split("|");
    return {
      kind,
      cls,
      offsetHeight: 20 + i * 100,
      nextElementSibling: null,
      matches: (selector) => selector.split(",").some((s) => s.trim() === kind || (cls !== "" && s.trim() === cls)),
    };
  });
  nodes.forEach((node, i) => (node.nextElementSibling = nodes[i + 1] ?? null));
  return nodes;
}

const REVEAL = "[data-reveal]";
const SPLIT = "[data-split]";
const PROSE_CHILD = "[data-prose] > *";
const EYEBROW = `${REVEAL}|.eyebrow`;

describe("risesOnEntry", () => {
  it("lets the last block in its container rise", () => {
    const [lede] = row(REVEAL);
    expect(risesOnEntry(lede)).toBe(true);
  });

  it("keeps an eyebrow above a split heading in place", () => {
    const [eyebrow] = row(EYEBROW, SPLIT, REVEAL);
    expect(risesOnEntry(eyebrow)).toBe(false);
  });

  it("keeps an eyebrow above content that is not a reveal block in place", () => {
    // Home FAQ pages 2 and 3: the eyebrow sits directly on the static FAQ list.
    const [eyebrow] = row(EYEBROW, "ul.faq-list");
    expect(risesOnEntry(eyebrow)).toBe(false);
  });

  it("lets an eyebrow rise with the reveal block it introduces when that block rises", () => {
    const [eyebrow, card] = row(EYEBROW, REVEAL);
    expect(risesOnEntry(eyebrow)).toBe(true);
    expect(risesOnEntry(card)).toBe(true);
  });

  it("keeps a chain of blocks in place when the block it introduces sits on static content", () => {
    const [eyebrow, card, list] = row(EYEBROW, REVEAL, "div.tool-links");
    expect(risesOnEntry(eyebrow)).toBe(false);
    expect(risesOnEntry(card)).toBe(false);
    expect(risesOnEntry(list)).toBe(true);
  });

  it("lets prose children rise together", () => {
    const [first, second] = row(PROSE_CHILD, PROSE_CHILD, PROSE_CHILD);
    expect(risesOnEntry(first)).toBe(true);
    expect(risesOnEntry(second)).toBe(true);
  });
});

describe("revealTrigger", () => {
  it("binds an eyebrow to the rising block it labels", () => {
    const [eyebrow, card] = row(EYEBROW, REVEAL);
    expect(revealTrigger(eyebrow)).toBe(card);
    expect(revealTrigger(card)).toBe(card);
  });

  it("leaves an eyebrow on its own trigger when the element below it does not rise", () => {
    for (const below of [SPLIT, "ul.faq-list"]) {
      const [eyebrow] = row(EYEBROW, below);
      expect(revealTrigger(eyebrow)).toBe(eyebrow);
    }
    const [last] = row(EYEBROW);
    expect(revealTrigger(last)).toBe(last);
  });

  it("keeps every other block on its own trigger", () => {
    const [lede] = row(REVEAL, REVEAL);
    expect(revealTrigger(lede)).toBe(lede);
  });
});

describe("createReveals", () => {
  afterEach(() => {
    anime.calls.length = 0;
    vi.unstubAllGlobals();
  });

  it("drives a bound eyebrow and its block from one trigger with the same timing", () => {
    vi.stubGlobal("window", {
      innerHeight: 700,
      matchMedia: () => ({ matches: false }),
      addEventListener() {},
      removeEventListener() {},
      requestAnimationFrame: () => 1,
      cancelAnimationFrame() {},
    });
    const [eyebrow, card] = row(EYEBROW, REVEAL);
    const root = {
      matches: () => false,
      querySelectorAll: (selector: string) => [eyebrow, card].filter((n) => n.matches(selector)),
    };
    createReveals(false).add([root as unknown as Element]);

    const byEl = new Map(anime.calls.map((c) => [c.el, c.params]));
    const own = byEl.get(eyebrow)!;
    const block = byEl.get(card)!;
    expect(own.autoplay.target).toBe(card);
    expect(block.autoplay.target).toBe(card);
    // Same keyframes, so the two move by the same amount on every frame.
    expect(own.y).toEqual(block.y);
    expect(own.opacity).toEqual(block.opacity);
    expect(own.y[0].from).toBe(42);
  });
});

// anime 4.5's scroll container, reduced to what decides whether a smoothed reveal moves on a frame: a scroll event wakes
// it for 500 ms, each frame that moves a synced animation renews the window, and a frame that arrives after the window
// has lapsed pauses the scroll ticker before it steps anything. A step closes 0.0955 of the remaining distance (sync 0.45)
// and rounds to 6 decimals, as in dist/modules/events/scroll.js.
function slowPage(frameGap: number, settle: boolean) {
  const WAKE = 500;
  let now = 0;
  const container = { wakeUntil: WAKE, scrollTicker: { paused: false } };
  const step = () => {
    const lp = reveal.linked.progress;
    const p = Math.round((lp + (reveal.progress - lp) * 0.0955) * 1e6) / 1e6;
    if (p !== lp) {
      container.wakeUntil = now + WAKE;
      container.scrollTicker.paused = false;
    }
    reveal.linked.progress = p;
  };
  let settlerSteps = 0;
  // A heading whose scroll target is half-way through its pass, entered by the scroll at t = 0. It has never been stepped,
  // so anime's own in-view flag would still be unset.
  const reveal = {
    progress: 0.5,
    linked: { progress: 0 },
    container,
    handleScroll() {
      settlerSteps++;
      step();
    },
  };
  const frames: (() => void)[] = [];
  let holds = 0;
  let releases = 0;
  const settler = createSettler(
    [reveal],
    (fn) => frames.push(fn),
    () => {},
    () => {
      holds++;
      return () => releases++;
    },
    () => now,
  );
  if (settle) settler.kick();
  let arrivedAt = -1;
  for (let i = 0; i < 400; i++) {
    now += frameGap;
    // The engine tick: the lapsed wake window pauses the ticker first, then a running ticker steps the reveal.
    if (now > container.wakeUntil) container.scrollTicker.paused = true;
    if (!container.scrollTicker.paused) step();
    for (const fn of frames.splice(0)) fn();
    if (arrivedAt < 0 && Math.abs(reveal.linked.progress - reveal.progress) < 1e-4) arrivedAt = i + 1;
  }
  return { progress: reveal.linked.progress, arrivedAt, settlerSteps, holds, releases, pending: frames.length };
}

describe("createSettler", () => {
  it("shows that anime alone leaves a reveal part-way in when frames are more than 500 ms apart", () => {
    expect(slowPage(750, false).progress).toBeLessThan(0.1);
  });

  it("brings the reveal to its scroll target within a few frames on a device drawing under two frames a second", () => {
    const run = slowPage(750, true);
    expect(run.progress).toBeCloseTo(0.5, 3);
    expect(run.settlerSteps).toBeGreaterThan(0);
    // Each late frame catches up on the steps a 60 fps frame rate would have taken, so it arrives in a few frames.
    expect(run.arrivedAt).toBeGreaterThan(0);
    expect(run.arrivedAt).toBeLessThanOrEqual(3);
    // It held the engine awake once, let go on arrival and scheduled no further frames.
    expect(run.holds).toBe(1);
    expect(run.releases).toBe(1);
    expect(run.pending).toBe(0);
  });

  it("always terminates: a reveal that never reaches its target is let go after the give-up window", () => {
    let now = 0;
    let calls = 0;
    const stuck = { progress: 0.5, linked: { progress: 0 }, container: { scrollTicker: { paused: true } }, handleScroll: () => calls++ };
    const frames: (() => void)[] = [];
    let releases = 0;
    createSettler([stuck], (fn) => frames.push(fn), () => {}, () => () => releases++, () => now).kick();
    let ran = 0;
    while (frames.length && ran < 10_000) {
      now += 16;
      ran++;
      for (const fn of frames.splice(0)) fn();
    }
    expect(frames).toHaveLength(0);
    expect(now).toBeLessThanOrEqual(4016);
    expect(releases).toBe(1);
    expect(calls).toBeGreaterThan(0);
  });

  it("never steps a reveal itself while anime keeps the window open", () => {
    const run = slowPage(16, true);
    expect(run.progress).toBeCloseTo(0.5, 3);
    expect(run.settlerSteps).toBe(0);
    expect(run.pending).toBe(0);
  });

  it("skips reveals that are out of view or already at their target", () => {
    let calls = 0;
    const container = { scrollTicker: { paused: true } };
    const observers = [
      // Before its enter point, past its leave point, and in view but arrived.
      { progress: 0, linked: { progress: 0.3 }, container, handleScroll: () => calls++ },
      { progress: 1, linked: { progress: 0.7 }, container, handleScroll: () => calls++ },
      { progress: 0.5, linked: { progress: 0.5 }, container, handleScroll: () => calls++ },
    ];
    const frames: (() => void)[] = [];
    const hold = vi.fn(() => () => {});
    createSettler(observers, (fn) => frames.push(fn), () => {}, hold).kick();
    for (const fn of frames.splice(0)) fn();
    expect(calls).toBe(0);
    expect(hold).not.toHaveBeenCalled();
    expect(frames).toHaveLength(0);
  });
});
