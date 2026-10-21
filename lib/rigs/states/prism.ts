import { st, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";

type Look = { graph?: boolean; ask?: boolean; open?: boolean; turn?: number };

const RAISED = [0, -10, 6, -4];

function bench(o: Look = {}): Record<string, PartPose> {
  const parts: Record<string, PartPose> = { prism: { rotateY: o.turn ?? 0 } };
  for (let t = 0; t < 4; t++) parts[`tier${t}`] = { scale: o.graph === false ? 0.0001 : 1 };
  RAISED.forEach((tilt, q) => (parts[`q${q}`] = { rotateX: o.ask ? tilt : -84 }));
  parts.gateL = { rotateY: o.open ? 82 : 0 };
  parts.gateR = { rotateY: o.open ? -82 : 0 };
  return parts;
}

export const prismStates: StateTable = {
  hero: st("Planning prism", [26, -12, 22, 2.5], {
    formation: "prism:stream",
    glow: 1.5,
    light: 9,
    parts: bench({ ask: true, open: true }),
    labels: ["prompt", "prism", "graph"],
  }),
  about: st("Planning layer", [-46, -15, 21, 2.6], {
    formation: "prism:layer",
    glow: 1.3,
    light: 8,
    spin: { dial: 90, focus: 180 },
    parts: bench({ turn: -15 }),
    labels: ["prism"],
  }),
  s0: st("Prompt to brief", [-24, -10, 20, 2.7], {
    formation: "prism:spec",
    glow: 2.2,
    light: 12,
    spin: { dial: 120, focus: 540 },
    parts: bench({ graph: false, turn: -25 }),
    labels: ["prompt", "prism"],
  }),
  s1: st("Questions first", [6, -4, 18.5, 3.0], {
    dark: true,
    formation: "prism:ask",
    glow: 2.4,
    light: 13,
    spin: { dial: 60, focus: 90 },
    parts: bench({ graph: false, ask: true }),
    labels: ["questions"],
  }),
  s2: st("Graph of thought", [-14, -26, 21, 2.3], {
    blueprint: true,
    formation: "prism:waves",
    glow: 1.0,
    light: 6,
    spin: { dial: 240, focus: 180, review: 90 },
    parts: bench({ turn: 10 }),
    labels: ["graph"],
  }),
  s3: st("Optional Greptile-gated shipping", [42, -8, 18.5, 2.4], {
    formation: "prism:ship",
    glow: 1.8,
    light: 11,
    spin: { dial: 120, focus: 120, review: 900 },
    parts: bench({ open: true }),
    labels: ["ship"],
  }),
  who: st("Questions before code", [-30, -18, 21.5, 2.6], {
    formation: "prism:guess",
    glow: 0.8,
    light: 5,
    spin: { dial: 30, focus: 60 },
    parts: bench({ turn: 20 }),
    labels: ["prompt", "graph"],
  }),
  faq: st("Answered", [12, -30, 23, 2.4], {
    formation: "prism:waves",
    glow: 1.2,
    light: 8,
    spin: { dial: 90, focus: 90, review: 120 },
    parts: bench({ ask: true }),
  }),
  get: st("Open source", [-22, -14, 21, 2.4], {
    dark: true,
    formation: "prism:hosts",
    glow: 2.6,
    light: 14,
    spin: { dial: 180, focus: 360, review: 360 },
    parts: bench({ turn: 30 }),
  }),
  next: st("Planning prism", [24, -14, 22.5, 2.5], {
    formation: "prism:stream",
    glow: 1.4,
    light: 9,
    spin: { dial: 90, focus: 180, review: 180 },
    parts: bench({ ask: true, open: true }),
    labels: ["prism", "ship"],
  }),
};
