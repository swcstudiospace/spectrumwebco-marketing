// Pagination for listing index routes (/blog/page/[n], /guides/page/[n], ...).
// Page 1 is the existing index path, so every helper treats page 1 as the default.

export const PAGE_SIZE = 9;

const DIGITS = /^\d+$/;

// Reads a route param. Anything that is not a plain positive integer within 1..max is page 1.
export function parsePage(raw: string | string[] | undefined, max: number): number {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== "string" || !DIGITS.test(value)) return 1;
  const page = Number(value);
  return page >= 1 && page <= max ? page : 1;
}

export function pageSlice<T>(
  items: readonly T[],
  page: number,
  size = PAGE_SIZE,
): { items: T[]; page: number; pages: number; hasNext: boolean } {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const wanted = Number.isFinite(page) ? Math.floor(page) : 1;
  const current = Math.min(Math.max(wanted, 1), pages);
  const start = (current - 1) * size;
  return {
    items: items.slice(start, start + size),
    page: current,
    pages,
    hasNext: current < pages,
  };
}

// Each page owns PAGE_SIZE + 1 listing scenes: the breather before its window, then one per card. The count continues
// across pages, so a window appended by infinite scroll turns the stage further instead of rewinding it to the first.
// Numbering starts at 1: scene 0 is the listing's base state, which keeps its stage labels, and a label has no free
// column beside a dense window of cards (lib/rigs/states/listing-windows.ts).
const PAGE_SCENES = PAGE_SIZE + 1;

/** Listing scene number of card `index` (0-based) on `page` (1-based). */
export function cardSceneIndex(page: number, index: number): number {
  return (page - 1) * PAGE_SCENES + index + 1;
}

/** Listing scene number of the breather before `page`'s window. Page 1 has none, so it is only meaningful from page 2. */
export function breatherSceneIndex(page: number): number {
  return (page - 1) * PAGE_SCENES;
}
