import { st, type StateTable } from "@/lib/rigs/states/util";

const sats = ["sat-0", "sat-1", "sat-2", "sat-3"];
const up = 2.9;
const launched = {
  stage1: { y: 2.05 + up },
  stage2: { y: 3.78 + up },
  capsule: { y: 4.72 + up },
  flame: { scale: 1 },
  armHigh: { rotateY: 82 },
  armLow: { rotateY: 82 },
};

export const launchStates: StateTable = {
  hero: st("Launch pad", [30, -10, 20, 2.7], { formation: "launch:crates", labels: ["rocket"] }),
  outcome: st("Live", [72, -16, 23.5, 3], {
    formation: "launch:orbit",
    glow: 1.6,
    light: 9,
    spin: { orbit: 90 },
    parts: { orbit: { scale: 1 } },
  }),
  s0: st("Stalled", [118, -18, 19.5, 2.2], {
    dark: true,
    formation: "launch:scatter",
    glow: 0.7,
    light: 3,
    parts: {
      stage2: { x: 1.55, y: 0.95, z: 0.9, rotateZ: 90, rotateY: 28 },
      capsule: { x: -0.2, y: 0.8, z: 1.75, rotateZ: -104, rotateY: -20 },
      armHigh: { rotateY: 38 },
      armLow: { rotateY: 22 },
    },
  }),
  s1: st("Scope", [165, -38, 21, 2.9], {
    blueprint: true,
    formation: "launch:grid",
    glow: 0.8,
    light: 4,
    parts: { stage2: { y: 4.5 }, capsule: { y: 6.1 }, armHigh: { rotateY: 60 }, armLow: { rotateY: 60 } },
  }),
  s2: st("Build", [212, -12, 19, 2.8], { formation: "launch:build", glow: 1.4, light: 9, labels: ["rocket"] }),
  s3: st("Launch", [258, -3, 26, 4.6], {
    dark: true,
    formation: "launch:exhaust",
    glow: 3.4,
    light: 22,
    parts: launched,
  }),
  s4: st("Cadence", [305, -34, 22.5, 2.6], {
    formation: "launch:orbit",
    glow: 1.5,
    light: 9,
    spin: { orbit: 180 },
    parts: { orbit: { scale: 1 } },
  }),
  s5: st("Proof", [352, -18, 21.5, 2.9], {
    formation: "launch:orbit",
    glow: 1.6,
    light: 10,
    spin: { orbit: 45 },
    parts: { orbit: { scale: 1 } },
    labels: sats,
  }),
  audience: st("Operators", [398, -24, 21, 2.3], { formation: "launch:ring", parts: { orbit: { scale: 1 } } }),
  start: st("Countdown", [440, -7, 19, 2.8], {
    dark: true,
    formation: "launch:build",
    glow: 2.4,
    light: 14,
    parts: { flame: { scale: 0.42 }, armHigh: { rotateY: 34 }, armLow: { rotateY: 34 } },
    labels: ["rocket"],
  }),
  next: st("Launch pad", [478, -12, 20.5, 2.7], { formation: "launch:crates" }),
};
