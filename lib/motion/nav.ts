import { animate, stagger } from "animejs";
import { qs, qsa } from "@/lib/motion/dom";

export function setupNav() {
  const header = qs(document, "[data-header]");
  const toggle = qs<HTMLButtonElement>(document, "[data-nav-toggle]");
  const list = qs(document, "[data-nav-list]");
  if (!header || !toggle || !list) return () => {};

  const setOpen = (open: boolean) => {
    header.toggleAttribute("data-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    document.documentElement.toggleAttribute("data-nav-open", open);
    if (open && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      animate(qsa(list, "li"), {
        opacity: [0, 1],
        y: [18, 0],
        duration: 520,
        ease: "out(3)",
        delay: stagger(55, { start: 80 }),
      });
    }
  };

  const onToggle = () => setOpen(toggle.getAttribute("aria-expanded") !== "true");
  const onClick = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest("a")) setOpen(false);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape" && header.hasAttribute("data-open")) {
      setOpen(false);
      toggle.focus();
    }
  };
  const onScrollState = () => header.toggleAttribute("data-scrolled", window.scrollY > 8);
  // The toggle only displays while the menu is collapsed, so the CSS breakpoint stays the single source.
  const onResize = () => {
    if (getComputedStyle(toggle).display === "none") setOpen(false);
  };

  toggle.addEventListener("click", onToggle);
  list.addEventListener("click", onClick);
  document.addEventListener("keydown", onKey);
  window.addEventListener("scroll", onScrollState, { passive: true });
  window.addEventListener("resize", onResize);
  onScrollState();

  return () => {
    toggle.removeEventListener("click", onToggle);
    list.removeEventListener("click", onClick);
    document.removeEventListener("keydown", onKey);
    window.removeEventListener("scroll", onScrollState);
    window.removeEventListener("resize", onResize);
  };
}

export function closeNav() {
  const header = qs(document, "[data-header]");
  const toggle = qs(document, "[data-nav-toggle]");
  header?.removeAttribute("data-open");
  toggle?.setAttribute("aria-expanded", "false");
  document.documentElement.removeAttribute("data-nav-open");
}
