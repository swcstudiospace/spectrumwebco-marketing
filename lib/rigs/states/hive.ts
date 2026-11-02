import { st, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";
import { repoById, repoCount } from "@/lib/repos";

const SWARM_AGENTS = repoCount(repoById("swarm"), "agents");

const STEP = 360 / 7;
const links = { linksLower: { scale: 1 }, linksUpper: { scale: 1 } };
const shut: Record<string, PartPose> = Object.fromEntries(Array.from({ length: 14 }, (_, i) => [`gate${i}`, { rotateX: 0 }]));

export const hiveStates: StateTable = {
  hero: st("Swarm hive", [24, -12, 21.5, 2.6], { formation: "hive:work", labels: ["orchestrator"] }),
  about: st("Whole lifecycle", [58, -20, 22.5, 2.3], {
    formation: "hive:loop",
    glow: 1.4,
    light: 9,
    spin: { crown: 120 },
    labels: ["orchestrator", "release"],
  }),
  s0: st(`${SWARM_AGENTS} agents`, [20, -7, 20.5, 2.9], {
    formation: "hive:team",
    glow: 2.2,
    light: 11,
    spin: { lower: STEP * 2, upper: -STEP * 2, crown: 240 },
    parts: links,
    labels: ["orchestrator", "bays"],
  }),
  s1: st("Fail closed", [-30, -15, 21, 2.5], {
    dark: true,
    formation: "hive:held",
    glow: 2.4,
    light: 13,
    parts: { ...shut, barrier: { rotateX: 0 }, console: { y: 0.4 } },
    labels: ["gate", "human"],
  }),
  s2: st("Dry run", [-58, -40, 23.5, 1.4], {
    blueprint: true,
    formation: "hive:flow",
    glow: 0.9,
    light: 5,
    spin: { crown: 120 },
    labels: ["orchestrator", "gate"],
  }),
  s3: st("Request to release", [-14, -22, 22, 2.4], {
    formation: "hive:trace",
    glow: 1.8,
    light: 10,
    parts: { thread: { scale: 1 } },
    labels: ["orchestrator", "release"],
  }),
  who: st("Teams shipping", [34, -14, 22.5, 2.6], {
    formation: "hive:teams",
    glow: 1.5,
    light: 9,
    spin: { lower: STEP, upper: -STEP, crown: 120 },
    parts: { orbits: { scale: 1 } },
    labels: ["orchestrator", "bays"],
  }),
  faq: st("Answered", [78, -26, 23, 2.3], {
    formation: "hive:team",
    glow: 1.3,
    light: 8,
    spin: { lower: -STEP * 2, upper: STEP * 2, crown: 120 },
    labels: ["bays", "release"],
  }),
  get: st("Public code", [128, -10, 20.5, 2.9], {
    dark: true,
    formation: "hive:surge",
    glow: 2.8,
    light: 15,
    spin: { lower: STEP * 3, upper: -STEP * 3, crown: 540 },
    parts: links,
    labels: ["orchestrator"],
  }),
  next: st("Swarm hive", [176, -28, 23.5, 2.3], {
    formation: "hive:rest",
    glow: 1.2,
    light: 8,
    spin: { lower: STEP * 2, upper: -STEP * 2, crown: 120 },
    labels: ["orchestrator", "human"],
  }),
};
