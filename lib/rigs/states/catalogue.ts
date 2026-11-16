import { must } from "@/lib/must";
import { LISTING_MAX_WINDOWS, addListingWindows, listingWindowScene, nearerOnDesktop, type Sway } from "@/lib/rigs/states/listing-windows";
import { st, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";

// Shared with lib/rigs/catalogue.ts, which builds the archive tower these states pose. Heights are world units above the
// floor: the plinth deck, the tower's cap, and the spiral of study modules that climbs it, one module per published study.
export const CATALOGUE = {
  modules: 7,
  deck: 0.56,
  towerTop: 5.05,
  moduleRadius: 1.55,
  moduleLow: 1.2,
  moduleRise: 0.62,
} as const;

/** Angle (degrees) of study module `n` round the tower before the index turns: one full turn of the spiral for seven studies. */
export const moduleAngle = (n: number) => (n * 360) / CATALOGUE.modules;

/** Height of study module `n`'s base on the spiral. */
export const moduleHeight = (n: number) => CATALOGUE.moduleLow + n * CATALOGUE.moduleRise;

// Formation keys the rig registers. The hero orbits on the landing orbit timing; every other formation is a body
// formation on the landing body timing. Neighbouring windows take neighbouring body formations, so every window moves the
// cubes into a different figure as well as turning the camera.
export const CATALOGUE_ORBIT = "catalogue:orbit";
export const CATALOGUE_CONTACT = "catalogue:stack";
export const CATALOGUE_BODY = ["catalogue:weave", "catalogue:braid", "catalogue:shuffle", "catalogue:vortex", "catalogue:fan"] as const;

// The page labels one module per study (study-<n> anchors in lib/rigs/catalogue.ts).
const studyLabels = Array.from({ length: CATALOGUE.modules }, (_, n) => `study-${n}`);

// Each scene poses the machine so it clears the chapter text. The engine part (plinth, tower, index) and the units part
// (cubes) take the same offset, so the cubes stay round the tower. A camera at rotation rot has its right vector at
// (cos rot, 0, -sin rot), so an offset of d along that vector moves the machine d units right on screen.
const SHIFT = { hero: 1.3, catalogue: 1.25, contact: 1.2 };

function posed(rot: number, d: number): Sway {
  const a = (rot * Math.PI) / 180;
  const pose = { x: d * Math.cos(a), z: -d * Math.sin(a) };
  return { engine: { ...pose }, units: { ...pose } };
}

// The index (the ring of study modules) turns by `turn` degrees and the crown rides `lift` above the tower. The cube
// formations read the index turn from the state, so the weave keeps threading between the modules wherever they stand.
function index(turn: number, lift: number, crownTurn: number): Record<string, PartPose> {
  return { carousel: { rotateY: turn }, crown: { y: lift, rotateY: crownTurn } };
}

export const catalogueStates: StateTable = {
  // A low camera looks up the tower, so the archive reads at its full height from the first screen.
  hero: st("Case study catalogue", [28, -7, 25, 3.2], {
    formation: CATALOGUE_ORBIT,
    glow: 1.3,
    light: 9,
    parts: { ...posed(28, SHIFT.hero), ...index(0, 0, 0) },
    spin: { halo: 120, rail: -60 },
  }),
  // The studies view sits a little nearer on a phone, where the tower stands alone above the cards and has room to fill.
  catalogue: st("Seven studies", [70, -16, 24, 3.1], {
    formation: "catalogue:weave",
    glow: 1.6,
    light: 11,
    labels: studyLabels,
    phoneScale: 0.9,
    parts: { ...posed(70, SHIFT.catalogue), ...index(0, 0.18, 22) },
    spin: { halo: -180, rail: 90 },
  }),
  contact: st("Talk to Spectrum Web Co", [110, -22, 23, 3.15], {
    dark: true,
    formation: CATALOGUE_CONTACT,
    glow: 2.4,
    light: 14,
    parts: { ...posed(110, SHIFT.contact), ...index(-40, 0.32, 45) },
    spin: { halo: 240, rail: -120 },
  }),
};

// On a desktop the studies view comes in to 85% of its distance and the contact view to 90%: the trays circle wider than
// the weave, so contact has less room to come closer before its cubes reach the text.
nearerOnDesktop(catalogueStates, 0.85, ["hero", "contact"]);
nearerOnDesktop(catalogueStates, 0.9, ["hero", "catalogue"]);

// Each group of studies and each breather between groups is a window of its own, with its own camera, so the orbit advances
// down the page. A shared key would return the camera to the catalogue's 70 degrees at every group and rewind the cubes.
// The machine and its cubes turn with the camera, so every window keeps them clear of the text the way the first one does.
addListingWindows(catalogueStates, "catalogue", posed(70, SHIFT.catalogue));

// The look of each window: camera pitch and look height, glow and light. Low pitches look up the tower; high ones look down
// the spiral. Every entry keeps the machine and the cubes clear of the text column (lib/rigs/news-stage-geometry.test.ts).
const WINDOW_LOOKS: readonly [pitch: number, y: number, glow: number, light: number][] = [
  [-8, 3.3, 1.9, 12],
  [-22, 3, 1.4, 9],
  [-12, 3.2, 2.2, 13],
  [-26, 2.9, 1.5, 10],
  [-15, 3.1, 2, 12],
  [-5, 3.4, 1.7, 11],
];
// The index rocks inside a span instead of winding up, so a long listing never spins it back past its start.
const INDEX_ROCK = 40;
const CROWN_ROCK = 30;

// Every window after the first group takes its own body formation, look, index turn and spin, on top of the camera turn
// addListingWindows gives it, so no two neighbouring windows hold the cubes in the same figure.
for (let n = 1; n < LISTING_MAX_WINDOWS; n++) {
  const key = listingWindowScene("catalogue", n);
  const view = must(catalogueStates[key], `catalogue window ${n}`);
  const [pitch, y, glow, light] = must(WINDOW_LOOKS[n % WINDOW_LOOKS.length], "window look");
  catalogueStates[key] = {
    ...view,
    cam: { ...view.cam, pitch, y },
    formation: must(CATALOGUE_BODY[n % CATALOGUE_BODY.length], "window formation"),
    glow,
    light,
    parts: { ...view.parts, ...index(Math.sin(n * 1.7) * INDEX_ROCK, 0.12 + 0.1 * (n % 3), Math.sin(n * 1.1) * CROWN_ROCK) },
    spin: { halo: n % 2 ? 200 : -160, rail: n % 2 ? -90 : 120 },
  };
}
