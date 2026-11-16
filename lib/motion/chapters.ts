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

/**
 * The last beat whose offset, less `lead`, the scroll position `t` has
 * reached: the beat the stage shows (or whose tone it wears) at `t`.
 * Before the first such beat it is 0.
 */
export function beatAt(offsets: number[], t: number, lead: number): number {
  let beat = 0;
  for (let n = 0; n < offsets.length; n++) if (offsets[n] - lead <= t) beat = n;
  return beat;
}
