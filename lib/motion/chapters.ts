/**
 * Indices of the items that start a new beat. Items whose offset lies within
 * `tolerance` of the previous kept item (cards sharing a grid row) fold into
 * that item's beat, so a row moves the stage once instead of three times.
 */
export function collapseByOffset<T>(items: T[], offsets: number[], tolerance = 1): number[] {
  const kept: number[] = [];
  let last = NaN;
  for (let i = 0; i < items.length; i++) {
    const offset = offsets[i];
    if (kept.length && Math.abs(offset - last) <= tolerance) continue;
    kept.push(i);
    last = offset;
  }
  return kept;
}
