import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { FIT_VIEWPORTS, TEXT_SIZE_FACTOR, TEXT_SIZE_PAGES, cardEscapeExempt, outsideCardAmount } from "./mobile-fit-guard";

describe("fit guard viewports", () => {
  it("sweeps 320 to 1920 including 1440", () => {
    const widths = FIT_VIEWPORTS.map((viewport) => viewport.width);
    expect(widths).toContain(320);
    expect(widths).toContain(1440);
    expect(widths).toContain(1920);
    expect(Math.min(...widths)).toBe(320);
    expect(Math.max(...widths)).toBe(1920);
    expect(FIT_VIEWPORTS).toContainEqual({ width: 1440, height: 900 });
  });

  it("covers 200% text size for the verification pages", () => {
    expect(TEXT_SIZE_FACTOR).toBe(2);
    expect(TEXT_SIZE_PAGES).toEqual(["/tools", "/news", "/blog"]);
  });
});

describe("card escape", () => {
  const card = { left: 100, right: 300 };

  it("reports no overshoot for a chip inside its card", () => {
    expect(outsideCardAmount({ left: 110, right: 290 }, card)).toBeLessThanOrEqual(0);
  });

  it("reports overshoot when a chip crosses either card edge", () => {
    expect(outsideCardAmount({ left: 110, right: 310 }, card)).toBeGreaterThan(0);
    expect(outsideCardAmount({ left: 90, right: 290 }, card)).toBeGreaterThan(0);
  });

  it("exempts only genuine horizontal scrollers, never clipped ancestors", () => {
    expect(cardEscapeExempt(true, "visible")).toBe(true);
    expect(cardEscapeExempt(false, "auto")).toBe(true);
    expect(cardEscapeExempt(false, "scroll")).toBe(true);
    // Escape-in-disguise: clipping truncates the chip on screen, so it must
    // stay a card-escape violation instead of passing as contained.
    expect(cardEscapeExempt(false, "hidden")).toBe(false);
    expect(cardEscapeExempt(false, "clip")).toBe(false);
    expect(cardEscapeExempt(false, "visible")).toBe(false);
  });

  it("keeps the Playwright spec on the same predicates", () => {
    const spec = readFileSync(path.join(process.cwd(), "e2e", "mobile-fit.spec.ts"), "utf8");
    expect(spec).toContain("from \"../lib/mobile-fit-guard\"");
    expect(spec).toContain("outsideCardAmount");
    expect(spec).toContain("cardEscapeExempt");
    expect(spec).toContain("TEXT_SIZE_FACTOR");
    expect(spec).toContain("documentElement.style.fontSize");
    // The viewport check keeps its clipping-aware contained(); only the card
    // check switched to direct rect comparison.
    expect(spec).toContain("contained(");
  });
});
