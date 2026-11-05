import { animate, onScroll, scrambleText, stagger, utils } from "animejs";
import { pad, qs, qsa } from "@/lib/motion/dom";
import { must } from "@/lib/must";

export function setupHud(root: HTMLElement, reduce: boolean) {
  const hud = qs(document, "[data-hud]");
  if (!hud) return () => {};
  const indexEl = qs(hud, "[data-hud-index]");
  const labelEl = qs(hud, "[data-hud-label]");
  const pctEl = qs(hud, "[data-hud-pct]");
  const ruler = qs(hud, "[data-hud-ruler]");
  const head = qs(hud, "[data-hud-head]");
  const ticks = qsa(hud, ".hud__tick");
  const chapters = qsa(root, "[data-chapter]");
  if (!chapters.length || !ruler || !head) return () => {};

  const names = chapters.map((c) => c.dataset.chapter ?? "");
  let current = -1;

  const setChapter = (index: number) => {
    if (index === current) return;
    current = index;
    if (indexEl) indexEl.textContent = `${pad(index + 1)}/${pad(chapters.length)}`;
    if (!labelEl) return;
    if (reduce) {
      labelEl.textContent = must(names[index], "chapter name");
      return;
    }
    animate(labelEl, {
      textContent: scrambleText({ text: names[index], chars: "lowercase", cursor: true }),
      duration: 480,
    });
  };

  let tops: number[] = [];
  let scrollY = window.scrollY;
  let half = window.innerHeight * 0.5;
  const onWindowScroll = () => {
    scrollY = window.scrollY;
  };
  window.addEventListener("scroll", onWindowScroll, { passive: true });
  const measure = () => {
    scrollY = window.scrollY;
    half = window.innerHeight * 0.5;
    tops = chapters.map((c) => c.getBoundingClientRect().top + scrollY);
  };
  measure();
  let pending = 0;
  const resized = new ResizeObserver(() => {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => {
      measure();
      locate();
    });
  });
  resized.observe(root);

  const locate = () => {
    const line = scrollY + half;
    let index = 0;
    for (const [n, top] of tops.entries()) if (top <= line) index = n;
    setChapter(index);
  };

  const width = ruler.clientWidth;
  utils.set(ticks, { opacity: 0.28 });

  const observer = onScroll({
    target: root,
    enter: "top top",
    leave: "bottom bottom",
    sync: reduce ? true : 0.7,
    onUpdate: (self) => {
      if (pctEl) pctEl.textContent = pad(Math.round(self.progress * 100), 3);
      locate();
    },
  });

  animate(head, { x: [0, width], ease: "linear", duration: 1000, autoplay: observer });
  animate(ticks, {
    opacity: [0.28, 1],
    duration: 40,
    ease: "linear",
    delay: stagger(20),
    autoplay: onScroll({ target: root, enter: "top top", leave: "bottom bottom", sync: reduce ? true : 0.7 }),
  });

  locate();
  if (pctEl) pctEl.textContent = "000";

  return () => {
    window.removeEventListener("scroll", onWindowScroll);
    resized.disconnect();
    cancelAnimationFrame(pending);
    current = -1;
  };
}
