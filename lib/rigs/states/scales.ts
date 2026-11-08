import { st, type CamTuple, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";
import { must } from "@/lib/must";

export const SCALES = {
  pivot: 3.7,
  arm: 2.2,
  hang: 1.55,
  sections: 16,
};

function balance(tilt: number, rider = 1.1, gavel = -42): Record<string, PartPose> {
  return {
    beam: { rotateZ: tilt },
    hangL: { rotateZ: -tilt },
    hangR: { rotateZ: -tilt },
    rider: { x: rider },
    gavel: { rotateZ: gavel },
  };
}

type Pose = {
  cam: CamTuple;
  tilt: number;
  rider: number;
  gavel?: number;
  formation: string;
  label: string;
  spin: number;
  glow: number;
  light: number;
};

const poses: Pose[] = [
  { cam: [24, -14, 20, 2.6], tilt: 13, rider: 1.35, formation: "scales:weigh", label: "yours", spin: 60, glow: 1.3, light: 8 },
  { cam: [-20, -8, 19.5, 2.8], tilt: 0, rider: 0.9, formation: "scales:transfer", label: "balance", spin: 30, glow: 1.6, light: 10 },
  { cam: [6, -30, 18, 2.4], tilt: -5, rider: -1.2, formation: "scales:tiers", label: "clauses", spin: 150, glow: 1.2, light: 8 },
  { cam: [-30, -16, 19.5, 2.5], tilt: -12, rider: -1.5, formation: "scales:weigh", label: "ours", spin: 60, glow: 1.4, light: 9 },
  { cam: [14, -22, 18, 2.3], tilt: 0, rider: 1.1, gavel: 0, formation: "scales:spiral", label: "gavel", spin: 90, glow: 1.8, light: 11 },
];

export const scalesStates: StateTable = {
  hero: st("Treaty scales", [26, -12, 21, 2.6], {
    formation: "scales:orbit",
    parts: balance(5, 1.2),
    labels: ["balance"],
  }),
};

for (let k = 0; k < SCALES.sections; k++) {
  const p = must(poses[k % poses.length], `clause pose ${k}`);
  const lap = Math.floor(k / poses.length);
  scalesStates[`s${k}`] = st(`Clause ${String(k + 1).padStart(2, "0")}`, [p.cam[0] + (lap % 2 ? -6 : 6) * Math.min(lap, 1), p.cam[1], p.cam[2], p.cam[3]], {
    formation: p.formation,
    parts: balance(p.tilt, p.rider, p.gavel),
    spin: { clauses: p.spin },
    glow: p.glow,
    light: p.light,
    labels: [p.label],
  });
}

scalesStates.end = st("Agreed", [-24, -10, 22, 2.8], {
  dark: true,
  formation: "scales:spiral",
  parts: balance(0, 0.9, 0),
  spin: { clauses: 240 },
  glow: 2.6,
  light: 15,
  labels: ["balance"],
});
