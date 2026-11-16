import { must } from "@/lib/must";
import { addBeatViews, BEAT_VIEWS, beatViewScene } from "@/lib/rigs/states/listing-windows";
import { st, type CamTuple, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose, RigState } from "@/lib/rigs/types";

// The Edition Stack is a printing tower: eight folded editions stacked in tiers on a spindle, a roller column behind them
// carrying the paper web up to the masthead banner, the desk tabs on the press beam and a beacon on top. Sizes are in the
// engine's own units; the rig scales the engine by `scale` and parks it `engineX` off the orbit centre, away from the text
// column. The body formations circle `swarmX`, between the two, which keeps their mean off the +x side
// (lib/rigs/news-rigs.test.ts).
export const PAPER = { sheets: 8, sections: 16, scale: 1.05, base: 0.34, gap: 0.43, fanStep: 22.5, open: 0.16, slide: 0.42, engineX: 0.55, swarmX: 0.25 };

export const sheetY = (i: number) => PAPER.base + 0.38 + i * PAPER.gap;

// The roller column stands behind the stack; its frames carry the masthead banner and the beam the desk tabs sit on.
export const PRESS = { z: -1.55, frameX: 1.34, rollers: [0.95, 1.85, 2.75, 3.65, 4.55], beam: 5.85 };

export const MAST = {
  y: 5.2,
  z: PRESS.z + 0.32,
  tabY: PRESS.beam + 0.2,
  tabs: { ai: -0.9, tech: 0, web3: 0.9 },
  beacon: 6.47,
};

const DESK_NAMES = { ai: "SI", tech: "Tech", web3: "Web3" };

/** Sheet poses with the first `count` editions fanned round the spindle, every sheet raised by `lift`. */
export function fanned(count: number, lift = 0): Record<string, PartPose> {
  const parts: Record<string, PartPose> = {};
  // Sheets from the current one up rise together so the lifted sheet never cuts into the stack above it; the current
  // sheet also slides out of the stack towards the reader.
  for (let i = 0; i < PAPER.sheets; i++) {
    const open = count > 0 && i >= count - 1 ? PAPER.open : 0;
    parts[`sheet${i}`] = { rotateY: i < count ? (i + 1) * PAPER.fanStep : 0, y: sheetY(i) + lift + open, z: count > 0 && i === count - 1 ? PAPER.slide : 0 };
  }
  return parts;
}

const hero: CamTuple = [24, -14, 24, 3.4];

// Chapter cameras as a phone sees them, from a low look up the tower to a high look down the fanned stack. Sections take
// cameras 0 to 5 in turn; the end, faq and sources chapters take 6 to 8.
const cams: CamTuple[] = [
  [30, -12, 23, 3.23],
  [-34, -24, 22.5, 3.62],
  [48, -8, 23.5, 3.37],
  [-40, -30, 22.5, 3.76],
  [14, -18, 22, 3.36],
  [-18, -6, 23.5, 3.51],
  [26, -10, 25, 3.34],
  [-16, -22, 23, 3.44],
  [-42, -26, 22.5, 3.66],
];
const SECTION_CAMS = 6;
// The share of each camera's distance a desktop keeps: the closest that keeps every chapter and beat view clear of the text
// column (lib/rigs/news-stage-geometry.test.ts) and inside the canvas, so the tower reads larger than the landing engine on
// a laptop (lib/rigs/casestudy-stage-geometry.test.ts). narrowScale undoes it on any narrow canvas, where the phone fits take over.
const DESK = [0.895, 0.934, 0.883, 0.946, 0.956, 0.861, 0.868, 1.183, 0.939];

// Phone fits by camera and formation, measured with the geometry tests: the scale the object takes and the look height
// shift (world units) that fill the phone stage band at the largest size that keeps every chapter and view inside it.
const FIT: Readonly<Record<string, readonly [scale: number, lift: number]>> = {
  "0:paper:crown": [1.334, 0.12], "0:paper:fan": [1.425, -0.18], "0:paper:press": [1.425, -0.18], "0:paper:rings": [1.425, -0.18], "0:paper:spiral": [1.394, -0.11],
  "1:paper:crown": [1.206, -0.11], "1:paper:fan": [1.296, -0.52], "1:paper:press": [1.292, -0.5], "1:paper:rings": [1.299, -0.53], "1:paper:spiral": [1.259, -0.35],
  "2:paper:crown": [1.363, 0.15], "2:paper:fan": [1.465, -0.18], "2:paper:press": [1.463, -0.18], "2:paper:rings": [1.463, -0.18], "2:paper:spiral": [1.433, -0.09],
  "3:paper:crown": [1.183, -0.15], "3:paper:fan": [1.286, -0.64], "3:paper:press": [1.266, -0.55], "3:paper:rings": [1.277, -0.62], "3:paper:spiral": [1.231, -0.4],
  "4:paper:crown": [1.226, 0.1], "4:paper:fan": [1.326, -0.27], "4:paper:press": [1.314, -0.27], "4:paper:rings": [1.313, -0.27], "4:paper:spiral": [1.285, -0.14],
  "5:paper:crown": [1.359, 0.09], "5:paper:fan": [1.462, -0.26], "5:paper:press": [1.477, -0.26], "5:paper:rings": [1.458, -0.26], "5:paper:spiral": [1.429, -0.15],
  "6:paper:crown": [1.46, 0.11], "6:paper:fan": [1.502, -0.02], "6:paper:orbit": [1.505, 0], "6:paper:press": [1.489, -0.04], "6:paper:rings": [1.496, -0.01], "6:paper:spiral": [1.488, -0.04],
  "7:paper:crown": [1.258, 0.09], "7:paper:fan": [1.362, -0.34], "7:paper:press": [1.345, -0.33], "7:paper:rings": [1.352, -0.31], "7:paper:spiral": [1.309, -0.17],
  "8:paper:crown": [1.207, -0.07], "8:paper:fan": [1.296, -0.55], "8:paper:press": [1.299, -0.49], "8:paper:rings": [1.32, -0.55], "8:paper:spiral": [1.254, -0.34],
};
// The hero and desk heroes share one phone fit; on a desktop the hero keeps its own distance.
const HERO_FIT = { scale: 1.45, lift: -0.18 };

/** Formations the cubes cycle through, section by section and beat by beat; the rig orders their slots in this cycle. */
export const PAPER_BODY = ["paper:press", "paper:rings", "paper:spiral", "paper:crown", "paper:fan"] as const;

// `spin.crown` is how far the beacon's crown ring turns through a chapter's hold: faster on the brighter chapters.
const heroState = (name: string, parts: Record<string, PartPose> = {}): RigState =>
  st(name, hero, {
    formation: "paper:orbit",
    parts: { ...fanned(0), ...parts },
    spin: { crown: 90 },
    labels: ["masthead"],
    glow: 1.4,
    light: 9,
    phoneScale: 1 / HERO_FIT.scale,
    phoneLift: HERO_FIT.lift,
  });

// The camera each chapter takes; section k takes camera k % SECTION_CAMS.
const CAM: Readonly<Record<string, number>> = { story: 0, photo: 1, post: 2, end: 6, faq: 7, sources: 8 };

export const paperStates: StateTable = {
  hero: heroState("The edition"),
  photo: st("The picture", must(cams[1], "photo camera"), {
    formation: "paper:spiral",
    parts: { ...fanned(0), photo: { x: -0.1, y: 2.5, z: 1.55, rotateX: -10, scale: 1.25 } },
    spin: { crown: 150 },
    glow: 1.8,
    light: 12,
    labels: ["photo"],
  }),
  story: st("The story", must(cams[0], "story camera"), {
    formation: "paper:press",
    parts: fanned(1),
    spin: { crown: 120 },
    glow: 1.5,
    light: 10,
    labels: ["masthead"],
  }),
  post: st("On X", must(cams[2], "post camera"), {
    dark: true,
    formation: "paper:crown",
    parts: { ...fanned(PAPER.sheets), post: { x: 0.2, y: 2.7, z: 1.5, rotateX: -12, scale: 1.2 } },
    spin: { crown: 240 },
    glow: 2.6,
    light: 15,
    labels: ["post"],
  }),
  sources: st("Sources", must(cams[8], "sources camera"), {
    blueprint: true,
    formation: "paper:rings",
    parts: { ...fanned(PAPER.sheets), clips: { y: 0.9, scale: 1.15 } },
    spin: { crown: 60 },
    glow: 1,
    light: 6,
    labels: ["sources"],
  }),
  faq: st("Answered", must(cams[7], "faq camera"), {
    formation: "paper:fan",
    parts: fanned(PAPER.sheets),
    spin: { crown: 120 },
    glow: 1.4,
    light: 9,
    labels: ["faq"],
  }),
  end: st("Next edition", must(cams[6], "end camera"), {
    dark: true,
    formation: "paper:orbit",
    parts: { ...fanned(0, 0.3), masthead: { y: 0.35 } },
    spin: { crown: 360 },
    glow: 3,
    light: 18,
    labels: [],
  }),
};

for (const [desk, name] of Object.entries(DESK_NAMES)) {
  paperStates[`hero.${desk}`] = heroState(`The ${name} desk`, { [`tab-${desk}`]: { y: MAST.tabY + 0.24, scale: 1.3 } });
}

for (let k = 0; k < PAPER.sections; k++) {
  const count = Math.min(k + 1, PAPER.sheets);
  paperStates[`s${k}`] = st(`Section ${String(k + 1).padStart(2, "0")}`, must(cams[k % SECTION_CAMS], "section camera"), {
    formation: PAPER_BODY[k % PAPER_BODY.length],
    parts: fanned(count),
    spin: { crown: 90 + (k % 3) * 60 },
    glow: 1.3 + (k % 3) * 0.35,
    light: 8 + (k % 3) * 3,
    labels: [`sec-${k}`],
  });
}

// Every chapter gets its beat views; the hero and its desk variants open the page and take none. The deck sits off the
// orbit centre, so each view turns it with the camera. Then every chapter and view takes its camera's desktop distance
// and the phone fit of its camera and formation.
const sway = { engine: { x: PAPER.engineX } };
for (const key of Object.keys(paperStates)) {
  if (key.startsWith("hero")) continue;
  const cam = /^s\d+$/.test(key) ? Number(key.slice(1)) % SECTION_CAMS : must(CAM[key], `${key} camera`);
  addBeatViews(paperStates, key, { body: PAPER_BODY, sway });
  const desk = must(DESK[cam], `${key} desktop distance`);
  for (let b = 0; b <= BEAT_VIEWS; b++) {
    const scene = beatViewScene(key, b);
    const state = must(paperStates[scene], `${scene} state`);
    const [scale, lift] = must(FIT[`${cam}:${state.formation}`], `${scene} phone fit`);
    paperStates[scene] = { ...state, cam: { ...state.cam, dist: state.cam.dist * desk }, narrowScale: 1 / desk, phoneScale: 1 / scale, phoneLift: lift };
  }
}
