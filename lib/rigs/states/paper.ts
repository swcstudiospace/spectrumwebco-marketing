import { must } from "@/lib/must";
import { addBeatViews, BEAT_VIEWS, beatViewScene, fitOnDesktop } from "@/lib/rigs/states/listing-windows";
import { st, type CamTuple, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose, RigState } from "@/lib/rigs/types";

// The Rotary Press is laid along x: a paper roll on its stand at +x feeds a web through three printing
// units (each a counter-rotating plate and blanket roller pair under one ink fountain) into the folder at -x, whose cutting
// cylinder drops folded editions onto the delivery stack at the far end. The masthead plate stands on the frame rails
// behind the units, with the three desk tabs on its top edge. Sizes are in the engine's own units; the rig scales the engine
// by `scale` and parks it `engineX` off the orbit centre towards the right of each chapter's camera, away from the text
// column. The body formations centre on `swarmX` along the same line, between the orbit centre and the press, and the
// chapter cameras look at the press from well off its long axis, so that line runs mostly along z and the formations'
// mean keeps off the +x side (lib/rigs/news-rigs.test.ts).
export const PAPER = { sheets: 8, sections: 16, scale: 1, base: 0.34, engineX: 0.8, swarmX: 0.65 };

export const PRESS = {
  /** Height of the paper web, the nip of every roller pair. */
  webY: 1.32,
  /** Printing units along the web, in the order the paper reaches them. */
  units: [1.05, 0, -1.05],
  /** Roller radius and length (along z); plate rollers sit above the web, blanket rollers below. */
  roller: 0.24,
  rollerLength: 1.5,
  plateY: 1.58,
  blanketY: 1.06,
  /** The uprights carrying the roller bearings, and the rails along their tops. */
  frameZ: 0.88,
  railY: 2.05,
  /** How far a thrown-off plate roller lifts clear of the web. */
  throwOff: 0.12,
  reel: { x: 2.15, y: 0.92, r: 0.5 },
  folder: { x: -1.85, half: 0.36, top: 2.1, z: 0.62, outletY: 1.0 },
  fountain: { y: 2.36, z: -0.3 },
  bed: { from: -3.2, to: 2.7, z: 1.05 },
};

// The delivery stack beside the folder outlet: each edition is a folded sheet, delivered with a small compensating turn.
export const STACK = { x: -2.75, gap: 0.1, deal: [5, 17, 9, 21, 12, 25, 15, 29], open: 0.07, slide: 0.24, waitY: 1.2 };

export const sheetY = (i: number) => PAPER.base + 0.07 + i * STACK.gap;

export const MAST = {
  y: 3.1,
  z: -0.76,
  width: 3.1,
  height: 0.62,
  tabY: 3.5,
  tabs: { ai: -0.95, tech: 0, web3: 0.95 },
};

const DESK_NAMES = { ai: "SI", tech: "Tech", web3: "Web3" };

/**
 * Sheet poses with the first `count` editions delivered onto the stack, each turned by its compensating angle, the newest
 * one lifted and slid towards the reader. The rest wait unseen in the folder above the stack, in order.
 */
export function delivered(count: number): Record<string, PartPose> {
  const parts: Record<string, PartPose> = {};
  for (let i = 0; i < PAPER.sheets; i++) {
    const newest = i === count - 1;
    parts[`sheet${i}`] =
      i < count
        ? { x: STACK.x, y: sheetY(i) + (newest ? STACK.open : 0), z: newest ? STACK.slide : 0, rotateY: must(STACK.deal[i], "deal angle"), scale: 1 }
        : { x: PRESS.folder.x, y: STACK.waitY + i * 0.02, z: 0, rotateY: 0, scale: 0.0001 };
  }
  return parts;
}

/**
 * The press itself: which plate rollers are on impression (the rest thrown off), how full the paper roll still is, and the
 * ink fountain's tilt.
 */
function press(on: readonly boolean[], roll: number, ink = 0): Record<string, PartPose> {
  const parts: Record<string, PartPose> = { roll: { scale: roll }, fountain: { rotateX: ink } };
  PRESS.units.forEach((_, u) => (parts[`plate${u}`] = { y: PRESS.plateY + (on[u] ? 0 : PRESS.throwOff) }));
  return parts;
}

const ALL_ON = [true, true, true];
const ALL_OFF = [false, false, false];

/** Spinner turns through a chapter's hold: the press runs faster through the article. */
function speed(v: number): Record<string, number> {
  const spin: Record<string, number> = { cutter: v * 1.5, reel: v * 0.4 };
  PRESS.units.forEach((_, u) => {
    spin[`plate${u}`] = -v;
    spin[`blanket${u}`] = v;
  });
  return spin;
}

const hero: CamTuple = [24, -20, 25, 2.2];

// Chapter cameras as a phone and a narrow canvas see them, each well off the press's long axis, from a shallow look across
// the units to a steep one down over the stack. Sections take cameras 0 to 5 in turn; the end, faq and sources chapters
// take 6 to 8.
const cams: CamTuple[] = [
  [62, -26, 20, 2.1],
  [-64, -29, 20, 2.2],
  [74, -22, 20, 2.0],
  [-70, -32, 20, 2.2],
  [58, -27, 20, 2.1],
  [-60, -24, 20, 2.0],
  [64, -24, 21, 2.1],
  [-62, -27, 20, 2.1],
  [-72, -29, 20, 2.2],
];
const SECTION_CAMS = 6;
// The share of the camera's distance a desktop keeps, and how far it raises the look, by camera and formation: the
// closest view that keeps every chapter and beat view of that camera and formation clear of the text column
// (lib/rigs/news-stage-geometry.test.ts) and inside the canvas, below the readout, so the press reads larger than the
// landing engine on a laptop (lib/rigs/casestudy-stage-geometry.test.ts). narrowScale undoes the share on any narrow
// canvas, where the phone fits take over.
const DESK: Readonly<Record<string, readonly [share: number, rise: number]>> = {
  "0:paper:fan": [0.961, 0.45], "0:paper:index": [1.03, 0.375], "0:paper:rollers": [0.99, 0.225], "0:paper:stack": [1.032, 0.45], "0:paper:web": [0.952, 0],
  "1:paper:fan": [1.015, 0.225], "1:paper:index": [1.036, 0.3], "1:paper:rollers": [0.982, 0.15], "1:paper:stack": [1.039, 0.45], "1:paper:web": [0.979, 0],
  "2:paper:fan": [0.976, 0.45], "2:paper:index": [1.037, 0.825], "2:paper:rollers": [0.96, 0.375], "2:paper:stack": [1.008, 0.6], "2:paper:web": [0.971, 0.525],
  "3:paper:fan": [1.023, 0.225], "3:paper:index": [1.035, 0.3], "3:paper:rollers": [1.003, 0], "3:paper:stack": [1.077, 0.45], "3:paper:web": [0.999, 0],
  "4:paper:fan": [1.01, 0.225], "4:paper:index": [1.014, 0.3], "4:paper:rollers": [0.951, 0.375], "4:paper:stack": [1.004, 0.6], "4:paper:web": [0.981, 0.15],
  "5:paper:fan": [0.986, 0.45], "5:paper:index": [1.035, 0.75], "5:paper:rollers": [0.953, 0.375], "5:paper:stack": [1.016, 0.6], "5:paper:web": [0.943, 0.3],
  "6:paper:fan": [0.943, 0.225], "6:paper:index": [0.934, 0.3], "6:paper:rings": [0.855, 0.15], "6:paper:rollers": [0.843, 0.525], "6:paper:stack": [0.935, 0.6], "6:paper:web": [0.865, 0.15],
  "7:paper:answers": [1.418, 0.225], "7:paper:fan": [0.944, 0.3], "7:paper:index": [1.035, 0.45], "7:paper:rollers": [0.939, 0.375], "7:paper:web": [0.947, 0.075],
  "8:paper:fan": [0.958, 0.3], "8:paper:index": [1.024, 0.225], "8:paper:rollers": [0.979, -0.075], "8:paper:stack": [1, 0.15], "8:paper:web": [0.916, 0.375],
};

// Phone fits by camera and formation, measured with the geometry tests: the scale the object takes and the look height
// shift (world units) that fill the phone stage band at the largest size that keeps every chapter and view inside it.
const FIT: Readonly<Record<string, readonly [scale: number, lift: number]>> = {
  "0:paper:fan": [0.978, -0.63], "0:paper:index": [0.956, -0.53], "0:paper:rollers": [0.931, -0.39], "0:paper:stack": [0.939, -0.44], "0:paper:web": [0.927, -0.33],
  "1:paper:fan": [0.98, -0.53], "1:paper:index": [0.961, -0.56], "1:paper:rollers": [0.934, -0.51], "1:paper:stack": [0.94, -0.57], "1:paper:web": [0.949, -0.35],
  "2:paper:fan": [1.018, -0.44], "2:paper:index": [0.952, -0.87], "2:paper:rollers": [0.933, -0.43], "2:paper:stack": [0.936, -0.48], "2:paper:web": [0.922, -0.75],
  "3:paper:fan": [0.983, -0.56], "3:paper:index": [0.962, -0.58], "3:paper:rollers": [0.932, -0.4], "3:paper:stack": [0.962, -0.47], "3:paper:web": [0.916, -0.48],
  "4:paper:fan": [0.979, -0.41], "4:paper:index": [0.955, -0.4], "4:paper:rollers": [0.932, -0.58], "4:paper:stack": [0.943, -0.61], "4:paper:web": [0.968, -0.35],
  "5:paper:fan": [1.044, -0.4], "5:paper:index": [0.956, -0.75], "5:paper:rollers": [0.961, -0.47], "5:paper:stack": [0.939, -0.49], "5:paper:web": [0.921, -0.52],
  "6:paper:fan": [1.076, -0.33], "6:paper:index": [1.014, -0.21], "6:paper:rings": [1.076, -0.36], "6:paper:rollers": [1.018, -0.72], "6:paper:stack": [0.989, -0.61], "6:paper:web": [1.012, -0.36],
  "7:paper:answers": [0.948, -0.24], "7:paper:fan": [0.979, -0.46], "7:paper:index": [0.959, -0.46], "7:paper:rollers": [0.934, -0.56], "7:paper:web": [1.012, -0.22],
  "8:paper:fan": [1.044, -0.48], "8:paper:index": [0.96, -0.48], "8:paper:rollers": [0.934, -0.22], "8:paper:stack": [0.968, -0.02], "8:paper:web": [0.924, -0.96],
};
// The hero and desk heroes share one phone fit. A desktop takes the hero a share further back and raises the look above
// the top ring, so the orbit rides under the article headline, which reaches past the canvas middle at 1280 when it wraps
// to four lines (lib/rigs/news-stage-geometry.test.ts "hero copy", e2e/hero-clearance.spec.ts). The phone fit undoes
// both, so a phone keeps its own framing.
const HERO_FIT = { scale: 1.385, lift: -0.28 };
const HERO_DESK = { share: 1.24, rise: 3.3 };

/** Formations the cubes cycle through, section by section and beat by beat; the rig orders their slots in this cycle. */
export const PAPER_BODY = ["paper:web", "paper:rollers", "paper:stack", "paper:fan", "paper:index"] as const;
// The faq takes the answers, the stack's loops under their own slot order, and its views cycle on from them.
const FAQ_BODY = PAPER_BODY.map((formation) => (formation === "paper:stack" ? "paper:answers" : formation));

const heroState = (name: string, parts: Record<string, PartPose> = {}): RigState =>
  st(name, [hero[0], hero[1], hero[2] * HERO_DESK.share, hero[3] + HERO_DESK.rise], {
    formation: "paper:orbit",
    parts: { ...delivered(0), ...press(ALL_OFF, 1), ...parts },
    spin: speed(120),
    labels: ["masthead"],
    glow: 1.4,
    light: 9,
    phoneScale: 1 / (HERO_FIT.scale * HERO_DESK.share),
    phoneLift: HERO_FIT.lift - HERO_DESK.rise,
  });

// The camera each chapter takes; section k takes camera k % SECTION_CAMS.
const CAM: Readonly<Record<string, number>> = { story: 0, photo: 1, post: 2, end: 6, faq: 7, sources: 8 };

// The roll pays out through the sixteen sections; the chapters after them keep the last of it.
const rollAt = (k: number) => 1 - (0.3 * Math.min(k + 1, PAPER.sections)) / PAPER.sections;

export const paperStates: StateTable = {
  hero: heroState("The edition"),
  photo: st("The picture", must(cams[1], "photo camera"), {
    formation: "paper:rollers",
    parts: { ...delivered(0), ...press([true, false, false], 1, -6), photo: { x: 0.2, y: 2.6, z: 1.45, rotateX: -10, scale: 1.2 } },
    spin: speed(200),
    glow: 1.8,
    light: 12,
    labels: ["photo"],
  }),
  story: st("The story", must(cams[0], "story camera"), {
    formation: "paper:web",
    parts: { ...delivered(1), ...press([true, true, false], 1, -3) },
    spin: speed(260),
    glow: 1.5,
    light: 10,
    labels: ["masthead"],
  }),
  post: st("On X", must(cams[2], "post camera"), {
    dark: true,
    formation: "paper:fan",
    parts: { ...delivered(PAPER.sheets), ...press(ALL_ON, rollAt(PAPER.sections), 6), post: { x: 0.4, y: 2.7, z: 1.45, rotateX: -12, scale: 1.2 } },
    spin: speed(540),
    glow: 2.6,
    light: 15,
    labels: ["post"],
  }),
  sources: st("Sources", must(cams[8], "sources camera"), {
    blueprint: true,
    formation: "paper:index",
    parts: { ...delivered(PAPER.sheets), ...press(ALL_OFF, rollAt(PAPER.sections)), clips: { y: PAPER.base + 0.55, scale: 1.3 } },
    spin: speed(90),
    glow: 1,
    light: 6,
    labels: ["sources"],
  }),
  // The sources chapter's last view collects the type into the stack; the answers carry it on round the same loops
  // rather than wind it back.
  faq: st("Answered", must(cams[7], "faq camera"), {
    formation: "paper:answers",
    parts: { ...delivered(PAPER.sheets), ...press(ALL_ON, rollAt(PAPER.sections), -6) },
    spin: speed(300),
    glow: 1.4,
    light: 9,
    labels: ["faq"],
  }),
  // A fresh roll on the stand, the stack cleared for the next edition and the masthead raised over the press, tabs and all.
  end: st("Next edition", must(cams[6], "end camera"), {
    dark: true,
    formation: "paper:rings",
    parts: {
      ...delivered(0),
      ...press(ALL_OFF, 1),
      masthead: { y: MAST.y + 0.22 },
      ...Object.fromEntries(Object.keys(MAST.tabs).map((desk) => [`tab-${desk}`, { y: MAST.tabY + 0.22 }])),
    },
    spin: speed(720),
    glow: 3,
    light: 18,
    labels: [],
  }),
};

// A desk hero brings its tab down over the masthead plate, tinting it with the desk's colour.
for (const [desk, name] of Object.entries(DESK_NAMES)) {
  paperStates[`hero.${desk}`] = heroState(`The ${name} desk`, { [`tab-${desk}`]: { x: 0, y: MAST.y, z: MAST.z + 0.1, scale: 1.25 } });
}

for (let k = 0; k < PAPER.sections; k++) {
  paperStates[`s${k}`] = st(`Section ${String(k + 1).padStart(2, "0")}`, must(cams[k % SECTION_CAMS], "section camera"), {
    formation: PAPER_BODY[k % PAPER_BODY.length],
    parts: { ...delivered(Math.min(k + 1, PAPER.sheets)), ...press(ALL_ON, rollAt(k), (k % 3) * 4 - 4) },
    spin: speed(300 + (k % 4) * 120),
    glow: 1.3 + (k % 3) * 0.35,
    light: 8 + (k % 3) * 3,
    labels: [`sec-${k}`],
  });
}

// Every chapter gets its beat views; the hero and its desk variants open the page and take none. Each chapter parks the
// press to the right of its camera, and each view turns it with the camera so it keeps that place on screen. Each view
// also throws one printing unit off impression in turn and rocks the ink fountain, so every beat changes the press as
// well as the camera. Then every chapter and view takes the desktop distance and phone fit of its camera and formation.
for (const key of Object.keys(paperStates)) {
  if (key.startsWith("hero")) continue;
  const cam = /^s\d+$/.test(key) ? Number(key.slice(1)) % SECTION_CAMS : must(CAM[key], `${key} camera`);
  const chapter = must(paperStates[key], `${key} state`);
  const turn = (chapter.cam.rot * Math.PI) / 180;
  const engine = { x: PAPER.engineX * Math.cos(turn), z: -PAPER.engineX * Math.sin(turn) };
  paperStates[key] = { ...chapter, parts: { ...chapter.parts, engine } };
  const roll = chapter.parts?.roll?.scale ?? 1;
  addBeatViews(paperStates, key, { body: key === "faq" ? FAQ_BODY : PAPER_BODY, sway: { engine } });
  for (let b = 0; b <= BEAT_VIEWS; b++) {
    const scene = beatViewScene(key, b);
    const state = must(paperStates[scene], `${scene} state`);
    const parts = b === 0 ? state.parts : { ...state.parts, ...press(ALL_ON.map((_, u) => u !== (b - 1) % 3), roll, b % 2 ? 7 : -7) };
    const [scale, lift] = must(FIT[`${cam}:${state.formation}`], `${scene} phone fit`);
    const [share, rise] = must(DESK[`${cam}:${state.formation}`], `${scene} desktop distance`);
    paperStates[scene] = {
      ...state,
      parts,
      cam: { ...state.cam, dist: state.cam.dist * share, y: state.cam.y + rise },
      narrowScale: 1 / share,
      phoneScale: 1 / scale,
      phoneLift: lift,
    };
  }
}

// Chapters whose views reach the top-right readout band or the right edge settle a little lower or further back on a desktop,
// inside the frame the landing engine keeps (lib/rigs/news-stage-geometry.test.ts "content stage frame").
fitOnDesktop(paperStates, {
  photo: [-0.05, 1],
  story: [-0.05, 1],
  s0: [-0.05, 1],
  s1: [-0.05, 1],
  s3: [-0.05, 1],
  s5: [0, 1.02],
  s12: [0, 1.02],
  s13: [-0.05, 1],
  sources: [-0.05, 1.03],
  end: [-0.05, 1.01],
});
