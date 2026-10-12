import { describe, expect, it } from "vitest";
import { brandFrameFits, floatingDeckWidth } from "./stage-float";

describe("floatingDeckWidth", () => {
  it("returns null for unusable widths", () => {
    expect(floatingDeckWidth(0)).toBeNull();
    expect(floatingDeckWidth(-10)).toBeNull();
    expect(floatingDeckWidth(Number.NaN)).toBeNull();
  });

  it("keeps the deck in flow while it would touch the protected band", () => {
    // Production desktop stage (~620px): 220px deck at right:12 ends at 388,
    // inside the 0.7 band edge at 434.
    expect(floatingDeckWidth(620)).toBeNull();
    expect(floatingDeckWidth(350)).toBeNull();
    expect(floatingDeckWidth(773)).toBeNull();
  });

  it("floats once the deck clears the band with readable width", () => {
    expect(floatingDeckWidth(774)).toBe(220);
    expect(floatingDeckWidth(1200)).toBe(220);
  });
});

describe("brandFrameFits", () => {
  it("rejects unusable widths", () => {
    expect(brandFrameFits(0)).toBe(false);
    expect(brandFrameFits(Number.NaN)).toBe(false);
  });

  it("needs 12 + footprint clear of the 0.3 band start", () => {
    expect(brandFrameFits(350)).toBe(false);
    expect(brandFrameFits(599)).toBe(false);
    expect(brandFrameFits(600)).toBe(true);
    expect(brandFrameFits(1440)).toBe(true);
  });
});
