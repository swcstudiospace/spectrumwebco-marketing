import { CASESTUDY_BAYS, CASESTUDY_MAX_BEATS, CASESTUDY_MODULES, CASESTUDY_SCENES, bayKey, litModules } from "@/lib/case-study-stage";
import { must } from "@/lib/must";
import { st, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose, RigState } from "@/lib/rigs/types";

// The hero's headline runs wide beside the stage, so the hero slides the whole engine this far towards the screen's right
// (the camera's +x at the hero's orbit angle) and the first beat glides it back onto the axis.
const HERO_ROT = 45;
const HERO_SLIDE = 1.4;

// Shared with lib/rigs/casestudy.ts, which builds the machine these states pose. The engine is built for height, not
// width: a chapter's text column limits how wide the object may be on screen, so it stands on the landing chassis as a
// tall core tower with the crown on top, and every height here is a world unit above the floor.
export const CASESTUDY = {
  deck: 0.62,
  // Top of the core tower; the crown's plate sits on it.
  towerTop: 5.9,
  // The rotor carriages' resting poses: the lowest rotor's height, then each gap to the rotor below (see the stacks).
  rotorBase: [1.7, 1.5, 1.5],
  // A pylon head slides between these stops on a telescoping mast: the sleeve rises half as far as the head.
  headLow: 1.7,
  headHigh: 4.8,
  sleeveLow: 0.95,
  sleeveHigh: 2.55,
  crownOpen: 0.55,
  pylonRadius: 1.95,
  bayRadius: 2.86,
  poleTop: 4.2,
  heroShift: [Math.cos((HERO_ROT * Math.PI) / 180) * HERO_SLIDE, -Math.sin((HERO_ROT * Math.PI) / 180) * HERO_SLIDE],
} as const;

export const casestudyFormation = (scene: string) => `casestudy:${scene}`;

// Rotor stacks, bottom to top. The rig nests each rotor's carriage on the one below, so a stack is posed as the lowest
// rotor's height and the two gaps above it: tweening between two stacks then never lets one rotor pass through another,
// whatever the stage's per-part stagger. Every gap clears a tilted rotor's blades; the top rotor stays under the crown.
type Stack = readonly [low: number, mid: number, top: number];
const HERO_STACK: Stack = [1.7, 3.2, 4.7];
const STACKS: readonly Stack[] = [
  [1.5, 3.4, 5.3],
  [1.3, 1.95, 2.6],
  [4, 4.65, 5.3],
  [2.75, 3.4, 4.05],
  [1.4, 2.05, 5.2],
  [1.5, 4.55, 5.2],
  [2, 3.6, 5.1],
];

// Every engine part that stands on the floor, which the hero slides together.
const HERO_SLID = ["chassis", "core", "rotor0", "pylons", "crown", ...Array.from({ length: CASESTUDY_BAYS }, (_, i) => bayKey(i))];

// The camera's step round the engine on each beat, and the pitch, distance, look height and phone scale it cycles
// through. The six steps and six views pair up, and the seven rotor stacks drift against them, so the same shot never
// repeats with the same machine. Every view keeps the crown in frame and the object out of the chapter text column at
// 1280x800; the phone scale (a smaller camera distance on the phone layout) keeps the steep view's phone fill over the
// 0.6 floor (lib/rigs/casestudy-stage-geometry.test.ts).
const ROT_STEPS = [38, 64, 30, 86, 46, 72];
const BEAT_VIEWS: readonly [pitch: number, dist: number, y: number, phone: number][] = [
  [-12, 22.4, 3.1, 1],
  [-21, 22.9, 3, 1],
  [-9, 22.4, 3.1, 1],
  [-27, 24.5, 2.9, 0.97],
  [-15, 22.7, 3.1, 1],
  [-23, 23.4, 3, 1],
];
// Each view has its own light: a low shot burns the core brighter, a high one cools it, so the beats read as cuts.
const MOODS: readonly [glow: number, light: number][] = [
  [0.35, 2],
  [0, 0],
  [0.5, 3],
  [-0.1, -1],
  [0.25, 1],
  [0.1, 0.5],
];

const LIT_FULL = CASESTUDY_MODULES;
const PROGRESS_BEATS = 16;
const ROCK = 6;
// The crown rocks inside its 16-fold symmetry instead of winding up, so a long page never spins it back.
const CROWN_ROCK = 22;

function modules(lit: number): Record<string, PartPose> {
  const poses: Record<string, PartPose> = {};
  for (let j = 0; j < CASESTUDY_MODULES; j++) {
    const up = j < lit;
    poses[`module${j}`] = { y: up ? CASESTUDY.headHigh : CASESTUDY.headLow };
    poses[`sleeve${j}`] = { y: up ? CASESTUDY.sleeveHigh : CASESTUDY.sleeveLow };
  }
  return poses;
}

// A stack's carriages (`rotor0` absolute, the others the gap to the rotor below) and each rotor's rock off level, which
// grows as the reader goes and never leans the same way twice.
function rotors(stack: Stack, progress: number, rock: number): Record<string, PartPose> {
  const poses: Record<string, PartPose> = {};
  stack.forEach((y, i) => {
    poses[`rotor${i}`] = { y: i === 0 ? y : y - must(stack[i - 1], "rotor below") };
    poses[`rock${i}`] = { rotateX: Math.cos(rock * 0.9 + i) * ROCK * progress, rotateZ: Math.sin(rock * 1.1 + i * 2.1) * ROCK * progress };
  });
  return poses;
}

function spin(speed: number): Record<string, number> {
  return { rotor0: 120 * speed, rotor1: -180 * speed, rotor2: 270 * speed };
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
    parts: {
      ...modules(litModules(n)),
      ...rotors(must(STACKS[n % STACKS.length], "rotor stack"), 0.4 + progress * 0.6, n),
      crown: { y: progress * 0.12, rotateY: Math.sin(n * 0.8) * CROWN_ROCK },
    },
    spin: spin(1 + Math.min(n, 20) * 0.05),
  });
}

const beats: StateTable = {};
for (let n = 0; n < CASESTUDY_MAX_BEATS; n++) beats[`s${n}`] = beat(n);

const finale = (stack: Stack, crown: PartPose) => ({ ...modules(LIT_FULL), ...rotors(stack, 1, 20), crown });

function heroParts(): Record<string, PartPose> {
  const parts: Record<string, PartPose> = { ...modules(litModules(null)), ...rotors(HERO_STACK, 0, 0), crown: { y: 0, rotateY: 0 } };
  const [x, z] = CASESTUDY.heroShift;
  for (const name of HERO_SLID) parts[name] = { ...parts[name], x, z };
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
    parts: finale([2, 3.4, 4.8], { y: 0.2, rotateY: 0 }),
    spin: spin(1.2),
  }),
  sources: st("Sources", [76, -16, 23, 3.1], {
    formation: casestudyFormation(CASESTUDY_SCENES.sources),
    glow: 1.9,
    light: 10,
    parts: finale([1.4, 2.05, 4.9], { y: 0.25, rotateY: 10 }),
    spin: spin(1.2),
  }),
  related: st("Related studies", [112, -20, 23, 3.1], {
    formation: casestudyFormation(CASESTUDY_SCENES.related),
    glow: 2,
    light: 11,
    parts: finale([3.7, 4.35, 5], { y: 0.3, rotateY: 20 }),
    spin: spin(1.3),
  }),
  download: st("Download the PDF", [148, -12, 25, 3.3], {
    phoneScale: 0.95,
    formation: casestudyFormation(CASESTUDY_SCENES.download),
    glow: 3,
    light: 15,
    parts: finale([1.5, 3.25, 5], { y: CASESTUDY.crownOpen, rotateY: 45, scale: 1.1 }),
    spin: spin(1.8),
  }),
  back: st("All case studies", [184, -16, 25, 3.3], {
    phoneScale: 0.95,
    formation: casestudyFormation(CASESTUDY_SCENES.back),
    glow: 2,
    light: 11,
    parts: finale([2.55, 3.2, 3.85], { y: CASESTUDY.crownOpen, rotateY: 45, scale: 1.1 }),
    spin: spin(0.8),
  }),
};
