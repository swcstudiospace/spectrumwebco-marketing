/** Cards in one group of a listing. A breather sits between two groups, so it follows every third card and never the last. */
export const CARDS_PER_BREATHER = 3;

/** Splits a listing's cards into the groups that breathers separate. No cards give no groups. */
export function breatherGroups<T>(cards: readonly T[]): T[][] {
  return Array.from({ length: Math.ceil(cards.length / CARDS_PER_BREATHER) }, (_, g) =>
    cards.slice(g * CARDS_PER_BREATHER, (g + 1) * CARDS_PER_BREATHER),
  );
}
