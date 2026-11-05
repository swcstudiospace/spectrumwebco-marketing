import { st, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";
import { must } from "@/lib/must";

const SOCKETS = [162, 126, 90, 54, 18];
const rad = (d: number) => (d * Math.PI) / 180;

export const GATE = {
  base: 0.56,
  top: 2.96,
  arch: 1.45,
  keys: 5,
  sockets: SOCKETS,
  safe: [1.62, 0, 0.95] as [number, number, number],
  orbit(i: number): PartPose {
    const a = i * 72 + 36;
    return {
      x: Math.sin(rad(a)) * 2.75,
      y: 2.55 + Math.sin(rad(a + 40)) * 0.45,
      z: Math.cos(rad(a)) * 2.75,
      rotateX: 0,
      rotateY: a,
      rotateZ: Math.cos(rad(a + 40)) * 9,
      scale: 1,
    };
  },
  fan(i: number): PartPose {
    const d = i - 2;
    return { x: d * 1.2, y: [1.9, 2.5, 2.12, 2.5, 1.9][i], z: 2.2 - Math.abs(d) * 0.26, rotateX: -6, rotateY: -d * 9, rotateZ: 0, scale: 1.1 };
  },
  dock(i: number): PartPose {
    const a = must(SOCKETS[i], "gate socket");
    return {
      x: Math.cos(rad(a)) * GATE.arch,
      y: GATE.top + Math.sin(rad(a)) * GATE.arch,
      z: 0.44,
      rotateX: 0,
      rotateY: 0,
      rotateZ: a - 90,
      scale: 0.6,
    };
  },
  stow(i: number): PartPose {
    return { x: GATE.safe[0], y: GATE.base + 1.02 + i * 0.1, z: GATE.safe[2], rotateX: -90, rotateY: 0, rotateZ: -34 + i * 17, scale: 0.78 };
  },
};

function keys(pose: (i: number) => PartPose): Record<string, PartPose> {
  const parts: Record<string, PartPose> = {};
  for (let i = 0; i < GATE.keys; i++) parts[`key${i}`] = pose(i);
  return parts;
}

const open = { flapL: { rotateY: 90 }, flapR: { rotateY: -90 }, curtain: { scale: 0.0001 }, runway: { scale: 1 } };

export const gateStates: StateTable = {
  hero: st("Access gate", [24, -12, 21, 2.7], { formation: "gate:halo", labels: ["gate"] }),
  signin: st("Pick a key", [6, -6, 17.5, 2.2], {
    formation: "gate:queue",
    glow: 1.4,
    light: 9,
    parts: keys(GATE.fan),
    labels: ["key-0", "key-1", "key-2", "key-3", "key-4"],
  }),
  unlock: st("Unlocked", [-28, -10, 20.5, 2.7], {
    dark: true,
    formation: "gate:pass",
    glow: 2.6,
    light: 15,
    parts: { ...keys(GATE.dock), ...open },
    labels: ["flaps"],
  }),
  safety: st("Kept safe", [40, -20, 23.5, 2.8], {
    formation: "gate:shell",
    glow: 1.5,
    light: 9,
    parts: { ...keys(GATE.stow), shield: { scale: 1 } },
    labels: ["shield", "safe"],
  }),
};
