import { addBeatViews } from "@/lib/rigs/states/listing-windows";
import { st, type CamTuple, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";
import { must } from "@/lib/must";

export const ASTROLABE = {
  base: 0.56,
  center: 3.35,
  sections: 12,
  rings: [1.98, 1.6, 1.24],
};

type Pose = { yoke: number; outer: number; middle: number; inner: number; rx: number; rz: number };

function gimbal(p: Pose): Record<string, PartPose> {
  return {
    yoke: { rotateY: p.yoke },
    outer: { rotateX: p.outer },
    middle: { rotateY: p.middle },
    inner: { rotateX: p.inner },
    needle: { rotateX: p.rx, rotateZ: p.rz },
  };
}

const poses: Pose[] = [
  { yoke: 20, outer: 30, middle: 55, inner: 65, rx: 0, rz: -50 },
  { yoke: -35, outer: 70, middle: 25, inner: -40, rx: 45, rz: -50 },
  { yoke: 55, outer: -25, middle: 80, inner: 30, rx: -15, rz: -70 },
  { yoke: -10, outer: 50, middle: -45, inner: 80, rx: 30, rz: -58 },
  { yoke: 38, outer: 85, middle: 60, inner: -20, rx: -10, rz: -30 },
];

const cams: CamTuple[] = [
  [28, -14, 19.5, 3.1],
  [-30, -20, 19, 3.0],
  [52, -8, 20, 3.2],
  [-8, -24, 18.5, 2.9],
  [14, -4, 20.5, 3.3],
];

// Formations the cubes cycle through beat by beat. The pointer follows the needle, so a turned camera would swing it
// into the text column; the views keep to the two formations that circle the gimbal.
export const ASTROLABE_BODY = ["astrolabe:shells", "astrolabe:spiral"] as const;

const flows = ["astrolabe:shells", "astrolabe:pointer", "astrolabe:spiral", "astrolabe:pointer", "astrolabe:shells"];

export const astrolabeStates: StateTable = {
  hero: st("Guide astrolabe", [22, -12, 21, 3.1], {
    formation: "astrolabe:orbit",
    parts: gimbal({ yoke: 18, outer: 24, middle: 50, inner: 62, rx: 10, rz: -35 }),
    labels: ["astrolabe"],
  }),
  intro: st("Bearings", [-24, -16, 19.5, 3.0], {
    formation: "astrolabe:shells",
    glow: 1.3,
    light: 8,
    parts: gimbal({ yoke: -20, outer: 68, middle: 32, inner: 44, rx: 15, rz: 30 }),
    labels: ["needle"],
  }),
};

for (let k = 0; k < ASTROLABE.sections; k++) {
  const i = k % poses.length;
  astrolabeStates[`s${k}`] = st(`Step ${String(k + 1).padStart(2, "0")}`, must(cams[i], "astrolabe cam"), {
    formation: flows[i],
    glow: 1.2 + (k % 3) * 0.3,
    light: 8 + (k % 3) * 2,
    parts: gimbal(must(poses[i], "astrolabe pose")),
    labels: [`sec-${k}`],
  });
}

astrolabeStates.locked = st("Members only", [8, -6, 19.5, 3.1], {
  dark: true,
  formation: "astrolabe:seal",
  glow: 2.0,
  light: 12,
  parts: { ...gimbal({ yoke: 0, outer: 0, middle: 0, inner: 0, rx: 0, rz: 90 }), clasp: { scale: 1 } },
  labels: ["clasp"],
});
astrolabeStates.end = st("Charted", [30, -10, 22, 3.4], {
  dark: true,
  formation: "astrolabe:stars",
  glow: 2.8,
  light: 16,
  parts: gimbal({ yoke: 45, outer: 90, middle: 90, inner: 90, rx: 0, rz: 0 }),
  labels: ["astrolabe"],
});

for (const key of Object.keys(astrolabeStates)) if (key !== "hero") addBeatViews(astrolabeStates, key, { body: ASTROLABE_BODY });
