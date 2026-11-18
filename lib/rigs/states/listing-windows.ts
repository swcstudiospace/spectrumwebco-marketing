import { must } from "@/lib/must";
import type { StateTable } from "@/lib/rigs/states/util";
import type { RigState } from "@/lib/rigs/types";

/**
 * Brings every camera of `table` except `skip` to `share` of its distance on a desktop, so the object reads at least at
 * the landing engine's size there (lib/rigs/casestudy-stage-geometry.test.ts). narrowScale restores the old distance on
 * any narrow canvas, so phones and narrow laptops keep the size their own checks were tuned for. Run it before the
 * windows and views are added, so they inherit the camera.
 */
export function nearerOnDesktop(table: StateTable, share: number, skip: readonly string[] = ["hero"]): void {
  for (const [key, state] of Object.entries(table)) {
    if (skip.includes(key)) continue;
    table[key] = { ...state, cam: { ...state.cam, dist: state.cam.dist * share }, narrowScale: (state.narrowScale ?? 1) / share };
  }
}

/**
 * Fits scenes inside the desktop stage frame (lib/rigs/news-stage-geometry.test.ts "content stage frame"): each entry
 * lowers the look by `rise` world units, which lifts the object on screen clear of the bottom brackets, and takes `share`
 * of the distance. Keys are scenes without their beat-view suffix, so a chapter's views fit with it. phoneLift and
 * narrowScale undo both on a narrow canvas, so phones keep the fit their own checks were tuned for. Run it after the
 * windows and views are added.
 */
export function fitOnDesktop(table: StateTable, fits: Readonly<Record<string, readonly [rise: number, share: number]>>): void {
  for (const [key, state] of Object.entries(table)) {
    const fit = fits[key.replace(/~\d+$/, "")];
    if (!fit) continue;
    const [rise, share] = fit;
    table[key] = {
      ...state,
      cam: { ...state.cam, dist: state.cam.dist * share, y: state.cam.y - rise },
      narrowScale: (state.narrowScale ?? 1) / share,
      phoneLift: (state.phoneLift ?? 0) + rise,
    };
  }
}

/** Degrees the camera turns from one window of a listing to the next. */
export const LISTING_WINDOW_TURN = 18;

/**
 * Scene keys a listing has: the base plus sixty windows. Sixty steps of 18 degrees are three full turns, so the window
 * after the last one is the first again and the camera still moves on by one step. A listing of any length never
 * repeats a key between neighbours and never rewinds the orbit.
 */
export const LISTING_MAX_WINDOWS = 61;

/** Scene key for window `n` of a listing. Window 0 is the base state itself; later windows cycle through the cap. */
export function listingWindowScene(base: string, n: number): string {
  const i = Math.floor(n);
  return i > 0 ? `${base}-${((i - 1) % (LISTING_MAX_WINDOWS - 1)) + 1}` : base;
}

/** Views each article beat cycles through after a section's first beat. */
export const BEAT_VIEWS = 8;

/**
 * Degrees the camera turns from one beat to the next. Eight beats make a full turn, about the landing engine's pace per
 * chapter, so the view after the eighth is the first again and the camera keeps turning the same way.
 */
export const BEAT_TURN = 360 / BEAT_VIEWS;

/** Scene key for beat `beat` of `base`. Beat 0 is the base state; later beats cycle through views 1 to BEAT_VIEWS. */
export function beatViewScene(base: string, beat: number): string {
  const b = Math.floor(beat);
  return b > 0 ? `${base}~${((b - 1) % BEAT_VIEWS) + 1}` : base;
}

/**
 * Parts a rig places off the orbit centre, by their (x, z) in the base state. The camera turn would swing such a part
 * across the screen, so each turned view turns its offset by the same angle, which keeps it where the base puts it.
 */
export type Sway = Readonly<Record<string, { x: number; z?: number }>>;

function turned(state: RigState, turn: number, sway?: Sway): RigState {
  const view: RigState = { ...state, cam: { ...state.cam, rot: state.cam.rot + turn } };
  if (sway) {
    const a = (turn * Math.PI) / 180;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const parts = { ...state.parts };
    for (const [part, { x, z = 0 }] of Object.entries(sway)) parts[part] = { ...state.parts?.[part], x: x * cos + z * sin, z: z * cos - x * sin };
    view.parts = parts;
  }
  return view;
}

/**
 * Adds the windows after `base`. Each one is the base state with the camera turned a step further, so a breather and
 * the group after it read as separate views of the same stage. Windows show no stage labels: a window is a dense grid
 * of cards with no free column, so any label would sit over card copy.
 */
export function addListingWindows(table: StateTable, base: string, sway?: Sway): void {
  const state = must(table[base], `${base} state`);
  for (let n = 1; n < LISTING_MAX_WINDOWS; n++) {
    table[listingWindowScene(base, n)] = { ...turned(state, n * LISTING_WINDOW_TURN, sway), labels: [] };
  }
}

/**
 * Adds the beat views of `base`. A view keeps the base's look (name, tone, labels, parts) with the camera turned
 * BEAT_TURN further per beat, and moves the cubes on to the next of the rig's `body` formations, so every card of a
 * section re-targets the cubes the way a landing chapter does.
 */
export function addBeatViews(table: StateTable, base: string, opts: { body: readonly string[]; sway?: Sway }): void {
  const state = must(table[base], `${base} state`);
  const from = state.formation ? opts.body.indexOf(state.formation) : -1;
  for (let b = 1; b <= BEAT_VIEWS; b++) {
    const formation = must(opts.body[(from + b) % opts.body.length], `${base} beat ${b} formation`);
    table[beatViewScene(base, b)] = { ...turned(state, b * BEAT_TURN, opts.sway), formation };
  }
}
