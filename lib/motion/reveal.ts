import { animate, onScroll, splitText, stagger, utils, type TextSplitter } from "animejs";
import { clamp, qsa } from "@/lib/motion/dom";

const SYNC = 0.45;
const OPACITY_FLOOR = 0.9; // owner decision 2026-11-01: reveal and scrub text never dims below this opacity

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

function passThrough(el: HTMLElement, vh: number, soft: boolean) {
  const h = el.offsetHeight;
  const range = vh + h;
  const inEnd = clamp((vh * 0.3) / range, 0.04, 0.45);
  const outStart = clamp((vh * 0.82 + h) / range, inEnd + 0.08, 0.97);
  const a = inEnd * 1000;
  const b = (outStart - inEnd) * 1000;
  const c = 1000 - a - b;
  animate(el, {
    opacity: [
      { from: OPACITY_FLOOR, to: 1, duration: a, ease: "out(2)" },
      { to: 1, duration: b, ease: "linear" },
      { to: OPACITY_FLOOR, duration: c, ease: "in(2)" },
    ],
    ...(soft
      ? {
          filter: [
            { from: "blur(8px)", to: "blur(0px)", duration: a, ease: "out(2)" },
            { to: "blur(0px)", duration: b, ease: "linear" },
            { to: "blur(6px)", duration: c, ease: "in(2)" },
          ],
        }
      : {}),
    y: [
      { from: 42, to: 0, duration: a, ease: "out(3)" },
      { to: 0, duration: b, ease: "linear" },
      { to: -30, duration: c, ease: "in(2)" },
    ],
    autoplay: onScroll({ target: el, enter: "bottom top", leave: "top bottom", sync: SYNC }),
  });
}

export function setupReveals(root: HTMLElement, reduce: boolean) {
  const splits: TextSplitter[] = [];
  const headings = qsa(root, "[data-split]");
  const blocks = [...qsa(root, "[data-reveal]"), ...qsa(root, "[data-prose] > *")];
  const outs = qsa(root, '[data-fx="out"]');

  if (reduce) {
    utils.set([...headings, ...blocks], { opacity: 1 });
    return () => {};
  }

  const vh = window.innerHeight;
  const soft = window.matchMedia("(min-width: 900px) and (pointer: fine)").matches;

  for (const heading of headings) {
    const split = splitText(heading, { words: { wrap: "clip" } });
    splits.push(split);
    utils.set(heading, { opacity: 1 });
    animate(split.words, {
      y: ["110%", "0%"],
      opacity: [OPACITY_FLOOR, 1],
      duration: 600,
      ease: "out(3)",
      delay: stagger(70),
      autoplay: onScroll({ target: heading, enter: "bottom top", leave: "bottom-=38% top", sync: SYNC }),
    });
    fadeOut(heading, soft);
  }

  for (const block of blocks) passThrough(block, vh, soft);
  for (const el of outs) fadeOut(el, soft);

  return () => {
    for (const split of splits) split.revert();
  };
}
