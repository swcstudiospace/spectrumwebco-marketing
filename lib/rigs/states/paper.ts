import { st, type CamTuple, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";

export const PAPER = {
  pages: 6,
  sections: 6,
  y: 2.15,
  tilt: 16,
};

function turned(count: number): Record<string, PartPose> {
  const parts: Record<string, PartPose> = {};
  for (let i = 0; i < PAPER.pages; i++) {
    parts[`page${i}`] =
      i < count
        ? { rotateY: -174 + i * 0.6, y: 0.012 + i * 0.004 }
        : { rotateY: 0, y: 0.02 + (PAPER.pages - i) * 0.007 };
  }
  return parts;
}

const cams: CamTuple[] = [
  [28, -24, 17.2, 2.55],
  [-24, -28, 16.8, 2.45],
  [40, -20, 17.6, 2.6],
  [-36, -26, 17, 2.5],
  [14, -32, 16.4, 2.4],
  [-12, -22, 17.4, 2.55],
];

const spin = { blockA: 180, blockB: -240, blockC: 120 };

export const paperStates: StateTable = {
  hero: st("The edition", [22, -16, 19.2, 2.7], {
    formation: "paper:orbit",
    parts: turned(0),
    labels: ["paper"],
    glow: 1.2,
    light: 8,
  }),
  photo: st("The picture", [-18, -8, 16.8, 2.85], {
    formation: "paper:rise",
    parts: turned(1),
    spin,
    glow: 1.6,
    light: 11,
    labels: ["fold"],
  }),
  story: st("The story", [32, -14, 17.2, 2.55], {
    formation: "paper:ring",
    parts: turned(1),
    spin,
    glow: 1.4,
    light: 9,
    labels: ["paper"],
  }),
  post: st("On X", [18, -10, 18.4, 2.7], {
    dark: true,
    formation: "paper:orbit",
    parts: turned(4),
    spin: { blockA: 360, blockB: -360, blockC: 240 },
    glow: 2.4,
    light: 14,
    labels: ["blocks"],
  }),
  sources: st("Sources", [-42, -18, 20.5, 2.8], {
    blueprint: true,
    formation: "paper:rise",
    parts: turned(5),
    spin,
    glow: 1,
    light: 6,
    labels: ["fold"],
  }),
  faq: st("Answered", [-38, -22, 20, 2.7], {
    formation: "paper:ring",
    parts: turned(5),
    spin,
    glow: 1.3,
    light: 8,
    labels: ["paper"],
  }),
  end: st("Next edition", [26, -12, 21, 2.9], {
    dark: true,
    formation: "paper:orbit",
    parts: turned(PAPER.pages),
    spin: { blockA: 540, blockB: -540, blockC: 360 },
    glow: 2.6,
    light: 15,
    labels: ["blocks"],
  }),
};

for (let k = 0; k < PAPER.sections; k++) {
  paperStates[`s${k}`] = st(`Page ${String(k + 1).padStart(2, "0")}`, cams[k % cams.length], {
    dark: k % 3 === 2,
    formation: k % 3 === 0 ? "paper:orbit" : k % 3 === 1 ? "paper:rise" : "paper:ring",
    parts: turned(Math.min(k + 1, PAPER.pages)),
    spin,
    glow: 1.2 + (k % 3) * 0.35,
    light: 8 + (k % 3) * 2,
    labels: ["fold"],
  });
}
