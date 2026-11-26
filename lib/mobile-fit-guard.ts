// Pure helpers for the mobile fit guard (e2e/mobile-fit.spec.ts).
//
// DOM-free on purpose: vitest pins the guard's contract here, while the
// Playwright spec needs the same predicates inside the page. Playwright
// serializes evaluate() functions by source and drops Node-side closures, so
// the spec imports these and injects their source into the browser — one
// source of truth for both runners.

export interface RectLike {
  left: number;
  right: number;
}

export interface ViewportSize {
  width: number;
  height: number;
}

// Widths the guard covers. Up to 768px the browser emulates a touch device;
// wider viewports are desktop. 1440x900 matches the Playwright default
// viewport and completes the 320-1920 sweep.
export const FIT_VIEWPORTS: readonly ViewportSize[] = [
  { width: 320, height: 640 },
  { width: 360, height: 740 },
  { width: 390, height: 844 },
  { width: 414, height: 896 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];

// MOB-02 also requires no sideways scroll at 200% text size; the enlarging of
// the root font is applied per page (see the e2e spec) for these pages.
export const TEXT_SIZE_FACTOR = 2;
export const TEXT_SIZE_PAGES = ["/tools", "/news", "/blog"] as const;

// How far `chip` overshoots `card`, horizontally; positive means escape.
export function outsideCardAmount(chip: RectLike, card: RectLike): number {
  return Math.max(chip.right - card.right, card.left - chip.left);
}

// Whether an ancestor between a chip and its card exempts the chip from the
// card-escape check. Only a genuine horizontal scroller does (the content is
// reachable by scrolling). An ancestor that clips (overflow hidden/clip)
// does NOT exempt: clipped content is truncated on screen, which is exactly
// the legibility failure the guard exists to catch.
export function cardEscapeExempt(isScrollerAncestor: boolean, ancestorOverflowX: string): boolean {
  return isScrollerAncestor || ancestorOverflowX === "auto" || ancestorOverflowX === "scroll";
}
