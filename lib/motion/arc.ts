import type { ArcTransit, Unit } from "@/lib/rigs/types";

// Pure cube-path helpers shared by lib/motion/spine.ts (the tracks it plays) and rig builders that simulate them.

export const UNIT_KEYS = ["x", "y", "z", "rotateX", "rotateY", "rotateZ", "scale"] as const;

// The arc every content stage opts into (lib/rigs/meta.ts arcTransit). It lives here, in a module with no runtime
// imports, so rig builders can read it at load time without an import cycle through meta. It clears the machine on every
// content stage (scripts/rig-motion-probe.ts: under one cube per transit enters it).
export const ARC: ArcTransit = { lift: 0.7, bow: 0.4, rise: 0.8 };

/** Writes the point at eased progress `e` (0..1) along a precomputed polyline into `out`. */
export function pointAt(points: Unit[], e: number, out: Unit) {
  const last = points.length - 1;
  const k = e * last;
  const i = Math.min(last - 1, Math.floor(k));
  const f = k - i;
  const a = points[i];
  const b = points[i + 1];
  for (const key of UNIT_KEYS) {
    const from = a[key] ?? 1;
    out[key] = from + ((b[key] ?? 1) - from) * f;
  }
}

const ARC_SAMPLES = 16;

/**
 * A cube's curved transit from `from` to `to`, sampled at ARC_SAMPLES + 1 points. The cube lifts by `lift` times its
 * travel at mid-transit and bows sideways (across its horizontal heading) by up to `bow` times it, signed and scaled per
 * cube so neighbours fan apart. `rise` holds the horizontal travel back at both ends, so the cube climbs out of its
 * formation before it crosses and drops into the next one after.
 */
export function arcPoints(from: Unit, to: Unit, n: number, arc: ArcTransit): Unit[] {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dz = to.z - from.z;
  const travel = Math.hypot(dx, dy, dz);
  const flat = Math.hypot(dx, dz);
  const sideX = flat > 1e-6 ? -dz / flat : 1;
  const sideZ = flat > 1e-6 ? dx / flat : 0;
  const height = arc.lift * travel * (0.8 + 0.4 * (((n * 7) % 11) / 10));
  const bow = arc.bow * travel * (n % 2 ? -1 : 1) * (0.4 + 0.6 * (((n * 5) % 13) / 12));
  return Array.from({ length: ARC_SAMPLES + 1 }, (_, i) => {
    if (i === 0) return { ...from };
    if (i === ARC_SAMPLES) return { ...to };
    const s = i / ARC_SAMPLES;
    const across = (1 - arc.rise) * s + arc.rise * s * s * (3 - 2 * s);
    const bump = Math.sin(Math.PI * s);
    const up = bump ** (1 - 0.7 * arc.rise);
    const u: Unit = { x: 0, y: 0, z: 0, rotateX: 0, rotateY: 0, rotateZ: 0 };
    for (const key of UNIT_KEYS) {
      const a = from[key] ?? 1;
      u[key] = a + ((to[key] ?? 1) - a) * s;
    }
    u.x = from.x + dx * across + sideX * bow * bump;
    u.y = from.y + dy * s + height * up;
    u.z = from.z + dz * across + sideZ * bow * bump;
    return u;
  });
}
