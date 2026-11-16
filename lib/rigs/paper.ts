import { animate } from "animejs";
import { Group, type Object3D } from "three";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { must } from "@/lib/must";
import { LANDING_BODY, LANDING_ORBIT, createKit, deg, frac, path, roll, tilt, unit, yaw, type Formation, type Rig, type Vec } from "@/lib/rigs/kit";
import { MAST, PAPER, PAPER_BODY, PRESS, fanned, sheetY } from "@/lib/rigs/states/paper";
import type { RigState, Unit } from "@/lib/rigs/types";

const S = PAPER.scale;
const TURN = Math.PI * 2;

// Where the body formations circle: `swarmX` in the base state, swung with the engine on the beat views so the swarm keeps
// its place on screen the way the deck does (listing-windows `sway`).
function centre(s: RigState): [number, number] {
  const e = s.parts?.engine;
  const k = PAPER.swarmX / PAPER.engineX;
  return [(e?.x ?? PAPER.engineX) * k, (e?.z ?? 0) * k];
}

// An engine-local point in world space, where the cubes fly. The beat views swing the engine with the camera
// (listing-windows `sway`), so the state says where it is parked.
function toWorld(s: RigState, p: Vec): Vec {
  const e = s.parts?.engine;
  return [(e?.x ?? PAPER.engineX) + p[0] * S, p[1] * S, (e?.z ?? 0) + p[2] * S];
}

// A closed loop through `points` (the first point repeated last), sampled by the share `t` of its length.
function loop(points: Vec[]) {
  return path([...points, must(points[0], "loop start")]);
}

/**
 * Which slot of `to` each cube takes so it travels as far as it can from where `from` left it: the longest
 * cube-to-slot moves are taken first, each cube and each slot once.
 */
function farthest(from: Unit[], to: Unit[]): number[] {
  const moves = from.flatMap((a, n) => to.map((b, m) => ({ n, m, d: Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) })));
  moves.sort((p, q) => q.d - p.d);
  const order: number[] = Array.from({ length: from.length }, () => -1);
  const taken = new Set<number>();
  for (const { n, m } of moves) {
    if (order[n] !== -1 || taken.has(m)) continue;
    order[n] = m;
    taken.add(m);
  }
  return order;
}

export function buildPaperRig(): Rig {
  // The engine scales the deck; the ping and click plane rest on its top in world space.
  const k = createKit({ floor: 3.6, surface: PAPER.base * S });
  const { m } = k;
  const engine = k.part("engine", { scale: S, x: PAPER.engineX }, undefined, false);

  // The press bed: a square deck with a violet trim, the spindle the editions stack on and its foot.
  const base = k.part("base", {}, engine);
  base.add(k.box(3.5, 0.3, 3.5, m.body, [0, 0.15, -0.1]));
  base.add(k.box(3.54, 0.04, 3.54, m.violet, [0, PAPER.base - 0.02, -0.1]));
  const spindle = k.part("spindle", {}, engine);
  spindle.add(k.cyl(0.3, 0.36, 0.16, 12, m.panel, [0, PAPER.base + 0.08, 0]));
  k.rod(spindle, [0, PAPER.base, 0], [0, sheetY(PAPER.sheets - 1) + 0.6, 0], 0.1, m.metal);

  // Eight folded editions in tiers on the spindle: a plate, the violet fold, a headline bar and two column rules.
  const sheets = Array.from({ length: PAPER.sheets }, (_, i) => {
    const sheet = k.part(`sheet${i}`, { y: sheetY(i) }, engine);
    sheet.add(k.box(2.1, 0.09, 1.4, i % 2 ? m.body : m.panel));
    sheet.add(k.box(2.12, 0.1, 0.08, m.violet, [0, 0.004, 0.68]));
    sheet.add(k.box(1.7, 0.012, 0.22, m.deep, [0, 0.05, -0.4]));
    sheet.add(k.box(1.7, 0.006, 0.05, i % 2 ? m.panel : m.body, [0, 0.048, -0.06]), k.box(1.05, 0.006, 0.05, i % 2 ? m.panel : m.body, [-0.32, 0.048, 0.2]));
    sheet.add(k.cyl(0.16, 0.16, 0.14, 10, m.metal));
    return sheet;
  });
  for (let s = 0; s < PAPER.sections; s++) k.anchor(`sec-${s}`, must(sheets[Math.min(s, PAPER.sheets - 1)], "sheet"), [1.0, 0.16, 0.62]);
  k.anchor("faq", must(sheets[PAPER.sheets - 1], "last sheet"), [0, 0.5, 0]);

  // The roller column: two frames, five rollers that roll on idle and the paper web zig-zagging between them.
  const press = k.part("press", {}, engine);
  for (const x of [-PRESS.frameX, PRESS.frameX]) press.add(k.box(0.14, PRESS.beam - PAPER.base, 0.38, m.deep, [x, (PRESS.beam + PAPER.base) / 2, PRESS.z]));
  press.add(k.box(3.0, 0.18, 0.56, m.body, [0, PRESS.beam + 0.09, PRESS.z]));
  const rollers: Object3D[] = PRESS.rollers.map((y, r) => {
    const axle = new Group();
    axle.position.set(0, y, PRESS.z + (r % 2 ? 0.14 : -0.14));
    axle.rotation.z = Math.PI / 2;
    const drum = k.cyl(0.17, 0.17, 2.5, 16, r % 2 ? m.metal : m.panel);
    drum.add(k.box(0.04, 2.5, 0.05, m.violet, [0.17, 0, 0]), k.box(0.04, 2.5, 0.05, m.violet, [-0.17, 0, 0]));
    axle.add(drum);
    press.add(axle);
    return drum;
  });
  PRESS.rollers.forEach((y, r) => {
    const next = PRESS.rollers[r + 1];
    if (next === undefined) return;
    const web = k.rod(press, [0, y, PRESS.z + (r % 2 ? 0.31 : -0.31)], [0, next, PRESS.z + (r % 2 ? -0.31 : 0.31)], 0.02, m.panel);
    web.scale.x = 2.3 / 0.02;
  });

  // The masthead: the banner across the frames, the beacon on its mast with a turning crown ring and broadcast ripples.
  const masthead = k.part("masthead", {}, engine);
  masthead.add(k.box(2.9, 0.86, 0.12, m.deep, [0, MAST.y, MAST.z]));
  masthead.add(k.box(2.4, 0.18, 0.02, m.violet, [0, MAST.y + 0.16, MAST.z + 0.07]));
  masthead.add(k.box(2.4, 0.03, 0.02, m.panel, [0, MAST.y - 0.12, MAST.z + 0.07]), k.box(1.3, 0.03, 0.02, m.panel, [-0.55, MAST.y - 0.24, MAST.z + 0.07]));
  k.rod(masthead, [0, PRESS.beam + 0.18, PRESS.z], [0, MAST.beacon - 0.2, PRESS.z], 0.08, m.metal);
  const crystal = k.beacon(masthead, [0, MAST.beacon, PRESS.z], 0.2, 1.6, 8);
  const ring = new Group();
  ring.position.set(0, MAST.beacon, PRESS.z);
  ring.add(k.torus(0.52, 0.035, m.violet), k.box(0.12, 0.06, 0.12, m.violet, [0.52, 0, 0]), k.box(0.12, 0.06, 0.12, m.violet, [-0.52, 0, 0]));
  masthead.add(ring);
  k.spinner("crown", ring);
  k.ripple(masthead, [0, MAST.beacon - 0.3, PRESS.z], 0.42, 3, 2600);
  k.anchor("masthead", masthead, [0, MAST.beacon + 0.5, PRESS.z]);

  for (const [desk, x] of Object.entries(MAST.tabs)) {
    k.part(`tab-${desk}`, { x, y: MAST.tabY, z: PRESS.z }, engine).add(k.box(0.56, 0.24, 0.16, m.violet));
  }

  const photo = k.part("photo", { x: -0.6, y: PAPER.base + 0.12, z: 1.2, scale: 0.0001 }, engine);
  photo.add(k.box(1.2, 0.08, 0.06, m.deep, [0, 0.385, 0]), k.box(1.2, 0.08, 0.06, m.deep, [0, -0.385, 0]));
  photo.add(k.box(0.08, 0.69, 0.06, m.deep, [-0.56, 0, 0]), k.box(0.08, 0.69, 0.06, m.deep, [0.56, 0, 0]));
  photo.add(k.box(1.04, 0.69, 0.02, m.crystal));
  k.anchor("photo", photo, [0, 0.7, 0]);

  const post = k.part("post", { x: 0.6, y: PAPER.base + 0.12, z: 1.2, scale: 0.0001 }, engine);
  post.add(k.box(0.8, 0.8, 0.08, m.deep));
  post.add(k.box(0.6, 0.6, 0.02, m.crystal, [0, 0, 0.045]));
  k.anchor("post", post, [0, 0.65, 0]);

  // The sources spike at the front corner of the deck, its clipped slips stacked up the rod.
  const clips = k.part("clips", {}, engine);
  k.rod(clips, [1.45, PAPER.base, 1.3], [1.45, PAPER.base + 1.5, 1.3], 0.06, m.metal);
  for (const y of [0.35, 0.7, 1.05]) clips.add(k.box(0.5, 0.04, 0.34, m.violet, [1.45, PAPER.base + y, 1.3]));
  k.anchor("sources", clips, [1.45, PAPER.base + 1.8, 1.3]);

  k.units();

  // Every formation places slot `m`; the slot orders below decide which cube takes which slot.
  const shapes: Record<string, Formation> = {};

  // Hero and end: three orbit rings at the tower's foot, waist and crown, tilted apart and turning against each other.
  const TIERS = [
    { r: 2.9, y: 0.95, tilt: 10, phase: 0, dir: 1 },
    { r: 2.5, y: 3.8, tilt: -14, phase: 60, dir: -1 },
    { r: 2.1, y: 6.7, tilt: 9, phase: 120, dir: 1 },
  ];
  shapes["paper:orbit"] = (m, step) => {
    const tier = must(TIERS[m % 3], "orbit tier");
    const a = (Math.floor(m / 3) / 9) * TURN + tier.dir * step * TURN * 0.2;
    const p = yaw(tilt([Math.sin(a) * tier.r, 0, Math.cos(a) * tier.r], tier.tilt), tier.phase);
    return unit([p[0], p[1] + tier.y, p[2]], 0, deg(a), 0, 1);
  };

  // Type through the press: up a helix round the tower, in over the beam, down through the rollers and out again.
  const pressLoops = new WeakMap<RigState, (t: number) => Vec>();
  shapes["paper:press"] = (m, step, s) => {
    let at = pressLoops.get(s);
    if (!at) {
      const top = toWorld(s, [0, PRESS.beam + 0.2, PRESS.z]);
      const foot = toWorld(s, [0, PAPER.base + 0.3, PRESS.z]);
      const [cx, cz] = centre(s);
      const from = Math.atan2(foot[0] - cx, foot[2] - cz);
      const helix = Array.from({ length: 25 }, (_, i): Vec => {
        const a = from + (i / 24) * TURN;
        return [cx + Math.sin(a) * 2.65, 0.5 + (i / 24) * 6.2, cz + Math.cos(a) * 2.65];
      });
      at = loop([foot, ...helix, top]);
      pressLoops.set(s, at);
    }
    const t = m / UNIT_COUNT + step * 0.5;
    return unit(at(frac(t)), 0, t * 720, 0, 1);
  };

  // Gyroscope rings at three heights: a wide one round the deck, two crossed through the stack, a small one at the banner.
  const GYRO = [
    { from: 0, count: 9, r: 2.75, y: 0.55, pitch: 0, bank: 0, dir: 1 },
    { from: 9, count: 6, r: 2.3, y: 3.6, pitch: 64, bank: 0, dir: -1 },
    { from: 15, count: 6, r: 2.3, y: 3.6, pitch: 0, bank: 64, dir: 1 },
    { from: 21, count: 6, r: 2, y: 6.6, pitch: 0, bank: 0, dir: -1 },
  ];
  shapes["paper:rings"] = (m, step, s) => {
    let g = must(GYRO[0], "gyro ring");
    for (const ring of GYRO) if (m >= ring.from) g = ring;
    const a = ((m - g.from) / g.count) * TURN + g.dir * step * TURN * 0.6;
    const p = roll(tilt([Math.sin(a) * g.r, 0, Math.cos(a) * g.r], g.pitch), g.bank);
    const [cx, cz] = centre(s);
    return unit([cx + p[0], p[1] + g.y, cz + p[2]], 0, deg(a), 0, 1);
  };

  // Type arcing round the outside of the fanned stack from edition to edition, each hop from one corner of a sheet to the
  // far corner of the next, then sweeping wide and low round the tower back to the first sheet.
  const fanLoops = new WeakMap<RigState, (t: number) => Vec>();
  shapes["paper:fan"] = (m, step, s) => {
    let at = fanLoops.get(s);
    if (!at) {
      const corners = Array.from({ length: PAPER.sheets }, (_, j): Vec => {
        const pose = s.parts?.[`sheet${j}`];
        const side = j % 2 ? -1 : 1;
        const c = yaw([side * 1.0, 0, side * 0.62], pose?.rotateY ?? 0);
        return [c[0], (pose?.y ?? sheetY(j)) + 0.14, c[2] + (pose?.z ?? 0)];
      });
      const points: Vec[] = [];
      corners.forEach((c, j) => {
        points.push(toWorld(s, c));
        const next = corners[j + 1];
        if (!next) return;
        const a = Math.atan2(c[0], c[2]);
        const turn = Math.atan2(next[0], next[2]) - a;
        const d = Math.atan2(Math.sin(turn), Math.cos(turn));
        for (const f of [1 / 3, 2 / 3]) points.push(toWorld(s, [Math.sin(a + d * f) * 1.85, c[1] + (next[1] - c[1]) * f + 0.4, Math.cos(a + d * f) * 1.85]));
      });
      // The sweep circles the swarm centre in world space, from the top sheet's corner down to the first one's.
      const top = toWorld(s, must(corners[PAPER.sheets - 1], "top corner"));
      const first = toWorld(s, must(corners[0], "first corner"));
      const [cx, cz] = centre(s);
      const from = Math.atan2(top[0] - cx, top[2] - cz);
      // At least half a turn, so the sweep always wraps the tower.
      const arc = ((Math.atan2(first[0] - cx, first[2] - cz) - from) % TURN + TURN) % TURN;
      const sweep = arc < Math.PI ? arc + TURN : arc;
      for (let i = 1; i < 12; i++) {
        const f = i / 12;
        const a = from + sweep * f;
        points.push([cx + Math.sin(a) * 2.65, top[1] + (first[1] - top[1]) * f + Math.sin(Math.PI * f) * 0.8, cz + Math.cos(a) * 2.65]);
      }
      at = loop(points);
      fanLoops.set(s, at);
    }
    const t = m / UNIT_COUNT + step * 0.24;
    return unit(at(frac(t)), 0, t * 540, 0, 1);
  };

  // A wavy crown of type over the masthead, and a ticker belt running round the banner beneath it.
  const tickers = new WeakMap<RigState, (t: number) => Vec>();
  shapes["paper:crown"] = (m, step, s) => {
    if (m < 18) {
      const a = (m / 18) * TURN + step * TURN * 0.55;
      const [cx, cz] = centre(s);
      return unit([cx + Math.sin(a) * 2.7, 6.95 + Math.sin(a * 3 + step * TURN) * 0.45, cz + Math.cos(a) * 2.7], 0, deg(a), 0, 1);
    }
    let at = tickers.get(s);
    if (!at) {
      const belt = Array.from({ length: 16 }, (_, i): Vec => {
        const a = (i / 16) * TURN;
        return toWorld(s, [Math.sin(a) * 1.75, MAST.y, MAST.z + 0.1 + Math.cos(a) * 0.5]);
      });
      at = loop(belt);
      tickers.set(s, at);
    }
    const t = (m - 18) / 9 + step * 0.5;
    return unit(at(frac(t)), 0, t * 360, 0, 1);
  };

  // A double helix of type widening as it climbs, like sheets thrown off the press.
  shapes["paper:spiral"] = (m, step, s) => {
    const h = Math.floor(m / 2) / 13;
    const a = h * TURN * 1.25 + (m % 2) * Math.PI + step * TURN * 0.5;
    const r = 0.9 + h * 1.8;
    const [cx, cz] = centre(s);
    return unit([cx + Math.sin(a) * r, 0.45 + h * 6.5, cz + Math.cos(a) * r], 0, deg(a), 0, 1);
  };

  // Slot orders: each body formation hands every cube the slot furthest from where the formation before it in the beat
  // cycle leaves that cube, so every beat throws the whole swarm across the tower the way a landing chapter does. The
  // orbit is ordered against the first body formation, which follows it on the end chapter's first beat.
  const reference: RigState = { name: "reference", cam: { rot: 0, pitch: 0, dist: 1, y: 0 }, parts: fanned(PAPER.sheets) };
  const identity = Array.from({ length: UNIT_COUNT }, (_, n) => n);
  const placed = (name: string, order: number[], step: number) => order.map((m) => must(shapes[name], name)(m, step, reference));
  const orders: Record<string, number[]> = { [PAPER_BODY[0]]: identity };
  PAPER_BODY.forEach((name, i) => {
    const prev = PAPER_BODY[i - 1];
    if (prev) orders[name] = farthest(placed(prev, must(orders[prev], prev), LANDING_BODY.reach), placed(name, identity, 0));
  });
  orders["paper:orbit"] = farthest(placed(PAPER_BODY[0], identity, 0), placed("paper:orbit", identity, LANDING_ORBIT.reach));
  for (const [name, shape] of Object.entries(shapes)) {
    const order = must(orders[name], `${name} slot order`);
    k.formations[name] = (n, step, s) => shape(must(order[n], "slot"), step, s);
    k.moving[name] = name === "paper:orbit" ? { ...LANDING_ORBIT } : { ...LANDING_BODY };
  }

  // The press runs on idle: rollers roll against each other and the beacon turns.
  k.idle.push(() => {
    rollers.forEach((drum, r) => k.loop(animate(drum, { rotateY: r % 2 ? -360 : 360, duration: 2400, ease: "linear", loop: true })));
    k.loop(animate(crystal, { rotateY: 360, duration: 10000, ease: "linear", loop: true }));
  });

  return k.finish();
}
