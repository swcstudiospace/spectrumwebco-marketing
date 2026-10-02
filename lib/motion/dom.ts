export function qs<T extends Element = HTMLElement>(root: ParentNode, selector: string) {
  return root.querySelector<T & Element>(selector) as T | null;
}

export function qsa<T extends Element = HTMLElement>(root: ParentNode, selector: string) {
  return Array.from(root.querySelectorAll(selector)) as T[];
}

export function cssNumber(el: Element, name: string, fallback = 0) {
  const raw = getComputedStyle(el).getPropertyValue(name).trim();
  const n = parseFloat(raw);
  return Number.isFinite(n) ? n : fallback;
}

export function offsetWithin(el: HTMLElement, ancestor: HTMLElement) {
  return el.getBoundingClientRect().top - ancestor.getBoundingClientRect().top;
}

export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export function pad(n: number, size = 2) {
  return String(n).padStart(size, "0");
}
