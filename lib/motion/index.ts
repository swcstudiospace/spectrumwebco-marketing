import { createScope, type Scope } from "animejs";
import { setupContact } from "@/lib/motion/contact";
import { qs, qsa } from "@/lib/motion/dom";
import { setupGate } from "@/lib/motion/gate";
import { setupHero } from "@/lib/motion/hero";
import { setupFaq } from "@/lib/motion/faq";
import { setupForms } from "@/lib/motion/forms";
import { setupHud } from "@/lib/motion/hud";
import { setupIdle } from "@/lib/motion/idle";
import { setupLogo } from "@/lib/motion/logo";
import { closeNav, setupNav } from "@/lib/motion/nav";
import { setupPointer } from "@/lib/motion/pointer";
import { setupSpine } from "@/lib/motion/spine";
import { createReveals } from "@/lib/motion/reveal";
import { enterCover, onReveal, reveal, setupTransition, takeEntry } from "@/lib/motion/transition";

const INTENT = ["wheel", "touchstart", "touchmove", "keydown", "pointerdown", "mousedown"];

function whenIdle(start: () => () => void) {
  let stop: (() => void) | null = null;
  let cancelled = false;
  const run = () => {
    if (!cancelled) stop = start();
  };
  const idle = "requestIdleCallback" in window ? window.requestIdleCallback(run, { timeout: 300 }) : 0;
  const timer = idle ? 0 : window.setTimeout(run, 50);
  return () => {
    cancelled = true;
    if (idle) window.cancelIdleCallback(idle);
    if (timer) window.clearTimeout(timer);
    stop?.();
  };
}

export function pinTop(window_ = 1800) {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  if (window.location.hash) return () => {};
  const top = () => {
    if (window.scrollY !== 0 || window.scrollX !== 0) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  };
  top();
  let done = false;
  let raf = 0;
  const started = performance.now();
  const release = () => {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    INTENT.forEach((type) => window.removeEventListener(type, release));
    window.removeEventListener("scroll", onScroll);
  };
  const onScroll = () => {
    if (!done) top();
  };
  const tick = () => {
    if (done) return;
    if (performance.now() - started > window_) return release();
    top();
    raf = requestAnimationFrame(tick);
  };
  INTENT.forEach((type) => window.addEventListener(type, release, { passive: true }));
  window.addEventListener("scroll", onScroll, { passive: true });
  raf = requestAnimationFrame(tick);
  return release;
}

export function initChrome() {
  let release = () => {};
  const onPageShow = (e: PageTransitionEvent) => {
    if (!e.persisted) return;
    release();
    release = pinTop();
  };
  const onClick = (e: MouseEvent) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as HTMLElement).closest("a");
    if (!link || link.target === "_blank" || !link.href) return;
    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin || url.hash) return;
    const same = url.pathname.replace(/\/$/, "") === window.location.pathname.replace(/\/$/, "");
    if (same) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  };
  window.addEventListener("pageshow", onPageShow);
  document.addEventListener("click", onClick);
  const nav = setupNav();
  const idle = setupIdle();
  // The logo spin, page veil and pointer magnet read prefers-reduced-motion
  // once at setup, so a change rebuilds them under the new preference.
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const setupMotion = () => [setupLogo(), setupTransition(), setupPointer()];
  let motion = setupMotion();
  const stopMotion = () => {
    for (let n = motion.length - 1; n >= 0; n--) motion[n]();
  };
  const onReducedMotion = () => {
    stopMotion();
    motion = setupMotion();
  };
  reducedMotion.addEventListener("change", onReducedMotion);
  const footer = document.querySelector(".site-footer");
  const footerForms = footer ? setupForms(footer) : () => {};
  const footerGate = setupGate(footer ? [footer] : []);
  return () => {
    footerGate();
    reducedMotion.removeEventListener("change", onReducedMotion);
    stopMotion();
    idle();
    footerForms();
    release();
    window.removeEventListener("pageshow", onPageShow);
    document.removeEventListener("click", onClick);
    nav();
  };
}

export function initPage(root: HTMLElement) {
  closeNav();
  const spineEl = qs(root, "[data-spine]");
  const isEntry = takeEntry();
  if (isEntry) {
    enterCover();
    if (!spineEl) reveal(); // non-3D page: immediate exit travel, same motion, short hold
    // spine pages: entry hold lifts on the engineReady signal or the GUARD_MS timeout
  } else {
    reveal(); // swap path unchanged
  }
  const cleanups: (() => void)[] = [pinTop()];
  let stopHero: (() => void) | null = null;
  let heroAlive = true;
  cleanups.push(() => {
    heroAlive = false;
    stopHero?.();
  });
  const scope: Scope = createScope({
    root,
    mediaQueries: {
      reduce: "(prefers-reduced-motion: reduce)",
    },
  }).add((self) => {
    const reduce = Boolean(self?.matches.reduce);
    const spine = spineEl;
    const reveals = createReveals(reduce);
    reveals.add([root]);
    // Content appended after load (the listing feed's windows) reveals like
    // server-rendered content; running inside the scope lets revert and
    // refresh dispose its scroll animations with the rest.
    const grown = new MutationObserver((records) => {
      const added: Element[] = [];
      for (const record of records) {
        for (const node of record.addedNodes) if (node instanceof Element) added.push(node);
      }
      if (!added.length) return;
      if (self) self.execute(() => reveals.add(added));
      else reveals.add(added);
    });
    grown.observe(qs(root, ".spine__chapters") ?? root, { childList: true, subtree: true });
    const local = [
      () => {
        grown.disconnect();
        reveals.revert();
      },
      spine && self ? whenIdle(() => self.execute(() => setupSpine(spine, reduce))) : () => {},
      setupHud(root, reduce),
      setupFaq(root, reduce),
    ];
    if (isEntry && spine && !reduce) {
      onReveal(() => {
        if (!heroAlive) return;
        const red = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        stopHero = self && !red ? self.execute(() => setupHero(root, false)) : setupHero(root, red);
      });
    } else {
      stopHero = setupHero(root, reduce);
    }
    document.documentElement.classList.add("motion-ready");
    return () => local.forEach((fn) => fn());
  });

  cleanups.push(setupContact(root), setupForms(root), setupGate(qsa(root, ".chapter, .final, .signup, .latest")));

  let width = window.innerWidth;
  let height = window.innerHeight;
  let timer = 0;
  const onResize = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      const dw = Math.abs(window.innerWidth - width);
      const dh = Math.abs(window.innerHeight - height);
      if (dw < 2 && dh < 140) return;
      width = window.innerWidth;
      height = window.innerHeight;
      scope.refresh();
    }, 220);
  };
  window.addEventListener("resize", onResize);

  return () => {
    window.clearTimeout(timer);
    window.removeEventListener("resize", onResize);
    cleanups.forEach((fn) => fn());
    scope.revert();
  };
}
