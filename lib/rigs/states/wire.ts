import { must } from "@/lib/must";
import { st, type StateTable } from "@/lib/rigs/states/util";
import { LISTING_MAX_WINDOWS, addListingWindows, listingWindowScene, nearerOnDesktop } from "@/lib/rigs/states/listing-windows";
import type { PartPose } from "@/lib/rigs/types";

// The Newswire Ground Station in the engine part's own units (the rig scales the engine by `scale` and parks it at
// `engineX`). A hexagonal plinth carries a turntable with three tracking dishes, one per desk, round a short uplink mast;
// a split-flap ticker ring runs round the plinth's edge, a radar scope and the equipment racks sit between the dishes,
// and the console screen at the front is the board.
export const WIRE = {
  scale: 1.12,
  // Every cube figure is three-fold symmetric about the mast, so its centroid sits on the mast's axis; the axis stays
  // left of 0.4 world units (lib/rigs/news-rigs.test.ts keeps the figures off the +x side).
  engineX: 0.3,
  deck: 0.56,
  radius: 2.55,
  plate: 0.08,
  desks: ["ai", "tech", "web3"],
  // Degrees round the mast, 0 facing the front (+z): SI front-left, Tech front-right, Web3 at the back.
  dishAngle: [300, 60, 180],
  dishR: 1.75,
  // The dish pivot: the yoke's trunnion axis, deck + plate + the 0.62 pedestal + the 0.75 yoke arms (lib/rigs/wire.ts).
  trunnion: 2.01,
  feed: 0.85,
  // The uplink head the locked dishes aim at; the horns, crown and beacon sit on it.
  head: 4.5,
  beacon: 5.02,
  tickerR: 2.97,
  // Between the dishes: the board console at the front, the radar scope back-right, the racks back-left.
  boardAngle: 0,
  radarAngle: 120,
  racksAngle: 240,
  fixtureR: 1.7,
};

const RAD = Math.PI / 180;
const rise = WIRE.head - WIRE.trunnion;
/** Elevation, in degrees, at which a dish's boresight meets the uplink head. */
const LOCK_ELEVATION = Math.atan2(rise, WIRE.dishR) / RAD;
/** Length of a locked dish's beam, from its feed to the horn on the uplink head. */
export const BEAM_LENGTH = Math.hypot(rise, WIRE.dishR) - WIRE.feed - 0.3;

const HIDDEN = 0.0001;
type Look = { feed: number; beam: boolean };

/** A dish's pose: `pan` 0 faces out from the mast, 180 faces the mast; `elevation` lifts its boresight. */
function aim(desk: number, pan: number, elevation: number, look: Look): Record<string, PartPose> {
  const name = must(WIRE.desks[desk], "wire desk");
  return {
    [`yoke-${name}`]: { rotateY: must(WIRE.dishAngle[desk], "dish angle") + pan },
    [`dish-${name}`]: { rotateX: -elevation },
    [`feed-${name}`]: { scale: look.feed },
    [`beam-${name}`]: { scale: look.beam ? 1 : HIDDEN },
  };
}

/** Locked on the uplink: the dish faces the mast at the lock elevation, its feed lit and its beam drawn. */
const lock = (desk: number, feed = 1.7) => aim(desk, 180, LOCK_ELEVATION, { feed, beam: true });
/** Parked: facing out, low, its feed dimmed and no beam. */
const park = (desk: number, elevation = 14) => aim(desk, 0, elevation, { feed: 0.6, beam: false });
const dishes = (pose: (desk: number) => Record<string, PartPose>) => Object.assign({}, ...WIRE.desks.map((_, d) => pose(d))) as Record<string, PartPose>;

// Every chapter re-forms the cubes into a new figure round the station and re-aims the dishes, so each beat changes
// the machine as well as the shot.
export const wireStates: StateTable = {
  // The look sits 0.8 above the phone's, so on a desktop the satellite orbits ride below the headline that runs into the
  // canvas at 1024 (lib/rigs/news-stage-geometry.test.ts "hero copy", e2e/hero-clearance.spec.ts); phoneLift takes the
  // phone back to its own look.
  hero: st("Newswire", [24, -10, 27, 4.3], {
    formation: "wire:orbit",
    glow: 1.6,
    phoneScale: 0.78,
    phoneLift: -1.2,
    light: 11,
    // Tracking the sky: each dish follows its own satellite over the mast.
    parts: {
      ...aim(0, 150, 58, { feed: 1, beam: false }),
      ...aim(1, 205, 66, { feed: 1, beam: false }),
      ...aim(2, 165, 48, { feed: 1, beam: false }),
      screen: { rotateX: -24 },
    },
    labels: ["board", "uplink"],
  }),
  latest: st("Top story", [-60, -8, 23, 3.0], {
    formation: "wire:packets",
    glow: 2.0,
    phoneScale: 0.93,
    phoneLift: 0.1,
    light: 12,
    parts: { ...dishes((d) => lock(d, 1.2)), screen: { rotateX: -8 } },
    spin: { uplink: 120, ticker: 45 },
    labels: ["board"],
  }),
  archive: st("More stories", [40, -18, 25.2, 3.2], {
    formation: "wire:stacks",
    glow: 1.4,
    phoneScale: 0.82,
    phoneLift: -0.3,
    light: 10,
    // Scanning the horizon while the stories ride a carousel round the station.
    parts: { ...dishes((d) => aim(d, 0, 32, { feed: 0.9, beam: false })), scope: { y: 1.69 } },
    spin: { ticker: 90, uplink: 60 },
    labels: ["ticker"],
  }),
  desks: st("The desks", [-60, -6, 23.5, 3.1], {
    dark: true,
    formation: "wire:desks",
    glow: 2.6,
    phoneScale: 0.8,
    phoneLift: 0.2,
    light: 16,
    parts: dishes((d) => lock(d, 1.9)),
    spin: { uplink: 90 },
    labels: ["ai", "tech", "web3"],
  }),
  standards: st("How we report", [58, -28, 24, 2.55], {
    blueprint: true,
    formation: "wire:relay",
    glow: 1.0,
    phoneScale: 0.86,
    light: 6,
    // Stowed at the zenith, the scope raised and the screen laid back.
    parts: { ...dishes((d) => aim(d, 0, 88, { feed: 0.7, beam: false })), scope: { y: 1.79 }, screen: { rotateX: -55 } },
    spin: { ticker: 45, uplink: 60 },
    labels: ["board"],
  }),
  faq: st("Answered", [-46, -14, 33, 3.6], {
    formation: "wire:sweep",
    glow: 1.5,
    phoneScale: 0.82,
    light: 9,
    // Each dish answers its own patch of sky; the scope tips to follow the sweep.
    parts: {
      ...aim(0, 40, 40, { feed: 1.3, beam: true }),
      ...aim(1, -40, 52, { feed: 1.3, beam: true }),
      ...aim(2, 0, 70, { feed: 1.3, beam: true }),
      scope: { rotateX: -24 },
    },
    spin: { uplink: 120 },
  }),
  follow: st("Uplink", [14, -4, 25.6, 3.4], {
    dark: true,
    formation: "wire:burst",
    glow: 3.0,
    phoneScale: 0.83,
    phoneLift: 0.2,
    light: 18,
    // Broadcasting: every dish turned out and up, beams drawn, the mast run up.
    parts: { ...dishes((d) => aim(d, 0, 62, { feed: 2, beam: true })), mast: { y: 0.3 } },
    spin: { uplink: 540 },
    labels: ["uplink"],
  }),
};

// The faq chapter's wide column leaves no room to come closer, nor does the hero's copy column. /news opens on the plain
// `hero` key: the desk heroes (`hero.<desk>`) belong to the paper rig of /news/[slug], and the wire's own desk variants
// (`latest.<desk>`) copy `latest` after this call, so they take its closer camera on purpose.
nearerOnDesktop(wireStates, 0.93, ["hero", "faq"]);
addListingWindows(wireStates, "archive", { engine: { x: WIRE.engineX } });
// Each window re-forms the stories into the next archive figure (lib/rigs/wire.ts opens it on the window's own camera,
// so the cubes run on round the mast between windows), steps the ticker and turns the platform a third of a turn. A
// third keeps the three dishes on the same three seats, so the packet lanes stay on the dishes whichever desk sits where.
// Sixty windows are twenty laps of the three figures, so the wrap from the last window to the first changes figure too.
const ARCHIVE_FIGURES = ["wire:stacks", "wire:tiers", "wire:crown"];
for (let n = 1; n < LISTING_MAX_WINDOWS; n++) {
  const key = listingWindowScene("archive", n);
  const state = must(wireStates[key], `${key} state`);
  wireStates[key] = { ...state, formation: must(ARCHIVE_FIGURES[n % ARCHIVE_FIGURES.length], "archive figure"), spin: { ...state.spin, platform: 120 } };
}
const latest = must(wireStates.latest, "latest state");
wireStates.empty = {
  ...latest,
  name: "On the wire",
  // The fountain's umbrella spreads wider than the packet lanes, so the empty wire stands a little further back.
  cam: { ...latest.cam, dist: latest.cam.dist * 1.1 },
  formation: "wire:uplink",
  parts: { ...dishes((d) => park(d, 8)), screen: { rotateX: -24 } },
  labels: ["uplink"],
};

// A desk's lead story locks that desk's dish on the uplink and parks the other two.
WIRE.desks.forEach((desk, row) => {
  wireStates[`latest.${desk}`] = {
    ...latest,
    spin: { uplink: 120, ticker: 45 },
    parts: { ...dishes((d) => (d === row ? lock(d, 2.1) : park(d))), screen: { rotateX: -8 } },
    labels: ["board", desk],
  };
});
