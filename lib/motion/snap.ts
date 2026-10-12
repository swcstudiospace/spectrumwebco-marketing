/** Snap a CSS pixel value to the nearest whole device pixel. */
export function snapToDevicePixel(value: number, dpr: number): number {
  if (!Number.isFinite(value)) return value;
  const ratio = Number.isFinite(dpr) && dpr > 0 ? dpr : 1;
  return Math.round(value * ratio) / ratio;
}
