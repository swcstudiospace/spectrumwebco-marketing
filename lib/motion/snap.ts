import { animate } from "animejs";
import { qsa } from "@/lib/motion/dom";

const FOCUS = 0.42;
const NOTCH = 24;
const EDGE = 24;
const TAIL = 0.5;
const LONG_JUMP = 1.6;

type Stops = { ys: number[]; free: [number, number][] };

function headerHeight() {
  const el = document.querySelector<HTMLElement>("[data-header]");
  return el ? el.getBoundingClientRect().height : 72;
}

function measure(spine: HTMLElement): Stops {
  const vh = window.innerHeight;
  const head = headerHeight();
  const room = vh - head;
  const ys: number[] = [];
  const free: [number, number][] = [];
  const max = Math.max(0, document.documentElement.scrollHeight - vh);
  for (const el of qsa(spine, ".chapter__inner")) {
    const r = el.getBoundingClientRect();
    if (!r.height) continue;
    const top = r.top + window.scrollY;
    if (r.height <= room - EDGE * 2) {
      ys.push(Math.min(max, Math.max(0, Math.round(top + r.height / 2 - (head + room * FOCUS)))));
    } else {
      const a = Math.min(max, Math.max(0, Math.round(top - head - EDGE)));
      const b = Math.min(max, Math.max(a, Math.round(top + r.height - vh + EDGE)));
      ys.push(a);
      if (b > a) {
        ys.push(b);
        free.push([a, b]);
      }
    }
  }
  ys.sort((x, y) => x - y);
  const out: number[] = [];
  for (const y of ys) if (!out.length || y - out[out.length - 1] > 40) out.push(y);
  if (out[0] !== undefined && out[0] < vh * 0.1) out[0] = 0;
  return { ys: out, free };
}

function nearest(ys: number[], y: number) {
  let best = 0;
  for (let i = 1; i < ys.length; i++) if (Math.abs(ys[i] - y) < Math.abs(ys[best] - y)) best = i;
  return best;
}

export function snapTarget(stops: Stops, y: number, rest: number, vh: number): number | null {
  const { ys, free } = stops;
  if (ys.length < 2) return null;
  if (free.some(([a, b]) => y > a + 2 && y < b - 2)) return null;
  const last = ys[ys.length - 1];
  if (y > last + vh * TAIL) return null;
  const dy = y - rest;
  if (Math.abs(dy) < NOTCH) {
    const n = ys[nearest(ys, y)];
    return Math.abs(n - y) <= 80 ? n : null;
  }
  if (Math.abs(dy) > vh * LONG_JUMP) return ys[nearest(ys, y)];
  const near = nearest(ys, y);
  if (dy > 0) {
    let i0 = -1;
    for (let i = 0; i < ys.length; i++) if (ys[i] <= rest + NOTCH) i0 = i;
    const next = Math.max(i0 + 1, near);
    return next < ys.length ? ys[next] : null;
  }
  let i0 = ys.length;
  for (let i = ys.length - 1; i >= 0; i--) if (ys[i] >= rest - NOTCH) i0 = i;
  const prev = Math.min(i0 - 1, near);
  return prev >= 0 ? ys[prev] : null;
}

export function setupSnap(spine: HTMLElement, reduce: boolean) {
  if (reduce) return () => {};
  let rest = window.scrollY;
  let motion: ReturnType<typeof animate> | null = null;
  let programmatic = false;
  let pressed = false;
  let timer = 0;
  let pingTimer = 0;

  const suspended = () => {
    const root = document.documentElement;
    if (root.hasAttribute("data-faq-busy") || root.hasAttribute("data-nav-open")) return true;
    const active = document.activeElement;
    return Boolean(active && active.matches("input, textarea, select, [contenteditable]") && spine.contains(active));
  };

  const cancel = () => {
    window.clearTimeout(pingTimer);
    if (motion) {
      motion.cancel();
      motion = null;
    }
    programmatic = false;
  };

  const settle = () => {
    if (programmatic || pressed || suspended()) return;
    const y = window.scrollY;
    const vh = window.innerHeight;
    const target = snapTarget(measure(spine), y, rest, vh);
    if (target === null || Math.abs(target - y) < 2) {
      rest = y;
      return;
    }
    const proxy = { y };
    programmatic = true;
    motion = animate(proxy, {
      y: target,
      duration: Math.min(1100, 520 + Math.abs(target - y) * 0.32),
      ease: "inOut(3)",
      onUpdate: () => window.scrollTo({ top: proxy.y, behavior: "instant" }),
      onComplete: () => {
        window.scrollTo({ top: target, behavior: "instant" });
        rest = target;
        motion = null;
        const room = document.documentElement.scrollHeight - window.innerHeight;
        const bump = target < room ? 1 : -1;
        window.scrollTo({ top: target + bump, behavior: "instant" });
        pingTimer = window.setTimeout(() => {
          window.scrollTo({ top: target, behavior: "instant" });
          pingTimer = window.setTimeout(() => {
            programmatic = false;
          }, 80);
        }, 90);
      },
    });
  };

  const onScroll = () => {
    if (programmatic) return;
    window.clearTimeout(timer);
    timer = window.setTimeout(settle, 140);
  };
  const onScrollEnd = () => {
    window.clearTimeout(timer);
    settle();
  };
  const hasScrollEnd = "onscrollend" in window;
  const onInput = () => cancel();
  const down = () => {
    pressed = true;
    cancel();
  };
  const up = () => {
    pressed = false;
    window.clearTimeout(timer);
    timer = window.setTimeout(settle, 160);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  if (hasScrollEnd) window.addEventListener("scrollend", onScrollEnd);
  window.addEventListener("wheel", onInput, { passive: true });
  window.addEventListener("keydown", onInput);
  window.addEventListener("touchstart", down, { passive: true });
  window.addEventListener("touchend", up, { passive: true });
  window.addEventListener("touchcancel", up, { passive: true });

  return () => {
    window.clearTimeout(timer);
    window.clearTimeout(pingTimer);
    cancel();
    window.removeEventListener("scroll", onScroll);
    if (hasScrollEnd) window.removeEventListener("scrollend", onScrollEnd);
    window.removeEventListener("wheel", onInput);
    window.removeEventListener("keydown", onInput);
    window.removeEventListener("touchstart", down);
    window.removeEventListener("touchend", up);
    window.removeEventListener("touchcancel", up);
  };
}
