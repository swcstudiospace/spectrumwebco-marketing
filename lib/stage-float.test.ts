import { describe, expect, it } from "vitest";
import { brandFrameFits, floatingDeckWidth, roomBreakout, stageCanvasHeight, stageCanvasMinHeight } from "./stage-float";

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

describe("roomBreakout", () => {
  it("breaks out only while joined on wide viewports", () => {
    expect(roomBreakout({ joined: true, narrow: false, wide: true })).toBe(true);
    expect(roomBreakout({ joined: false, narrow: false, wide: true })).toBe(false);
    expect(roomBreakout({ joined: true, narrow: true, wide: false })).toBe(false);
    expect(roomBreakout({ joined: true, narrow: false, wide: false })).toBe(false);
  });
});

describe("stageCanvasHeight", () => {
  it("caps the wide canvas to the viewport below the header", () => {
    expect(stageCanvasHeight({ narrow: false, joined: true })).toBe("min(540px, calc(100svh - 260px))");
    expect(stageCanvasHeight({ narrow: false, joined: false })).toBe("min(540px, calc(100svh - 260px))");
    expect(stageCanvasHeight({ narrow: true, joined: true })).toBe("36vh");
    expect(stageCanvasHeight({ narrow: true, joined: false })).toBe("min(540px, 96vw)");
  });

  it("keeps a sane canvas floor", () => {
    expect(stageCanvasMinHeight({ narrow: true, joined: true })).toBe(220);
    expect(stageCanvasMinHeight({ narrow: false, joined: true })).toBe(340);
    expect(stageCanvasMinHeight({ narrow: true, joined: false })).toBe(340);
  });
});
