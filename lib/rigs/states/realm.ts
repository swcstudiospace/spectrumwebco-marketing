import { st, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";

export const REALM = {
  deck: 0.56,
  wall: 1.9,
  height: 1.7,
  cellR: 1.25,
  cellA: [30, 90, 150, 210, 270, 330],
  ringR: 2.5,
  ringY: 3.1,
  tools: ["exec", "read", "write", "list", "status", "retry"],
  console: { a: -62, r: 2.6, deckY: 0.62, slope: 20 },
  barX: [-0.44, -0.22, 0, 0.22, 0.44],
  barDown: 0.0001,
  roofLift: 1,
};

const D = REALM.deck;

function cells(lift = 0, out = 0): Record<string, PartPose> {
  const parts: Record<string, PartPose> = {};
  REALM.cellA.forEach((_, i) => (parts[`cell${i}`] = { y: D + lift, z: REALM.cellR + out }));
  return parts;
}

/** `down` lists the bars drawn into the deck; every other bar stands across the gate. */
function bars(down: number[]): Record<string, PartPose> {
  const parts: Record<string, PartPose> = {};
  REALM.barX.forEach((_, i) => (parts[`bar${i}`] = { scale: down.includes(i) ? REALM.barDown : 1 }));
  return parts;
}

function keys(pressed: number[] = []): Record<string, PartPose> {
  const parts: Record<string, PartPose> = {};
  REALM.tools.forEach((_, i) => (parts[`key${i}`] = { y: pressed.includes(i) ? -0.04 : 0 }));
  return parts;
}

const ALL = REALM.barX.map((_, i) => i);
const SLOT = [2];
const OPEN = bars(ALL);
const SHUT = bars([]);

export const realmStates: StateTable = {
  hero: st("Realm sandbox", [-22, -12, 23, 2.9], {
    formation: "realm:work",
    glow: 1.1,
    light: 8,
    parts: { ...cells(), ...OPEN, ...keys() },
    spin: { policy: 90 },
    labels: ["realm"],
  }),
  about: st("Home of AI generated code", [-14, -26, 20.5, 2.6], {
    formation: "realm:cells",
    glow: 1.4,
    light: 9,
    parts: { ...cells(0.12, 0.12), ...OPEN, ...keys(), roof: { y: REALM.roofLift } },
    spin: { policy: 60 },
    labels: ["realm", "cells"],
  }),
  s0: st("Six tools, one contract", [-50, -14, 19.5, 2.4], {
    formation: "realm:keys",
    glow: 1.6,
    light: 10,
    parts: { ...cells(), ...OPEN, ...keys([0, 2, 4]) },
    spin: { policy: 120 },
    labels: ["contract", "gate"],
  }),
  s1: st("Policy plane", [40, -20, 20, 3.1], {
    formation: "realm:policy",
    glow: 1.8,
    light: 11,
    parts: { ...cells(), ...OPEN, ...keys() },
    spin: { policy: 360 },
    labels: ["policy", "realm"],
  }),
  s2: st("Fail closed", [6, -10, 19, 2.1], {
    dark: true,
    formation: "realm:held",
    glow: 2.4,
    light: 13,
    parts: { ...cells(), ...bars(SLOT), ...keys() },
    spin: { policy: 180 },
    labels: ["gate", "policy"],
  }),
  s3: st("One sandbox per session", [140, -30, 21.5, 2.4], {
    formation: "realm:sessions",
    glow: 1.5,
    light: 9,
    parts: { ...cells(0.34, 0.18), ...SHUT, ...keys(), roof: { y: REALM.roofLift } },
    spin: { policy: 90 },
    labels: ["cells", "realm"],
  }),
  s4: st("Advisory by default", [-40, -12, 20, 2.7], {
    formation: "realm:held",
    glow: 1.2,
    light: 8,
    parts: { ...cells(), ...OPEN, ...keys() },
    spin: { policy: 45 },
    labels: ["gate", "policy"],
  }),
  s5: st("Omp, CLI, MCP and ACP", [-66, -26, 22, 2.2], {
    formation: "realm:surfaces",
    glow: 1.6,
    light: 10,
    parts: { ...cells(), ...OPEN, ...keys([1, 3]) },
    spin: { policy: 120 },
    labels: ["gate", "contract"],
  }),
  who: st("Outgrowing one terminal", [-76, -16, 20.5, 2.8], {
    formation: "realm:spread",
    glow: 1.4,
    light: 9,
    parts: { ...cells(0.1, 0.1), ...OPEN, ...keys() },
    spin: { policy: 120 },
    labels: ["cells"],
  }),
  faq: st("Questions", [-26, -30, 28.5, 2.8], {
    blueprint: true,
    formation: "realm:work",
    glow: 0.8,
    light: 5,
    parts: { ...cells(), ...OPEN, ...keys() },
    spin: { policy: 60 },
  }),
  get: st("Get Realm", [22, -8, 22.5, 3.6], {
    dark: true,
    formation: "realm:beacon",
    glow: 2.8,
    light: 15,
    parts: { ...cells(), ...SHUT, ...keys() },
    spin: { policy: 240 },
    labels: ["realm"],
  }),
  next: st("Realm sandbox", [-8, -16, 21, 2.9], {
    formation: "realm:docked",
    glow: 1.1,
    light: 7,
    parts: { ...cells(), ...OPEN, ...keys() },
    spin: { policy: 180 },
    labels: ["realm", "gate"],
  }),
};
