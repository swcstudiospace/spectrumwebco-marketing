import { must } from "@/lib/must";
import { st, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose, RigState } from "@/lib/rigs/types";
import { addListingWindows, LISTING_MAX_WINDOWS, listingWindowScene, nearerOnDesktop } from "@/lib/rigs/states/listing-windows";

/** The library's cube formations, without the "library:" prefix. */
export type Shape = "orbit" | "feature" | "spiral" | "columns" | "rings" | "stream" | "index" | "crown";

// Layout the rig and its states share: where the open feature book flies to and where the card catalogue stands. `order`
// maps a cube to its slot in each formation (a·n + b mod 27, a coprime to 27) and `turn` heads the round formations
// (degrees); both are tuned so neighbouring beats send every cube a long way round the stack.
export const LIBRARY = {
  featureRadius: 2.75,
  featureY: 3.0,
  feature(angle: number): [number, number, number] {
    const a = (angle * Math.PI) / 180;
    return [Math.sin(a) * LIBRARY.featureRadius, LIBRARY.featureY, Math.cos(a) * LIBRARY.featureRadius];
  },
  catalog: [2.38, 0, 1.66] as const,
  catalogAngle: 55,
  order: { orbit: [19, 1], feature: [8, 5], spiral: [8, 8], columns: [19, 5], rings: [23, 16], stream: [23, 15], index: [8, 6], crown: [10, 3] } satisfies Record<
    Shape,
    readonly [number, number]
  >,
  turn: { orbit: 190, feature: 10, spiral: 260, columns: 130, rings: 30, stream: 280, index: 60, crown: 120 },
};
const LATEST_CAM = 38;
const FEATURE_ANGLE = LATEST_CAM + 34;
const featurePos = LIBRARY.feature(FEATURE_ANGLE);
const feature: Record<string, PartPose> = {
  feature: { x: featurePos[0], y: featurePos[1], z: featurePos[2], rotateY: FEATURE_ANGLE, scale: 1.35 },
};

// Each beat swings the camera to its own height and pitch as well as round the orbit: the hero stands back level with
// the stack, the latest post looks up at the book from below, the archive looks down the helix, and the follow scene
// looks up at the lit crown.
export const libraryStates: StateTable = {
  hero: st("Library", [26, -12, 23, 3.1], {
    formation: "library:orbit",
    glow: 1.4,
    light: 9,
    spin: { stacks: 120, upper: -160, ring: -60, halo: 240 },
    labels: ["stacks"],
  }),
  latest: st("Latest post", [LATEST_CAM, -4, 21, 3.2], {
    formation: "library:feature",
    glow: 1.9,
    light: 12,
    spin: { stacks: 90, upper: -120, ring: -90, halo: 300 },
    parts: { ...feature, ladder: { rotateY: -40 } },
    labels: ["latest"],
  }),
  archive: st("Archive", [148, -24, 22.5, 3.2], {
    formation: "library:spiral",
    glow: 1.5,
    light: 10,
    spin: { stacks: 180, upper: -240, ring: -120, halo: 360 },
    parts: { ladder: { rotateY: 150 } },
    labels: ["stacks"],
  }),
  topics: st("Index", [74, -14, 21.5, 2.8], {
    formation: "library:index",
    glow: 1.3,
    light: 9,
    spin: { stacks: 90, upper: -90, ring: -180, halo: 240 },
    parts: { ladder: { rotateY: 250 } },
    labels: ["catalog"],
  }),
  follow: st("Library", [-28, -6, 24.5, 3.8], {
    dark: true,
    formation: "library:crown",
    glow: 2.8,
    light: 17,
    spin: { stacks: 120, upper: -200, ring: -90, halo: 480 },
    parts: { ladder: { rotateY: 20 } },
  }),
};

nearerOnDesktop(libraryStates, 0.92);
addListingWindows(libraryStates, "archive");

// The windows after the archive cycle through four formations, so every breather sends the cubes somewhere new instead
// of only turning the camera; the cycle has an even length, so the up/down alternation of neighbouring formations holds
// across the wrap. The camera also rises and dips window by window.
const WINDOW_FORMATIONS = ["library:spiral", "library:columns", "library:rings", "library:stream"] as const;
const WINDOW_CAMS = [
  { pitch: 0, y: 0 },
  { pitch: 14, y: 0.45 },
  { pitch: 4, y: -0.25 },
  { pitch: 18, y: 0.7 },
] as const;
for (let n = 1; n < LISTING_MAX_WINDOWS; n++) {
  const key = listingWindowScene("archive", n);
  const state: RigState = must(libraryStates[key], `${key} state`);
  const cam = WINDOW_CAMS[n % WINDOW_CAMS.length] ?? WINDOW_CAMS[0];
  libraryStates[key] = {
    ...state,
    formation: WINDOW_FORMATIONS[n % WINDOW_FORMATIONS.length],
    cam: { ...state.cam, pitch: state.cam.pitch + cam.pitch, y: state.cam.y + cam.y },
  };
}
