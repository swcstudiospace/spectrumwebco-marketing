import { fitOnDesktop, nearerOnDesktop } from "@/lib/rigs/states/listing-windows";
import { st, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";

export const TOOLKIT = {
  // Top of the plinth the machine stands on (k.plinth with height 0.34 leaves its deck at 0.56).
  deck: 0.56,
  // The phase-loop ring: its height over the deck and its radius round the core.
  ringY: 2.95,
  ringR: 2.6,
  // The six satellites (Ultrathink, Substrate, Swarm, Realm, GSD-Core, pstack) berth round the machine at
  // satR and hold out at satOut, each a step higher than the last, so the set spirals up the machine.
  satR: 2.8,
  satOut: 3.02,
  satLift: 0.55,
  satA: [0, 60, 120, 180, 240, 300],
  satY: [1.05, 1.55, 2.05, 2.55, 3.05, 3.55],
};

/** Satellite `i` berthed against the machine. */
export function satDocked(i: number): PartPose {
  return { y: TOOLKIT.satY[i] ?? 0, z: TOOLKIT.satR };
}

/** Satellite `i` held out in its holding orbit, lifted clear of its berth. */
export function satOut(i: number): PartPose {
  return { y: (TOOLKIT.satY[i] ?? 0) + TOOLKIT.satLift, z: TOOLKIT.satOut };
}

/** The first `count` satellites docked and the rest held out: the toolkit assembling chapter by chapter. */
function sats(count: number): Record<string, PartPose> {
  const parts: Record<string, PartPose> = {};
  for (let i = 0; i < TOOLKIT.satA.length; i++) parts[`sat${i}`] = i < count ? satDocked(i) : satOut(i);
  return parts;
}

export const toolkitStates: StateTable = {
  hero: st("USSR Toolkit Engine", [30, -16, 24.5, 2.95], {
    formation: "toolkit:orbit",
    glow: 1.2,
    light: 9,
    parts: sats(0),
    spin: { loop: 90 },
    labels: ["toolkit"],
  }),
  about: st("One stack, six members", [-26, -24, 23.5, 2.7], {
    formation: "toolkit:loop",
    glow: 1.4,
    light: 9,
    parts: sats(2),
    spin: { loop: 180 },
    labels: ["toolkit", "loop"],
  }),
  // s0..s3 are played by the tool page's four sections in order.
  s0: st("The phase loop", [62, -14, 23, 2.8], {
    formation: "toolkit:stair",
    glow: 1.5,
    light: 10,
    parts: sats(3),
    spin: { loop: 120 },
    labels: ["loop"],
  }),
  s1: st("Graph engineering", [-56, -22, 23.5, 2.65], {
    dark: true,
    formation: "toolkit:helix",
    glow: 2.2,
    light: 13,
    parts: sats(4),
    spin: { loop: 120 },
  }),
  s2: st("The members", [14, -28, 24, 2.7], {
    formation: "toolkit:lattice",
    glow: 1.5,
    light: 10,
    parts: sats(5),
    spin: { loop: 90 },
  }),
  s3: st("Docked and working", [-12, -10, 25, 2.85], {
    formation: "toolkit:dock",
    glow: 1.6,
    light: 10,
    parts: sats(6),
    spin: { loop: 180 },
    labels: ["satellites"],
  }),
  who: st("Teams that ship with agents", [86, -24, 25.5, 2.7], {
    formation: "toolkit:converge",
    glow: 1.5,
    light: 10,
    parts: sats(6),
    spin: { loop: 120 },
    labels: ["loop"],
  }),
  faq: st("Questions", [-80, -14, 29.5, 2.75], {
    blueprint: true,
    formation: "toolkit:loop",
    glow: 0.8,
    light: 5,
    parts: sats(0),
    spin: { loop: 60 },
  }),
  get: st("Get the toolkit", [26, -12, 22.5, 3.5], {
    dark: true,
    formation: "toolkit:crown",
    glow: 2.8,
    light: 16,
    parts: { ...sats(6), crown: { y: 0.3 } },
    spin: { loop: 240 },
    labels: ["toolkit"],
  }),
  next: st("USSR Toolkit Engine", [-30, -18, 23, 2.9], {
    formation: "toolkit:loop",
    glow: 1.2,
    light: 8,
    parts: sats(6),
    spin: { loop: 90 },
    labels: ["toolkit", "loop"],
  }),
};

// Chapter cameras come in to the landing engine's size on a desktop; the hero and the faq keep their own
// distances (the faq's wider text column needs the room, as the realm faq's 28.5 does). Narrow canvases
// restore the written distances through narrowScale, as the other listing rigs do.
nearerOnDesktop(toolkitStates, 0.92, ["hero", "faq"]);
// The get chapter's crown rings reach lowest past the canvas bottom; it settles a touch further back so
// the enlarged framing still keeps the frame the landing engine keeps (news-stage-geometry.test.ts).
fitOnDesktop(toolkitStates, { get: [0, 1.06] });
