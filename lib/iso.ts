export type Vec3 = readonly [number, number, number];
export type CubeTone = "lilac" | "violet" | "ghost";

export const EDGE = 0.58;
export const CUBE_HEIGHT = 0.5 + EDGE;

export type Placement = { x: number; y: number; z: number };

export function project([i, j, k]: Vec3) {
  return { x: (i - j) / 2, y: (i + j) / 4 - k * EDGE };
}

export function depth([i, j, k]: Vec3) {
  return Math.round((i + j + k) * 10) + 100;
}

export function center(points: readonly Vec3[]) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    const { x, y } = project(p);
    minX = Math.min(minX, x - 0.5);
    maxX = Math.max(maxX, x + 0.5);
    minY = Math.min(minY, y - 0.25);
    maxY = Math.max(maxY, y + 0.25 + EDGE);
  }
  return { cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, width: maxX - minX, height: maxY - minY };
}

export function place(points: readonly Vec3[], reference: readonly Vec3[] = points): Placement[] {
  const { cx, cy } = center(reference);
  return points.map((p) => {
    const { x, y } = project(p);
    return { x: round(x - 0.5 - cx), y: round(y - 0.25 - cy), z: depth(p) };
  });
}

function round(n: number) {
  return Math.round(n * 1000) / 1000;
}

function grid(w: number, d: number, h: number, offset: Vec3 = [0, 0, 0]): Vec3[] {
  const out: Vec3[] = [];
  for (let k = 0; k < h; k++) {
    for (let j = 0; j < d; j++) {
      for (let i = 0; i < w; i++) {
        out.push([i + offset[0], j + offset[1], k + offset[2]]);
      }
    }
  }
  return out;
}

export const coreFormation: Vec3[] = grid(3, 3, 3);

export const coreTones: CubeTone[] = coreFormation.map(([i, j, k]) =>
  (i + j + k) % 2 === 0 ? "violet" : "lilac",
);
