import { fitOnDesktop } from "@/lib/rigs/states/listing-windows";
import { st, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";

export const ACTIONS = {
  // Top of the runway deck the gate stands on, and the centre height of a cube resting on its lit strip.
  deck: 0.5,
  rest: 0.68,
  // The gate stands this far back on the deck; the seal hangs in its opening at this height.
  gateZ: -0.9,
  sealY: 2.35,
  // Top of the lintel trim, and where the three reviewer markers ride it.
  gateTop: 4.82,
  markerX: [-0.85, 0, 0.85],
  markerRestY: 5.05,
  // Posted for review: the markers leave the lintel and hold a row in front of the seal.
  markerPostY: 2.95,
  markerPostZ: 0.55,
  // The scanner arch stands this far in front of the gate and drops this far for a sweep.
  scannerZ: 1.6,
  scannerDrop: -1.05,
  // Head of the triage queue, at the front of the runway.
  queueFront: 2.9,
};

/** The three reviewer markers on the lintel, or posted in front of the seal while a review runs. */
function markers(posted: boolean): Record<string, PartPose> {
  const parts: Record<string, PartPose> = {};
  ACTIONS.markerX.forEach((_, i) => {
    parts[`mark${i}`] = posted ? { y: ACTIONS.markerPostY, z: ACTIONS.markerPostZ } : { y: ACTIONS.markerRestY, z: ACTIONS.gateZ };
  });
  return parts;
}

/** The scanner arch at rest, or dropped over the sheet for a Detection-as-Code sweep. */
function scanner(dropped: boolean): Record<string, PartPose> {
  return { scanner: { y: dropped ? ACTIONS.scannerDrop : 0 } };
}

const REST = { ...markers(false), ...scanner(false) };

export const actionsStates: StateTable = {
  hero: st("Merge gate", [26, -14, 25, 3.0], {
    formation: "actions:orbit",
    glow: 1.1,
    light: 8,
    parts: { ...REST },
    spin: { seal: 90 },
    labels: ["gate"],
  }),
  about: st("Work arrives", [-18, -24, 21.5, 2.6], {
    formation: "actions:queue",
    glow: 1.3,
    light: 9,
    parts: { ...REST },
    spin: { seal: 45 },
    labels: ["track"],
  }),
  // s0..s3 are played by the tool page's four sections in order: triage, review, detection, auto-merge.
  s0: st("Triage", [-30, -20, 22.5, 2.4], {
    formation: "actions:triage",
    glow: 1.5,
    light: 10,
    parts: { ...REST },
    spin: { seal: 60 },
    labels: ["track"],
  }),
  s1: st("Three reviewers, one gate", [8, -12, 20, 2.3], {
    dark: true,
    formation: "actions:review",
    glow: 2.2,
    light: 12,
    parts: { ...markers(true), ...scanner(false) },
    spin: { seal: 180 },
    labels: ["gate", "seal"],
  }),
  s2: st("Detection as code", [-38, -26, 21, 2.5], {
    formation: "actions:scan",
    glow: 1.6,
    light: 10,
    parts: { ...markers(false), ...scanner(true) },
    spin: { seal: 60 },
    labels: ["track"],
  }),
  s3: st("Auto-merge at 5/5", [150, -18, 22.5, 2.6], {
    formation: "actions:merge",
    glow: 1.5,
    light: 9,
    parts: { ...REST },
    spin: { seal: 120 },
    labels: ["gate"],
  }),
  who: st("Every repo in the org", [24, -16, 22.5, 2.8], {
    formation: "actions:spread",
    glow: 1.4,
    light: 9,
    parts: { ...REST },
    spin: { seal: 90 },
    labels: ["gate"],
  }),
  faq: st("Questions", [-26, -30, 27, 2.8], {
    blueprint: true,
    formation: "actions:halo",
    glow: 0.8,
    light: 5,
    parts: { ...REST },
    spin: { seal: 60 },
  }),
  get: st("Turn the gate on", [22, -8, 23, 3.4], {
    dark: true,
    formation: "actions:merge",
    glow: 2.8,
    light: 15,
    parts: { ...REST },
    spin: { seal: 240 },
    labels: ["gate"],
  }),
  next: st("Merge gate", [-8, -16, 21.5, 2.9], {
    formation: "actions:docked",
    glow: 1.1,
    light: 7,
    parts: { ...REST },
    spin: { seal: 180 },
    labels: ["gate"],
  }),
};

// The org chapter's wide arcs reach furthest left at laptop widths, and the review chapter's close camera
// lets the machine's near corner swing wide; both settle a touch further back so the enlarged framing still
// keeps clear of the text column (actions-geometry.test.ts, stage text overlap).
fitOnDesktop(actionsStates, { who: [0, 1.12], s1: [0, 1.07], s2: [0, 1.05], get: [0, 1.1], faq: [0, 1.05] });
