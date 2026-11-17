import { eases } from "animejs";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { ARC, arcPoints, pointAt } from "@/lib/motion/arc";
import { must } from "@/lib/must";
import type { Vec } from "@/lib/rigs/kit";
import { paperShapes, paperTiming } from "@/lib/rigs/paper";
import { MAST, PAPER, PAPER_BODY, PRESS, STACK, delivered, paperStates } from "@/lib/rigs/states/paper";
import { BEAT_TURN, BEAT_VIEWS, beatViewScene } from "@/lib/rigs/states/listing-windows";
import type { RigState, Unit } from "@/lib/rigs/types";

// Works out lib/rigs/paper.ts SLOT_ORDERS: which slot of each formation every cube takes on the paper stage. Too slow to
// run at page load, so scripts/paper-slot-orders.ts prints the table and lib/rigs/paper-orders.test.ts keeps it current.

const S = PAPER.scale;
const { folder: FOLDER, reel: REEL, fountain: FOUNT, bed: BED } = PRESS;

// The press's bulk as engine-local boxes, low corner then high corner: the bed, the printing units under their fountain,
// the folder, the roll on its stand, the delivery stack and the masthead plate on its posts.
const railFrom = Math.min(...PRESS.units) - 0.55;
const railTo = Math.max(...PRESS.units) + 0.55;
const BULK: [Vec, Vec][] = [
  [[BED.from, 0, -BED.z], [BED.to, PAPER.base, BED.z]],
  [[railFrom, PAPER.base, -PRESS.frameZ - 0.07], [railTo, FOUNT.y + 0.1, PRESS.frameZ + 0.07]],
  [[FOLDER.x - FOLDER.half, PAPER.base, -FOLDER.z], [FOLDER.x + FOLDER.half, FOLDER.top + 0.5, FOLDER.z]],
  [[REEL.x - REEL.r, PAPER.base, -0.83], [REEL.x + REEL.r, REEL.y + REEL.r, 0.83]],
  [[STACK.x - 0.45, PAPER.base, -0.56], [STACK.x + 0.45, STACK.waitY, 0.56]],
  [[-MAST.width / 2, PRESS.railY, MAST.z - 0.1], [MAST.width / 2, MAST.tabY + 0.1, MAST.z + 0.1]],
];

/** How much of the straight move from `a` to `b` (world space, the press parked where the base state has it) runs inside the press. */
function buried(a: Vec, b: Vec): number {
  const length = Math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 + (b[2] - a[2]) ** 2);
  let inside = 0;
  for (const [lo, hi] of BULK) {
    let enter = 0;
    let leave = 1;
    for (let i = 0; i < 3 && enter < leave; i++) {
      const o = ((a[i] as number) - (i === 0 ? PAPER.engineX : 0)) / S;
      const v = ((b[i] as number) - (a[i] as number)) / S;
      const l = lo[i] as number;
      const h = hi[i] as number;
      if (Math.abs(v) < 1e-9) {
        if (o < l || o > h) leave = enter;
        continue;
      }
      const t0 = (l - o) / v;
      const t1 = (h - o) / v;
      enter = Math.max(enter, Math.min(t0, t1));
      leave = Math.min(leave, Math.max(t0, t1));
    }
    if (leave > enter) inside += (leave - enter) * length;
  }
  return inside;
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

// The spine's transit (lib/motion/spine.ts unitTracks): cube n leaves 0.38 * ((7n) % 27) / 26 into the beat and eases
// inOut(3) over 0.62 of it along its arc (lib/motion/arc.ts arcPoints with ARC, the paper's arcTransit), which lays every
// arc out along its move and across its heading in proportion to the move's length. PROFILE holds, at SAMPLES instants
// through the beat, each cube's arc along a unit move: how far along it is, how far across, how high it lifts and how far
// it bows.
const SAMPLES = 17;
const PROFILE = (() => {
  const ease = eases.inOut(3);
  const out = new Float64Array(SAMPLES * UNIT_COUNT * 4);
  const at: Unit = { x: 0, y: 0, z: 0, rotateX: 0, rotateY: 0, rotateZ: 0 };
  for (let n = 0; n < UNIT_COUNT; n++) {
    const from: Unit = { x: 0, y: 0, z: 0, rotateX: 0, rotateY: 0, rotateZ: 0 };
    const to: Unit = { ...from, x: 1 };
    const points = arcPoints(from, to, n, ARC);
    const lead = (0.38 * ((n * 7) % UNIT_COUNT)) / (UNIT_COUNT - 1);
    for (let f = 0; f < SAMPLES; f++) {
      const e = ease(clamp01((f / (SAMPLES - 1) - lead) / 0.62));
      pointAt(points, e, at);
      out.set([e, at.x, at.y, at.z], (f * UNIT_COUNT + n) * 4);
    }
  }
  return out;
})();

/**
 * A transit a slot order is chosen on: each move leaves a point of `from` and arrives at a point of `to`, each looked up
 * by the moving cube's number n or by the slot s it takes in the formation being ordered (`by`: "cube" or "slot").
 * `ahead` is the way the leaving point was moving as its hold ended, looked up as `from` is. A leg's moves count
 * `weight` towards their worth, by how often the page plays them; every leg counts for clearance between cubes.
 */
type Leg = { from: Vec[]; to: Vec[]; ahead: Vec[]; by: readonly ["cube" | "slot", "cube" | "slot"]; weight: number };

const ends = (leg: Leg, n: number, s: number): [Vec, Vec, Vec] => {
  const i = leg.by[0] === "cube" ? n : s;
  return [must(leg.from[i], "leg start"), must(leg.to[leg.by[1] === "cube" ? n : s], "leg end"), must(leg.ahead[i], "leg heading")];
};

// A move is worth its length, less CLEAR for every unit of it inside the press, so a cube crosses the stage round or
// over the press rather than through it, less BACK as it turns back on the way its hold was carrying it, and SNAP more
// once it doubles back by more than 120°.
const CLEAR = 1.5;
const BACK = 2;
const SNAP = 2;
function worth(legs: Leg[], n: number, s: number): number {
  let w = 0;
  for (const leg of legs) {
    if (!leg.weight) continue;
    const [a, b, v] = ends(leg, n, s);
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const dz = b[2] - a[2];
    const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const speed = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
    const turn = length > 1e-6 && speed > 1e-6 ? (dx * v[0] + dy * v[1] + dz * v[2]) / (length * speed) : 0;
    w += leg.weight * (length - CLEAR * buried(a, b) - BACK * Math.max(0, -turn) - (turn < -0.5 ? SNAP : 0));
  }
  return w;
}

// The clearance a transit should keep between cube centres, a cube and half another apart.
const GOAL = 0.36;

/** Every cube-to-slot move's worth over `legs`, by cube then slot. */
function worths(legs: Leg[]): Float64Array {
  const value = new Float64Array(UNIT_COUNT * UNIT_COUNT);
  for (let n = 0; n < UNIT_COUNT; n++) for (let s = 0; s < UNIT_COUNT; s++) value[n * UNIT_COUNT + s] = worth(legs, n, s);
  return value;
}

/** Which slot each cube takes so its moves are worth the most: the most valuable moves are taken first, each cube and each slot once. */
function rank(value: Float64Array): number[] {
  const N = UNIT_COUNT;
  const moves = Array.from({ length: N * N }, (_, k) => k).sort((p, q) => (value[q] as number) - (value[p] as number));
  const order: number[] = Array.from({ length: N }, () => -1);
  const taken = new Set<number>();
  for (const k of moves) {
    const n = Math.floor(k / N);
    if (order[n] !== -1 || taken.has(k % N)) continue;
    order[n] = k % N;
    taken.add(k % N);
  }
  return order;
}

/**
 * Cubes of `start` that pass closer than GOAL on the way through `legs` trade slots, the closest first, wherever a trade
 * opens the gaps and gives up less than SLACK of the moves' worth (`value`).
 */
const SLACK = 1;
const PASSES = 4;
function untangle(legs: Leg[], value: Float64Array, start: number[]): number[] {
  const N = UNIT_COUNT;
  const order = [...start];

  // Where every leg's move puts each cube, for each slot it could take, at each sampled instant, and the box it sweeps.
  const traced = legs.map((leg) => {
    const at = new Float32Array(N * N * SAMPLES * 3);
    const box = new Float32Array(N * N * 6);
    for (let n = 0; n < N; n++) {
      for (let s = 0; s < N; s++) {
        const [a, b] = ends(leg, n, s);
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const dz = b[2] - a[2];
        const travel = Math.sqrt(dx * dx + dy * dy + dz * dz);
        const flat = Math.sqrt(dx * dx + dz * dz);
        const sideX = flat > 1e-6 ? -dz / flat : 1;
        const sideZ = flat > 1e-6 ? dx / flat : 0;
        const k = n * N + s;
        const lo = [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY];
        const hi = [Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY];
        for (let f = 0; f < SAMPLES; f++) {
          const p = (f * N + n) * 4;
          const along = PROFILE[p] as number;
          const across = PROFILE[p + 1] as number;
          const lift = PROFILE[p + 2] as number;
          const bow = PROFILE[p + 3] as number;
          const o = (k * SAMPLES + f) * 3;
          at[o] = a[0] + dx * across + sideX * travel * bow;
          at[o + 1] = a[1] + dy * along + travel * lift;
          at[o + 2] = a[2] + dz * across + sideZ * travel * bow;
          for (let c = 0; c < 3; c++) {
            lo[c] = Math.min(lo[c] as number, at[o + c] as number);
            hi[c] = Math.max(hi[c] as number, at[o + c] as number);
          }
        }
        box.set([...lo, ...hi], k * 6);
      }
    }
    return { at, box };
  });
  // The least distance, up to GOAL, between cubes i and j through every leg when they take slots si and sj. A leg whose
  // boxes keep the two apart needs no sampling.
  const clearance = (i: number, si: number, j: number, sj: number) => {
    let g = GOAL;
    const ki = i * N + si;
    const kj = j * N + sj;
    for (const { at, box } of traced) {
      let apart = 0;
      for (let c = 0; c < 3; c++) apart = Math.max(apart, (box[ki * 6 + c] as number) - (box[kj * 6 + 3 + c] as number), (box[kj * 6 + c] as number) - (box[ki * 6 + 3 + c] as number));
      if (apart >= g) continue;
      for (let f = 0; f < SAMPLES; f++) {
        const p = (ki * SAMPLES + f) * 3;
        const q = (kj * SAMPLES + f) * 3;
        const dx = (at[p] as number) - (at[q] as number);
        const dy = (at[p + 1] as number) - (at[q + 1] as number);
        const dz = (at[p + 2] as number) - (at[q + 2] as number);
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < g * g) g = Math.sqrt(d2);
      }
    }
    return g;
  };

  const slot = (n: number) => order[n] as number;
  const gap = new Float64Array(N * N);
  const miss = (g: number) => (GOAL - g) ** 2;
  const row = (c: number) => {
    let sum = 0;
    for (let j = 0; j < N; j++) if (j !== c) sum += miss(gap[c * N + j] as number);
    return sum;
  };
  const fill = (c: number, from = 0) => {
    for (let j = from; j < N; j++) {
      if (j === c) continue;
      const g = clearance(c, slot(c), j, slot(j));
      gap[c * N + j] = g;
      gap[j * N + c] = g;
    }
  };
  for (let c = 0; c < N; c++) fill(c, c + 1);
  for (let pass = 0; pass < PASSES; pass++) {
    const ranked = Array.from({ length: N }, (_, c) => c)
      .map((c) => ({ c, cost: row(c) }))
      .filter((r) => r.cost > 0)
      .sort((p, q) => q.cost - p.cost);
    let traded = false;
    for (const { c } of ranked) {
      if (row(c) === 0) continue;
      // The cube c passes closest: a trade has to take c further from it to be worth weighing in full.
      let worst = -1;
      for (let j = 0; j < N; j++) if (j !== c && (worst < 0 || (gap[c * N + j] as number) < (gap[c * N + worst] as number))) worst = j;
      let best = -1;
      let gain = 1e-9;
      const sc = slot(c);
      for (let o = 0; o < N; o++) {
        if (o === c) continue;
        const so = slot(o);
        if ((value[c * N + so] as number) + (value[o * N + sc] as number) < (value[c * N + sc] as number) + (value[o * N + so] as number) - SLACK) continue;
        if (o !== worst && clearance(c, so, worst, slot(worst)) <= (gap[c * N + worst] as number)) continue;
        const before = row(c) + row(o) - miss(gap[c * N + o] as number);
        let after = miss(clearance(c, so, o, sc));
        for (let j = 0; j < N && after < before - gain; j++) {
          if (j === c || j === o) continue;
          after += miss(clearance(c, so, j, slot(j))) + miss(clearance(o, sc, j, slot(j)));
        }
        if (before - after > gain) {
          gain = before - after;
          best = o;
        }
      }
      if (best < 0) continue;
      order[c] = slot(best);
      order[best] = sc;
      fill(c);
      fill(best);
      traded = true;
    }
    if (!traded) break;
  }
  return order;
}

/**
 * The slot orders of every paper formation. Each body formation first hands every cube the slot its move from the
 * formation before it in the beat cycle is worth most to (rank, worth): far across the stage, the way a landing chapter
 * throws the swarm, but round or over the press rather than through it, and on the way its hold was carrying it. Then
 * each formation trades slots to keep its cubes clear of one another on every move into and out of it (untangle).
 */
export function paperSlotOrders(): Record<string, number[]> {
  const shapes = paperShapes();
  // Beats run between neighbouring beat views, the press parked at every sixteenth of a turn of the camera.
  const reference: RigState = { name: "reference", cam: { rot: 0, pitch: 0, dist: 1, y: 0 }, parts: delivered(PAPER.sheets) };
  const parked = (turn: number): RigState => {
    const a = (turn * Math.PI) / 180;
    return { ...reference, parts: { ...reference.parts, engine: { x: PAPER.engineX * Math.cos(a), z: -PAPER.engineX * Math.sin(a) } } };
  };
  const beats = Array.from({ length: 16 }, (_, v) => [parked((v * BEAT_TURN) / 2), parked((v * BEAT_TURN) / 2 + BEAT_TURN)] as const);
  // The page's moves out of the beat cycle: each chapter from the photo to the faq played through its beat views and
  // handing over from its last view into the next, the faq into the end chapter's rings, the rings into the end's first
  // beat, and the hero's orbit into the photo chapter. Between chapters the press swings with the chapter cameras much
  // further than between beats, and the formations meet out of their beat cycle.
  const state = (key: string) => must(paperStates[key], `${key} state`);
  const chapters = ["photo", "story", ...Array.from({ length: PAPER.sections }, (_, k) => `s${k}`), "post", "sources", "faq"];
  const handovers = [
    ...chapters.slice(1).map((key, c) => [state(beatViewScene(must(chapters[c], "chapter"), BEAT_VIEWS)), state(key)] as const),
    [state("faq"), state("end")] as const,
    [state("end"), state(beatViewScene("end", 1))] as const,
    [state("hero"), state("photo")] as const,
  ];
  const formationOf = (s: RigState) => must(s.formation, `${s.name} formation`);
  const identity = Array.from({ length: UNIT_COUNT }, (_, n) => n);
  // Every slot of `name` at `step` in state `s`, worked out once a state.
  const placed = new WeakMap<RigState, Map<string, Vec[]>>();
  const slotsAt = (name: string, step: number, s: RigState): Vec[] => {
    const known = placed.get(s) ?? new Map<string, Vec[]>();
    placed.set(s, known);
    const key = `${name}@${step}`;
    const hit = known.get(key);
    if (hit) return hit;
    const shape = must(shapes[name], name);
    const slots = identity.map((m): Vec => {
      const u = shape(m, step, s);
      return [u.x, u.y, u.z];
    });
    known.set(key, slots);
    return slots;
  };
  // Where `name` leaves each slot as its hold ends in state `s`, and the way each was heading.
  const leaving = (name: string, s: RigState) => {
    const { frames, reach } = paperTiming(name);
    const end = slotsAt(name, reach, s);
    const before = slotsAt(name, reach - reach / frames, s);
    const ahead = end.map((e, m): Vec => {
      const [x, y, z] = must(before[m], "hold sample");
      return [e[0] - x, e[1] - y, e[2] - z];
    });
    return { end, ahead };
  };
  const take = (points: Vec[], order: number[]) => order.map((m) => must(points[m], "slot point"));
  type Views = readonly (readonly [RigState, RigState])[];
  // Moves into `name` from `prev` (its cubes taken in `order`), out of `name` into `next`, and from `name` into itself,
  // the first view of each weighing its moves' worth by `weight`.
  const into = (prev: string, order: number[], name: string, views: Views, weight = 1): Leg[] =>
    views.map(([a, b], v): Leg => {
      const { end, ahead } = leaving(prev, a);
      return { from: take(end, order), ahead: take(ahead, order), to: slotsAt(name, 0, b), by: ["cube", "slot"], weight: v ? 0 : weight };
    });
  const onto = (name: string, next: string, order: number[], views: Views, weight = 1): Leg[] =>
    views.map(([a, b], v): Leg => {
      const { end, ahead } = leaving(name, a);
      return { from: end, ahead, to: take(slotsAt(next, 0, b), order), by: ["slot", "cube"], weight: v ? 0 : weight };
    });
  const again = (name: string, views: Views, weight = 1): Leg[] =>
    views.map(([a, b], v): Leg => {
      const { end, ahead } = leaving(name, a);
      return { from: end, ahead, to: slotsAt(name, 0, b), by: ["slot", "slot"], weight: v ? 0 : weight };
    });
  // A hand-over plays once a page where a beat plays every card, so it weighs a move's worth that much less.
  const HANDOVER = 0.2;
  const chain: Record<string, number[]> = { [PAPER_BODY[0]]: identity };
  const of = (name: string) => must(chain[name], `${name} order`);
  // Every move into and out of `name` whose other end already has an order: the beats either side of a body formation
  // and every page move it takes part in.
  const legsFor = (name: string) => {
    const legs: Leg[] = [];
    const j = (PAPER_BODY as readonly string[]).indexOf(name);
    if (j >= 0) {
      const prev = must(PAPER_BODY[(j + PAPER_BODY.length - 1) % PAPER_BODY.length], "previous formation");
      const next = must(PAPER_BODY[(j + 1) % PAPER_BODY.length], "next formation");
      if (chain[prev]) legs.push(...into(prev, of(prev), name, beats));
      if (chain[next]) legs.push(...onto(name, next, of(next), beats));
    }
    for (const view of handovers) {
      const [a, b] = view.map(formationOf) as [string, string];
      if (a === name && b === name) legs.push(...again(name, [view], HANDOVER));
      else if (b === name && chain[a]) legs.push(...into(a, of(a), name, [view], HANDOVER));
      else if (a === name && chain[b]) legs.push(...onto(name, b, of(b), [view], HANDOVER));
    }
    return legs;
  };
  // The body formations in cycle order, then the faq's answers, the end chapter's rings and the hero's orbit, each
  // ranked against the orders before it; then, twice round, each in turn untangled against every move into and out of it.
  const named = [...PAPER_BODY, ...new Set(["faq", "end", "hero"].map((key) => formationOf(state(key))))];
  for (const name of named.slice(1)) chain[name] = rank(worths(legsFor(name)));
  for (const name of [...named, ...named]) {
    const legs = legsFor(name);
    chain[name] = untangle(legs, worths(legs), of(name));
  }
  return chain;
}
