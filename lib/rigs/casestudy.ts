import { animate, stagger } from "animejs";
import { Color, Group, PointLight, type Material, type Mesh } from "three";
import { CASESTUDY_MAX_BEATS, CASESTUDY_SCENES, bayKey } from "@/lib/case-study-stage";
import { ink } from "@/lib/engine/palette";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { must } from "@/lib/must";
import {
  DEFAULT_MOTIF,
  FIELD_FLOOR,
  FIELD_RADIUS,
  FIXED_SCENES,
  PRESETS,
  beatMove,
  beatPreset,
  choreographyFor,
  fixedMove,
  transit,
  turnBefore,
  type Move,
  type PresetName,
} from "@/lib/rigs/choreography";
import { createKit, rad, type Rig, type UnitIdle } from "@/lib/rigs/kit";
import { CASESTUDY, PRODUCT_BLOCKS, RACK, armYaw, casestudyFormation, crateSlot, type BlockFinish } from "@/lib/rigs/states/casestudy";
import type { RigVariant } from "@/lib/rigs/types";

// The landing cube idle with more sway and bob, so a still page still reads as alive.
const CASESTUDY_IDLE: UnitIdle = { spin: 60, tilt: 16, sway: 14, hover: 0.13 };

const ACCENT_MIX = 0.55;
// The build pad, the product on it and the dispatch turntable turn as one positioner, so the product never slips.
const POSITIONER_PERIOD = 26000;
// Radius of the safety line on the floor, just outside the platform's corners.
const SAFETY_RING = 3.15;
// The hoist hangs the hook on two cable runs: a fixed one from the trolley as long as the shortest drop, and one on the
// hook that covers the rest of the travel, so the cable reads unbroken at any drop and never shows above the trolley.
const CABLE_FIXED = CASESTUDY.dropMin + 0.06;
const CABLE_HOOK = CASESTUDY.dropMax - CASESTUDY.dropMin + 0.08;
// The robot arms' elbow bend at rest, which the idle works round.
const ELBOW = 60;

// The choreography's presets fill a field 0.9 to 5.7 high round a 5.3 tall engine. The gantry's swarm works a taller
// airspace over the platform, so the rig stretches every preset to it: the cubes keep the study's motif, hovering over
// the crane as well as round it.
const FIELD_BASE = 0.85;
const FIELD_GAIN = 1.32;
// Every beat turns its whole formation half a turn further round the build pad, in the study's direction.
const BEAT_YAW = 180;
// Where in a hold the formation starts handing over to the next beat: turning to its heading and trading slots.
const HANDOVER = 0.3;
// The handover's midpoint, where the side a cube swings round the build pad on is read.
const HANDOVER_MID = (1 + HANDOVER) / 2;
// How far out a cube may swing: a little inside the choreography's field, so a cube bowing round the pad towards the
// camera never reaches further into the chapter text than the widest preset does.
const REACH = FIELD_RADIUS * 0.95;
// The least centre distance two cubes keep through a hold: a cube's width and a little air. A hold's first and last
// poses stay where the move puts them, so the seams between scenes come out untouched.
const CLEARANCE = 0.3;
const CLEARANCE_PASSES = 6;
// The preset height cubes stay under while the related scene hands over into the download's fountain, until they land on
// its crown: its view would show them rising through the top-right readout band.
const RELATED_CEILING = 4.9;

type Point = { x: number; y: number; z: number };

// How far a hold has handed over to the next beat: nothing until HANDOVER, then a smoothstep to all of it at the end.
function handover(t: number): number {
  const x = Math.min(1, Math.max(0, (t - HANDOVER) / (1 - HANDOVER)));
  return x * x * (3 - 2 * x);
}

// A preset-space point in the gantry's airspace: stretched to its height and turned to a heading (degrees).
function inField(p: Point, heading: number): Point {
  const c = Math.cos(rad(heading));
  const s = Math.sin(rad(heading));
  return { x: p.x * c + p.z * s, y: FIELD_BASE + (p.y - FIELD_FLOOR) * FIELD_GAIN, z: -p.x * s + p.z * c };
}

// Hands the next formation's slots out. Between two chapters every cube flies as far as it can (`longest`): pairs of a
// cube's rest and a free slot are taken longest first, then any two cubes trade slots while that lengthens their
// flights. Otherwise the squares of the flights are kept as small as they can be, the same way round: then any two
// cubes running straight to their slots at one pace stay at least 1/√2 of the closer of their rests' and their slots'
// spacing apart.
// `from` is where each cube rests, `to` where each slot rests.
function pairUp(from: Point[], to: Point[], longest: boolean): number[] {
  const span = (n: number, m: number) => {
    const a = must(from[n], "rest");
    const b = must(to[m], "slot rest");
    const d = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
    return longest ? d : -d * d;
  };
  const pairs: [distance: number, cube: number, slot: number][] = [];
  from.forEach((_, n) => to.forEach((_, m) => pairs.push([span(n, m), n, m])));
  pairs.sort((p, q) => q[0] - p[0]);
  const slots = new Array<number>(from.length).fill(-1);
  const taken = new Set<number>();
  for (const [, n, m] of pairs) {
    if (slots[n] !== -1 || taken.has(m)) continue;
    slots[n] = m;
    taken.add(m);
  }
  for (let traded = true; traded; ) {
    traded = false;
    for (let a = 0; a < slots.length; a++) {
      for (let b = a + 1; b < slots.length; b++) {
        const sa = must(slots[a], "slot");
        const sb = must(slots[b], "slot");
        if (span(a, sb) + span(b, sa) <= span(a, sa) + span(b, sb) + 1e-9) continue;
        slots[a] = sb;
        slots[b] = sa;
        traded = true;
      }
    }
  }
  return slots;
}

// One hold over the gantry. `path` is the choreography's transit from this scene's preset to the next one's, played for
// a slot; `own` is the choreography's move for the cube itself. `from` and `to` are each cube's slot at the start and the
// end of the hold, `headings` the field's turn at either end, and `shift` slides the field across the floor. `ceiling`
// (preset height) keeps the cubes under it while they cross between their rests.
type Hold = { path: Move; own: Move; from: number[]; to: number[]; headings: readonly [number, number]; shift?: readonly [number, number]; ceiling?: number };

// Each cube follows its slot's path and, as the hold ends, hands over to its next slot's path, bowing out round the
// build pad on the way instead of cutting through the product; the field turns to the next heading meanwhile. The cube
// keeps its own turn and roll from `own`, so the yaw a beat leaves is the yaw the next one starts from. Units come out at
// full size: the presets' smaller cubes read as specks against a machine this large.
function fieldHold({ path, own, from, to, headings: [h0, h1], shift = [0, 0], ceiling = Number.POSITIVE_INFINITY }: Hold): Move {
  // The side each cube bows to: whichever way its chord's normal points away from the pad at mid-handover.
  const side = from.map((slot, n) => {
    const p = path(slot, HANDOVER_MID);
    const q = path(must(to[n], "next slot"), HANDOVER_MID);
    return (q.z - p.z) * (p.x + q.x) - (q.x - p.x) * (p.z + q.z) < 0 ? -1 : 1;
  });
  // How far above the ceiling each cube rests at either end: it starts and lands there, and stays under it in between.
  const over = from.map((slot, n) => [Math.max(0, path(slot, 0).y - ceiling), Math.max(0, path(must(to[n], "next slot"), 1).y - ceiling)] as const);
  return (n, t) => {
    const w = handover(t);
    const p = path(must(from[n], "slot"), t);
    const q = path(must(to[n], "next slot"), t);
    const o = own(n, t);
    const bow = 0.5 * Math.sin(Math.PI * w) * must(side[n], "side");
    let x = p.x + (q.x - p.x) * w + (q.z - p.z) * bow;
    let z = p.z + (q.z - p.z) * w - (q.x - p.x) * bow;
    const reach = Math.hypot(x, z);
    if (reach > REACH) {
      x *= REACH / reach;
      z *= REACH / reach;
    }
    const turn = h0 + (h1 - h0) * w;
    const [start, end] = must(over[n], "rest over the ceiling");
    const y = Math.min(p.y + (q.y - p.y) * w, ceiling + start * (1 - w) ** 4 + end * w ** 4);
    const at = inField({ x, y, z }, turn);
    return { x: at.x + shift[0], y: at.y, z: at.z + shift[1], rotateX: p.rotateX + (q.rotateX - p.rotateX) * w, rotateY: o.rotateY + turn, rotateZ: o.rotateZ, scale: 1 };
  };
}

// Holds a hold's cubes CLEARANCE apart the way the spine plays it: it samples the hold at `frames` even steps and runs
// each cube in a straight line between them. Walking the keyframes in order, a pair that would come closer than
// CLEARANCE anywhere on its run from the last keyframe steps aside at this one, half each way, across the run, so two
// cubes meeting head-on pass side by side. The last keyframe is the next scene's rest, so it stays exactly where the
// move puts it and the run into it gives way at the keyframe before. The steps aside are kept as offsets from the move
// and eased between keyframes.
function apart(move: Move, frames: number): Move {
  let offsets: Float64Array | null = null;
  return (n, t) => {
    const o = (offsets ??= clearanceOffsets(move, frames));
    const u = move(n, t);
    const step = Math.min(frames, Math.max(0, t * frames));
    const k = Math.min(frames - 1, Math.floor(step));
    const f = step - k;
    const i = (k * UNIT_COUNT + n) * 3;
    const j = i + UNIT_COUNT * 3;
    return {
      ...u,
      x: u.x + o[i] + (o[j] - o[i]) * f,
      y: u.y + o[i + 1] + (o[j + 1] - o[i + 1]) * f,
      z: u.z + o[i + 2] + (o[j + 2] - o[i + 2]) * f,
    };
  };
}

// The steps aside `apart` takes: each cube's x, y, z offset from the move at every keyframe, solved the first time the
// hold is sampled.
function clearanceOffsets(move: Move, frames: number): Float64Array {
  const raw = new Float64Array((frames + 1) * UNIT_COUNT * 3);
  for (let k = 0; k <= frames; k++) {
    for (let n = 0; n < UNIT_COUNT; n++) {
      const u = move(n, k / frames);
      const i = (k * UNIT_COUNT + n) * 3;
      raw[i] = u.x;
      raw[i + 1] = u.y;
      raw[i + 2] = u.z;
    }
  }
  const at = raw.slice();
  for (let k = 1; k <= frames; k++) {
    const last = (k - 1) * UNIT_COUNT * 3;
    const here = k * UNIT_COUNT * 3;
    let pushed = true;
    for (let pass = 0; pass < CLEARANCE_PASSES && pushed; pass++) {
      pushed = false;
      for (let a = 0; a < UNIT_COUNT; a++) {
        for (let b = a + 1; b < UNIT_COUNT; b++) {
          const p = last + a * 3;
          const q = last + b * 3;
          const u = here + a * 3;
          const v = here + b * 3;
          // The pair's separation at the start of the run and how it changes over the run; a pair that starts further
          // apart than the run can close never comes near.
          const sx = at[q] - at[p];
          const sy = at[q + 1] - at[p + 1];
          const sz = at[q + 2] - at[p + 2];
          const rx = at[v] - at[u] - sx;
          const ry = at[v + 1] - at[u + 1] - sy;
          const rz = at[v + 2] - at[u + 2] - sz;
          const run = rx * rx + ry * ry + rz * rz;
          const reach = CLEARANCE + Math.sqrt(run);
          if (sx * sx + sy * sy + sz * sz >= reach * reach) continue;
          // Where on the run they pass closest, and how close.
          const f = run > 1e-12 ? Math.min(1, Math.max(0, -(sx * rx + sy * ry + sz * rz) / run)) : 1;
          let mx = sx + rx * f;
          let my = sy + ry * f;
          let mz = sz + rz * f;
          const miss = Math.hypot(mx, my, mz);
          if (miss >= CLEARANCE) continue;
          const level = Math.hypot(rx, rz);
          if (miss > 1e-9) {
            mx /= miss;
            my /= miss;
            mz /= miss;
          } else if (level > 1e-9) {
            [mx, my, mz] = [-rz / level, 0, rx / level];
          } else {
            [mx, my, mz] = [0, 1, 0];
          }
          // Moving one end of the run apart moves the closest pass apart by its share of the run.
          const [one, other, share] = k < frames ? [u, v, f] : [p, q, 1 - f];
          const push = (CLEARANCE - miss) / Math.max(share, 0.5) / 2;
          at[one] -= mx * push;
          at[one + 1] -= my * push;
          at[one + 2] -= mz * push;
          at[other] += mx * push;
          at[other + 1] += my * push;
          at[other + 2] += mz * push;
          pushed = true;
        }
      }
    }
  }
  for (let i = 0; i < at.length; i++) at[i] -= raw[i];
  return at;
}

// One rig per study: an assembly gantry. A long build platform carries two rails; a bridge crane rides them between the
// supply rack and the dispatch turntable, its trolley shuttling across the bridge and lowering a hook on a two-run hoist.
// Four robot arms work the build pad in the middle, where the study's product grows block by block as the crates leave
// the rack, until the crane carries it to the turntable under the dispatch gate. The accent tints the product's crystal,
// its light, the violet trim, the glow strips and the cubes; the labels hang on the two side consoles, the gate and the
// rack.
export function buildCasestudyRig(variant?: RigVariant): Rig {
  const k = createKit({ floor: 4.2, unitIdle: CASESTUDY_IDLE });
  const { m } = k;
  const tint = new Color(variant?.accent ?? ink.glow);
  const accent = k.glowMaterial(variant?.accent ?? ink.glow, 0.9);
  const halo = k.glowMaterial(variant?.accent ?? ink.glow, 0.45);
  m.crystal.emissive.copy(tint);
  m.violet.color.copy(new Color(ink.violet).lerp(tint, ACCENT_MIX));
  m.violet.emissive.copy(tint);
  m.unit.color.copy(new Color(ink.violet).lerp(tint, ACCENT_MIX));
  m.unit.emissive.copy(tint);

  const { deck, padTop, halfLength: hx, halfDepth: hz, rail, bridge, rack, dispatch, gateX } = CASESTUDY;

  // The platform: a long slab with violet trim, a panel deck, service ports along its sides, and the two rails with a
  // glowing strip inboard of each and stops at either end.
  const chassis = k.part("chassis");
  chassis.add(k.box(hx * 2, 0.36, hz * 2, m.body, [0, 0.18, 0]), k.box(hx * 2 + 0.06, 0.06, hz * 2 + 0.06, m.violet, [0, 0.36, 0]), k.box(hx * 2 - 0.2, 0.26, hz * 2 - 0.2, m.panel, [0, deck - 0.13, 0]));
  // The work cell's safety line: a glowing ring on the floor round the platform's corners, so the cell reads as wide
  // from every side, end-on as well as broadside.
  chassis.add(k.torus(SAFETY_RING, 0.03, halo, [0, 0.03, 0]));
  for (const x of [-1.6, 0, 1.6]) for (const side of [-1, 1]) chassis.add(k.box(0.9, 0.16, 0.06, m.deep, [x, 0.18, side * (hz + 0.01)]));
  for (const side of [-1, 1]) {
    const z = side * rail;
    chassis.add(k.box(hx * 2 - 0.2, 0.08, 0.12, m.metal, [0, deck + 0.04, z]), k.box(hx * 2 - 0.4, 0.012, 0.03, accent, [0, deck + 0.006, z - side * 0.16]));
    for (const end of [-1, 1]) chassis.add(k.box(0.1, 0.16, 0.24, m.deep, [end * (hx - 0.12), deck + 0.08, z]));
  }

  // The positioners: a disc on a collar with four glowing marks, so its turn reads. Each turns twice over, by the state's
  // spin through a hold and by the idle, on nested groups so the two never fight over one transform.
  const positioner = (name: string, x: number, radius: number) => {
    chassis.add(k.cyl(radius + 0.08, radius + 0.12, 0.06, 24, m.metal, [x, deck + 0.03, 0]));
    const turn = k.spinner(name, new Group());
    turn.position.x = x;
    const idle = new Group();
    turn.add(idle);
    idle.add(k.cyl(radius, radius, 0.06, 24, m.violet, [0, padTop - 0.03, 0]));
    for (let n = 0; n < 4; n++) {
      const a = (n / 4) * Math.PI * 2;
      idle.add(k.box(0.14, 0.012, 0.05, accent, [Math.sin(a) * (radius - 0.1), padTop + 0.006, Math.cos(a) * (radius - 0.1)]));
    }
    chassis.add(turn);
    return idle;
  };
  const pad = positioner("pad", CASESTUDY.build, 0.7);
  const platter = positioner("platter", dispatch, 0.6);
  chassis.add(k.torus(0.72, 0.015, halo, [dispatch, deck + 0.07, 0]));

  // The dispatch gate: two posts at the +x end and a bar that lifts once the product ships, with a beacon on it.
  for (const side of [-1, 1]) chassis.add(k.box(0.12, 2.3, 0.12, m.body, [gateX, deck + 1.15, side * 0.8]), k.box(0.24, 0.1, 0.24, m.deep, [gateX, deck + 0.05, side * 0.8]));
  const gate = k.part("gate", {}, chassis, false);
  gate.add(k.box(0.16, 0.14, 1.78, m.violet, [gateX, 2.98, 0]), k.box(0.17, 0.04, 1.6, accent, [gateX, 2.98, 0]));
  const beacon = k.gem(gate, [gateX, 3.22, 0], 0.1, 1.5);
  k.anchor(bayKey(1), gate, [gateX, 3.6, 0]);

  // The supply rack at the -x end: five shelves of two crates under a roof, one crate per block of the product.
  for (const x of [-0.3, 0.3]) for (const z of [-0.48, 0.48]) chassis.add(k.box(0.07, 1.75, 0.07, m.metal, [rack + x, deck + 0.875, z]));
  for (let s = 0; s < RACK.shelves; s++) chassis.add(k.box(0.66, 0.04, 1.04, m.panel, [rack, RACK.floor + s * RACK.gap - 0.02, 0]));
  chassis.add(k.box(0.72, 0.05, 1.1, m.body, [rack, deck + 1.78, 0]), k.box(0.74, 0.02, 1.12, halo, [rack, deck + 1.81, 0]));
  k.anchor(bayKey(3), chassis, [rack, 2.85, 0]);
  PRODUCT_BLOCKS.forEach((_, j) => {
    const slot = crateSlot(j);
    k.part(`crate${j}`, { x: rack, y: slot.y, z: slot.z }, chassis, false).add(k.box(RACK.crate, RACK.crate, RACK.crate, j % 2 ? m.violet : m.body, [0, RACK.crate / 2, 0]));
  });

  // Two side consoles carry the long sides' labels: a pedestal with a glowing screen and a lamp on a pole.
  for (const [bay, side] of [
    [0, 1],
    [2, -1],
  ] as const) {
    const z = side * (hz + 0.22);
    chassis.add(k.box(0.5, 0.7, 0.26, m.body, [0, 0.35, z]), k.box(0.4, 0.22, 0.02, accent, [0, 0.52, z + side * 0.14]));
    k.rod(chassis, [0, 0.7, z], [0, 2.6, z], 0.05, m.metal);
    k.gem(chassis, [0, 2.72, z], 0.12, 1.4);
    k.anchor(bayKey(bay), chassis, [0, 3.05, z]);
  }

  // The robot arms: a turret that yaws to its work, a shoulder that leans in, an elbow and a glowing torch. The state
  // poses the yaw and the lean; the idle works the shoulder and the elbow on groups of their own.
  const shoulders: Group[] = [];
  const elbows: Group[] = [];
  const torches: Mesh[] = [];
  const joint = (at: number) => {
    const pin = k.cyl(0.08, 0.08, 0.2, 10, m.metal, [0, at, 0]);
    pin.rotation.z = Math.PI / 2;
    return pin;
  };
  CASESTUDY.arms.forEach(([x, z], i) => {
    const arm = k.part(`arm${i}`, { x, y: deck, z, rotateY: armYaw(i) }, chassis, false);
    arm.add(k.cyl(0.2, 0.24, 0.14, 12, m.deep, [0, 0.07, 0]), k.cyl(0.14, 0.16, 0.16, 10, m.violet, [0, 0.22, 0]));
    const shoulder = new Group();
    k.part(`reach${i}`, { y: 0.3 }, arm, false).add(shoulder);
    const elbow = new Group();
    elbow.position.y = 0.7;
    elbow.rotation.x = rad(ELBOW);
    shoulder.add(joint(0), k.box(0.13, 0.7, 0.13, m.body, [0, 0.35, 0]), elbow);
    const torch = k.box(0.06, 0.12, 0.06, accent, [0, 0.51, 0]);
    elbow.add(joint(0), k.box(0.1, 0.45, 0.1, m.panel, [0, 0.225, 0]), torch);
    shoulders.push(shoulder);
    elbows.push(elbow);
    torches.push(torch);
  });

  // The bridge crane: a truck on each rail, A-frame legs up to an end carriage, twin girders across, a glow strip and the
  // operator's cab. The trolley rides the girders and the hook hangs below it.
  const gantry = k.part("gantry", { x: rack });
  for (const side of [-1, 1]) {
    const z = side * rail;
    gantry.add(k.box(0.92, 0.18, 0.3, m.deep, [0, deck + 0.17, z]), k.box(0.5, 0.08, 0.08, m.metal, [0, 2.4, z]), k.box(0.6, 0.24, 0.34, m.violet, [0, bridge + 0.11, z]));
    for (const end of [-1, 1]) k.rod(gantry, [end * 0.36, deck + 0.26, z], [end * 0.12, bridge, z], 0.12, m.body);
  }
  for (const x of [-0.2, 0.2]) gantry.add(k.box(0.12, 0.22, rail * 2 + 0.2, m.metal, [x, bridge + 0.11, 0]));
  gantry.add(k.box(0.02, 0.05, rail * 2, accent, [0.27, bridge + 0.11, 0]), k.box(0.36, 0.34, 0.3, m.panel, [0, 2, rail]), k.box(0.28, 0.12, 0.02, accent, [0, 2.06, rail + 0.16]));

  const shuttle = new Group();
  k.part("trolley", { y: bridge }, gantry, false).add(shuttle);
  shuttle.add(k.box(0.62, 0.18, 0.42, m.violet, [0, 0.31, 0]), k.box(0.3, 0.14, 0.3, m.panel, [0, 0.47, 0]), k.box(0.035, CABLE_FIXED + 0.22, 0.035, m.metal, [0, 0.22 - (CABLE_FIXED + 0.22) / 2, 0]));
  const bob = new Group();
  k.part("hook", { y: -CASESTUDY.dropMin }, shuttle, false).add(bob);
  bob.add(k.box(0.05, CABLE_HOOK, 0.05, m.metal, [0, CABLE_HOOK / 2, 0]), k.box(0.26, 0.2, 0.26, m.body, [0, -0.1, 0]), k.box(0.27, 0.04, 0.27, accent, [0, -0.1, 0]));
  for (const side of [-1, 1]) bob.add(k.box(0.05, 0.2, 0.05, m.metal, [side * 0.1, -0.3, 0]));

  // The product: its blocks stand on a positioner group that turns with the pad, and its light rides with it to dispatch.
  const product = k.part("product");
  const cargo = k.spinner("cargo", new Group());
  cargo.position.y = padTop;
  const cargoIdle = new Group();
  cargo.add(cargoIdle);
  product.add(cargo);
  const finish: Record<BlockFinish, Material> = { body: m.body, panel: m.panel, metal: m.metal, violet: m.violet, accent, crystal: m.crystal };
  PRODUCT_BLOCKS.forEach((b, j) => {
    const block = k.part(`module${j}`, { x: b.x, y: b.y, z: b.z }, cargoIdle, false);
    if (b.shape === "gem") k.gem(block, [0, b.h / 2, 0], b.w / 2, b.h / b.w);
    else if (b.shape === "cyl") block.add(k.cyl(b.w / 2, b.w / 2, b.h, 16, finish[b.finish], [0, b.h / 2, 0]));
    else block.add(k.box(b.w, b.h, b.d, finish[b.finish], [0, b.h / 2, 0]));
  });
  const productLight = new PointLight(new Color(ink.glow).lerp(tint, ACCENT_MIX), 8, 10, 1.6);
  productLight.position.y = padTop + 2.1;
  product.add(productLight);
  k.useLight(productLight);

  k.units();
  const c = choreographyFor(variant?.motif ?? DEFAULT_MOTIF, variant?.key ?? "");
  const register = (scene: string, move: Move) => {
    k.formations[casestudyFormation(scene)] = apart(move, c.tempo.frames);
    k.moving[casestudyFormation(scene)] = { frames: c.tempo.frames, reach: 1 };
  };
  // Scenes are numbered in page order: the hero is -1, the beats 0 up, and the fixed scenes run on after the last beat.
  const heading = (b: number) => c.direction * b * BEAT_YAW;
  const presetOf = (b: number) => beatPreset(c, b < 0 ? null : b);
  const rests = (preset: PresetName, b: number) => Array.from({ length: UNIT_COUNT }, (_, m) => inField(PRESETS[preset](m, 0), heading(b)));
  // The slots scene b + 1 hands out to cubes resting in `slots` of scene b's preset. The hero's hold never plays: the spine
  // runs each cube straight from the hero's rest, slid aside, to its first beat's slot, so those runs are kept short.
  const handOut = (slots: number[], from: PresetName, to: PresetName, b: number) => {
    const [sx, sz] = b < 0 ? CASESTUDY.heroShift : [0, 0];
    const here = rests(from, b).map((p) => ({ x: p.x + sx, y: p.y, z: p.z + sz }));
    return pairUp(slots.map((m) => must(here[m], "rest")), rests(to, b + 1), b >= 0);
  };
  // Each cube's slot through the beats, from the hero's own order: `slots[b + 1]` is beat b's, one past the last beat too.
  const slots: number[][] = [Array.from({ length: UNIT_COUNT }, (_, n) => n)];
  for (let b = -1; b < CASESTUDY_MAX_BEATS; b++) slots.push(handOut(must(slots[b + 1], "slots"), presetOf(b), presetOf(b + 1), b));
  const beatHold = (b: number, shift?: readonly [number, number]) =>
    fieldHold({
      path: transit(presetOf(b), presetOf(b + 1), c),
      own: beatMove(c, b < 0 ? null : b),
      from: must(slots[b + 1], "slots"),
      to: must(slots[b + 2], "next slots"),
      headings: [heading(b), heading(b + 1)],
      shift,
    });
  register(CASESTUDY_SCENES.hero, beatHold(-1, CASESTUDY.heroShift));
  for (let n = 0; n < CASESTUDY_MAX_BEATS; n++) register(`s${n}`, beatHold(n));
  // The page renders `beats` numbered beats before its fixed scenes; they run on from the turn, heading and slots the last
  // of those beats leaves, chained to one another, and the last scene holds.
  const beats = Math.min(variant?.beats ?? CASESTUDY_MAX_BEATS, CASESTUDY_MAX_BEATS);
  let held = must(slots[beats + 1], "slots after the last beat");
  FIXED_SCENES.forEach(([scene, preset], i) => {
    const last = i === FIXED_SCENES.length - 1;
    const next = must(FIXED_SCENES[last ? i : i + 1], "next fixed scene")[1];
    const b = beats + i;
    const to = last ? held : handOut(held, preset, next, b);
    const own = fixedMove(c, scene, turnBefore(c, beats));
    const ceiling = scene === CASESTUDY_SCENES.related ? RELATED_CEILING : undefined;
    register(scene, fieldHold({ path: transit(preset, next, c), own, from: held, to, headings: [heading(b), heading(last ? b : b + 1)], ceiling }));
    held = to;
  });

  k.idle.push(
    () => k.loop(animate([pad, platter, cargoIdle], { rotateY: 360, duration: POSITIONER_PERIOD, ease: "linear", loop: true })),
    () => k.loop(animate(shuttle, { z: [-0.12, 0.12], duration: 3400, ease: "inOut(2)", loop: true, alternate: true })),
    () => k.loop(animate(bob, { y: [-0.05, 0.05], duration: 1300, ease: "inOut(2)", loop: true, alternate: true })),
    () => k.loop(animate(shoulders, { rotateX: [-6, 8], duration: 2300, ease: "inOut(2)", loop: true, alternate: true, delay: stagger(320) })),
    () => k.loop(animate(elbows, { rotateX: [ELBOW - 8, ELBOW + 12], duration: 1700, ease: "inOut(2)", loop: true, alternate: true, delay: stagger(260) })),
    () => k.loop(animate(torches.map((t) => t.scale), { x: [0.7, 1.3], y: [0.7, 1.3], z: [0.7, 1.3], duration: 420, ease: "inOut(2)", loop: true, alternate: true, delay: stagger(110) })),
    () => k.loop(animate(beacon, { rotateY: 360, duration: 6000, ease: "linear", loop: true })),
  );

  return k.finish();
}
