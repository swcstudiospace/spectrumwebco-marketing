import { must } from "@/lib/must";
import { st, type CamTuple, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose, RigState } from "@/lib/rigs/types";

export const PAPER = { sheets: 8, sections: 16, base: 0.34, fanStep: 11.25, gap: 0.085 };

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

const cams: CamTuple[] = [
  [30, -26, 17.5, 2.7],
  [-26, -30, 17, 2.6],
  [40, -22, 18.4, 2.8],
  [-38, -28, 17.5, 2.7],
  [16, -34, 16.5, 2.5],
  [-14, -24, 18.4, 2.7],
];

const heroState = (name: string, parts: Record<string, PartPose> = {}): RigState =>
  st(name, hero, { formation: "paper:orbit", parts: { ...fanned(0), ...parts }, labels: ["masthead"], glow: 1.2, light: 8 });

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
  sources: st("Sources", must(cams[3], "sources camera"), {
    blueprint: true,
    formation: "paper:rise",
    parts: { ...fanned(PAPER.sheets), clips: { x: 0.35, y: 1 } },
    glow: 1,
    light: 6,
    labels: ["sources"],
  }),
  faq: st("Answered", must(cams[5], "faq camera"), {
    formation: "paper:fan",
    parts: fanned(PAPER.sheets),
    extra: { fanned: PAPER.sheets },
    glow: 1.3,
    light: 8,
    labels: ["faq"],
  }),
  end: st("Next edition", [26, -12, 21.8, 3], {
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

const BODY = ["paper:fan", "paper:rise", "paper:ring"];

for (let k = 0; k < PAPER.sections; k++) {
  const count = Math.min(k + 1, PAPER.sheets);
  paperStates[`s${k}`] = st(`Section ${String(k + 1).padStart(2, "0")}`, must(cams[k % cams.length], "section camera"), {
    formation: BODY[k % 3],
    parts: fanned(count),
    extra: { fanned: count },
    glow: 1.2 + (k % 3) * 0.3,
    light: 8 + (k % 3) * 2,
    labels: [`sec-${k}`],
  });
}
