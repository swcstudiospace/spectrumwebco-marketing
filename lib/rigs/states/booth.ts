import { AGENT } from "@/convex/lib/site";
import { st, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";

export const BOOTH = {
  slots: 12,
  chosen: 1,
  ring: 2.62,
  ledge: 0.12,
  screenY: 3.05,
  screenTilt: -5,
  slotAt(i: number): PartPose {
    const a = (i / BOOTH.slots) * Math.PI * 2;
    return { x: Math.sin(a) * BOOTH.ring, y: BOOTH.ledge, z: Math.cos(a) * BOOTH.ring, rotateX: 0, rotateY: (i / BOOTH.slots) * 360, scale: 1 };
  },
};

type Chosen = "rest" | "raised" | "docked";

function booth(lit: number[], chosen: Chosen, face: number): Record<string, PartPose> {
  const parts: Record<string, PartPose> = { screen: { rotateY: face } };
  for (let i = 0; i < BOOTH.slots; i++) {
    const on = lit.includes(i) || (i === BOOTH.chosen && chosen !== "rest");
    parts[`lit${i}`] = { scale: on ? 1 : 0.0001 };
    parts[`slot${i}`] = BOOTH.slotAt(i);
  }
  const c = `slot${BOOTH.chosen}`;
  if (chosen === "raised") parts[c] = { ...parts[c], y: 0.75, rotateX: 24 };
  if (chosen === "docked") parts[c] = { x: 1.95, y: 2.55, z: 0.45, rotateX: 78, rotateY: 0, scale: 1.45 };
  return parts;
}

const all = Array.from({ length: BOOTH.slots }, (_, i) => i);

export const boothStates: StateTable = {
  hero: st("Holo booth", [22, -12, 21, 2.6], {
    formation: "booth:orbit",
    parts: booth([4, 6, 9, 11], "rest", 10),
    labels: ["host"],
  }),
  host: st(`Meet ${AGENT}`, [6, -5, 18.5, 2.8], {
    formation: "booth:frame",
    glow: 1.6,
    light: 10,
    parts: booth([4, 6, 9, 11], "rest", 3),
    labels: ["host"],
  }),
  details: st("The call", [-32, -18, 19.5, 2.4], {
    formation: "booth:beam",
    glow: 1.5,
    light: 9,
    parts: booth([2, 7], "rest", -14),
    labels: ["pad"],
  }),
  slot: st("Pick a slot", [30, -32, 21.5, 2.1], {
    formation: "booth:calendar",
    glow: 1.3,
    light: 8,
    parts: booth([0, 2, 3, 5, 8, 10], "raised", 12),
    labels: ["slots"],
  }),
  confirm: st("Booked", [14, -10, 18.5, 2.8], {
    formation: "booth:check",
    glow: 2.0,
    light: 12,
    parts: booth([], "docked", 8),
    labels: ["host", "slots"],
  }),
  next: st("What happens next", [-24, -10, 22.5, 3.0], {
    dark: true,
    formation: "booth:signal",
    glow: 2.6,
    light: 15,
    parts: booth(all, "raised", -10),
    labels: ["mast"],
  }),
};
