import { CASESTUDY_BAYS, CASESTUDY_MAX_BEATS, CASESTUDY_MODULES, CASESTUDY_SCENES, bayKey, litModules } from "@/lib/case-study-stage";
import { must } from "@/lib/must";
import { st, type CamTuple, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose, RigState } from "@/lib/rigs/types";

// Shared with lib/rigs/casestudy.ts, which builds the machine these states pose. Heights are world
// units on the landing engine's chassis: the deck is the top of buildChassis, the rotors sit at the
// landing engine's three levels, and a pylon head slides between its low and high stops.
export const CASESTUDY = {
  deck: 0.62,
  rotorY: [1.35, 2.1, 2.85],
  headLow: 1.45,
  headHigh: 2.45,
  crownOpen: 0.55,
  pylonRadius: 1.95,
  bayRadius: 2.86,
} as const;

export const casestudyFormation = (scene: string) => `casestudy:${scene}`;

const BEAT_TURN = 34;
// Pitch, distance and look height the beats cycle through. Every entry keeps the machine and the cube
// field no further into the chapter text column than the landing engine does (lib/rigs/casestudy-stage-geometry.test.ts).
const BEAT_VIEWS: readonly [pitch: number, dist: number, y: number][] = [
  [-16, 22.4, 2.8],
  [-23, 22.2, 2.6],
  [-12, 22.5, 2.9],
  [-27, 22.3, 2.5],
  [-19, 22.2, 2.8],
  [-9, 22.5, 3],
];

// Phone scale of the beats whose phone fill sits under the 0.6 floor (lib/rigs/casestudy-stage-geometry.test.ts): a smaller
// camera distance on a phone makes the machine fill more of the band. Beats not listed keep the default of 1.
const BEAT_PHONE_SCALE: Partial<Record<number, number>> = { 14: 0.97, 21: 0.95, 28: 0.95, 35: 0.96, 42: 0.97 };

const LIT_FULL = CASESTUDY_MODULES;
const SPREAD_BEATS = 16;
const SPREAD = 0.4;
// The crown rocks inside its 16-fold symmetry instead of winding up, so a long page never spins it back.
const CROWN_ROCK = 22;

function modules(lit: number): Record<string, PartPose> {
  const poses: Record<string, PartPose> = {};
  for (let j = 0; j < CASESTUDY_MODULES; j++) poses[`module${j}`] = { y: j < lit ? CASESTUDY.headHigh : CASESTUDY.headLow };
  return poses;
}

// Rotors drift apart as the reader goes and each rocks a few degrees off level, never the same way twice.
function rotors(progress: number, rock: number): Record<string, PartPose> {
  const poses: Record<string, PartPose> = {};
  CASESTUDY.rotorY.forEach((y, i) => {
    poses[`rotor${i}`] = {
      y: y + (i - 1) * SPREAD * progress,
      rotateX: Math.cos(rock * 0.9 + i) * 4 * progress,
      rotateZ: Math.sin(rock * 1.1 + i * 2.1) * 5 * progress,
    };
  });
  return poses;
}

function spin(speed: number): Record<string, number> {
  return { rotor0: 90 * speed, rotor1: -140 * speed, rotor2: 210 * speed };
}

// The bay nearest the camera carries the label, so it reads from the side the reader looks at.
function facingBay(rot: number): string {
  const turn = Math.round(rot / (360 / CASESTUDY_BAYS));
  return bayKey(((turn % CASESTUDY_BAYS) + CASESTUDY_BAYS) % CASESTUDY_BAYS);
}

function beatCam(n: number): CamTuple {
  const [pitch, dist, y] = must(BEAT_VIEWS[n % BEAT_VIEWS.length], "beat view");
  return [28 + n * BEAT_TURN, pitch, dist, y];
}

function beat(n: number): RigState {
  const cam = beatCam(n);
  const progress = Math.min(n, SPREAD_BEATS) / SPREAD_BEATS;
  return st(`Stage ${String(n + 1).padStart(2, "0")}`, cam, {
    formation: casestudyFormation(`s${n}`),
    glow: 1.2 + progress * 0.8 + (n % 3) * 0.15,
    light: 8 + progress * 2 + (n % 3),
    labels: [facingBay(cam[0])],
    phoneScale: BEAT_PHONE_SCALE[n] ?? 1,
    parts: { ...modules(litModules(n)), ...rotors(progress, n), crown: { y: progress * 0.12, rotateY: Math.sin(n * 0.8) * CROWN_ROCK } },
    spin: spin(1 + Math.min(n, 20) * 0.04),
  });
}

const beats: StateTable = {};
for (let n = 0; n < CASESTUDY_MAX_BEATS; n++) beats[`s${n}`] = beat(n);

const finale = (crown: PartPose) => ({ ...modules(LIT_FULL), ...rotors(1, 20), crown });

// Every scene the case study page emits has its own entry, so no chapter falls back to hero. The
// numbered beats s0…s47 are the page's cards and breathers.
export const casestudyStates: StateTable = {
  // The hero turns the bays 45 degrees off the screen edge, where the machine is narrowest.
  hero: st("Case study", [45, -14, 32, 2.7], {
    phoneScale: 27 / 32,
    formation: casestudyFormation(CASESTUDY_SCENES.hero),
    glow: 1.3,
    light: 8,
    parts: { ...modules(litModules(null)), ...rotors(0, 0), crown: { y: 0, rotateY: 0 } },
    spin: spin(0.5),
  }),
  ...beats,
  faq: st("Questions", [40, -14, 33, 2.7], {
    formation: casestudyFormation(CASESTUDY_SCENES.faq),
    glow: 1.6,
    light: 9,
    parts: finale({ y: 0.2, rotateY: 0 }),
    spin: spin(1.2),
  }),
  sources: st("Sources", [76, -16, 23.5, 2.7], {
    formation: casestudyFormation(CASESTUDY_SCENES.sources),
    glow: 1.7,
    light: 9,
    parts: finale({ y: 0.25, rotateY: 10 }),
    spin: spin(1.2),
  }),
  related: st("Related studies", [112, -20, 23, 2.8], {
    formation: casestudyFormation(CASESTUDY_SCENES.related),
    glow: 1.8,
    light: 10,
    parts: finale({ y: 0.3, rotateY: 20 }),
    spin: spin(1.3),
  }),
  download: st("Download the PDF", [148, -14, 23.5, 2.9], {
    phoneScale: 0.95,
    formation: casestudyFormation(CASESTUDY_SCENES.download),
    glow: 2.4,
    light: 12,
    parts: finale({ y: CASESTUDY.crownOpen, rotateY: 45, scale: 1.1 }),
    spin: spin(1.6),
  }),
  back: st("All case studies", [184, -16, 23.5, 2.8], {
    phoneScale: 0.94,
    formation: casestudyFormation(CASESTUDY_SCENES.back),
    glow: 1.8,
    light: 10,
    parts: finale({ y: CASESTUDY.crownOpen, rotateY: 45, scale: 1.1 }),
    spin: spin(0.8),
  }),
};
