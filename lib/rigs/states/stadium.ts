import { must } from "@/lib/must";
import { st, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";

export const STADIUM = {
  top: 0.56,
  center: [0, 0.9] as const,
  radius: 3.0,
  step: 0.27,
  angle: (lane: number) => -78 + (lane * 156) / 11,
  at(lane: number): [number, number, number] {
    const a = (STADIUM.angle(lane) * Math.PI) / 180;
    return [STADIUM.center[0] + Math.sin(a) * STADIUM.radius, STADIUM.top, STADIUM.center[1] - Math.cos(a) * STADIUM.radius];
  },
  slotY: (i: number) => STADIUM.top + 0.24 + i * STADIUM.step,
};

const A = [2, 1, 4, 2, 1, 3, 1, 3, 1, 4, 3, 2];
const B = [2, 1, 3, 2, 1, 3, 1, 3, 1, 5, 3, 2];
const C = [3, 1, 3, 2, 1, 4, 1, 3, 1, 4, 2, 2];

function crown(lane: number, counts: number[]): Record<string, PartPose> {
  const p = STADIUM.at(lane);
  return { crown: { x: p[0], y: STADIUM.slotY(must(counts[lane], "stadium lane count")) + 0.3, z: p[2] } };
}

function scanner(lane: number): Record<string, PartPose> {
  const p = STADIUM.at(lane);
  return { scanner: { x: p[0], y: 3.5, z: p[2], scale: 1 } };
}

const lanes = Array.from({ length: 12 }, (_, n) => `lane-${n}`);

export const stadiumStates: StateTable = {
  hero: st("Lane stadium", [22, -16, 20.5, 1.95], { formation: "stadium:lanes", parts: crown(2, A), labels: ["crown"], extra: { counts: A } }),
  about: st("Built by the studio", [-32, -22, 20.5, 1.95], { formation: "stadium:lanes", glow: 1.3, light: 8, parts: crown(2, A), extra: { counts: A } }),
  s0: st("#1 seat moves", [38, -14, 18.5, 1.65], {
    formation: "stadium:lanes",
    glow: 1.6,
    light: 10,
    parts: crown(9, B),
    labels: ["crown", "ladder"],
    extra: { counts: B },
  }),
  s1: st("Twelve lanes", [2, -38, 21.5, 1.35], { formation: "stadium:lanes", parts: crown(9, B), labels: lanes, extra: { counts: B } }),
  s2: st("Verified by source", [-48, -18, 19, 2.35], {
    blueprint: true,
    formation: "stadium:verify",
    glow: 1,
    light: 6,
    parts: { ...crown(9, B), ...scanner(5) },
    labels: ["scanner"],
    extra: { counts: B, lane: 5 },
  }),
  s3: st("Ranks become stories", [28, -8, 22, 2.95], {
    dark: true,
    formation: "stadium:stories",
    glow: 2.6,
    light: 15,
    parts: crown(9, B),
    extra: { counts: B },
  }),
  s4: st("For sellers", [-22, -18, 19.5, 1.85], {
    formation: "stadium:drop",
    glow: 1.6,
    light: 10,
    parts: crown(5, C),
    labels: ["crown"],
    extra: { counts: C },
  }),
  audience: st("Desks", [58, -24, 20.5, 1.85], { formation: "stadium:ring", parts: crown(5, C), extra: { counts: C } }),
  live: st("Live", [-36, -10, 20, 2.15], {
    dark: true,
    formation: "stadium:drop",
    glow: 2.4,
    light: 14,
    parts: crown(2, A),
    extra: { counts: A },
  }),
  next: st("Lane stadium", [22, -16, 20.5, 1.95], { formation: "stadium:lanes", parts: crown(2, A), extra: { counts: A } }),
};
