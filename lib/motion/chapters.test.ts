import { describe, expect, it } from "vitest";
import { beatAt, collapseByOffset } from "./chapters";

describe("collapseByOffset", () => {
  it("returns nothing for no items", () => {
    expect(collapseByOffset([], [])).toEqual([]);
  });

  it("keeps strictly increasing offsets unchanged", () => {
    const offsets = [0, 900, 1800, 2700];
    expect(collapseByOffset(offsets, offsets)).toEqual([0, 1, 2, 3]);
  });

  it("keeps the first of each equal-offset run", () => {
    const offsets = [0, 1200, 1200, 1200, 2400, 2400, 2400, 3600];
    expect(collapseByOffset(offsets, offsets)).toEqual([0, 1, 4, 7]);
  });

  it("folds offsets within the tolerance of the kept item", () => {
    const offsets = [0, 1200, 1200.6, 1199.2, 2400];
    expect(collapseByOffset(offsets, offsets)).toEqual([0, 1, 4]);
  });

  it("compares against the kept item, not the previous one", () => {
    // 1200 → 1200.8 → 1201.6 drifts past 1px of the kept 1200 at the third item.
    const offsets = [1200, 1200.8, 1201.6];
    expect(collapseByOffset(offsets, offsets)).toEqual([0, 2]);
  });

  it("honours a custom tolerance", () => {
    const offsets = [0, 4, 10];
    expect(collapseByOffset(offsets, offsets, 5)).toEqual([0, 2]);
    expect(collapseByOffset(offsets, offsets, 0)).toEqual([0, 1, 2]);
  });
});

describe("beatAt", () => {
  const offsets = [0, 1000, 2000];

  it("is the first beat before any lead is reached, and for no beats", () => {
    expect(beatAt(offsets, -500, 400)).toBe(0);
    expect(beatAt([], 500, 400)).toBe(0);
  });

  it("switches once the position reaches the offset less the lead", () => {
    expect(beatAt(offsets, 599, 400)).toBe(0);
    expect(beatAt(offsets, 600, 400)).toBe(1);
    expect(beatAt(offsets, 1600, 400)).toBe(2);
  });

  it("stays on the last beat past the end", () => {
    expect(beatAt(offsets, 99999, 400)).toBe(2);
  });
});
