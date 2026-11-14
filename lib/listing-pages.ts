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
