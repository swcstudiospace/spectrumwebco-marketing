import { fitOnDesktop, nearerOnDesktop } from "@/lib/rigs/states/listing-windows";
import { st, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";

export const CORE = {
  // Top of the plinth the machine stands on (k.plinth with height 0.34 leaves its deck at 0.56).
  deck: 0.56,
  // The phase-loop ring: its height over the deck and its radius round the hub.
  arcY: 3.35,
  arcR: 2.55,
  // The six workbook spokes (discuss, plan, execute, verify, ship and the registry's dispatch rail) berth
  // round the hub at spokeR and run out to spokeOut, lifting as they take work.
  spokeR: 2.75,
  spokeOut: 3.05,
  spokeLift: 0.5,
  spokeA: [0, 60, 120, 180, 240, 300],
  spokeY: 0.95,
};

/** Spoke `i` berthed against the hub, its workbook docked. */
export function spokeDocked(_i: number): PartPose {
  return { y: CORE.spokeY, z: CORE.spokeR };
}

/** Spoke `i` run out and lifted, carrying a work order. */
export function spokeOut(_i: number): PartPose {
  return { y: CORE.spokeY + CORE.spokeLift, z: CORE.spokeOut };
}

/** The first `count` spokes run out and the rest berthed: Core taking on work chapter by chapter. */
function spokes(count: number): Record<string, PartPose> {
  const parts: Record<string, PartPose> = {};
  for (let i = 0; i < CORE.spokeA.length; i++) parts[`spoke${i}`] = i < count ? spokeOut(i) : spokeDocked(i);
  return parts;
}

export const coreStates: StateTable = {
  hero: st("Core Engine", [30, -16, 24.5, 2.95], {
    formation: "core:orbit",
    glow: 1.2,
    light: 9,
    parts: spokes(0),
    spin: { loop: 72 },
    labels: ["core"],
  }),
  about: st("The dispatch hub", [-26, -24, 23.5, 2.7], {
    formation: "core:loop",
    glow: 1.4,
    light: 9,
    parts: spokes(2),
    spin: { loop: 144 },
    labels: ["core", "loop"],
  }),
  // s0..s3 are played by the tool page's four sections in order.
  s0: st("Work orders out", [62, -14, 23, 2.8], {
    formation: "core:dispatch",
    glow: 1.5,
    light: 10,
    parts: spokes(3),
    spin: { loop: 216 },
    labels: ["spokes"],
  }),
  s1: st("Verdicts back", [-56, -22, 23.5, 2.65], {
    dark: true,
    formation: "core:verdict",
    glow: 2.2,
    light: 13,
    parts: spokes(4),
    spin: { loop: 288 },
  }),
  s2: st("The registry", [14, -28, 24, 2.7], {
    formation: "core:registry",
    glow: 1.5,
    light: 10,
    parts: spokes(5),
    spin: { loop: 0 },
    labels: ["loop"],
  }),
  s3: st("Workbooks docked", [-12, -10, 25, 2.85], {
    formation: "core:cluster",
    glow: 1.6,
    light: 10,
    parts: spokes(6),
    spin: { loop: 72 },
    labels: ["spokes"],
  }),
  who: st("Teams that run on Core", [86, -24, 25.5, 2.7], {
    formation: "core:converge",
    glow: 1.5,
    light: 10,
    parts: spokes(6),
    spin: { loop: 144 },
    labels: ["loop"],
  }),
  faq: st("Questions", [-80, -14, 29.5, 2.75], {
    blueprint: true,
    formation: "core:loop",
    glow: 0.8,
    light: 5,
    parts: spokes(0),
    spin: { loop: 36 },
  }),
  get: st("Run Core", [26, -12, 22.5, 3.5], {
    dark: true,
    formation: "core:crown",
    glow: 2.8,
    light: 16,
    parts: { ...spokes(6), hub: { y: 0.3 } },
    spin: { loop: 288 },
    labels: ["core"],
  }),
  next: st("Core Engine", [-30, -18, 23, 2.9], {
    formation: "core:loop",
    glow: 1.2,
    light: 8,
    parts: spokes(6),
    spin: { loop: 72 },
    labels: ["core", "loop"],
  }),
};

// Chapter cameras come in to the landing engine's size on a desktop; the hero and the faq keep their own
// distances (the faq's wider text column needs the room, as the realm faq's 28.5 does). Narrow canvases
// restore the written distances through narrowScale, as the other listing rigs do.
nearerOnDesktop(coreStates, 0.92, ["hero", "faq"]);
// The get chapter's crown rings reach lowest past the canvas bottom; it settles a touch further back so
// the enlarged framing still keeps the frame the landing engine keeps (news-stage-geometry.test.ts). The
// s0 chapter's dispatch cubes ride their spokes to the frame's edge and settle back by the same measure.
fitOnDesktop(coreStates, { get: [0, 1.06], s0: [0, 1.04], s2: [0, 1.06], s3: [0, 1.05] });
