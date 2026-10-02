import { st, type StateTable } from "@/lib/rigs/states/util";

const cols = ["col-0", "col-1", "col-2"];
const swarm = { drones: { scale: 1 } };

export const kanbanStates: StateTable = {
  hero: st("Delivery board", [22, -9, 21.5, 2.5], { formation: "kanban:board", labels: cols }),
  about: st("Built by the studio", [-34, -18, 21, 2.6], { formation: "kanban:board", glow: 1.3, light: 8 }),
  s0: st("Five terminals", [28, -8, 22.5, 2.8], { dark: true, formation: "kanban:chaos", glow: 0.7, light: 3 }),
  s1: st("Graph of thought", [-18, -12, 20.5, 3.8], {
    blueprint: true,
    formation: "kanban:plan",
    glow: 0.9,
    light: 5,
    parts: { graph: { scale: 1 } },
    labels: ["graph"],
  }),
  s2: st("Agent substrate", [40, -22, 22, 1.8], {
    formation: "kanban:substrate",
    glow: 2.8,
    light: 10,
    parts: { board: { y: 1.1 } },
    labels: ["substrate"],
  }),
  s3: st("Guardrails", [58, -14, 22, 2.8], {
    dark: true,
    formation: "kanban:flow",
    glow: 2.4,
    light: 14,
    spin: { drones: 200 },
    parts: swarm,
    labels: ["gate", "drones"],
  }),
  s4: st("Operator board", [-8, -10, 20.5, 2.4], { formation: "kanban:flow", glow: 1.6, light: 10, labels: [...cols, "gate"] }),
  audience: st("Operators", [36, -22, 21.5, 2.4], { formation: "kanban:board" }),
  live: st("Live", [-30, -9, 21.5, 2.7], {
    dark: true,
    formation: "kanban:flow",
    glow: 2.4,
    light: 14,
    spin: { drones: 160 },
    parts: swarm,
  }),
  next: st("Delivery board", [20, -14, 21.5, 2.5], { formation: "kanban:board" }),
};
