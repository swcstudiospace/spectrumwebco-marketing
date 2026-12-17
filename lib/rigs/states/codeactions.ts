import { fitOnDesktop } from "@/lib/rigs/states/listing-windows";
import { st, type StateTable } from "@/lib/rigs/states/util";

export const CODEACTIONS = {
  // Top of the plinth deck the engine stands on (the kit plinth: 0.34 of base plus its 0.22 deck).
  deckTop: 0.56,
  // Centre height of the shield plate, and how far back on the plinth the core stands.
  shieldY: 2.35,
  coreZ: -0.3,
  // The catalogue lattice wall stands this far behind the stage axis.
  latticeZ: -1.35,
  // The pipeline track runs along the floor this far in front of the axis; a cube riding it rests here.
  trackZ: 2.8,
  trackY: 0.22,
  // The four pipeline stations along the track: triage, review, detection, merge.
  stationX: [-2.4, -0.8, 0.8, 2.4] as const,
};

export const codeactionsStates: StateTable = {
  hero: st("Catalogue engine", [26, -16, 23.5, 2.6], {
    formation: "codeactions:orbit",
    glow: 1.1,
    light: 8,
    spin: { ring: 90 },
    labels: ["shield", "catalogue"],
  }),
  about: st("The catalogue", [-20, -22, 22, 2.5], {
    formation: "codeactions:wave",
    glow: 1.3,
    light: 9,
    spin: { ring: 45 },
    labels: ["catalogue"],
  }),
  // s0..s4 are played by the product page's five sections in order: the pipeline's stages first, then
  // the catalogue presented whole.
  s0: st("Triage", [-32, -18, 21.5, 2.3], {
    formation: "codeactions:pipeline",
    glow: 1.5,
    light: 10,
    spin: { ring: 60 },
    labels: ["track"],
  }),
  s1: st("Review", [10, -14, 20.5, 2.4], {
    dark: true,
    formation: "codeactions:shieldwall",
    glow: 2.2,
    light: 12,
    spin: { ring: 180 },
    labels: ["shield"],
  }),
  s2: st("Detection as code", [-40, -24, 21.5, 2.5], {
    formation: "codeactions:wave",
    glow: 1.6,
    light: 10,
    spin: { ring: 60 },
    labels: ["catalogue"],
  }),
  s3: st("Auto-merge", [148, -16, 22, 2.6], {
    formation: "codeactions:pipeline",
    glow: 1.5,
    light: 9,
    spin: { ring: 120 },
    labels: ["track"],
  }),
  s4: st("Every repo in the org", [24, -18, 23, 2.7], {
    formation: "codeactions:columns",
    glow: 1.4,
    light: 9,
    spin: { ring: 90 },
    labels: ["track", "catalogue"],
  }),
  audience: st("Who runs it", [30, -26, 24.5, 2.6], {
    blueprint: true,
    formation: "codeactions:halo",
    glow: 0.8,
    light: 5,
    spin: { ring: 60 },
  }),
  live: st("Live", [84, -10, 22, 2.5], {
    dark: true,
    formation: "codeactions:shieldwall",
    glow: 2.6,
    light: 15,
    spin: { ring: 180 },
    labels: ["shield"],
  }),
  next: st("Catalogue engine", [-10, -16, 21.5, 2.6], {
    formation: "codeactions:docked",
    glow: 1.1,
    light: 7,
    spin: { ring: 180 },
    labels: ["shield"],
  }),
};

// Two chapters ride the track's near corner: the org chapter's station columns and the merge chapter's
// view of the pipeline from behind. At laptop widths the near end swings into the text column, so both
// settle a touch further back (codeactions-geometry.test.ts, stage text overlap).
fitOnDesktop(codeactionsStates, { s3: [0, 1.18], s4: [0, 1.24] });
