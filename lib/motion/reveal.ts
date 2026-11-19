import { animate, onScroll, splitText, stagger, utils, type TextSplitter } from "animejs";
import { clamp, qsa } from "@/lib/motion/dom";

const SYNC = 0.45;
const OPACITY_FLOOR = 0.9; // owner decision 2026-11-01: reveal and scrub text never dims below this opacity
const IN = 0.3; // viewport share a block travels past the fold before it is fully in
const TITLE_IN = IN * 0.8; // a title's words are all up within the first 80% of that window

function fadeOut(el: HTMLElement, soft: boolean) {
  animate(el, {
    opacity: [1, OPACITY_FLOOR],
    ...(soft ? { filter: ["blur(0px)", "blur(10px)"] } : {}),
    y: [0, -36],
    duration: 1000,
    ease: "in(2)",
    autoplay: onScroll({ target: el, enter: "top+=9% top", leave: "top bottom", sync: SYNC }),
  });
}

// A block's whole pass: it rises in over IN of the viewport, holds, and drifts out once its bottom is within 18% of
// the top. A split heading passes `enter: false` (its words rise on their own) and keeps only the exit, so a heading
// and the eyebrow above it leave on the same mapping: the upper one always starts first and the gap never closes.
// A block passes `rise: false` when the element below it does not rise as a block (see `risesOnEntry`): it fades in
// without the 42px rise, because a rising block would slide down across the static content under it.
// `trigger` is the element whose scroll pass drives the animation (see `revealTrigger`); the timing is sized to it.
function passThrough(el: HTMLElement, vh: number, soft: boolean, enter = true, rise = true, trigger: HTMLElement = el) {
  const h = trigger.offsetHeight;
  const range = vh + h;
  const inEnd = clamp((vh * IN) / range, 0.04, 0.45);
  const outStart = clamp((vh * 0.82 + h) / range, inEnd + 0.08, 0.97);
  const a = inEnd * 1000;
  const b = (outStart - inEnd) * 1000;
  const c = 1000 - a - b;
  animate(el, {
    opacity: [
      { from: enter ? OPACITY_FLOOR : 1, to: 1, duration: a, ease: "out(2)" },
      { to: 1, duration: b, ease: "linear" },
      { to: OPACITY_FLOOR, duration: c, ease: "in(2)" },
    ],
    ...(soft
      ? {
          filter: [
            { from: enter ? "blur(8px)" : "blur(0px)", to: "blur(0px)", duration: a, ease: "out(2)" },
            { to: "blur(0px)", duration: b, ease: "linear" },
            { to: "blur(6px)", duration: c, ease: "in(2)" },
          ],
        }
      : {}),
    y: [
      { from: enter && rise ? 42 : 0, to: 0, duration: a, ease: "out(3)" },
      { to: 0, duration: b, ease: "linear" },
      { to: -30, duration: c, ease: "in(2)" },
    ],
    autoplay: onScroll({ target: trigger, enter: "bottom top", leave: "top bottom", sync: SYNC }),
  });
}

/**
 * Title words rise from below their clip line: the recipe's 600 per word,
 * 70 stagger and out(3), laid on a timeline that spans the title's whole
 * pass like `passThrough` and finished once the title has travelled TITLE_IN
 * of the viewport. Sync smoothing closes a fixed share of each animation's
 * remaining progress per frame, so a title scrubbed over its own short range
 * (clamped at 1 after a fast scroll) crawls home while the body below crosses
 * its in-window in a few frames. On the same full-pass mapping the title
 * never travels less than the blocks below it, so it is fully up first.
 */
function riseWords(heading: HTMLElement, words: HTMLElement[], vh: number) {
  const range = vh + heading.offsetHeight;
  const scale = (((vh * TITLE_IN) / range) * 1000) / (600 + 70 * (words.length - 1));
  const rise = 600 * scale;
  const step = 70 * scale;
  const hold = 1000 - rise - step * (words.length - 1);
  animate(words, {
    y: [
      // 130%: the word starts wholly below its clip box, which reaches 0.18em under the line (globals.css).
      { from: "130%", to: "0%", duration: rise, ease: "out(3)" },
      { to: "0%", duration: hold, ease: "linear" },
    ],
    opacity: [
      { from: OPACITY_FLOOR, to: 1, duration: rise, ease: "out(3)" },
      { to: 1, duration: hold, ease: "linear" },
    ],
    delay: stagger(step),
    autoplay: onScroll({ target: heading, enter: "bottom top", leave: "top bottom", sync: SYNC }),
  });
}

const HEADINGS = "[data-split]";
const BLOCKS = "[data-reveal], [data-prose] > *";
const OUTS = '[data-fx="out"]';
const EYEBROW = ".eyebrow";

type Sibling = Pick<Element, "matches"> & { readonly nextElementSibling: Sibling | null };

/**
 * Whether a reveal block takes the 42px entry rise. It rises when nothing follows it in its container, or when the
 * element after it is a reveal block that rises too, so the two travel together. Anything else below it (a split
 * heading, whose words rise inside their own clip lines, or content that is not a reveal block, such as a list or a
 * card grid) stays put while the block moves, so a rising block would slide down across it: it fades in place.
 */
export function risesOnEntry(block: Sibling): boolean {
  for (let next = block.nextElementSibling; next; next = next.nextElementSibling) {
    if (!next.matches(BLOCKS)) return false;
  }
  return true;
}

/**
 * The element whose scroll pass drives a block's reveal. An eyebrow and the rising block it labels are one unit: the
 * eyebrow follows that block's trigger for entry and exit, so the two move by the same amount on every frame and the
 * gap between them stays constant. On separate triggers the eyebrow, only its own height ahead, could fall behind the
 * block under it and slide beneath it. Every other block is its own trigger.
 */
export function revealTrigger<T extends Sibling>(block: T): T {
  const next = block.nextElementSibling;
  return next && block.matches(EYEBROW) && risesOnEntry(block) ? (next as T) : block;
}

// Each root itself plus its descendants, minus elements an earlier call already bound.
function unbound(roots: Element[], selector: string, bound: WeakSet<Element>) {
  const found: HTMLElement[] = [];
  for (const root of roots) {
    for (const el of [...(root.matches(selector) ? [root as HTMLElement] : []), ...qsa(root, selector)]) {
      if (bound.has(el)) continue;
      bound.add(el);
      found.push(el);
    }
  }
  return found;
}

/**
 * Page reveals that can grow: `add` binds the reveal targets inside the given
 * roots (and the roots themselves) and skips anything already bound, so
 * content appended later (a listing feed's windows) fades like
 * server-rendered content without double-binding it. `revert` undoes the
 * text splits; the scroll animations belong to the motion scope.
 * Known limitation: below ~2 fps anime's scroll ticker sleeps between frames, so a reveal can rest part-way in until
 * the next scroll (pre-existing; a settler was tried on 2026-11-18 and removed after it starved the main thread on a
 * slow renderer).
 */
export function createReveals(reduce: boolean) {
  const bound = new WeakSet<Element>();
  const splits: TextSplitter[] = [];
  const vh = window.innerHeight;
  const soft = window.matchMedia("(min-width: 900px) and (pointer: fine)").matches;

  const add = (roots: Element[]) => {
    const headings = unbound(roots, HEADINGS, bound);
    const blocks = unbound(roots, BLOCKS, bound);
    const outs = unbound(roots, OUTS, bound);

    if (reduce) {
      if (headings.length || blocks.length) utils.set([...headings, ...blocks], { opacity: 1 });
      return;
    }

    for (const heading of headings) {
      const split = splitText(heading, { words: { wrap: "clip" } });
      splits.push(split);
      utils.set(heading, { opacity: 1 });
      riseWords(heading, split.words, vh);
      passThrough(heading, vh, soft, false);
    }

    for (const block of blocks) passThrough(block, vh, soft, true, risesOnEntry(block), revealTrigger(block));
    for (const el of outs) fadeOut(el, soft);
  };

  const revert = () => {
    for (const split of splits) split.revert();
  };

  return { add, revert };
}
