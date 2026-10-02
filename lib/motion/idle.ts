import { engine } from "animejs";

const WAKE = ["scroll", "wheel", "pointermove", "pointerdown", "touchstart", "touchmove", "keydown", "focusin", "input", "submit"];
const SLEEP_AFTER = 6000;
const HOLD_AFTER_SUBMIT = 30000;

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

  const onInput = (event: Event) => {
    last = performance.now();
    if (event.type === "submit") holdUntil = last + HOLD_AFTER_SUBMIT;
    setAsleep(false);
    if (engine.paused) engine.resume();
  };

  const onVisibility = () => {
    if (!document.hidden) last = performance.now();
  };

  const check = () => {
    const now = performance.now();
    if (document.hidden || now - last < SLEEP_AFTER || now < holdUntil) return;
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
    setAsleep(false);
    if (engine.paused) engine.resume();
  };
}
