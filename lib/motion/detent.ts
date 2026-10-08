export type Stop = { y: number; down: boolean; up: boolean };

export type DetentAction = { kind: "native" } | { kind: "hold" } | { kind: "set"; to: number } | { kind: "glide"; to: number };

export type DetentOptions = { hold: number; gap: number; push: number; give: number; spring: number; chain: number; memory: number; eps: number };

export const DETENT: DetentOptions = { hold: 420, gap: 110, push: 90, give: 24, spring: 300, chain: 160, memory: 800, eps: 2 };

type Held = { y: number; dir: 1 | -1; at: number; last: number; mag: number; pressure: number; pushing: boolean };

const NATIVE: DetentAction = { kind: "native" };
const HOLD: DetentAction = { kind: "hold" };

export function mergeStops(stops: Stop[], max: number, gap = 24): Stop[] {
  const sorted = stops
    .map((s) => ({ ...s, y: Math.round(Math.min(max, Math.max(0, s.y))) }))
    .filter((s) => s.y > 8)
    .sort((a, b) => a.y - b.y);
  const out: Stop[] = [];
  for (const s of sorted) {
    const last = out[out.length - 1];
    if (last && s.y - last.y <= gap) {
      last.down = last.down || s.down;
      last.up = last.up || s.up;
    } else out.push({ ...s });
  }
  return out;
}

export function createDetent(options: Partial<DetentOptions> = {}) {
  const o = { ...DETENT, ...options };
  let held: Held | null = null;
  let pred = 0;
  let predAt = -Infinity;
  let predDir = 0;

  const crossed = (stops: Stop[], y: number, target: number, dir: 1 | -1) => {
    if (dir > 0) {
      for (const s of stops) if (s.down && s.y > y + o.eps && s.y <= target + o.eps) return s.y;
      return null;
    }
    for (let i = stops.length - 1; i >= 0; i--) {
      const s = stops[i];
      if (s.up && s.y < y - o.eps && s.y >= target - o.eps) return s.y;
    }
    return null;
  };

  const reset = () => {
    held = null;
    predAt = -Infinity;
  };

  const wheel = (stops: Stop[], y: number, delta: number, now: number): DetentAction => {
    if (!delta) return NATIVE;
    const dir: 1 | -1 = delta > 0 ? 1 : -1;
    const mag = Math.abs(delta);

    if (held && Math.abs(y - held.y) > o.give + 60) held = null;

    if (held) {
      if (dir !== held.dir) {
        reset();
        return NATIVE;
      }
      const gap = now - held.last;
      const fresh = gap > o.gap || mag > held.mag * 1.2 + 2;
      held.pressure *= Math.exp(-gap / o.memory);
      const steady = mag >= held.mag * 0.97;
      held.last = now;
      held.mag = mag;
      if (now - held.at < o.hold) return HOLD;
      if (fresh) held.pushing = true;
      if (!held.pushing && !steady) return HOLD;
      held.pressure += mag * (held.pushing ? 1 : 0.35);
      if (held.pressure >= o.push) {
        reset();
        return NATIVE;
      }
      return { kind: "set", to: held.y + dir * Math.min(o.give, (held.pressure / o.push) * o.give) };
    }

    const chained = now - predAt < o.chain && predDir === dir;
    const base = chained ? (dir > 0 ? Math.max(pred, y) : Math.min(pred, y)) : y;
    const target = base + delta;
    pred = target;
    predAt = now;
    predDir = dir;
    const stop = crossed(stops, y, target, dir);
    if (stop === null) return NATIVE;
    held = { y: stop, dir, at: now, last: now, mag, pressure: 0, pushing: false };
    return { kind: "glide", to: stop };
  };

  const settle = (y: number, now: number): DetentAction | null => {
    if (!held || now - held.last < o.spring) return null;
    held.pushing = false;
    return Math.abs(y - held.y) > 1 ? { kind: "glide", to: held.y } : null;
  };

  return { wheel, settle, reset, holding: () => (held ? held.y : null) };
}
