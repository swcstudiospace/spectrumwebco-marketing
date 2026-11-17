import { CASESTUDY_BAYS, CASESTUDY_MAX_BEATS, CASESTUDY_MODULES, CASESTUDY_SCENES, bayKey, litModules } from "@/lib/case-study-stage";
import { must } from "@/lib/must";
import { fitOnDesktop } from "@/lib/rigs/states/listing-windows";
import { st, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose, RigState } from "@/lib/rigs/types";

// The hero's headline runs wide beside the stage, so the hero slides the whole gantry this far towards the screen's right
// (the camera's +x at the hero's orbit angle) and the first beat glides it back onto the axis.
const HERO_ROT = 45;
const HERO_SLIDE = 1.4;

// Shared with lib/rigs/casestudy.ts, which builds the machine these states pose: an assembly gantry. A long build
// platform carries two rails along x; a bridge crane rides them between the supply rack at the -x end and the dispatch
// turntable under its gate at the +x end, and four robot arms stand round the build pad in the middle, where the study's
// product is assembled block by block. Every height is a world unit above the floor.
export const CASESTUDY = {
  // Top of the platform deck, and of the build pad and the dispatch turntable the product stands on.
  deck: 0.62,
  padTop: 0.74,
  // Platform half-length (x) and half-depth (z); the rails run along x at ±rail.
  halfLength: 2.7,
  halfDepth: 1.5,
  rail: 1.35,
  // Underside of the bridge girders; the trolley rides on top of them and hangs the hook below.
  bridge: 4.4,
  // Gantry stops along the rails: over the supply rack, over the build pad, over the dispatch turntable. Its trucks
  // stop short of the rail ends at either outer stop.
  rack: -2,
  build: 0,
  dispatch: 1.95,
  // The gate arch that frames the dispatch end, and how far its bar lifts once the product ships.
  gateX: 2.45,
  gateOpen: 0.55,
  // Hook drop below the bridge: the hoist's two cable runs cover twice the shortest drop (see the rig), and the hook's
  // claws reach this far below its origin.
  dropMin: 1.3,
  dropMax: 2.6,
  hookReach: 0.4,
  // A block waits this far above its seat until the hook lowers it in.
  blockDrop: 0.9,
  // The hook lifts the finished product this far off the pad to carry it.
  lift: 0.25,
  // Robot arm bases round the build pad, numbered like the label bays: +z+x, +z-x, -z-x, -z+x.
  arms: [
    [1.1, 0.95],
    [-1.1, 0.95],
    [-1.1, -0.95],
    [1.1, -0.95],
  ],
  heroShift: [Math.cos((HERO_ROT * Math.PI) / 180) * HERO_SLIDE, -Math.sin((HERO_ROT * Math.PI) / 180) * HERO_SLIDE],
} as const;

export type BlockFinish = "body" | "panel" | "metal" | "violet" | "accent" | "crystal";
// One block of the product, in the product's own frame (its floor is the pad top): a box `w` × `h` × `d`, a cylinder of
// diameter `w`, or the crystal that crowns it, standing at `x`, `z` with its bottom at `y`.
export type Block = { shape: "box" | "cyl" | "gem"; w: number; h: number; d: number; x: number; y: number; z: number; finish: BlockFinish };

// The product, in build order: one block per module the study has lit (lib/case-study-stage.ts litModules), so it grows
// from a base plate to a finished, crowned unit. Narrow above the core, so the robot arms reach it without touching.
export const PRODUCT_BLOCKS: readonly Block[] = [
  { shape: "box", w: 1, h: 0.2, d: 1, x: 0, y: 0, z: 0, finish: "body" },
  { shape: "box", w: 0.62, h: 0.5, d: 0.62, x: 0, y: 0.2, z: 0, finish: "panel" },
  { shape: "box", w: 0.22, h: 0.4, d: 0.5, x: -0.42, y: 0.25, z: 0, finish: "violet" },
  { shape: "box", w: 0.22, h: 0.4, d: 0.5, x: 0.42, y: 0.25, z: 0, finish: "violet" },
  { shape: "cyl", w: 0.8, h: 0.1, d: 0.8, x: 0, y: 0.7, z: 0, finish: "metal" },
  { shape: "box", w: 0.46, h: 0.4, d: 0.46, x: 0, y: 0.8, z: 0, finish: "body" },
  { shape: "box", w: 0.3, h: 0.16, d: 0.06, x: 0, y: 0.92, z: 0.25, finish: "accent" },
  { shape: "cyl", w: 0.4, h: 0.12, d: 0.4, x: 0, y: 1.2, z: 0, finish: "metal" },
  { shape: "cyl", w: 0.08, h: 0.25, d: 0.08, x: 0, y: 1.32, z: 0, finish: "metal" },
  { shape: "gem", w: 0.2, h: 0.28, d: 0.2, x: 0, y: 1.56, z: 0, finish: "crystal" },
];

// The supply rack's crates, one per block: five shelves of two, used from the top shelf down.
export const RACK = { shelves: 5, floor: 0.75, gap: 0.32, column: 0.22, crate: 0.26 } as const;
export const crateSlot = (j: number) => ({ y: RACK.floor + (RACK.shelves - 1 - Math.floor(j / 2)) * RACK.gap, z: j % 2 ? RACK.column : -RACK.column });

export const casestudyFormation = (scene: string) => `casestudy:${scene}`;

// The yaw that turns arm i's reach (its local +z) to face the build pad's axis.
export function armYaw(i: number): number {
  const [x, z] = must(CASESTUDY.arms[i], "arm base");
  return (Math.atan2(-x, -z) * 180) / Math.PI;
}

// The top of the product once `lit` blocks are on it, above the pad.
function productTop(lit: number): number {
  return Math.max(...PRODUCT_BLOCKS.slice(0, Math.max(1, lit)).map((b) => b.y + b.h));
}

// The hook's drop that hangs its claws `clear` above a point `height` above the pad, inside the hoist's travel.
function dropOver(height: number, clear: number): number {
  const drop = CASESTUDY.bridge - CASESTUDY.hookReach - (CASESTUDY.padTop + height + clear);
  return Math.min(CASESTUDY.dropMax, Math.max(CASESTUDY.dropMin, drop));
}

// The camera's step round the gantry on each beat, and the pitch, distance, look height and phone scale it cycles
// through. The six steps and six views pair up, and the gantry's travel drifts against them, so the same shot never
// repeats with the same machine. Every view keeps the object out of the chapter text column at 1280x800; the phone scale
// keeps the steep view's phone fill over the 0.6 floor (lib/rigs/casestudy-stage-geometry.test.ts).
const ROT_STEPS = [38, 64, 30, 86, 46, 72];
const BEAT_VIEWS: readonly [pitch: number, dist: number, y: number, phone: number][] = [
  [-9, 22.4, 3.1, 1],
  [-15, 22.9, 3, 1],
  [-6, 22.4, 3.1, 1],
  [-27, 24.5, 2.9, 0.97],
  [-9, 22.7, 3.1, 1],
  [-20, 23.4, 3, 1],
];
// Each view has its own light: a low shot burns the product brighter, a high one cools it, so the beats read as cuts.
const MOODS: readonly [glow: number, light: number][] = [
  [0.35, 2],
  [0, 0],
  [0.5, 3],
  [-0.1, -1],
  [0.25, 1],
  [0.1, 0.5],
];

const PROGRESS_BEATS = 16;
// The beat that places the last block: every even beat up to it lowers one in, every odd one fetches the next crate.
const BUILT = (CASESTUDY_MODULES - 2) * 2;
// The design beats: the first few blocks, while the arms still survey the part instead of welding it.
const DESIGN_BEATS = 6;
// Once the product is whole, the gantry runs inspection passes over it: stops along the rails and across the bridge,
// never the same pair twice running, all clear of the crowned product.
const PASS_X = [0.9, -0.8, 1.4, -0.35, 0.55, -1.3, 1.1];
const PASS_Z = [0.5, -0.55, 0.2, -0.7, 0.7, -0.25, 0];
const PASS_DROP = [1.3, 1.5, 1.35, 1.6, 1.4, 1.55];

type Arms = { lean: number; swing: number; seed: number };
type Machine = { lit: number; gantry: number; trolley: number; drop: number; arms: Arms; product?: readonly [x: number, y: number]; gate?: number };

// Every moving part of the gantry, posed in full so no state leaves one at its build pose by omission.
function machine({ lit, gantry, trolley, drop, arms, product = [CASESTUDY.build, 0], gate = 0 }: Machine): Record<string, PartPose> {
  const poses: Record<string, PartPose> = {
    gantry: { x: gantry },
    trolley: { z: trolley },
    hook: { y: -drop },
    product: { x: product[0], y: product[1] },
    gate: { y: gate },
  };
  for (let j = 0; j < CASESTUDY_MODULES; j++) {
    const placed = j < lit;
    const seat = must(PRODUCT_BLOCKS[j], "product block").y;
    poses[`module${j}`] = placed ? { y: seat, scale: 1 } : { y: seat + CASESTUDY.blockDrop, scale: 0 };
    poses[`crate${j}`] = { scale: placed ? 0 : 1 };
  }
  CASESTUDY.arms.forEach((_, i) => {
    // Opposite arms swing opposite ways, so a pair reads as working the part between them.
    const side = i % 2 ? -1 : 1;
    poses[`arm${i}`] = { rotateY: armYaw(i) + arms.swing * side * Math.cos(arms.seed + i * 1.7) };
    poses[`reach${i}`] = { rotateX: arms.lean + (arms.seed ? Math.sin(arms.seed * 1.3 + i * 2.1) * 4 : 0) };
  });
  return poses;
}

// One beat of the study's build: problem, design, build, then inspection passes. Even beats up to BUILT lower a block onto
// the product; odd ones send the gantry back to the rack for the next crate.
function beatMachine(n: number): Record<string, PartPose> {
  const lit = litModules(n);
  if (n > BUILT) {
    const k = n - BUILT - 1;
    return machine({
      lit,
      gantry: must(PASS_X[k % PASS_X.length], "pass stop"),
      trolley: must(PASS_Z[k % PASS_Z.length], "pass track"),
      drop: must(PASS_DROP[k % PASS_DROP.length], "pass drop"),
      arms: { lean: 14, swing: 16, seed: n },
    });
  }
  const survey = n < DESIGN_BEATS;
  if (n % 2 === 0) {
    const placing = must(PRODUCT_BLOCKS[lit - 1], "placed block");
    return machine({
      lit,
      gantry: CASESTUDY.build,
      trolley: placing.z,
      drop: dropOver(productTop(lit), 0.12),
      arms: survey ? { lean: 4, swing: 22, seed: n } : { lean: 20, swing: 6, seed: n },
    });
  }
  return machine({
    lit,
    gantry: CASESTUDY.rack,
    trolley: crateSlot(lit).z,
    drop: CASESTUDY.dropMin,
    arms: survey ? { lean: 0, swing: 18, seed: n } : { lean: 12, swing: 10, seed: n },
  });
}

// The positioners turn the product under the arms: the build pad, the product on it and the dispatch turntable turn
// together, so the product never slips on whichever it stands.
function spin(speed: number): Record<string, number> {
  const turn = 90 * speed;
  return { pad: turn, cargo: turn, platter: turn };
}

// The bay nearest the camera carries the label, so it reads from the side the reader looks at.
function facingBay(rot: number): string {
  const turn = Math.round(rot / (360 / CASESTUDY_BAYS));
  return bayKey(((turn % CASESTUDY_BAYS) + CASESTUDY_BAYS) % CASESTUDY_BAYS);
}

function beatRot(n: number): number {
  let rot = 28;
  for (let i = 1; i <= n; i++) rot += must(ROT_STEPS[i % ROT_STEPS.length], "orbit step");
  return rot;
}

function beat(n: number): RigState {
  const [pitch, dist, y, phone] = must(BEAT_VIEWS[n % BEAT_VIEWS.length], "beat view");
  const rot = beatRot(n);
  const progress = Math.min(n, PROGRESS_BEATS) / PROGRESS_BEATS;
  const [glow, light] = must(MOODS[n % MOODS.length], "beat mood");
  return st(`Stage ${String(n + 1).padStart(2, "0")}`, [rot, pitch, dist, y], {
    formation: casestudyFormation(`s${n}`),
    glow: 1.3 + progress * 0.7 + glow,
    light: 8 + progress * 3 + light,
    labels: [facingBay(rot)],
    phoneScale: phone,
    parts: beatMachine(n),
    spin: spin(1 + Math.min(n, 20) * 0.05),
  });
}

const beats: StateTable = {};
for (let n = 0; n < CASESTUDY_MAX_BEATS; n++) beats[`s${n}`] = beat(n);

// The ship: the hook picks the finished product off the pad, carries it down the rails, sets it on the turntable and lets
// go, then the gate lifts and the gantry runs home for the next job.
const FOLDED: Arms = { lean: -12, swing: 0, seed: 0 };
const finished = CASESTUDY_MODULES;
const crownTop = productTop(finished);
const GRIP = -0.15;
const ship = {
  pick: machine({ lit: finished, gantry: CASESTUDY.build, trolley: 0, drop: dropOver(crownTop + CASESTUDY.lift, GRIP), arms: FOLDED, product: [CASESTUDY.build, CASESTUDY.lift] }),
  carry: machine({
    lit: finished,
    gantry: (CASESTUDY.build + CASESTUDY.dispatch) / 2,
    trolley: 0,
    drop: dropOver(crownTop + CASESTUDY.lift, GRIP),
    arms: { lean: -8, swing: 12, seed: 0 },
    product: [(CASESTUDY.build + CASESTUDY.dispatch) / 2, CASESTUDY.lift],
  }),
  set: machine({ lit: finished, gantry: CASESTUDY.dispatch, trolley: 0, drop: dropOver(crownTop, GRIP), arms: FOLDED, product: [CASESTUDY.dispatch, 0], gate: 0.15 }),
  release: machine({ lit: finished, gantry: CASESTUDY.dispatch, trolley: 0, drop: CASESTUDY.dropMin, arms: FOLDED, product: [CASESTUDY.dispatch, 0], gate: CASESTUDY.gateOpen }),
  home: machine({ lit: finished, gantry: CASESTUDY.rack, trolley: 0, drop: CASESTUDY.dropMin, arms: { lean: 6, swing: 0, seed: 0 }, product: [CASESTUDY.dispatch, 0], gate: CASESTUDY.gateOpen }),
};

// The hero is the problem: a bare base plate on the pad, the gantry parked over the full rack and the arms reared back.
function heroParts(): Record<string, PartPose> {
  const parts = machine({ lit: litModules(null), gantry: CASESTUDY.rack, trolley: 0, drop: CASESTUDY.dropMin, arms: FOLDED });
  const [x, z] = CASESTUDY.heroShift;
  parts.chassis = { x, z };
  parts.gantry = { x: CASESTUDY.rack + x, z };
  parts.product = { x: CASESTUDY.build + x, y: 0, z };
  return parts;
}

// Every scene the case study page emits has its own entry, so no chapter falls back to hero. The
// numbered beats s0…s47 are the page's cards and breathers.
export const casestudyStates: StateTable = {
  // The hero turns the bays 45 degrees off the screen edge, where the machine is narrowest, and slides it clear of the headline.
  hero: st("Case study", [HERO_ROT, -12, 22.8, 3.1], {
    phoneScale: 1.02,
    formation: casestudyFormation(CASESTUDY_SCENES.hero),
    glow: 1.4,
    light: 9,
    parts: heroParts(),
    spin: spin(0.6),
  }),
  ...beats,
  faq: st("Questions", [40, -14, 33, 3.1], {
    formation: casestudyFormation(CASESTUDY_SCENES.faq),
    glow: 1.7,
    light: 10,
    parts: ship.pick,
    spin: spin(1.2),
  }),
  sources: st("Sources", [76, -16, 23, 3.1], {
    formation: casestudyFormation(CASESTUDY_SCENES.sources),
    glow: 1.9,
    light: 10,
    parts: ship.carry,
    spin: spin(1.2),
  }),
  related: st("Related studies", [112, -20, 23, 3.1], {
    formation: casestudyFormation(CASESTUDY_SCENES.related),
    glow: 2,
    light: 11,
    parts: ship.set,
    spin: spin(1.3),
  }),
  download: st("Download the PDF", [148, -12, 25, 3.3], {
    phoneScale: 0.95,
    formation: casestudyFormation(CASESTUDY_SCENES.download),
    glow: 3,
    light: 15,
    parts: ship.release,
    spin: spin(1.8),
  }),
  back: st("All case studies", [184, -16, 25, 3.3], {
    phoneScale: 0.95,
    formation: casestudyFormation(CASESTUDY_SCENES.back),
    glow: 2,
    light: 11,
    parts: ship.home,
    spin: spin(0.8),
  }),
};

// The gantry's bridge reaches the top-right readout band on a desktop, so each view looks from a little higher and, where the
// band still clips it, a little further back, inside the frame the landing engine keeps
// (lib/rigs/casestudy-stage-geometry.test.ts "case study stage frame"). Beats fit by their view.
const BEAT_FITS: readonly (readonly [rise: number, share: number])[] = [
  [-0.7, 1.0098],
  [-0.8, 1.0192],
  [-0.8, 1],
  [-0.9, 0.98],
  [-0.7, 0.9888],
  [-0.85, 1.0098],
];
fitOnDesktop(casestudyStates, {
  hero: [-0.7, 1.03],
  ...Object.fromEntries(Array.from({ length: CASESTUDY_MAX_BEATS }, (_, n) => [`s${n}`, must(BEAT_FITS[n % BEAT_FITS.length], "beat fit")])),
  [CASESTUDY_SCENES.sources]: [-0.5, 0.97],
  [CASESTUDY_SCENES.related]: [-0.35, 0.96],
});
