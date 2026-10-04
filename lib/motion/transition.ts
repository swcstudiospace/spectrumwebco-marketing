import { qs } from "@/lib/motion/dom";

const COVER_MS = 220;
const REVEAL_MS = 420;
const GUARD_MS = 2600;
const EASE = "cubic-bezier(0.76, 0, 0.24, 1)";

type Veil = {
  el: HTMLElement;
  covered: boolean;
  anim: Animation | null;
  guard: number;
};

let veil: Veil | null = null;

function play(el: HTMLElement, from: string, to: string, duration: number) {
  return el.animate([{ transform: `translateY(${from})` }, { transform: `translateY(${to})` }], { duration, easing: EASE, fill: "forwards" });
}

export function cover() {
  if (!veil || veil.covered) return;
  veil.covered = true;
  veil.anim?.cancel();
  veil.el.style.visibility = "visible";
  veil.anim = play(veil.el, "100%", "0%", COVER_MS);
  window.clearTimeout(veil.guard);
  veil.guard = window.setTimeout(reveal, GUARD_MS);
}

export function enterCover() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!veil) {
    const el = qs(document, "[data-veil]");
    if (!el) return;
    veil = { el, covered: false, anim: null, guard: 0 };
  }
  if (veil.covered) return;
  veil.covered = true;
  veil.anim?.cancel();
  veil.anim = null;
  veil.el.style.visibility = "visible";
  window.clearTimeout(veil.guard);
  veil.guard = window.setTimeout(reveal, GUARD_MS);
}

export function engineReady() {
  reveal();
}

let entryTaken = false;
export function takeEntry() {
  if (entryTaken) return false;
  entryTaken = true;
  return true;
}

export function reveal() {
  const current = veil;
  if (!current || !current.covered) return;
  current.covered = false;
  window.clearTimeout(current.guard);
  const entering = current.anim;
  const run = () => {
    if (veil !== current || current.covered) return;
    current.anim?.cancel();
    const out = play(current.el, "0%", "-100%", REVEAL_MS);
    current.anim = out;
    out.onfinish = () => {
      if (current.anim !== out) return;
      out.cancel();
      current.anim = null;
      current.el.style.visibility = "hidden";
    };
  };
  if (entering && entering.playState === "running") entering.finished.then(run, run);
  else run();
}

function internal(link: HTMLAnchorElement) {
  if (link.hasAttribute("download") || (link.target && link.target !== "_self") || !link.href) return false;
  const url = new URL(link.href, window.location.href);
  if (url.origin !== window.location.origin) return false;
  const here = window.location;
  if (url.pathname.replace(/\/$/, "") === here.pathname.replace(/\/$/, "") && url.search === here.search) return false;
  return !/\.(xml|txt|json|pdf|zip|png|jpe?g|svg|webp|ico)$/i.test(url.pathname);
}

export function setupTransition() {
  const el = qs(document, "[data-veil]");
  if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const self: Veil = veil && veil.el === el ? veil : { el, covered: false, anim: null, guard: 0 };
  veil = self;

  const onClick = (e: MouseEvent) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as Element | null)?.closest("a");
    if (link && internal(link)) cover();
  };
  const onShow = (e: PageTransitionEvent) => {
    if (!e.persisted || !self.covered) return;
    self.covered = false;
    window.clearTimeout(self.guard);
    self.anim?.cancel();
    self.anim = null;
    el.style.visibility = "hidden";
  };

  document.addEventListener("click", onClick, true);
  window.addEventListener("pageshow", onShow);
  return () => {
    document.removeEventListener("click", onClick, true);
    window.removeEventListener("pageshow", onShow);
    window.clearTimeout(self.guard);
    self.anim?.cancel();
    el.style.visibility = "hidden";
    if (veil === self) veil = null;
  };
}
