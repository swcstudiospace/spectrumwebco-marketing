import { createTimeline, stagger, utils } from "animejs";
import { qs, qsa } from "@/lib/motion/dom";

export function setupHero(root: HTMLElement, reduce: boolean) {
  const title = qs(root, "[data-hero-title]");
  const items = qsa(root, "[data-hero-item]:not(.lede)");
  const lifts = qsa(root, "[data-core] .cube__lift");
  if (!title) return () => {};

  if (reduce) {
    utils.set(items, { opacity: 1 });
    return () => {};
  }

  lifts.forEach((el) => el.classList.remove("is-bobbing"));
  utils.set(items, { opacity: 0, y: 24 });
  utils.set(lifts, { y: -window.innerHeight * 0.6, opacity: 0 });

  const idle = () => {
    const middle = (lifts.length - 1) / 2;
    lifts.forEach((el, n) => {
      el.style.setProperty("--bob", `${Math.round(Math.abs(n - middle) * 90)}ms`);
      el.classList.add("is-bobbing");
    });
  };

  createTimeline({ defaults: { ease: "out(4)" } })
    .add(items, { opacity: 1, y: 0, duration: 900, delay: stagger(110) }, 320)
    .add(
      lifts,
      {
        y: 0,
        opacity: 1,
        duration: 1100,
        ease: "outBack(1.3)",
        delay: stagger(38, { from: "last" }),
        onComplete: idle,
      },
      200,
    );

  return () => lifts.forEach((el) => el.classList.remove("is-bobbing"));
}
