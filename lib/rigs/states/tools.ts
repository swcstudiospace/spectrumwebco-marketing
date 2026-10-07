import { st, type CamTuple, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose, RigState } from "@/lib/rigs/types";

type Scene = {
  name: string;
  at?: [rot: number, pitch: number, dist: number, y: number];
  formation: string;
  dark?: boolean;
  blueprint?: boolean;
  glow?: number;
  light?: number;
  spin?: Record<string, number>;
  parts?: Record<string, PartPose>;
  labels?: string[];
};

function table(key: string, base: CamTuple, scenes: Record<string, Scene>): StateTable {
  const out: StateTable = {};
  for (const [id, s] of Object.entries(scenes)) {
    const { name, at, formation, ...rest } = s;
    const cam = at ?? base;
    const state: RigState = st(name, cam, { formation, ...rest });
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

const swarm = table("swarm", [34, -12, 18.5, 1.9], {
  hero: { name: "Agent Swarm", formation: "tools:swarm", glow: 1.8, light: 11, spin: { swarm: 720 }, labels: ["orchestrator", "drones"] },
  about: { name: "Fifteen agents", at: [26, -15, 21, 2.2], formation: "tools:bench", glow: 1.2, light: 8, labels: ["orchestrator"] },
  s0: { name: "The team", at: [44, -10, 16.5, 2.0], formation: "tools:swarm", glow: 2.0, light: 12, spin: { swarm: 1080 }, parts: { drones: { scale: 1.3 } }, labels: ["drones"] },
  s1: { name: "The gates", at: [14, -18, 19.5, 2.6], dark: true, formation: "tools:fan", glow: 2.4, light: 14, spin: { swarm: 1440 }, labels: ["orchestrator"] },
  s2: { name: "Run it", at: [-6, -26, 20, 2.4], blueprint: true, formation: "tools:ring", glow: 0.9, light: 6, spin: { swarm: 360 }, labels: ["orchestrator", "drones"] },
  who: { name: "Teams shipping with agents", at: [40, -13, 19.5, 2.2], formation: "tools:bench", glow: 1.4, light: 9, labels: ["drones"] },
  faq: { name: "Answered", at: [22, -20, 22, 2.5], dark: true, formation: "tools:ring", glow: 1.8, light: 11, spin: { swarm: 540 } },
  get: { name: "Open source", at: [30, -12, 17, 1.8], dark: true, formation: "tools:swarm", glow: 2.6, light: 15, spin: { swarm: 1800 }, labels: ["orchestrator"] },
});

const substrate = table("substrate", [10, -12, 18.5, 2.2], {
  hero: { name: "Agent Substrate", formation: "tools:substrate", glow: 1.6, light: 10, labels: ["substrate"] },
  about: { name: "Beneath your agents", at: [2, -16, 21, 2.4], formation: "tools:bench", glow: 1.2, light: 8, labels: ["substrate"] },
  s0: { name: "Shared context", at: [-10, -10, 16, 2.3], formation: "tools:memory", glow: 2.0, light: 12, parts: explode(0.34), labels: ["runtime", "memory", "skills"] },
  s1: { name: "Claims and ledger", at: [28, -14, 17, 2.9], dark: true, formation: "tools:substrate", glow: 2.6, light: 14, parts: explode(0.5), labels: ["claims", "ledger"] },
  s2: { name: "In build", at: [-22, -24, 20, 2.4], blueprint: true, formation: "tools:beacon", glow: 1.0, light: 6, labels: ["substrate"] },
  who: { name: "Outgrowing one terminal", at: [14, -15, 20, 2.3], formation: "tools:memory", glow: 1.5, light: 9, parts: explode(0.2), labels: ["memory"] },
  faq: { name: "Answered", at: [-4, -20, 22, 2.6], dark: true, formation: "tools:beacon", glow: 1.8, light: 11 },
  get: { name: "Early access", at: [6, -12, 17.5, 2.0], dark: true, formation: "tools:substrate", glow: 2.6, light: 15, parts: explode(0.28), labels: ["ledger"] },
});

const omega = table("omega", [-26, -12, 18.5, 2.0], {
  hero: { name: "Omega", formation: "tools:omega", glow: 1.8, light: 11, spin: { omega: 360 }, labels: ["harness"] },
  about: { name: "One desk", at: [-14, -16, 21, 2.3], formation: "tools:bench", glow: 1.2, light: 8, labels: ["desk"] },
  s0: { name: "Two projects, one seat", at: [-40, -10, 16, 2.1], formation: "tools:omega", glow: 2.0, light: 12, spin: { omega: 1080 }, parts: { arch: { scale: 1.2 } }, labels: ["harness"] },
  s1: { name: "Skills, tools, prompts", at: [-8, -20, 19.5, 2.6], dark: true, formation: "tools:gate", glow: 2.3, light: 13, spin: { omega: 720 }, labels: ["desk"] },
  s2: { name: "Active development", at: [-56, -24, 20, 2.4], blueprint: true, formation: "tools:ring", glow: 0.9, light: 6, spin: { omega: 240 }, labels: ["harness"] },
  who: { name: "A clean desk", at: [-20, -14, 19.5, 2.2], formation: "tools:gate", glow: 1.5, light: 9, labels: ["desk"] },
  faq: { name: "Answered", at: [-34, -20, 22, 2.5], dark: true, formation: "tools:ring", glow: 1.8, light: 11, spin: { omega: 540 } },
  get: { name: "Open source", at: [-26, -12, 17, 1.9], dark: true, formation: "tools:omega", glow: 2.6, light: 15, spin: { omega: 1800 }, labels: ["harness"] },
});

const think = table("think", [-46, -12, 18.5, 2.1], {
  hero: { name: "Ultrathink", formation: "tools:think", glow: 2.0, light: 12, spin: { think0: 720, think1: -720 }, labels: ["spec", "graph"] },
  about: { name: "Plan first", at: [-34, -16, 21, 2.4], formation: "tools:bench", glow: 1.2, light: 8, labels: ["spec"] },
  s0: { name: "Prompt to brief", at: [-58, -10, 16, 2.2], formation: "tools:graph", glow: 2.0, light: 12, spin: { think0: 360, think1: -360 }, labels: ["graph"] },
  s1: { name: "Questions first", at: [-30, -20, 19, 2.6], dark: true, formation: "tools:think", glow: 2.4, light: 14, spin: { think0: 1080, think1: -1080 }, parts: { lens: { scale: 1.2 } }, labels: ["spec"] },
  s2: { name: "Ship it", at: [-70, -14, 17.5, 2.4], formation: "tools:fan", glow: 2.2, light: 13, spin: { think0: 720, think1: -720 }, labels: ["graph"] },
  s3: { name: "Install", at: [-48, -26, 20, 2.4], blueprint: true, formation: "tools:ring", glow: 0.9, light: 6, labels: ["spec"] },
  who: { name: "Anyone who has watched an agent guess", at: [-38, -14, 19.5, 2.2], formation: "tools:graph", glow: 1.5, light: 9, labels: ["graph"] },
  faq: { name: "Answered", at: [-54, -20, 22, 2.5], dark: true, formation: "tools:ring", glow: 1.8, light: 11, spin: { think0: 540, think1: -540 } },
  get: { name: "Open source", at: [-46, -12, 17, 2.0], dark: true, formation: "tools:think", glow: 2.6, light: 15, spin: { think0: 1800, think1: -1800 }, labels: ["spec"] },
});

export const toolsStates: StateTable = {
  hero: st("Toolbench", [14, -14, 27, 2.0], { formation: "tools:bench", glow: 1.2, light: 9, labels: ["beacon"] }),
  agents: st("Agent Swarm", [34, -12, 18.5, 1.9], { formation: "tools:swarm", glow: 1.8, light: 11, spin: { swarm: 720 }, labels: ["orchestrator"] }),
  stack: st("Agent Substrate", [8, -12, 18.5, 2.2], { formation: "tools:substrate", glow: 1.6, light: 10, parts: explode(0.28), labels: ["substrate"] }),
  desk: st("Omega", [-26, -12, 18.5, 2.0], { formation: "tools:omega", glow: 1.8, light: 11, spin: { omega: 360 }, labels: ["harness"] }),
  plan: st("Ultrathink", [-46, -12, 18.5, 2.1], { formation: "tools:think", glow: 2.0, light: 12, spin: { think0: 720, think1: -720 }, labels: ["spec"] }),
  outro: st("Build with us", [14, -20, 25, 2.6], { formation: "tools:ring", glow: 1.4, light: 9, labels: ["beacon"] }),
  ...swarm,
  ...substrate,
  ...omega,
  ...think,
};
