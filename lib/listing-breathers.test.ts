import { describe, expect, it } from "vitest";
import { breatherGroups, CARDS_PER_BREATHER } from "./listing-breathers";

const cards = (count: number) => Array.from({ length: count }, (_, i) => i + 1);

// The breathers a listing of `count` cards needs: one after each multiple of three that another card follows.
const multiplesBelow = (count: number) => cards(count).filter((n) => n % CARDS_PER_BREATHER === 0 && n < count).length;

describe("breatherGroups", () => {
  it.each([
    [0, []],
    [1, [1]],
    [3, [3]],
    [4, [3, 1]],
    [6, [3, 3]],
    [7, [3, 3, 1]],
  ])("splits %i cards into groups of %j", (count, sizes) => {
    expect(breatherGroups(cards(count)).map((group) => group.length)).toEqual(sizes);
  });

  it("keeps every card once and in its order", () => {
    expect(breatherGroups(cards(11)).flat()).toEqual(cards(11));
  });

  it("shows one breather per multiple of three that has a card after it", () => {
    for (let count = 0; count <= 30; count++) {
      expect(Math.max(0, breatherGroups(cards(count)).length - 1)).toBe(multiplesBelow(count));
    }
  });
});
