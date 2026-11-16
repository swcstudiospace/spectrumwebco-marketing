import { must } from "@/lib/must";
import { LISTING_MAX_WINDOWS, addListingWindows, listingWindowScene, nearerOnDesktop, type Sway } from "@/lib/rigs/states/listing-windows";
import { st, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";

// Shared with lib/rigs/catalogue.ts, which builds the archive jukebox these states pose. Heights are world units above the
// floor, radii are from the vault's axis. The vault is a low drum on the plinth; the arc rack stands on its lid and holds one
// study module per published study, upright like records; the reader plate in the middle takes the selected module, and the
// picker arm's boom passes over it.
export const CATALOGUE = {
  modules: 7,
  deck: 0.56,
  vaultTop: 1.04,
  rackRadius: 1.78,
  slotStep: 34,
  readerTop: 1.62,
  boomY: 3.02,
  beaconY: 4.35,
} as const;

/** Angle (degrees) of study module `n`'s slot on the arc rack, before the rack rocks: the arc is centred on the rack's 0°. */
export const slotAngle = (n: number) => (n - (CATALOGUE.modules - 1) / 2) * CATALOGUE.slotStep;

// Formation keys the rig registers. The hero orbits on the landing orbit timing; every other formation is a body
// formation on the landing body timing. Neighbouring windows take neighbouring body formations, so every window moves the
// cubes into a different figure as well as selecting the next study.
export const CATALOGUE_ORBIT = "catalogue:orbit";
export const CATALOGUE_CONTACT = "catalogue:beacon";
export const CATALOGUE_BODY = ["catalogue:atom", "catalogue:lattice", "catalogue:conveyor", "catalogue:helix", "catalogue:fan"] as const;

// The page labels one module per study (study-<n> anchors in lib/rigs/catalogue.ts).
const studyLabels = Array.from({ length: CATALOGUE.modules }, (_, n) => `study-${n}`);

// Each scene poses the machine so it clears the chapter text. The engine part (plinth, vault, rack, arm) and the units part
// (cubes) take the same offset, so the cubes stay round the vault. A camera at rotation rot has its right vector at
// (cos rot, 0, -sin rot), so an offset of d along that vector moves the machine d units right on screen.
const SHIFT = { hero: 1.1, catalogue: 0.8, contact: 0.8 };

function posed(rot: number, d: number): Sway {
  const a = (rot * Math.PI) / 180;
  const pose = { x: d * Math.cos(a), z: -d * Math.sin(a) };
  return { engine: { ...pose }, units: { ...pose } };
}

// The jukebox pose for one scene. The rack rocks by `rock` degrees. With a selection, the arm swings onto that study's slot,
// and its carriage has pulled the module out of the rack and lifted it onto the reader, turned face-on to the boom. Without
// one, the arm aims at `aim` (degrees on the rack) with its carriage `reach` out along the boom, and `draw` names a module
// the carriage has drawn half out of its slot. Every module is posed in every scene, so a window's spread never inherits
// the base scene's selection; an empty pose returns a module to its slot.
type Jukebox = { rock: number; select?: number; aim?: number; reach?: number; draw?: number; lift?: number; beacon?: boolean };

function jukebox({ rock, select, aim = 0, reach = CATALOGUE.rackRadius, draw, lift = 0, beacon = false }: Jukebox): Record<string, PartPose> {
  const { rackRadius, readerTop, vaultTop } = CATALOGUE;
  const parts: Record<string, PartPose> = {
    rack: { rotateY: rock },
    reader: { y: lift },
    beacon: beacon ? { y: CATALOGUE.beaconY, scale: 1 } : {},
    arm: { rotateY: rock + (select === undefined ? aim : slotAngle(select)) },
    carriage: { z: select === undefined ? reach : 0 },
  };
  for (let n = 0; n < CATALOGUE.modules; n++) {
    if (n === select) parts[`module-${n}`] = { x: 0, y: readerTop + lift, z: 0, rotateY: 90 };
    else if (n === draw) parts[`module-${n}`] = { y: vaultTop + 0.16, z: rackRadius - 0.42 };
    else parts[`module-${n}`] = {};
  }
  return parts;
}

export const catalogueStates: StateTable = {
  // The arm stands over the middle slot with that module half drawn: the jukebox is about to play.
  hero: st("Case study catalogue", [28, -13, 20.5, 2.1], {
    formation: CATALOGUE_ORBIT,
    glow: 1.3,
    light: 9,
    parts: { ...posed(28, SHIFT.hero), ...jukebox({ rock: -18, aim: 0, reach: CATALOGUE.rackRadius - 0.42, draw: 3 }) },
    spin: { dial: 120, plate: -90 },
  }),
  // The first study is on the reader, its cubes orbiting it.
  catalogue: st("Seven studies", [70, -18, 21.8, 1.7], {
    formation: "catalogue:atom",
    glow: 1.6,
    light: 11,
    labels: studyLabels,
    parts: { ...posed(70, SHIFT.catalogue), ...jukebox({ rock: 0, select: 0 }) },
    spin: { dial: -180, plate: 120 },
  }),
  // Every study is back in the rack, the arm parks across the gap and the reader raises the contact beacon the cubes stream to.
  contact: st("Talk to Spectrum Web Co", [110, -20, 23.4, 2.0], {
    dark: true,
    formation: CATALOGUE_CONTACT,
    glow: 2.4,
    light: 14,
    parts: { ...posed(110, SHIFT.contact), ...jukebox({ rock: 30, aim: 180, reach: 0.95, lift: 0.18, beacon: true }) },
    spin: { dial: 240, plate: -200 },
  }),
};

// On a desktop the studies view comes in to 85% of its distance and the contact view to 90%: the beacon streams circle wider
// than the atom, so contact has less room to come closer before its cubes reach the text.
nearerOnDesktop(catalogueStates, 0.85, ["hero", "contact"]);
nearerOnDesktop(catalogueStates, 0.9, ["hero", "catalogue"]);

// Each group of studies and each breather between groups is a window of its own, with its own camera, so the orbit advances
// down the page. A shared key would return the camera to the catalogue's 70 degrees at every group and rewind the cubes.
// The machine and its cubes turn with the camera, so every window keeps them clear of the text the way the first one does.
addListingWindows(catalogueStates, "catalogue", posed(70, SHIFT.catalogue));

// The look of each window: camera pitch and look height, glow and light. Low pitches look across the rack; high ones look
// down onto the reader. Every entry keeps the machine and the cubes clear of the text column (lib/rigs/news-stage-geometry.test.ts).
const WINDOW_LOOKS: readonly [pitch: number, y: number, glow: number, light: number][] = [
  [-14, 2.1, 1.9, 12],
  [-24, 1.9, 1.4, 9],
  [-16, 2.1, 2.2, 13],
  [-26, 1.9, 1.5, 10],
  [-19, 2.0, 2, 12],
  [-12, 2.2, 1.7, 11],
];
// The rack rocks inside a span instead of winding up, so a long listing never spins it back past its start.
const RACK_ROCK = 28;

// Window n selects the next study (the first group holds study 0, so window n holds study n mod 7): the previous one goes back
// to its slot, the arm swings onto the next and lifts it onto the reader, and the rack indexes to a new rock. Each window also
// takes its own body formation, look and spin on top of the camera turn addListingWindows gives it.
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
    parts: { ...view.parts, ...jukebox({ rock: Math.sin(n * 1.7) * RACK_ROCK, select: n % CATALOGUE.modules }) },
    spin: { dial: n % 2 ? 200 : -160, plate: n % 2 ? -150 : 130 },
  };
}
