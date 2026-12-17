import { st, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";

const lift = (gap: number): Record<string, PartPose> => ({
  slab0: { y: -gap * 0.2 },
  slab1: { y: gap * 0.5 },
  slab2: { y: gap * 1.2 },
  slab3: { y: gap * 1.9 },
  slab4: { y: gap * 2.6 },
});

// Chapters walk the bench left to right, so the orbit turns steadily from the toolkit end to the Code Actions end.
export const toolsStates: StateTable = {
  hero: st("Toolbench", [14, -14, 26.5, 2.0], { formation: "tools:bench", glow: 1.2, light: 9, labels: ["beacon"] }),
  toolkit: st("USSR Toolkit", [64, -14, 24, 2.2], {
    formation: "tools:toolkit",
    glow: 1.8,
    light: 11,
    spin: { toolkitRing: 720 },
    labels: ["toolkit"],
  }),
  core: st("Core", [54, -14, 24, 2.2], {
    formation: "tools:core",
    glow: 1.8,
    light: 11,
    spin: { coreRing: 720 },
    labels: ["core"],
  }),
  agents: st("Swarm", [4, -12, 23, 2.1], {
    formation: "tools:swarm",
    glow: 1.8,
    light: 11,
    spin: { swarm: 720 },
    parts: { drones: { scale: 1.2 } },
    labels: ["orchestrator"],
  }),
  stack: st("Substrate", [24, -17, 22.5, 2.6], {
    dark: true,
    formation: "tools:substrate",
    glow: 2.2,
    light: 13,
    parts: lift(0.3),
    labels: ["substrate"],
  }),
  sandbox: st("Realm", [-16, -15, 22.5, 2.4], {
    formation: "tools:sandbox",
    glow: 1.8,
    light: 11,
    spin: { guard: 540 },
    parts: { guard: { scale: 1.12 } },
    labels: ["sandbox"],
  }),
  desk: st("Omega Prime", [-36, -10, 23, 2.2], {
    formation: "tools:omega",
    glow: 1.8,
    light: 11,
    spin: { omega: 360 },
    parts: { arch: { scale: 1.15 } },
    labels: ["harness"],
  }),
  plan: st("Ultrathink", [44, -16, 23, 2.4], {
    dark: true,
    formation: "tools:graph",
    glow: 2.4,
    light: 14,
    spin: { think0: 720, think1: -720 },
    parts: { lens: { scale: 1.15 } },
    labels: ["spec"],
  }),
  gate: st("Code Actions", [-56, -14, 24, 2.2], {
    formation: "tools:actions",
    glow: 1.8,
    light: 11,
    spin: { gateSeal: 540 },
    labels: ["gate"],
  }),
  outro: st("Build with us", [-14, -24, 25.5, 2.6], { blueprint: true, formation: "tools:ring", glow: 1.0, light: 7, labels: ["beacon"] }),
};
