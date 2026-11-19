import { afterEach, describe, expect, it, vi } from "vitest";

type Call = { el: unknown; params: { autoplay: { target: unknown }; y: { from?: number; duration: number }[]; opacity: { duration: number }[] } };
const anime = vi.hoisted(() => ({ calls: [] as Call[] }));
vi.mock("animejs", () => ({
  animate: (el: unknown, params: Call["params"]) => anime.calls.push({ el, params }),
  onScroll: (options: unknown) => options,
  splitText: () => ({ words: [], revert() {} }),
  stagger: () => 0,
  utils: { set() {} },
}));

import { createReveals, revealTrigger, risesOnEntry } from "./reveal";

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
    vi.stubGlobal("window", { innerHeight: 700, matchMedia: () => ({ matches: false }) });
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
