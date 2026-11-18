import { animate } from "animejs";
import { Group, type Material, type Object3D } from "three";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { must } from "@/lib/must";
import { LANDING_BODY, LANDING_ORBIT, createKit, deg, frac, path, tilt, unit, yaw, type Formation, type Rig, type Vec } from "@/lib/rigs/kit";
import { MAST, PAPER, PRESS, STACK, sheetY } from "@/lib/rigs/states/paper";
import type { RigState } from "@/lib/rigs/types";

const S = PAPER.scale;
const TURN = Math.PI * 2;
const { folder: FOLDER, reel: REEL, fountain: FOUNT, bed: BED } = PRESS;

// Where the body formations centre: `swarmX` in the base state, swung with the engine on the beat views so the swarm keeps
// its place on screen the way the press does (listing-windows `sway`).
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

// One loop per state, built on first use: the loops depend on where the state parks the engine.
function perState(build: (s: RigState) => (t: number) => Vec) {
  const loops = new WeakMap<RigState, (t: number) => Vec>();
  return (s: RigState) => {
    let at = loops.get(s);
    if (!at) {
      at = build(s);
      loops.set(s, at);
    }
    return at;
  };
}

/**
 * Every formation the cubes take on the paper stage, by name, placing slot `m` in world space at `step` of its hold.
 * SLOT_ORDERS decides which cube takes which slot.
 */
export function paperShapes(): Record<string, Formation> {
  const shapes: Record<string, Formation> = {};

  // Hero and end: three orbit rings round the press at bed, web and masthead height, tilted apart and turning against
  // each other. The hero centres them on the orbit, where the landing engine's swarm sits, and turns them at the landing
  // orbit's pace; the end chapter parks them with the press and turns them the better part of half a turn a hold, as
  // the body formations move.
  const TIERS = [
    { r: 3.1, y: 0.9, tilt: 10, phase: 0, dir: 1 },
    { r: 2.8, y: 2.6, tilt: -12, phase: 60, dir: -1 },
    { r: 2.4, y: 4.3, tilt: 8, phase: 120, dir: 1 },
  ];
  const rings =
    (pace: number): Formation =>
    (m, step, s) => {
      const tier = must(TIERS[m % 3], "orbit tier");
      const a = (Math.floor(m / 3) / 9) * TURN + tier.dir * step * TURN * pace;
      const p = yaw(tilt([Math.sin(a) * tier.r, 0, Math.cos(a) * tier.r], tier.tilt), tier.phase);
      const [cx, cz] = s.parts?.engine ? centre(s) : [0, 0];
      return unit([cx + p[0], p[1] + tier.y, cz + p[2]], 0, deg(a), 0, 1);
    };
  shapes["paper:orbit"] = rings(0.19);
  shapes["paper:rings"] = rings(0.42);

  // Type riding the web: a loop round the press, running low along the front at web height from the roll towards the
  // folder, then climbing round the delivery end to pass high behind the masthead and dropping back round the roll.
  const webLoop = perState((s) => {
    const mid = (BED.from + BED.to) / 2;
    return loop(
      Array.from({ length: 32 }, (_, i): Vec => {
        const a = (i / 32) * TURN;
        return toWorld(s, [mid + Math.cos(a) * 3.0, PRESS.webY + (1 - Math.sin(a)) * 1.5, Math.sin(a) * 2.8]);
      }),
    );
  });
  shapes["paper:web"] = (m, step, s) => {
    const t = m / UNIT_COUNT + step * 0.5;
    return unit(webLoop(s)(frac(t)), 0, t * 720, 0, 1);
  };

  // Type inked by the rollers: a ring of nine wrapped round each printing unit, just outboard of its uprights, turning
  // against its neighbours as the rollers do.
  shapes["paper:rollers"] = (m, step, s) => {
    const u = Math.floor(m / 9);
    const dir = u % 2 ? -1 : 1;
    const a = ((m % 9) / 9) * TURN + dir * step * TURN * 0.5;
    const ux = must(PRESS.units[u], "unit");
    return unit(toWorld(s, [ux - 0.32, 2.8 + Math.cos(a) * 2.2, Math.sin(a) * 2.9]), 0, dir * deg(a), 0, 1);
  };

  // Type collecting into the stack: in lanes either side of the press from the roll end up and over onto the pile, back low
  // along the outside; from the middle unit over the folder onto the pile and back up over the top.
  const side = (z: number): Vec[] => {
    const end = Math.sign(z) * 1.9;
    const mid = (REEL.x + FOLDER.x) / 2;
    return [
      [REEL.x + 0.3, 3.2, end],
      [mid, 5.0, z],
      [STACK.x, 1.6, Math.sign(z) * 0.5],
      [STACK.x, 0.8, end],
      [mid, 0.8, z],
      [REEL.x + 0.3, 0.8, end],
    ];
  };
  const STREAMS: Vec[][] = [
    side(2.8),
    [
      [must(PRESS.units[1], "middle unit"), 3.3, 0],
      [FOLDER.x, 2.75, 0],
      [STACK.x, 1.6, 0],
      [(FOLDER.x + STACK.x) / 2, 4.0, 0],
      [-1.2, 5.2, 0],
    ],
    side(-2.8),
  ];
  const stackLoops = STREAMS.map((points) => perState((s) => loop(points.map((p) => toWorld(s, p)))));
  shapes["paper:stack"] = (m, step, s) => {
    const u = Math.floor(m / 9);
    const t = (m % 9) / 9 + step * 0.55;
    return unit(must(stackLoops[u], "stack loop")(s)(frac(t)), 0, t * 360, 0, 1);
  };
  // The faq's answers run the stack's loops under their own slot order, so the sources chapter's last view, which
  // collects the type into the stack, hands every cube on round the loops rather than back to where it started.
  shapes["paper:answers"] = must(shapes["paper:stack"], "stack");

  // Editions fanned through the air: three rings of type inclined round the press like an armillary, each turning
  // against the one before it. Each ring takes its own radius, so where two rings cross their cubes pass a shell apart.
  const FAN_R = [2.4, 2.65, 2.9];
  shapes["paper:fan"] = (m, step, s) => {
    const ring = Math.floor(m / 9);
    const dir = ring % 2 ? -1 : 1;
    const r = must(FAN_R[ring], "fan ring");
    const a = ((m % 9) / 9) * TURN + dir * step * TURN * 0.45;
    const [cx, cz] = centre(s);
    const p = yaw(tilt([Math.sin(a) * r, 0, Math.cos(a) * r], 45), ring * 120);
    return unit([cx + p[0], 2.9 * S + p[1], cz + p[2]], 0, dir * deg(a), 0, 1);
  };

  // The sources index: three belts of type running round the press at three heights, like the tabs of a card index.
  const BELTS = [
    { y: 1.3, a: 3.0, b: 2.9, r: 1.9 },
    { y: 2.75, a: 2.85, b: 2.7, r: 1.8 },
    { y: 4.75, a: 2.5, b: 2.4, r: 1.6 },
  ];
  const beltLoops = BELTS.map((belt) =>
    perState((s) => {
      const [cx, cz] = centre(s);
      const corners: [number, number, number][] = [
        [belt.a - belt.r, belt.b - belt.r, 0],
        [-(belt.a - belt.r), belt.b - belt.r, Math.PI / 2],
        [-(belt.a - belt.r), -(belt.b - belt.r), Math.PI],
        [belt.a - belt.r, -(belt.b - belt.r), (3 * Math.PI) / 2],
      ];
      const points = corners.flatMap(([x, z, from]) =>
        Array.from({ length: 5 }, (_, i): Vec => {
          const a = from + (i / 4) * (Math.PI / 2);
          return [cx + x + Math.cos(a) * belt.r, belt.y * S, cz + z + Math.sin(a) * belt.r];
        }),
      );
      return loop(points);
    }),
  );
  shapes["paper:index"] = (m, step, s) => {
    const b = Math.floor(m / 9);
    const dir = b % 2 ? -1 : 1;
    const t = (m % 9) / 9 + dir * step * 0.45;
    return unit(must(beltLoops[b], "belt")(s)(frac(t)), 0, dir * t * 360, 0, 1);
  };

  return shapes;
}

/** The hero's orbit turns at the landing orbit's timing; every other formation moves through a landing body cycle. */
export const paperTiming = (name: string) => (name === "paper:orbit" ? LANDING_ORBIT : LANDING_BODY);

// Which slot of each formation every cube takes, worked out ahead of time by lib/rigs/paper-orders.ts (run
// scripts/paper-slot-orders.ts after changing a formation or the page's chapters; lib/rigs/paper-orders.test.ts fails
// until the table matches).
export const SLOT_ORDERS: Readonly<Record<string, readonly number[]>> = {
  "paper:answers": [10, 9, 18, 7, 25, 24, 11, 4, 6, 17, 1, 19, 23, 12, 14, 5, 2, 13, 22, 8, 21, 20, 0, 26, 3, 15, 16],
  "paper:fan": [3, 17, 2, 16, 9, 21, 20, 18, 1, 10, 15, 22, 0, 8, 11, 7, 14, 12, 19, 13, 6, 5, 25, 23, 24, 26, 4],
  "paper:index": [2, 17, 3, 8, 15, 10, 4, 23, 20, 5, 9, 21, 6, 22, 24, 12, 11, 7, 13, 14, 25, 0, 26, 18, 1, 16, 19],
  "paper:orbit": [19, 14, 13, 25, 22, 15, 10, 16, 5, 2, 26, 23, 4, 12, 9, 20, 8, 11, 7, 0, 24, 3, 21, 18, 6, 1, 17],
  "paper:rings": [6, 2, 9, 5, 19, 13, 12, 8, 22, 3, 26, 23, 20, 0, 16, 24, 11, 10, 14, 15, 7, 4, 17, 21, 1, 18, 25],
  "paper:rollers": [7, 15, 5, 14, 6, 20, 12, 2, 3, 1, 21, 11, 23, 10, 19, 24, 4, 13, 22, 0, 26, 17, 8, 18, 9, 25, 16],
  "paper:stack": [21, 25, 10, 24, 11, 15, 26, 14, 12, 16, 1, 0, 6, 3, 13, 23, 22, 4, 5, 17, 8, 2, 9, 18, 7, 19, 20],
  "paper:web": [0, 1, 2, 3, 4, 11, 8, 10, 6, 9, 7, 5, 13, 12, 14, 15, 16, 18, 17, 20, 19, 21, 22, 23, 24, 25, 26],
};

export function buildPaperRig(): Rig {
  // The engine scales the press; the ping and click plane rest on the bed's top in world space.
  const k = createKit({ floor: 4.4, surface: PAPER.base * S });
  const { m } = k;
  const engine = k.part("engine", { scale: S, x: PAPER.engineX }, undefined, false);

  // A roller turning about z: the axle is turned so its own y runs along z, which is the axis the drum spins on and the
  // axis a spinner turns it about (the spine drives a spinner's rotateY).
  const axle = (parent: Object3D, at: Vec) => {
    const g = new Group();
    g.position.set(at[0], at[1], at[2]);
    g.rotation.x = Math.PI / 2;
    parent.add(g);
    return g;
  };
  const drum = (parent: Object3D, r: number, length: number, material: Material, stripe: Material = m.violet) => {
    const d = k.cyl(r, r, length, 16, material);
    d.add(k.box(0.04, length, 0.05, stripe, [r, 0, 0]), k.box(0.04, length, 0.05, stripe, [-r, 0, 0]));
    parent.add(d);
    return d;
  };

  // The bed: a long low plinth on six feet, trimmed in violet along its top edge.
  const bedLength = BED.to - BED.from;
  const bedX = (BED.to + BED.from) / 2;
  const base = k.part("base", {}, engine);
  base.add(k.box(bedLength, PAPER.base - 0.04, BED.z * 2, m.body, [bedX, (PAPER.base - 0.04) / 2, 0]));
  base.add(k.box(bedLength + 0.04, 0.04, BED.z * 2 + 0.04, m.violet, [bedX, PAPER.base - 0.02, 0]));
  for (const x of [BED.from + 0.35, bedX, BED.to - 0.35]) for (const z of [-BED.z + 0.2, BED.z - 0.2]) base.add(k.box(0.36, 0.08, 0.36, m.deep, [x, 0.02, z]));

  // The paper roll on its stand at the feed end. It pays out through the article (the roll part's scale) and turns on idle.
  const stand = k.part("stand", {}, engine);
  for (const z of [-0.72, 0.72]) {
    k.rod(stand, [REEL.x - 0.42, PAPER.base, z], [REEL.x, REEL.y, z], 0.08, m.deep);
    k.rod(stand, [REEL.x + 0.42, PAPER.base, z], [REEL.x, REEL.y, z], 0.08, m.deep);
    stand.add(k.box(0.2, 0.2, 0.1, m.violet, [REEL.x, REEL.y, z]));
  }
  const rollPart = k.part("roll", { x: REEL.x, y: REEL.y }, engine);
  const reel = k.spinner("reel", axle(rollPart, [0, 0, 0]));
  const paperRoll = drum(reel, REEL.r, 1.3, m.panel, m.body);
  reel.add(k.cyl(0.1, 0.1, 1.66, 10, m.metal));

  // The units: an upright either side of each one carries the bearings; rails run along their tops.
  const frames = k.part("frames", {}, engine);
  for (const ux of PRESS.units) {
    for (const z of [-PRESS.frameZ, PRESS.frameZ]) {
      frames.add(k.box(0.18, PRESS.railY - PAPER.base, 0.08, m.deep, [ux, (PRESS.railY + PAPER.base) / 2, z]));
      frames.add(k.box(0.34, 0.1, 0.14, m.violet, [ux, PRESS.blanketY, z]));
    }
  }
  const railFrom = Math.min(...PRESS.units) - 0.55;
  const railTo = Math.max(...PRESS.units) + 0.55;
  for (const z of [-PRESS.frameZ, PRESS.frameZ]) frames.add(k.box(railTo - railFrom, 0.1, 0.1, m.body, [(railTo + railFrom) / 2, PRESS.railY, z]));
  for (const x of [railFrom, railTo]) frames.add(k.box(0.1, 0.1, PRESS.frameZ * 2, m.body, [x, PRESS.railY, 0]));

  // Three roller pairs. The blanket rollers turn in the frames; each plate roller rides its own part, so a state can throw
  // it off impression, and carries the inking roller between it and the fountain.
  const rollers: Object3D[] = [];
  const inkers: Object3D[] = [];
  PRESS.units.forEach((ux, u) => {
    rollers.push(drum(k.spinner(`blanket${u}`, axle(frames, [ux, PRESS.blanketY, 0])), PRESS.roller, PRESS.rollerLength, m.metal));
    const plate = k.part(`plate${u}`, { x: ux, y: PRESS.plateY }, engine);
    rollers.push(drum(k.spinner(`plate${u}`, axle(plate, [0, 0, 0])), PRESS.roller, PRESS.rollerLength, m.panel));
    for (const z of [-PRESS.frameZ, PRESS.frameZ]) plate.add(k.box(0.3, 0.12, 0.14, m.violet, [0, 0, z]));
    inkers.push(drum(axle(plate, [0, 0.38, -0.12]), 0.12, 1.3, m.deep));
  });

  // The web: a ribbon off the top of the roll, through every nip and into the folder, with printed rules riding on it.
  const web = k.part("web", {}, engine);
  const feedFrom: Vec = [REEL.x, REEL.y + REEL.r, 0];
  const feedTo: Vec = [Math.max(...PRESS.units) + 0.45, PRESS.webY, 0];
  const feed = k.box(Math.hypot(feedFrom[0] - feedTo[0], feedFrom[1] - feedTo[1]), 0.02, 1.36, m.panel, [(feedFrom[0] + feedTo[0]) / 2, (feedFrom[1] + feedTo[1]) / 2, 0]);
  feed.rotation.z = Math.atan2(feedFrom[1] - feedTo[1], feedFrom[0] - feedTo[0]);
  web.add(feed);
  const runTo = FOLDER.x + FOLDER.half - 0.05;
  web.add(k.box(feedTo[0] - runTo, 0.02, 1.36, m.panel, [(feedTo[0] + runTo) / 2, PRESS.webY, 0]));
  // The rules start at the first nip, where the type is printed, and run on into the folder; the band slides one rule
  // pitch per loop, so the scroll reads as continuous.
  const RULE = 0.5;
  const rules = new Group();
  rules.position.y = PRESS.webY + 0.016;
  for (let x = Math.max(...PRESS.units); x > runTo; x -= RULE) rules.add(k.box(0.2, 0.012, 0.9, m.deep, [x, 0, 0]));
  web.add(rules);

  // The ink fountain: a trough along the units on brackets over the end crossbars, its ink surface lit violet.
  const fountain = k.part("fountain", { y: FOUNT.y, z: FOUNT.z }, engine);
  fountain.add(k.box(railTo - railFrom + 0.1, 0.2, 0.46, m.deep));
  fountain.add(k.box(railTo - railFrom - 0.1, 0.03, 0.36, m.violet, [0, 0.1, 0]));
  for (const x of [railFrom, railTo]) fountain.add(k.box(0.12, FOUNT.y - PRESS.railY - 0.05, 0.12, m.metal, [x, -(FOUNT.y - PRESS.railY) / 2 - 0.05, 0]));
  // The ductor runs along the trough's front lip and rocks to meter the ink.
  const ductorAxle = new Group();
  ductorAxle.position.set(0, -0.08, 0.3);
  ductorAxle.rotation.z = Math.PI / 2;
  fountain.add(ductorAxle);
  const ductor = drum(ductorAxle, 0.07, railTo - railFrom - 0.3, m.metal);

  // The folder at the outlet: its housing, the former nose the web turns over, a window lit by the run lamp, the cutting
  // cylinder at the outlet face, the knife over it and the ramp the cut editions slide down onto the stack.
  const folder = k.part("folder", {}, engine);
  const housingH = FOLDER.top - PAPER.base;
  folder.add(k.box(FOLDER.half * 2, housingH, FOLDER.z * 2, m.body, [FOLDER.x, PAPER.base + housingH / 2, 0]));
  folder.add(k.box(FOLDER.half * 2 + 0.04, 0.06, FOLDER.z * 2 + 0.04, m.violet, [FOLDER.x, FOLDER.top - 0.03, 0]));
  folder.add(k.box(0.44, 0.3, 0.02, m.crystal, [FOLDER.x, FOLDER.top - 0.42, FOLDER.z + 0.01]));
  const nose = k.box(0.5, 0.06, 1.0, m.metal, [FOLDER.x + 0.1, FOLDER.top + 0.12, 0]);
  nose.rotation.z = -0.5;
  folder.add(nose);
  const outlet = FOLDER.x - FOLDER.half;
  const cutter = drum(k.spinner("cutter", axle(folder, [outlet, FOLDER.outletY + 0.3, 0])), 0.17, FOLDER.z * 2 + 0.1, m.metal);
  const ramp = k.box(0.3, 0.03, 0.98, m.panel, [outlet - 0.14, FOLDER.outletY + 0.2, 0]);
  ramp.rotation.z = 0.28;
  folder.add(ramp);
  k.beacon(folder, [FOLDER.x - 0.12, FOLDER.top + 0.42, -0.36], 0.15, 1.5, 8);
  const knife = new Group();
  knife.position.set(outlet - 0.12, FOLDER.outletY + 0.62, 0);
  knife.add(k.box(0.05, 0.22, FOLDER.z * 2 + 0.08, m.metal), k.box(0.07, 0.04, FOLDER.z * 2 + 0.1, m.violet, [0, -0.12, 0]));
  folder.add(knife);

  // The delivery: the table under the stack, two joggers that square it and the pulse each landed edition sends out.
  const delivery = k.part("delivery", {}, engine);
  delivery.add(k.box(0.86, 0.05, 1.12, m.panel, [STACK.x, PAPER.base + 0.025, 0]));
  const joggers: Object3D[] = [-1, 1].map((side) => {
    const j = new Group();
    j.position.set(STACK.x + side * 0.42, PAPER.base + 0.33, 0);
    j.add(k.box(0.04, 0.6, 0.7, m.metal));
    delivery.add(j);
    return j;
  });
  k.ripple(delivery, [STACK.x, PAPER.base + 0.06, 0], 0.55, 2, 2000);

  // Eight folded editions: the sheet, its violet fold, a headline bar and two column rules.
  const sheets = Array.from({ length: PAPER.sheets }, (_, i) => {
    const sheet = k.part(`sheet${i}`, { x: STACK.x, y: sheetY(i) }, engine);
    const face = i % 2 ? m.body : m.panel;
    sheet.add(k.box(0.66, 0.05, 0.95, face));
    sheet.add(k.box(0.68, 0.06, 0.06, m.violet, [0, 0.003, 0.46]));
    sheet.add(k.box(0.52, 0.008, 0.16, m.deep, [0, 0.028, -0.28]));
    sheet.add(k.box(0.52, 0.006, 0.04, i % 2 ? m.panel : m.body, [0, 0.027, -0.04]), k.box(0.32, 0.006, 0.04, i % 2 ? m.panel : m.body, [-0.1, 0.027, 0.14]));
    return sheet;
  });
  for (let s = 0; s < PAPER.sections; s++) k.anchor(`sec-${s}`, must(sheets[Math.min(s, PAPER.sheets - 1)], "sheet"), [0.42, 0.12, 0.4]);
  k.anchor("faq", must(sheets[PAPER.sheets - 1], "last sheet"), [0, 0.4, 0]);

  // The edition the cutter drops every two seconds: out of the outlet, down the ramp and into the pile.
  const fly = new Group();
  fly.add(k.box(0.66, 0.03, 0.95, m.panel), k.box(0.68, 0.04, 0.06, m.violet, [0, 0.003, 0.46]));
  fly.position.set(outlet, FOLDER.outletY + 0.3, 0);
  fly.scale.setScalar(0.0001);
  delivery.add(fly);

  // The masthead plate on posts over the back rail, with the three desk tabs on its top edge.
  const masthead = k.part("masthead", { y: MAST.y, z: MAST.z }, engine);
  masthead.add(k.box(MAST.width, MAST.height, 0.08, m.deep));
  masthead.add(k.box(MAST.width - 0.5, 0.16, 0.02, m.violet, [0, 0.12, 0.05]));
  masthead.add(k.box(MAST.width - 0.5, 0.03, 0.02, m.panel, [0, -0.08, 0.05]), k.box(1.4, 0.03, 0.02, m.panel, [-0.55, -0.18, 0.05]));
  for (const x of [-1.2, 1.2]) masthead.add(k.box(0.08, MAST.y - MAST.height / 2 - PRESS.railY, 0.08, m.metal, [x, -(MAST.y - PRESS.railY + MAST.height / 2) / 2, -0.06]));
  k.anchor("masthead", masthead, [0, MAST.tabY - MAST.y + 0.35, 0]);
  const TAB: Record<string, Material> = { ai: m.crystal, tech: m.violet, web3: m.metal };
  for (const [desk, x] of Object.entries(MAST.tabs)) {
    k.part(`tab-${desk}`, { x, y: MAST.tabY, z: MAST.z }, engine).add(k.box(0.62, 0.2, 0.05, must(TAB[desk], `${desk} tab`)));
  }

  const photo = k.part("photo", { x: -0.4, y: PAPER.base + 0.12, z: 1.2, scale: 0.0001 }, engine);
  photo.add(k.box(1.2, 0.08, 0.06, m.deep, [0, 0.385, 0]), k.box(1.2, 0.08, 0.06, m.deep, [0, -0.385, 0]));
  photo.add(k.box(0.08, 0.69, 0.06, m.deep, [-0.56, 0, 0]), k.box(0.08, 0.69, 0.06, m.deep, [0.56, 0, 0]));
  photo.add(k.box(1.04, 0.69, 0.02, m.crystal));
  k.anchor("photo", photo, [0, 0.7, 0]);

  const post = k.part("post", { x: 0.4, y: PAPER.base + 0.12, z: 1.2, scale: 0.0001 }, engine);
  post.add(k.box(0.8, 0.8, 0.08, m.deep));
  post.add(k.box(0.6, 0.6, 0.02, m.crystal, [0, 0, 0.045]));
  k.anchor("post", post, [0, 0.65, 0]);

  // The sources index: a card tray on the bed's front corner by the roll, its cards tabbed in violet.
  const clips = k.part("clips", { x: REEL.x + 0.15, y: PAPER.base, z: 0.9 }, engine);
  clips.add(k.box(0.62, 0.12, 0.26, m.deep, [0, 0.06, 0]));
  for (let c = 0; c < 4; c++) {
    const card = k.box(0.54, 0.3, 0.025, c % 2 ? m.panel : m.body, [0, 0.24, -0.08 + c * 0.055]);
    card.rotation.x = -0.18;
    card.add(k.box(0.12, 0.07, 0.03, m.violet, [-0.18 + c * 0.12, 0.17, 0]));
    clips.add(card);
  }
  k.anchor("sources", clips, [0, 0.9, 0]);

  k.units();

  // Each formation's slots, taken in the order SLOT_ORDERS gives them, and the landing timing it plays at.
  for (const [name, shape] of Object.entries(paperShapes())) {
    const order = must(SLOT_ORDERS[name], `${name} slot order`);
    k.formations[name] = (n, step, s) => shape(must(order[n], "slot"), step, s);
    k.moving[name] = { ...paperTiming(name) };
  }

  // The press runs on idle: plate and blanket rollers turn against each other, the inkers and ductor with them, the roll
  // pays out, the rules scroll along the web, the cutter turns once and the knife chops once for every edition the fly
  // carries down the ramp onto the stack, and the joggers square the pile.
  const CYCLE = 2000;
  k.idle.push(() => {
    rollers.forEach((d, r) => k.loop(animate(d, { rotateY: r % 2 ? -360 : 360, duration: 2400, ease: "linear", loop: true })));
    inkers.forEach((d) => k.loop(animate(d, { rotateY: 360, duration: 1200, ease: "linear", loop: true })));
    k.loop(animate(ductor, { rotateY: [-24, 24], duration: 900, ease: "inOut(2)", loop: true, alternate: true }));
    k.loop(animate(paperRoll, { rotateY: -360, duration: 7200, ease: "linear", loop: true }));
    k.loop(animate(rules.position, { x: -RULE, duration: (RULE / (TURN * PRESS.roller)) * 2400, ease: "linear", loop: true }));
    k.loop(animate(cutter, { rotateY: 360, duration: CYCLE, ease: "linear", loop: true }));
    k.loop(
      animate(knife.position, {
        y: [
          { to: FOLDER.outletY + 0.42, duration: 160, ease: "in(2)" },
          { to: FOLDER.outletY + 0.62, duration: 340, ease: "out(3)" },
          { to: FOLDER.outletY + 0.62, duration: CYCLE - 500 },
        ],
        loop: true,
      }),
    );
    k.loop(
      animate(fly.position, {
        x: [
          { to: outlet - 0.3, duration: 300, ease: "out(3)" },
          { to: STACK.x, duration: 700, ease: "inOut(3)" },
          { to: STACK.x, duration: CYCLE - 1000 },
        ],
        y: [
          { to: FOLDER.outletY + 0.18, duration: 300, ease: "out(3)" },
          { to: STACK.waitY + 0.02, duration: 700, ease: "inOut(3)" },
          { to: STACK.waitY - 0.06, duration: 300, ease: "in(2)" },
          { to: STACK.waitY - 0.06, duration: CYCLE - 1300 },
        ],
        loop: true,
      }),
    );
    k.loop(
      animate(fly.scale, {
        x: [{ to: 1, duration: 300, ease: "out(3)" }, { to: 1, duration: 700 }, { to: 0.0001, duration: 300, ease: "in(2)" }, { to: 0.0001, duration: CYCLE - 1300 }],
        y: [{ to: 1, duration: 300, ease: "out(3)" }, { to: 1, duration: 700 }, { to: 0.0001, duration: 300, ease: "in(2)" }, { to: 0.0001, duration: CYCLE - 1300 }],
        z: [{ to: 1, duration: 300, ease: "out(3)" }, { to: 1, duration: 700 }, { to: 0.0001, duration: 300, ease: "in(2)" }, { to: 0.0001, duration: CYCLE - 1300 }],
        loop: true,
      }),
    );
    joggers.forEach((j, n) => {
      const x = j.position.x;
      k.loop(animate(j.position, { x: [x, x + (n ? -0.04 : 0.04)], duration: CYCLE / 4, ease: "inOut(2)", loop: true, alternate: true }));
    });
  });

  return k.finish();
}
