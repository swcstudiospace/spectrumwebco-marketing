import { createDetent, DETENT, mergeStops, type Stop } from "@/lib/motion/detent";
import { clamp, qs, qsa } from "@/lib/motion/dom";

const FOCUS = 0.5;
const EDGE = 28;
const NARROW = 1200;
const LINE = 40;

function headerHeight() {
  const el = document.querySelector<HTMLElement>("[data-header]");
  return el ? el.getBoundingClientRect().height : 64;
}

export function measureStops(spine: HTMLElement): Stop[] {
  const vh = window.innerHeight;
  const head = headerHeight();
  const room = vh - head;
  const narrow = window.innerWidth < NARROW;
  const max = Math.max(0, document.documentElement.scrollHeight - vh);
  const stops: Stop[] = [];
  for (const chapter of qsa(spine, ".spine__chapters > [data-scene]")) {
    if (chapter.classList.contains("chapter--hero") || chapter.classList.contains("chapter--outro")) continue;
    const inner = qs(chapter, ".chapter__inner");
    if (!inner) continue;
    const r = inner.getBoundingClientRect();
    if (!r.height) continue;
    const top = r.top + window.scrollY;
    if (r.height <= room - EDGE * 2) {
      const y = narrow ? top + r.height - (vh - EDGE) : top + r.height / 2 - (head + room * FOCUS);
      stops.push({ y, down: true, up: true });
    } else {
      stops.push({ y: top - head - EDGE, down: true, up: false });
      stops.push({ y: top + r.height - vh + EDGE, down: false, up: true });
    }
  }
  return mergeStops(stops, max);
}

function scrollsInside(target: EventTarget | null, dir: number) {
  let el = target instanceof Element ? target : null;
  while (el && el !== document.body && el !== document.documentElement) {
    const style = getComputedStyle(el);
    if (/(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight + 1) {
      if (dir > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
    }
    el = el.parentElement;
  }
  return false;
}

const faqMoving = () => Boolean(document.querySelector("details[data-faq].is-closing, [data-faq-body][style*='height']"));

export function setupSticky(spine: HTMLElement, reduce: boolean) {
  if (reduce || !window.matchMedia("(any-pointer: fine)").matches) return () => {};
  const root = document.documentElement;
  const detent = createDetent();
  let stops: Stop[] = [];
  let dirty = true;
  let raf = 0;
  let spring = 0;

  const to = (y: number) => window.scrollTo({ top: y, left: window.scrollX, behavior: "instant" });

  const stopGlide = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };

  const glide = (target: number) => {
    stopGlide();
    const from = window.scrollY;
    const dist = Math.abs(target - from);
    if (dist < 1) return to(target);
    const ms = clamp(200 + dist * 0.45, 240, 620);
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / ms);
      to(from + (target - from) * (1 - Math.pow(1 - p, 3)));
      raf = p < 1 ? requestAnimationFrame(step) : 0;
    };
    raf = requestAnimationFrame(step);
  };

  const armSpring = () => {
    window.clearTimeout(spring);
    spring = window.setTimeout(() => {
      const action = detent.settle(window.scrollY, performance.now());
      if (action?.kind === "glide") glide(action.to);
    }, DETENT.spring + 20);
  };

  const release = () => {
    window.clearTimeout(spring);
    stopGlide();
    detent.reset();
  };

  const onWheel = (e: WheelEvent) => {
    if (e.defaultPrevented || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const delta = e.deltaY * (e.deltaMode === 1 ? LINE : e.deltaMode === 2 ? window.innerHeight : 1);
    if (!delta || root.hasAttribute("data-nav-open") || faqMoving() || scrollsInside(e.target, delta)) {
      release();
      return;
    }
    if (dirty) {
      stops = measureStops(spine);
      dirty = false;
    }
    const action = detent.wheel(stops, window.scrollY, delta, performance.now());
    if (action.kind === "native") {
      window.clearTimeout(spring);
      if (detent.holding() === null) stopGlide();
      return;
    }
    e.preventDefault();
    if (action.kind === "glide") glide(action.to);
    else if (action.kind === "set") {
      stopGlide();
      to(action.to);
    }
    armSpring();
  };

  const onInput = (e: Event) => {
    if (e instanceof KeyboardEvent && ["Shift", "Control", "Alt", "Meta"].includes(e.key)) return;
    release();
  };
  const onLayout = () => {
    dirty = true;
  };

  const observer = new ResizeObserver(onLayout);
  observer.observe(spine);
  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("resize", onLayout);
  window.addEventListener("keydown", onInput);
  window.addEventListener("pointerdown", onInput, { passive: true });
  window.addEventListener("touchstart", onInput, { passive: true });

  return () => {
    release();
    observer.disconnect();
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("resize", onLayout);
    window.removeEventListener("keydown", onInput);
    window.removeEventListener("pointerdown", onInput);
    window.removeEventListener("touchstart", onInput);
  };
}
