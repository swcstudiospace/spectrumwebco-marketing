import { clamp } from "@/lib/motion/dom";

const MAGNET = 0.2;
const REACH = 7;

export function setupPointer() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  let x = 0;
  let y = 0;
  let frame = 0;
  let card: HTMLElement | null = null;
  let magnet: HTMLElement | null = null;
  let center = { x: 0, y: 0 };

  const release = (el: HTMLElement | null) => {
    if (!el) return;
    el.style.removeProperty("--mx");
    el.style.removeProperty("--my");
  };

  const apply = () => {
    frame = 0;
    if (card) {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--sx", `${(x - r.left).toFixed(1)}px`);
      card.style.setProperty("--sy", `${(y - r.top).toFixed(1)}px`);
    }
    if (magnet) {
      magnet.style.setProperty("--mx", `${clamp((x - center.x) * MAGNET, -REACH, REACH).toFixed(2)}px`);
      magnet.style.setProperty("--my", `${clamp((y - center.y) * MAGNET, -REACH, REACH).toFixed(2)}px`);
    }
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    x = e.clientX;
    y = e.clientY;
    const target = e.target as Element | null;
    const nextCard = target?.closest<HTMLElement>(".product-card") ?? null;
    const nextMagnet = target?.closest<HTMLElement>("[data-magnet]") ?? null;
    if (nextCard !== card) card = nextCard;
    if (nextMagnet !== magnet) {
      release(magnet);
      magnet = nextMagnet;
      if (magnet) {
        const r = magnet.getBoundingClientRect();
        center = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      }
    }
    if ((card || magnet) && !frame) frame = requestAnimationFrame(apply);
  };

  const onLeave = () => {
    release(magnet);
    magnet = null;
    card = null;
  };

  document.addEventListener("pointermove", onMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  return () => {
    document.removeEventListener("pointermove", onMove);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    cancelAnimationFrame(frame);
    release(magnet);
  };
}
