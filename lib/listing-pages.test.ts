import { describe, expect, it } from "vitest";
import { breatherSceneIndex, cardSceneIndex, pageSlice, parsePage } from "./listing-pages";

const items = (count: number) => Array.from({ length: count }, (_, i) => i + 1);

describe("parsePage", () => {
  it("accepts integers within 1..max", () => {
    expect(parsePage("1", 5)).toBe(1);
    expect(parsePage("3", 5)).toBe(3);
    expect(parsePage("5", 5)).toBe(5);
  });

  it("takes the first value of an array", () => {
    expect(parsePage(["4", "2"], 5)).toBe(4);
    expect(parsePage([], 5)).toBe(1);
  });

  it("returns 1 for undefined", () => {
    expect(parsePage(undefined, 5)).toBe(1);
  });

  it("returns 1 for empty string", () => {
    expect(parsePage("", 5)).toBe(1);
  });

  it("returns 1 for non-integers", () => {
    expect(parsePage("1.5", 5)).toBe(1);
    expect(parsePage("2.0", 5)).toBe(1);
  });

  it("returns 1 for trailing garbage", () => {
    expect(parsePage("2abc", 5)).toBe(1);
  });

  it("returns 1 for NaN", () => {
    expect(parsePage("NaN", 5)).toBe(1);
  });

  it("returns 1 for zero", () => {
    expect(parsePage("0", 5)).toBe(1);
  });

  it("returns 1 for negatives", () => {
    expect(parsePage("-3", 5)).toBe(1);
  });

  it("returns 1 for values above max", () => {
    expect(parsePage("6", 5)).toBe(1);
    expect(parsePage("99999999999999999999", 5)).toBe(1);
  });
});

describe("pageSlice", () => {
  it("returns one empty page for zero items", () => {
    expect(pageSlice([], 1)).toEqual({ items: [], page: 1, pages: 1, hasNext: false });
  });

  it("fills a single page with one item", () => {
    expect(pageSlice(items(1), 1)).toEqual({ items: [1], page: 1, pages: 1, hasNext: false });
  });

  it("fills exactly one page with nine items", () => {
    expect(pageSlice(items(9), 1)).toEqual({ items: items(9), page: 1, pages: 1, hasNext: false });
  });

  it("spills ten items onto a second page", () => {
    expect(pageSlice(items(10), 1)).toEqual({ items: items(9), page: 1, pages: 2, hasNext: true });
    expect(pageSlice(items(10), 2)).toEqual({ items: [10], page: 2, pages: 2, hasNext: false });
  });

  it("fills exactly two pages with eighteen items", () => {
    expect(pageSlice(items(18), 1)).toEqual({ items: items(9), page: 1, pages: 2, hasNext: true });
    expect(pageSlice(items(18), 2)).toEqual({ items: items(18).slice(9), page: 2, pages: 2, hasNext: false });
  });

  it("spills nineteen items onto a third page", () => {
    expect(pageSlice(items(19), 2)).toEqual({ items: items(18).slice(9), page: 2, pages: 3, hasNext: true });
    expect(pageSlice(items(19), 3)).toEqual({ items: [19], page: 3, pages: 3, hasNext: false });
  });

  it("honours a custom page size", () => {
    expect(pageSlice(items(5), 2, 2)).toEqual({ items: [3, 4], page: 2, pages: 3, hasNext: true });
  });

  it("clamps page 0 to the first page", () => {
    expect(pageSlice(items(19), 0)).toEqual({ items: items(9), page: 1, pages: 3, hasNext: true });
  });

  it("clamps page 99 to the last page", () => {
    expect(pageSlice(items(19), 99)).toEqual({ items: [19], page: 3, pages: 3, hasNext: false });
  });

  it("clamps any page to 1 when there are no items", () => {
    expect(pageSlice([], 99)).toEqual({ items: [], page: 1, pages: 1, hasNext: false });
  });

  it("reports hasNext false on the last page and true before it", () => {
    expect(pageSlice(items(18), 1).hasNext).toBe(true);
    expect(pageSlice(items(18), 2).hasNext).toBe(false);
  });
});

describe("listing scene numbers", () => {
  it("numbers page 1's cards from 1, leaving 0 to the listing's base state", () => {
    expect(Array.from({ length: 9 }, (_, j) => cardSceneIndex(1, j))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it("gives each later page its breather, then its cards, continuing the count", () => {
    expect(breatherSceneIndex(2)).toBe(10);
    expect(cardSceneIndex(2, 0)).toBe(11);
    expect(cardSceneIndex(2, 8)).toBe(19);
    expect(breatherSceneIndex(3)).toBe(20);
    expect(cardSceneIndex(3, 0)).toBe(21);
  });
});
