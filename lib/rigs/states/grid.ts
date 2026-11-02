import { st, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";
import { repoById, repoCount } from "@/lib/repos";

const SWARM_AGENTS = repoCount(repoById("swarm"), "agents");

export const GRID = {
  deck: 0.56,
  bayR: 2.7,
  bayA: [0, 60, 120, 180, 240, 300],
  bayY: 0.14,
  towerTop: 4.4,
  lanes: ["kanbanos", "clippyos", "desklanes", "auctioning"],
};

function bays(lift = 0, open = 0): Record<string, PartPose> {
  const parts: Record<string, PartPose> = {};
  GRID.bayA.forEach((_, i) => (parts[`bay${i}`] = { y: GRID.bayY + lift, scale: 1 + open }));
  return parts;
}

export const gridStates: StateTable = {
  hero: st("Sandbox grid", [26, -13, 23, 2.6], {
    formation: "grid:halo",
    spin: { orbit: 90, scan: 180 },
    parts: bays(),
    labels: ["tower"],
  }),
  traction: st("Four live, four next", [-20, -18, 23.5, 2.4], {
    formation: "grid:orbit",
    glow: 1.3,
    light: 8,
    spin: { orbit: 180, scan: 90 },
    parts: bays(),
    labels: ["tower", "bay-0", "bay-3"],
  }),
  timeline: st("Twelve months of launches", [60, -14, 24, 2.5], {
    formation: "grid:lanes",
    glow: 1.5,
    light: 9,
    spin: { orbit: 300, scan: 180 },
    parts: bays(0.04, 0.03),
    labels: ["bay-0", "bay-1", "bay-2", "bay-3", "bay-4", "bay-5"],
  }),
  dapps: st("Keys stay in the bay", [-52, -24, 22.5, 2.2], {
    dark: true,
    formation: "grid:cells",
    glow: 2.2,
    light: 12,
    spin: { orbit: 90, scan: 360 },
    parts: bays(0.1, 0.08),
    labels: ["bay-1", "bay-4"],
  }),
  demand: st("Spawns per month", [-14, -18, 24.5, 2.4], {
    blueprint: true,
    formation: "grid:ramp",
    glow: 1.0,
    light: 6,
    spin: { orbit: 150, scan: 120 },
    parts: bays(),
    labels: ["ramp", "tower"],
  }),
  who: st("Sydney collective", [-20, -18, 23.5, 2.4], {
    formation: "grid:orbit",
    glow: 1.3,
    light: 8,
    spin: { orbit: 180, scan: 90 },
    parts: bays(),
    labels: ["tower", "bay-0"],
  }),
  problem: st(`One box, ${SWARM_AGENTS} agents`, [34, -26, 22.5, 2.1], {
    dark: true,
    blueprint: true,
    formation: "grid:pile",
    glow: 0.9,
    light: 5,
    spin: { orbit: 30, scan: 45 },
    parts: bays(-0.1, -0.08),
    labels: ["tower"],
  }),
  products: st("Four product lanes", [-40, -14, 24, 2.6], {
    formation: "grid:lanes",
    glow: 1.6,
    light: 10,
    spin: { orbit: 240, scan: 120 },
    parts: bays(),
    labels: ["bay-0", "bay-2", "bay-3", "bay-5"],
  }),
  fit: st("Spawn, run, retire", [12, -20, 22.5, 2.5], {
    dark: true,
    formation: "grid:spawn",
    glow: 2.4,
    light: 13,
    spin: { orbit: 360, scan: 540 },
    parts: bays(0.08, 0.06),
    labels: ["tower", "bay-1", "bay-4"],
  }),
  plan: st("Credit ramp", [-6, -16, 25, 2.2], {
    formation: "grid:ramp",
    glow: 1.4,
    light: 9,
    spin: { orbit: 120, scan: 90 },
    parts: bays(),
    labels: ["ramp"],
  }),
  milestones: st("Milestone gates", [44, -16, 23, 2.4], {
    blueprint: true,
    formation: "grid:cells",
    glow: 1.1,
    light: 7,
    spin: { orbit: 60, scan: 300 },
    parts: bays(0.04, 0.03),
    labels: ["bay-0", "bay-1", "bay-2", "bay-3", "bay-4", "bay-5"],
  }),
  give: st("Open source, written up", [-28, -22, 23.5, 2.5], {
    formation: "grid:orbit",
    glow: 1.5,
    light: 9,
    spin: { orbit: 180, scan: 240 },
    parts: bays(),
    labels: ["tower"],
  }),
  ask: st("The ask", [20, -8, 22, 3.0], {
    dark: true,
    formation: "grid:beacon",
    glow: 2.8,
    light: 15,
    spin: { orbit: 540, scan: 720 },
    parts: bays(0.12, 0.08),
    labels: ["tower"],
  }),
  outro: st("Sandbox grid", [396, -16, 24, 2.6], {
    lap: true,
    formation: "grid:halo",
    glow: 1.2,
    light: 7,
    spin: { orbit: 360, scan: 360 },
    parts: bays(),
  }),
};
