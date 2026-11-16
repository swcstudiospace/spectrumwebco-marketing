import { must } from "@/lib/must";
import { addBeatViews, BEAT_VIEWS, beatViewScene } from "@/lib/rigs/states/listing-windows";
import { st, type CamTuple, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose, RigState } from "@/lib/rigs/types";

// `engineX` is where the rig parks the deck, off the orbit centre.
export const PAPER = { sheets: 8, sections: 16, base: 0.34, fanStep: 11.25, gap: 0.085, engineX: 0.7 };

export const sheetY = (i: number) => PAPER.base + 0.04 + i * PAPER.gap;

export const MAST = {
  y: PAPER.base + 1.2,
  z: -1.27,
  tabY: PAPER.base + 1.75,
  tabs: { ai: -0.8, tech: 0, web3: 0.8 },
};

const DESK_NAMES = { ai: "SI", tech: "Tech", web3: "Web3" };

function fanned(count: number, lift = 0): Record<string, PartPose> {
  const parts: Record<string, PartPose> = {};
  // Sheets from the current one up rise together so the lifted sheet never cuts into the stack above it.
  for (let i = 0; i < PAPER.sheets; i++) {
    const open = count > 0 && i >= count - 1 ? 0.22 : 0;
    parts[`sheet${i}`] = { rotateY: i < count ? (i + 1) * PAPER.fanStep : 0, y: sheetY(i) + lift + open };
  }
  return parts;
}

const hero: CamTuple = [22, -18, 19.5, 3.2];

// Chapter cameras as a phone sees them. Sections take cameras 0 to 5 in turn; the end, faq and sources chapters take 6 to 8.
// Faq and sources look the way cameras 5 and 3 do, but take their own desktop distance and phone fit.
const cams: CamTuple[] = [
  [30, -26, 17.5, 2.7],
  [-26, -30, 17, 2.6],
  [40, -22, 18.4, 2.8],
  [-38, -28, 17.5, 2.7],
  [16, -34, 16.5, 2.5],
  [-14, -24, 18.4, 2.7],
  [26, -12, 21.8, 3],
  [-14, -24, 18.4, 2.7],
  [-38, -28, 17.5, 2.7],
];
const SECTION_CAMS = 6;
// The share of each camera's distance a desktop keeps: the closest that keeps every chapter and beat view clear of the text
// column (lib/rigs/news-stage-geometry.test.ts), so the paper reads larger than the landing engine on a laptop
// (lib/rigs/casestudy-stage-geometry.test.ts). narrowScale undoes it on any narrow canvas, where the phone fits take over.
const DESK = [0.71, 0.75, 0.73, 0.71, 0.755, 0.74, 0.91, 1, 0.675];
// Beat views cycle the formations that fill the phone band on their camera. The fan and the rise read too thin from the
// far cameras, and the ring circles wider than the deck, so it only shows on those far cameras, with the crown.
const FAR_CAMS = [2, 5, 6, 7];

// Phone fits by camera and formation, measured with the geometry tests: the scale the object takes and the look height
// shift (world units) that fill the phone stage band at the largest size that keeps every chapter and view inside it.
const FIT: Readonly<Record<string, readonly [scale: number, lift: number]>> = {
  "0:paper:fan": [1.26, -1.53],
  "0:paper:rise": [1.23, -0.77],
  "1:paper:fan": [1.175, -1.47],
  "1:paper:rise": [1.259, -0.55],
  "2:paper:crown": [1.27, -1.69],
  "2:paper:ring": [1.33, -1.11],
  "3:paper:fan": [1.255, -1.52],
  "3:paper:rise": [1.24, -0.78],
  "4:paper:fan": [1.145, -1.36],
  "4:paper:rise": [1.225, -0.53],
  "5:paper:crown": [1.265, -1.58],
  "5:paper:ring": [1.335, -1],
  "6:paper:crown": [1.545, -1.89],
  "6:paper:orbit": [1.44, -1.86],
  "6:paper:ring": [1.495, -1.34],
  "7:paper:crown": [1.32, -1.52],
  "7:paper:fan": [1.265, -1.57],
  "7:paper:ring": [1.28, -1.04],
  "8:paper:fan": [1.215, -1.58],
  "8:paper:rise": [1.285, -0.75],
};

const heroState = (name: string, parts: Record<string, PartPose> = {}): RigState =>
  st(name, hero, { formation: "paper:orbit", parts: { ...fanned(0), ...parts }, labels: ["masthead"], glow: 1.2, light: 8 });

// The camera each chapter takes; section k takes camera k % SECTION_CAMS.
const CAM: Readonly<Record<string, number>> = { story: 0, photo: 1, post: 2, end: 6, faq: 7, sources: 8 };

export const paperStates: StateTable = {
  hero: heroState("The edition"),
  photo: st("The picture", must(cams[1], "photo camera"), {
    formation: "paper:rise",
    parts: { ...fanned(0), photo: { x: -0.3, y: PAPER.base + 1.55, z: 1.1, rotateX: -18, scale: 1 } },
    glow: 1.6,
    light: 11,
    labels: ["photo"],
  }),
  story: st("The story", must(cams[0], "story camera"), {
    formation: "paper:fan",
    parts: fanned(1),
    extra: { fanned: 1 },
    glow: 1.4,
    light: 9,
    labels: ["masthead"],
  }),
  post: st("On X", must(cams[2], "post camera"), {
    dark: true,
    formation: "paper:ring",
    parts: { ...fanned(PAPER.sheets), post: { x: 0.75, y: PAPER.base + 1.75, z: 0.95, rotateX: -20, scale: 1 } },
    glow: 2.4,
    light: 14,
    labels: ["post"],
  }),
  sources: st("Sources", must(cams[8], "sources camera"), {
    blueprint: true,
    formation: "paper:rise",
    parts: { ...fanned(PAPER.sheets), clips: { x: -0.35, y: 1 } },
    glow: 1,
    light: 6,
    labels: ["sources"],
  }),
  faq: st("Answered", must(cams[7], "faq camera"), {
    formation: "paper:fan",
    parts: fanned(PAPER.sheets),
    extra: { fanned: PAPER.sheets },
    glow: 1.3,
    light: 8,
    labels: ["faq"],
  }),
  end: st("Next edition", must(cams[6], "end camera"), {
    dark: true,
    formation: "paper:orbit",
    parts: fanned(0, 0.3),
    glow: 2.6,
    light: 15,
    labels: [],
  }),
};

for (const [desk, name] of Object.entries(DESK_NAMES)) {
  paperStates[`hero.${desk}`] = heroState(`The ${name} desk`, { [`tab-${desk}`]: { y: MAST.tabY + 0.18, scale: 1.25 } });
}

/** Formations the cubes cycle through, section by section. */
export const PAPER_BODY = ["paper:fan", "paper:rise", "paper:ring"] as const;
const CLOSE_BODY = ["paper:fan", "paper:rise"] as const;
const FAR_BODY = ["paper:ring", "paper:crown"] as const;

for (let k = 0; k < PAPER.sections; k++) {
  const count = Math.min(k + 1, PAPER.sheets);
  paperStates[`s${k}`] = st(`Section ${String(k + 1).padStart(2, "0")}`, must(cams[k % SECTION_CAMS], "section camera"), {
    formation: PAPER_BODY[k % 3],
    parts: fanned(count),
    extra: { fanned: count },
    glow: 1.2 + (k % 3) * 0.3,
    light: 8 + (k % 3) * 2,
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
  addBeatViews(paperStates, key, { body: FAR_CAMS.includes(cam) ? FAR_BODY : CLOSE_BODY, sway });
  const desk = must(DESK[cam], `${key} desktop distance`);
  for (let b = 0; b <= BEAT_VIEWS; b++) {
    const scene = beatViewScene(key, b);
    const state = must(paperStates[scene], `${scene} state`);
    const [scale, lift] = must(FIT[`${cam}:${state.formation}`], `${scene} phone fit`);
    paperStates[scene] = { ...state, cam: { ...state.cam, dist: state.cam.dist * desk }, narrowScale: 1 / desk, phoneScale: 1 / scale, phoneLift: lift };
  }
}
