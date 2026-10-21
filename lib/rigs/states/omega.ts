import { st, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";

export const OMEGA = {
  deck: 0.46,
  archZ: -0.75,
  engineX: 2.6,
  bayX: [-1.75, 0, 1.75],
  bayZ: 0.8,
  cartY: 0.75,
  consoleZ: 1.75,
  seatZ: 2.45,
  carts: ["skills", "tools", "prompts"],
};

function bays(lift: number, slide: number): Record<string, PartPose> {
  return Object.fromEntries(OMEGA.carts.map((name, i) => [name, { x: OMEGA.bayX[i], y: OMEGA.cartY + lift, z: OMEGA.bayZ + slide }]));
}

const configure = bays(0.55, 0.7);

const exploded: Record<string, PartPose> = {
  ...bays(0.42, 0.45),
  arch: { y: 0.35 },
  runtime: { x: -OMEGA.engineX - 0.42, y: 0.95 },
  harness: { x: OMEGA.engineX + 0.42, y: 0.95 },
  bays: { y: 0.14 },
  console: { y: 0.3, z: OMEGA.consoleZ + 0.22 },
  seat: { y: 0.18, z: OMEGA.seatZ + 0.38 },
};

const carts = [...OMEGA.carts];

export const omegaStates: StateTable = {
  hero: st("Omega Prime", [24, -11, 22.5, 2.9], { formation: "omega:halo", labels: ["arch"] }),
  about: st("One desk", [-16, -15, 21.5, 2.8], {
    formation: "omega:glyph",
    glow: 1.4,
    light: 9,
    spin: { aperture: 60 },
    labels: ["arch", "seat"],
  }),
  s0: st("One Python process", [10, -7, 21, 2.7], {
    formation: "omega:conduit",
    glow: 1.9,
    light: 11,
    spin: { runtime: 900, harness: -900, aperture: 120 },
    labels: ["runtime", "harness"],
  }),
  s1: st("Configure", [-22, -24, 20.5, 2.3], {
    dark: true,
    formation: "omega:load",
    glow: 2.4,
    light: 13,
    spin: { runtime: 120, harness: -120 },
    parts: configure,
    labels: carts,
  }),
  s2: st("Task run", [-82, -13, 22, 2.8], {
    formation: "omega:task",
    glow: 1.8,
    light: 11,
    spin: { aperture: 540, runtime: 360, harness: -360 },
    labels: ["seat", "arch"],
  }),
  s3: st("Behaviour ports", [-34, -24, 23.5, 3.1], {
    blueprint: true,
    formation: "omega:build",
    glow: 0.9,
    light: 5,
    parts: exploded,
    labels: ["arch", "runtime", "harness"],
  }),
  who: st("Clean desk", [0, -18, 20, 2.4], { formation: "omega:hud", glow: 1.5, light: 9, labels: ["seat"] }),
  faq: st("Answered", [30, -21, 21.5, 2.5], { formation: "omega:dock", glow: 1.2, light: 8, labels: carts }),
  get: st("Open source", [-50, -9, 21.5, 3.1], {
    dark: true,
    formation: "omega:stream",
    glow: 2.6,
    light: 14,
    spin: { aperture: 720, runtime: 240, harness: -240 },
    labels: ["arch"],
  }),
  next: st("Omega Prime", [22, -14, 23.5, 2.9], { formation: "omega:halo" }),
};
