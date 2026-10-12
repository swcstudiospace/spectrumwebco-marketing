import { describe, expect, it } from "vitest";
import { snapToDevicePixel } from "./snap";

describe("snapToDevicePixel", () => {
  it("leaves whole pixels alone at dpr 1", () => {
    expect(snapToDevicePixel(10, 1)).toBe(10);
    expect(snapToDevicePixel(0, 1)).toBe(0);
  });

  it("rounds to whole css pixels at dpr 1", () => {
    expect(snapToDevicePixel(10.4, 1)).toBe(10);
    expect(snapToDevicePixel(10.5, 1)).toBe(11);
  });

  it("snaps to half pixels at dpr 2", () => {
    expect(snapToDevicePixel(10.24, 2)).toBe(10);
    expect(snapToDevicePixel(10.26, 2)).toBe(10.5);
    expect(snapToDevicePixel(10.75, 2)).toBe(11);
  });

  it("snaps to thirds at dpr 3", () => {
    expect(snapToDevicePixel(10, 3)).toBe(10);
    expect(snapToDevicePixel(10 + 2 / 3, 3)).toBeCloseTo(10 + 2 / 3, 10);
    expect(snapToDevicePixel(10.2, 3)).toBeCloseTo(10 + 1 / 3, 10);
    expect(snapToDevicePixel(10.3, 3)).toBeCloseTo(10 + 1 / 3, 10);
  });

  it("handles negatives by rounding half up like positives", () => {
    expect(snapToDevicePixel(-10.4, 1)).toBe(-10);
    expect(snapToDevicePixel(-10.5, 1)).toBe(-10);
    expect(snapToDevicePixel(-10.26, 2)).toBe(-10.5);
    expect(snapToDevicePixel(-10.24, 2)).toBe(-10);
  });
});
