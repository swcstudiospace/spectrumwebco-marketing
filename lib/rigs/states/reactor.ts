import { must } from "@/lib/must";
import { st, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";

export const REACTOR = {
  deck: 0.54,
  cellR: 3.0,
  cellA: [36, 108, 180, 252, 324],
  armR: 3.5,
  portY: 2.0,
  armA: [72, -72],
  arms: ["mcp", "acp"],
  layers: ["runtime", "memory", "skills", "sandbox", "ledger"],
  compact: [0.8, 1.5, 2.2, 2.9, 3.65],
  exploded: [0.8, 1.9, 2.95, 3.95, 4.85],
};

const C = REACTOR.compact;
const E = REACTOR.exploded;
const LIFT = [...C.slice(0, 4), must(C[4], "compact top") + 0.45];

function core(stack: number[], twist: number[] = [], arms = 0, cell: PartPose = {}): Record<string, PartPose> {
  const parts: Record<string, PartPose> = {};
  REACTOR.layers.forEach((name, i) => (parts[name] = { y: stack[i], rotateY: twist[i] ?? 0 }));
  REACTOR.arms.forEach((name) => (parts[name] = { z: arms }));
  for (let i = 0; i < REACTOR.cellA.length; i++) parts[`cell${i}`] = { z: REACTOR.cellR + (cell.z ?? 0), y: cell.y ?? 0 };
  return parts;
}

export const reactorStates: StateTable = {
  hero: st("Substrate reactor", [24, -12, 23, 2.7], {
    formation: "reactor:halo",
    parts: core(C),
    spin: { ledger: 90, memory: 180, skills: -45 },
    labels: ["core"],
  }),
  about: st("Shared layer for parallel agents", [-14, -22, 23, 2.3], {
    formation: "reactor:feed",
    glow: 1.3,
    light: 8,
    parts: core(C),
    spin: { ledger: 45, memory: 120 },
    labels: ["core", "sandbox"],
  }),
  s0: st("Shared memory", [-40, -13, 24.5, 3.0], {
    formation: "reactor:memory",
    glow: 1.6,
    light: 10,
    parts: core(E, [0, 0, 16, -16, 0], 0.4),
    spin: { memory: 360, skills: 90, ledger: 60 },
    labels: ["memory", "skills"],
  }),
  s1: st("Runtime, memory, skills and ledger planes", [30, -28, 23.5, 2.2], {
    dark: true,
    formation: "reactor:ledger",
    glow: 2.4,
    light: 13,
    parts: core(LIFT, [], 0.4, { y: 0.12, z: 0.22 }),
    spin: { ledger: 240, memory: 90 },
    labels: ["sandbox", "ledger"],
  }),
  s2: st("MCP and ACP", [0, -12, 23, 2.5], {
    formation: "reactor:protocols",
    glow: 1.8,
    light: 11,
    parts: core(C),
    spin: { ledger: 90, skills: 120, memory: 180 },
    labels: ["protocols", "core"],
  }),
  s3: st("In build · early access by request", [-30, -20, 25, 2.7], {
    blueprint: true,
    formation: "reactor:scaffold",
    glow: 0.9,
    light: 5,
    parts: core(E, [0, 18, -18, 30, 0], 0.7, { z: 0.3 }),
    labels: ["memory", "skills", "ledger"],
  }),
  who: st("Outgrowing one terminal", [16, -16, 23, 2.4], {
    formation: "reactor:spread",
    glow: 1.4,
    light: 9,
    parts: core(C),
    spin: { ledger: 60, memory: 120 },
    labels: ["sandbox"],
  }),
  faq: st("Questions", [-26, -32, 23.5, 2.5], {
    blueprint: true,
    formation: "reactor:halo",
    glow: 0.8,
    light: 5,
    parts: core(C),
    spin: { ledger: 60, memory: 90, skills: 45 },
  }),
  get: st("Early access", [22, -8, 23, 3.0], {
    dark: true,
    formation: "reactor:beacon",
    glow: 2.8,
    light: 15,
    parts: core(LIFT),
    spin: { ledger: 240, memory: 360, skills: -120 },
    labels: ["core"],
  }),
  next: st("Substrate reactor", [-10, -16, 24, 2.6], {
    formation: "reactor:docked",
    glow: 1.1,
    light: 7,
    parts: core(C),
    spin: { ledger: 180, memory: 90 },
    labels: ["core"],
  }),
};
