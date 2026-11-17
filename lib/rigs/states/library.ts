import { must } from "@/lib/must";
import { st, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose, RigState } from "@/lib/rigs/types";
import { addListingWindows, fitOnDesktop, LISTING_MAX_WINDOWS, listingWindowScene, nearerOnDesktop } from "@/lib/rigs/states/listing-windows";

/** The library's cube formations, without the "library:" prefix. */
export type Shape = "orbit" | "feature" | "manuscript" | "index" | "mail" | "spiral" | "keys" | "reel" | "sheets";

type Point = [number, number, number];

// Layout of the typewriter engine, shared by the rig (which builds it) and the states (which pose it). The machine faces
// +z: the key banks step up from the front, the type-bar basket sits behind them, and the carriage with its platen and
// sheet rides on rails across the back. `order` maps a cube to its slot in each formation (a·n + b mod 27, a coprime to 27)
// and `turn` phases each formation (degrees), so neighbouring beats send every cube a long way across the machine.
export const LIBRARY = {
  deck: 0.56,
  frameTop: 1.0,
  // Key banks, front to back: the bank's depth centre and the top of its stepped plate.
  banks: [
    { z: 1.22, top: 1.16 },
    { z: 0.9, top: 1.3 },
    { z: 0.58, top: 1.44 },
    { z: 0.26, top: 1.58 },
  ],
  // How far a lit bank rises out of the keyboard.
  lift: 0.08,
  // The type-bar basket: the pivot arc's centre and radius. The bars strike `strike` above its centre, on the platen.
  basket: { y: 1.66, z: -0.6, r: 0.72 },
  strike: 0.42,
  platen: { y: 2.08, z: -0.94, r: 0.34, half: 1.7 },
  // Where the sheet leaves the platen, how far it leans back, and how much of it shows above the slot at rest.
  slot: { y: 2.42, z: -1.0 },
  lean: 10,
  shown: 0.7,
  sheet: { w: 2.3, h: 2.8 },
  spools: { x: 1.4, y: 1.6, z: -0.3 },
  // The finished manuscript turns round its binding behind the machine on the archive camera's open side: the binding's
  // centre, and its heading (degrees round y from +z), square to the pages' turn.
  book: [-1.9, 2.65, -2.5] as Point,
  binding: 210,
  // Heading (degrees round y from +z) the follow scene's mail flies out along: to the follow camera's screen right and
  // away behind the machine, clear of the index fanned over the keys before it.
  mail: 95,
  order: {
    orbit: [19, 1],
    feature: [1, 19],
    manuscript: [23, 21],
    index: [26, 7],
    mail: [26, 11],
    spiral: [19, 5],
    keys: [23, 16],
    reel: [23, 15],
    sheets: [10, 7],
  } satisfies Record<Shape, readonly [number, number]>,
  turn: { orbit: 190, feature: 60, manuscript: 0, index: 300, mail: 270, spiral: 130, keys: 30, reel: 280, sheets: 200 } satisfies Record<Shape, number>,
};

const LEAN = (LIBRARY.lean * Math.PI) / 180;

/** The paper part's pose for a sheet fed `h` further out of the platen, along the sheet's own lean. */
export function paperPose(h: number): PartPose {
  return { y: h * Math.cos(LEAN), z: -h * Math.sin(LEAN) };
}

/** The lamp part's pose under bank `bank`, on the front edge of its lit (raised) plate. */
export function lampPose(bank: number): PartPose {
  const b = must(LIBRARY.banks[bank], `bank ${bank}`);
  return { y: b.top + LIBRARY.lift + 0.03, z: b.z + 0.17 };
}

/** World position of the top edge's centre of the sheet, for the carriage and paper poses of `parts`. */
export function sheetTop(parts: RigState["parts"]): Point {
  const { slot, shown } = LIBRARY;
  return [
    parts?.carriage?.x ?? 0,
    slot.y + shown * Math.cos(LEAN) + (parts?.paper?.y ?? 0),
    slot.z - shown * Math.sin(LEAN) + (parts?.paper?.z ?? 0),
  ];
}

// One pose of the whole machine: where the carriage stands on its rail, how much paper it has fed, which key bank is lit,
// and how far the return lever is thrown. Every state sets all four, so each beat visibly changes the machine.
function machine(o: { carriage: number; paper: number; bank: number; lever: number }): Record<string, PartPose> {
  return {
    carriage: { x: o.carriage },
    paper: paperPose(o.paper),
    lamp: lampPose(o.bank),
    [`bank${o.bank}`]: { y: LIBRARY.lift },
    lever: { rotateY: o.lever },
  };
}

// The sheet grows as the page goes deeper, from the hero's first lines to the follow scene's finished page. Each beat also
// swings the camera to its own side and pitch: the hero takes the classic three-quarter view, the latest post looks
// across the page from the front left, the archive looks over the carriage from behind, the index looks down the key
// banks, and the follow scene watches the mail leave from low on the left.
export const libraryStates: StateTable = {
  hero: st("Library", [30, -18, 20.6, 2.5], {
    formation: "library:orbit",
    glow: 1.4,
    light: 9,
    spin: { spoolL: 240, spoolR: 240 },
    parts: machine({ carriage: 0.3, paper: 0, bank: 1, lever: 0 }),
    labels: ["stacks"],
  }),
  latest: st("Latest post", [-18, -13, 18, 2.05], {
    formation: "library:feature",
    glow: 1.9,
    light: 12,
    spin: { spoolL: 300, spoolR: 300 },
    parts: machine({ carriage: 0.45, paper: 0.5, bank: 2, lever: -16 }),
    labels: ["latest"],
  }),
  archive: st("Archive", [150, -22, 19.6, 2.25], {
    formation: "library:manuscript",
    glow: 1.5,
    light: 10,
    spin: { spoolL: 360, spoolR: 360 },
    parts: machine({ carriage: 0.1, paper: 0.75, bank: 3, lever: 0 }),
    labels: ["stacks"],
  }),
  topics: st("Index", [12, -28, 19.2, 1.95], {
    formation: "library:index",
    glow: 1.3,
    light: 9,
    spin: { spoolL: 180, spoolR: 180 },
    parts: machine({ carriage: -0.45, paper: 0.95, bank: 0, lever: 12 }),
    labels: ["catalog"],
  }),
  follow: st("Library", [-40, -8, 20.2, 2.75], {
    dark: true,
    formation: "library:mail",
    glow: 2.8,
    light: 17,
    spin: { spoolL: 480, spoolR: 480 },
    parts: machine({ carriage: -0.2, paper: 1.15, bank: 1, lever: -30 }),
  }),
};

nearerOnDesktop(libraryStates, 0.92);
addListingWindows(libraryStates, "archive");

// The windows after the archive cycle through four formations, so every breather sends the cubes somewhere new instead
// of only turning the camera: keys hovering over the banks, the ribbon coiled round the machine, the ribbon's figure
// eight between the spools, and pages fanning off the sheet. The machine moves with them: the carriage steps along its
// rail, the lit bank walks through the keyboard, and the sheet keeps feeding until the page is full. The camera also rises
// and dips window by window.
const WINDOW_FORMATIONS = ["library:sheets", "library:keys", "library:spiral", "library:reel"] as const;
const WINDOW_CAMS = [
  { pitch: 0, y: 0 },
  { pitch: 12, y: 0.4 },
  { pitch: 4, y: -0.2 },
  { pitch: 16, y: 0.6 },
] as const;
const WINDOW_CARRIAGE = [0.3, -0.3, 0.15, -0.15] as const;
for (let n = 1; n < LISTING_MAX_WINDOWS; n++) {
  const key = listingWindowScene("archive", n);
  const state: RigState = must(libraryStates[key], `${key} state`);
  const cam = WINDOW_CAMS[n % WINDOW_CAMS.length] ?? WINDOW_CAMS[0];
  libraryStates[key] = {
    ...state,
    formation: WINDOW_FORMATIONS[n % WINDOW_FORMATIONS.length],
    cam: { ...state.cam, pitch: state.cam.pitch + cam.pitch, y: state.cam.y + cam.y },
    parts: machine({ carriage: WINDOW_CARRIAGE[n % WINDOW_CARRIAGE.length] ?? 0, paper: 0.7 + Math.min(n, 5) * 0.09, bank: n % 4, lever: n % 2 ? -12 : 8 }),
  };
}

// The archive's look reaches the top-right readout band on a laptop, so on a desktop it settles a little lower, inside the
// frame the landing engine keeps (lib/rigs/news-stage-geometry.test.ts "content stage frame").
fitOnDesktop(libraryStates, { archive: [-0.05, 1] });
