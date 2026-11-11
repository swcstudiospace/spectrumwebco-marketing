import { must } from "@/lib/must";
import type { StateTable } from "@/lib/rigs/states/util";
import type { RigState } from "@/lib/rigs/types";

/** Degrees the camera turns from one window of a listing to the next. */
export const LISTING_WINDOW_TURN = 18;

/** Windows past this count reuse the last one. Sixty windows cover a listing of up to 90 cards. */
export const LISTING_MAX_WINDOWS = 60;

/** Scene key for window `n` of a listing. Window 0 is the base state itself. */
export function listingWindowScene(base: string, n: number): string {
  return n === 0 ? base : `${base}-${Math.min(n, LISTING_MAX_WINDOWS - 1)}`;
}

/**
 * Adds the windows after `base`. Each one is the base state with the camera turned a step further, so a
 * breather and the group after it read as separate views of the same stage. `sway` names a part the rig
 * places `x` world units off the orbit centre: the camera turn would swing it across the screen, so each
 * window turns that offset by the same angle, which keeps the part where the base window puts it.
 */
export function addListingWindows(table: StateTable, base: string, sway?: { part: string; x: number }): void {
  const state = must(table[base], `${base} state`);
  for (let n = 1; n < LISTING_MAX_WINDOWS; n++) {
    const turn = n * LISTING_WINDOW_TURN;
    const view: RigState = { ...state, cam: { ...state.cam, rot: state.cam.rot + turn } };
    if (sway) {
      const a = (turn * Math.PI) / 180;
      view.parts = { ...state.parts, [sway.part]: { x: sway.x * Math.cos(a), z: -sway.x * Math.sin(a) } };
    }
    table[listingWindowScene(base, n)] = view;
  }
}
