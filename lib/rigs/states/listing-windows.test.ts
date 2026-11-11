import { describe, expect, it } from "vitest";
import { stateFor } from "@/lib/rigs/states";
import { must } from "@/lib/must";
import { addListingWindows, LISTING_MAX_WINDOWS, LISTING_WINDOW_TURN, listingWindowScene } from "./listing-windows";
import { st, type StateTable } from "./util";

describe("listingWindowScene", () => {
  it("keeps the base key for window 0 and suffixes later windows", () => {
    expect(listingWindowScene("archive", 0)).toBe("archive");
    expect(listingWindowScene("archive", 3)).toBe("archive-3");
  });

  it("reuses the last window past the cap", () => {
    expect(listingWindowScene("archive", LISTING_MAX_WINDOWS + 5)).toBe(`archive-${LISTING_MAX_WINDOWS - 1}`);
  });
});

describe("addListingWindows", () => {
  it("turns the camera one step per window and keeps the base look", () => {
    const table: StateTable = { archive: st("Archive", [148, -22, 20.5, 2.5], { formation: "library:spiral", glow: 1.4 }) };
    addListingWindows(table, "archive");
    expect(table["archive-2"]).toEqual({
      name: "Archive",
      cam: { rot: 148 + 2 * LISTING_WINDOW_TURN, pitch: -22, dist: 20.5, y: 2.5 },
      formation: "library:spiral",
      glow: 1.4,
    });
    expect(table.archive.cam.rot).toBe(148);
  });
});

describe.each([
  ["library", "archive"],
  ["lighthouse", "all"],
  ["wire", "archive"],
] as const)("%s listing windows", (rig, base) => {
  it("gives every window its own state, never the hero fallback", () => {
    const hero = stateFor(rig, "hero");
    for (let n = 0; n < LISTING_MAX_WINDOWS; n++) {
      expect(stateFor(rig, listingWindowScene(base, n))).not.toBe(hero);
    }
  });
});

describe("addListingWindows sway", () => {
  // Lateral and depth of a point at (x, z) for a camera at rot: lateral is its offset along the camera's right vector,
  // depth its offset toward the camera.
  const screen = (rot: number, x: number, z: number) => {
    const a = (rot * Math.PI) / 180;
    return { lateral: x * Math.cos(a) - z * Math.sin(a), depth: x * Math.sin(a) + z * Math.cos(a) };
  };

  it("keeps a swayed part where the base window puts it, at every window's camera turn", () => {
    const table: StateTable = { archive: st("Archive", [38, -20, 21.5, 2.6], { formation: "wire:ticker" }) };
    addListingWindows(table, "archive", { part: "engine", x: 0.7 });
    const base = screen(38, 0.7, 0);
    for (let n = 1; n < LISTING_MAX_WINDOWS; n++) {
      const view = must(table[listingWindowScene("archive", n)], `window ${n}`);
      const pose = must(view.parts?.engine, `engine pose in window ${n}`);
      const got = screen(view.cam.rot, pose.x ?? 0, pose.z ?? 0);
      expect(got.lateral, `window ${n} lateral`).toBeCloseTo(base.lateral, 9);
      expect(got.depth, `window ${n} depth`).toBeCloseTo(base.depth, 9);
    }
  });
});
