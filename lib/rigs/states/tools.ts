import { st, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";

const lift = (gap: number): Record<string, PartPose> => ({
  slab0: { y: -gap * 0.2 },
  slab1: { y: gap * 0.5 },
  slab2: { y: gap * 1.2 },
  slab3: { y: gap * 1.9 },
  slab4: { y: gap * 2.6 },
});

export const toolsStates: StateTable = {
  hero: st("USSR Stack", [14, -14, 27, 2.0], { formation: "tools:bench", glow: 1.2, light: 9, labels: ["beacon"] }),
  agents: st("Agent Swarm", [40, -12, 24, 2.1], {
    formation: "tools:swarm",
    glow: 1.8,
    light: 11,
    spin: { swarm: 720 },
    parts: { drones: { scale: 1.2 } },
    labels: ["orchestrator"],
  }),
  stack: st("Agent Substrate", [18, -18, 23, 2.6], {
    dark: true,
    formation: "tools:substrate",
    glow: 2.2,
    light: 13,
    parts: lift(0.3),
    labels: ["substrate"],
  }),
  desk: st("Omega Prime", [-12, -10, 23.5, 2.2], {
    formation: "tools:omega",
    glow: 1.8,
    light: 11,
    spin: { omega: 360 },
    parts: { arch: { scale: 1.15 } },
    labels: ["harness"],
  }),
  plan: st("Ultrathink", [-34, -16, 24, 2.4], {
    dark: true,
    formation: "tools:graph",
    glow: 2.4,
    light: 14,
    spin: { think0: 720, think1: -720 },
    parts: { lens: { scale: 1.15 } },
    labels: ["spec"],
  }),
  realm: st("Realm", [-6, -16, 23, 2.4], { formation: "tools:ring", glow: 1.6, light: 10, labels: ["sandbox"] }),
  outro: st("Build with us", [-14, -24, 26, 2.6], { blueprint: true, formation: "tools:ring", glow: 1.0, light: 7, labels: ["beacon"] }),
};
