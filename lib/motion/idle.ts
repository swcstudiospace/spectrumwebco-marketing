import { engine } from "animejs";

const WAKE = ["scroll", "wheel", "pointermove", "pointerdown", "touchstart", "touchmove", "keydown", "focusin", "input", "submit"];
const SLEEP_AFTER = 6000;
const HOLD_AFTER_SUBMIT = 30000;

let nudge: (() => void) | null = null;
let holds = 0;

// For motion that starts without input, such as a stage intro whose shaders finish compiling after the page has gone
// idle: resumes a sleeping engine and keeps it awake until the returned release runs, then restarts the idle clock.
// A timed grace is not enough, because a slow device can draw too few frames before it runs out and the intro then
// freezes on its first frame.
export function wake() {
  holds++;
  nudge?.();
  let held = true;
  return () => {
    if (!held) return;
    held = false;
    holds--;
    nudge?.();
  };
}

export function setupIdle() {
  const root = document.documentElement;
  let last = performance.now();
  let holdUntil = 0;
  let asleep = false;

  const setAsleep = (next: boolean) => {
    if (asleep === next) return;
    asleep = next;
    root.classList.toggle("is-paused", next);
  };

  const rouse = () => {
    last = performance.now();
    setAsleep(false);
    if (engine.paused) engine.resume();
  };
  nudge = rouse;

  const onInput = (event: Event) => {
    rouse();
    if (event.type === "submit") holdUntil = last + HOLD_AFTER_SUBMIT;
  };

  const onVisibility = () => {
    if (!document.hidden) last = performance.now();
  };

  const check = () => {
    const now = performance.now();
    if (holds > 0 || document.hidden || now - last < SLEEP_AFTER || now < holdUntil) return;
    setAsleep(true);
    engine.pause();
  };

  const timer = window.setInterval(check, 1000);
  WAKE.forEach((type) => window.addEventListener(type, onInput, { passive: true, capture: true }));
  document.addEventListener("visibilitychange", onVisibility);

  return () => {
    window.clearInterval(timer);
    WAKE.forEach((type) => window.removeEventListener(type, onInput, { capture: true }));
    document.removeEventListener("visibilitychange", onVisibility);
    if (nudge === rouse) nudge = null;
    setAsleep(false);
    if (engine.paused) engine.resume();
  };
}
