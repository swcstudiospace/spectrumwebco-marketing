/**
 * Narrows a value read by index under `noUncheckedIndexedAccess`. Use it only where the index is already known to be in
 * range, so a missing value is a bug: it throws here instead of flowing on as `undefined`.
 */
export function must<T>(value: T | undefined, label: string): T {
  if (value === undefined) throw new Error(`missing ${label}`);
  return value;
}
