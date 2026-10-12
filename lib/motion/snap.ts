/** Snap a CSS pixel value to the nearest whole device pixel. */
export function snapToDevicePixel(value: number, dpr: number): number {
  return Math.round(value * dpr) / dpr;
}
