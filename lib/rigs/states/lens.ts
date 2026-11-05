import { st, type CamTuple, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";
import { must } from "@/lib/must";

export const LENS = {
  camY: 2.75,
  lensZ: 1.51,
  flash: [0, 4.45, -0.35] as [number, number, number],
  prints: [-1.25, 0, 1.25],
  wireY: 5.35,
  printZ: -1.35,
  sections: 6,
};

function hang(tilt = 0, turn = 0): Record<string, PartPose> {
  const parts: Record<string, PartPose> = {};
  LENS.prints.forEach((x, i) => (parts[`print${i}`] = { x, rotateX: tilt, rotateY: turn * (i - 1) }));
  return parts;
}

const cams: CamTuple[] = [
  [28, -14, 19, 2.9],
  [-34, -20, 18.5, 2.8],
  [44, -10, 19.5, 3.0],
  [-20, -26, 18, 2.7],
  [12, -8, 18.5, 3.1],
  [-46, -16, 19.5, 2.9],
];

const looks = ["lens:reel", "lens:iris", "lens:frame"];

export const lensStates: StateTable = {
  hero: st("Photo desk", [22, -12, 20.5, 3.0], {
    formation: "lens:orbit",
    glow: 1.4,
    light: 9,
    parts: hang(),
    labels: ["lens"],
  }),
  photo: st("The photo", [-18, -6, 17.5, 3.6], {
    formation: "lens:develop",
    glow: 1.8,
    light: 11,
    spin: { focus: 180, iris: 90 },
    parts: hang(0, 12),
    labels: ["prints"],
  }),
  story: st("The story", [30, -10, 17.5, 2.8], {
    formation: "lens:iris",
    glow: 1.5,
    light: 10,
    spin: { focus: -120, iris: 60 },
    parts: hang(8),
    labels: ["lens"],
  }),
  post: st("On X", [-26, -14, 19.5, 3.4], {
    dark: true,
    formation: "lens:flash",
    glow: 2.8,
    light: 16,
    spin: { focus: 240, iris: 180 },
    parts: hang(-6, -10),
    labels: ["flash"],
  }),
  sources: st("Sources", [48, -22, 21, 3.4], {
    blueprint: true,
    formation: "lens:develop",
    glow: 1.0,
    light: 6,
    spin: { focus: 90, iris: 45 },
    parts: hang(0, 20),
    labels: ["prints"],
  }),
  faq: st("Answered", [-40, -18, 21, 2.9], {
    formation: "lens:frame",
    glow: 1.3,
    light: 8,
    spin: { focus: 120, iris: 60 },
    parts: hang(4),
  }),
  end: st("Printed", [26, -16, 22, 3.1], {
    dark: true,
    formation: "lens:orbit",
    glow: 2.6,
    light: 15,
    spin: { focus: 360, iris: 360 },
    parts: hang(-4, 14),
  }),
};

for (let k = 0; k < LENS.sections; k++) {
  lensStates[`s${k}`] = st(`Frame ${String(k + 1).padStart(2, "0")}`, must(cams[k % cams.length], "lens cam"), {
    dark: k % 3 === 2,
    formation: looks[k % looks.length],
    glow: 1.3 + (k % 3) * 0.4,
    light: 8 + (k % 3) * 3,
    spin: { focus: k % 2 ? -150 : 150, iris: 60 },
    parts: hang(k % 2 ? 6 : -4, k % 2 ? -8 : 8),
  });
}
