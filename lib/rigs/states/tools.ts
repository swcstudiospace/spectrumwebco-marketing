import { st, type CamTuple, type StateTable } from "@/lib/rigs/states/util";
import { STATIONS, type Spot } from "@/lib/rigs/tools-layout";
import type { PartPose, RigState } from "@/lib/rigs/types";

type Shot = "close" | "near" | "side" | "low" | "wide" | "context";

type Scene = {
  name: string;
  shot: Shot;
  formation: string;
  dark?: boolean;
  blueprint?: boolean;
  glow?: number;
  light?: number;
  spin?: Record<string, number>;
  parts?: Record<string, PartPose>;
  labels?: string[];
};

function camFor(shot: Shot, turn: number, at: Spot): CamTuple {
  const [x, , z] = at;
  switch (shot) {
    case "close":
      return [turn + 14, -9, 11.5, 1.9, x, z];
    case "near":
      return [turn, -12, 13.5, 1.9, x, z];
    case "side":
      return [turn - 18, -17, 14, 2.2, x, z];
    case "low":
      return [turn + 22, -6, 15, 1.7, x, z];
    case "context":
      return [turn - 8, -16, 19, 2.2, x * 0.5, z * 0.5];
    case "wide":
      return [turn + 6, -24, 21, 2.4, x * 0.3, 0];
  }
}

function table(key: string, at: Spot, turn: number, scenes: Record<string, Scene>): StateTable {
  const out: StateTable = {};
  for (const [id, s] of Object.entries(scenes)) {
    const { name, shot, formation, ...rest } = s;
    const state: RigState = st(name, camFor(shot, turn, at), { formation, ...rest });
    out[id === "hero" ? key : `${key}.${id}`] = state;
  }
  return out;
}

const explode = (gap: number): Record<string, PartPose> => ({
  slab0: { y: -gap * 0.2 },
  slab1: { y: gap * 0.5 },
  slab2: { y: gap * 1.2 },
  slab3: { y: gap * 1.9 },
  slab4: { y: gap * 2.6 },
});

const swarm = table("swarm", STATIONS.swarm, 24, {
  hero: { name: "Agent Swarm", shot: "near", formation: "tools:swarm", glow: 1.8, light: 11, spin: { swarm: 720 }, labels: ["orchestrator", "drones"] },
  about: { name: "Fifteen agents", shot: "context", formation: "tools:bench", glow: 1.2, light: 8, labels: ["orchestrator"] },
  s0: { name: "The team", shot: "close", formation: "tools:swarm", glow: 2.0, light: 12, spin: { swarm: 1080 }, parts: { drones: { scale: 1.3 } }, labels: ["drones"] },
  s1: { name: "The gates", shot: "side", dark: true, formation: "tools:fan", glow: 2.4, light: 14, spin: { swarm: 1440 }, labels: ["orchestrator"] },
  s2: { name: "Run it", shot: "wide", blueprint: true, formation: "tools:ring", glow: 0.9, light: 6, spin: { swarm: 360 }, labels: ["orchestrator", "drones"] },
  who: { name: "Teams shipping with agents", shot: "low", formation: "tools:bench", glow: 1.4, light: 9, labels: ["drones"] },
  faq: { name: "Answered", shot: "wide", dark: true, formation: "tools:ring", glow: 1.8, light: 11, spin: { swarm: 540 } },
  get: { name: "Open source", shot: "close", dark: true, formation: "tools:swarm", glow: 2.6, light: 15, spin: { swarm: 1800 }, labels: ["orchestrator"] },
});

const substrate = table("substrate", STATIONS.substrate, 8, {
  hero: { name: "Agent Substrate", shot: "near", formation: "tools:substrate", glow: 1.6, light: 10, labels: ["substrate"] },
  about: { name: "Beneath your agents", shot: "context", formation: "tools:bench", glow: 1.2, light: 8, labels: ["substrate"] },
  s0: { name: "Shared context", shot: "close", formation: "tools:memory", glow: 2.0, light: 12, parts: explode(0.34), labels: ["runtime", "memory", "skills"] },
  s1: { name: "Sandbox and ledger", shot: "side", dark: true, formation: "tools:substrate", glow: 2.6, light: 14, parts: explode(0.5), labels: ["sandbox", "ledger"] },
  s2: { name: "In build", shot: "wide", blueprint: true, formation: "tools:beacon", glow: 1.0, light: 6, labels: ["substrate"] },
  who: { name: "Outgrowing one terminal", shot: "low", formation: "tools:memory", glow: 1.5, light: 9, parts: explode(0.2), labels: ["memory"] },
  faq: { name: "Answered", shot: "wide", dark: true, formation: "tools:beacon", glow: 1.8, light: 11 },
  get: { name: "Early access", shot: "close", dark: true, formation: "tools:substrate", glow: 2.6, light: 15, parts: explode(0.28), labels: ["ledger"] },
});

const omega = table("omega", STATIONS.omega, -8, {
  hero: { name: "Omega", shot: "near", formation: "tools:omega", glow: 1.8, light: 11, spin: { omega: 360 }, labels: ["harness"] },
  about: { name: "One desk", shot: "context", formation: "tools:bench", glow: 1.2, light: 8, labels: ["desk"] },
  s0: { name: "Two projects, one seat", shot: "close", formation: "tools:omega", glow: 2.0, light: 12, spin: { omega: 1080 }, parts: { arch: { scale: 1.2 } }, labels: ["harness"] },
  s1: { name: "Skills, tools, prompts", shot: "side", dark: true, formation: "tools:gate", glow: 2.3, light: 13, spin: { omega: 720 }, labels: ["desk"] },
  s2: { name: "Active development", shot: "wide", blueprint: true, formation: "tools:ring", glow: 0.9, light: 6, spin: { omega: 240 }, labels: ["harness"] },
  who: { name: "A clean desk", shot: "low", formation: "tools:gate", glow: 1.5, light: 9, labels: ["desk"] },
  faq: { name: "Answered", shot: "wide", dark: true, formation: "tools:ring", glow: 1.8, light: 11, spin: { omega: 540 } },
  get: { name: "Open source", shot: "close", dark: true, formation: "tools:omega", glow: 2.6, light: 15, spin: { omega: 1800 }, labels: ["harness"] },
});

const think = table("think", STATIONS.think, -24, {
  hero: { name: "Ultrathink", shot: "near", formation: "tools:think", glow: 2.0, light: 12, spin: { think0: 720, think1: -720 }, labels: ["spec", "graph"] },
  about: { name: "Plan first", shot: "context", formation: "tools:bench", glow: 1.2, light: 8, labels: ["spec"] },
  s0: { name: "Prompt to brief", shot: "close", formation: "tools:graph", glow: 2.0, light: 12, spin: { think0: 360, think1: -360 }, labels: ["graph"] },
  s1: { name: "Questions first", shot: "side", dark: true, formation: "tools:think", glow: 2.4, light: 14, spin: { think0: 1080, think1: -1080 }, parts: { lens: { scale: 1.2 } }, labels: ["spec"] },
  s2: { name: "Ship it", shot: "context", formation: "tools:fan", glow: 2.2, light: 13, spin: { think0: 720, think1: -720 }, labels: ["graph"] },
  s3: { name: "Install", shot: "wide", blueprint: true, formation: "tools:ring", glow: 0.9, light: 6, labels: ["spec"] },
  who: { name: "Anyone who has watched an agent guess", shot: "low", formation: "tools:graph", glow: 1.5, light: 9, labels: ["graph"] },
  faq: { name: "Answered", shot: "wide", dark: true, formation: "tools:ring", glow: 1.8, light: 11, spin: { think0: 540, think1: -540 } },
  get: { name: "Open source", shot: "close", dark: true, formation: "tools:think", glow: 2.6, light: 15, spin: { think0: 1800, think1: -1800 }, labels: ["spec"] },
});

export const toolsStates: StateTable = {
  hero: st("Toolbench", [14, -14, 27, 2.0], { formation: "tools:bench", glow: 1.2, light: 9, labels: ["beacon"] }),
  agents: st("Agent Swarm", camFor("near", 24, STATIONS.swarm), { formation: "tools:swarm", glow: 1.8, light: 11, spin: { swarm: 720 }, labels: ["orchestrator"] }),
  stack: st("Agent Substrate", camFor("near", 8, STATIONS.substrate), { formation: "tools:substrate", glow: 1.6, light: 10, parts: explode(0.28), labels: ["substrate"] }),
  desk: st("Omega", camFor("near", -8, STATIONS.omega), { formation: "tools:omega", glow: 1.8, light: 11, spin: { omega: 360 }, labels: ["harness"] }),
  plan: st("Ultrathink", camFor("near", -24, STATIONS.think), { formation: "tools:think", glow: 2.0, light: 12, spin: { think0: 720, think1: -720 }, labels: ["spec"] }),
  outro: st("Build with us", [14, -20, 25, 2.6], { formation: "tools:ring", glow: 1.4, light: 9, labels: ["beacon"] }),
  ...swarm,
  ...substrate,
  ...omega,
  ...think,
};
