import { afterAll, describe, expect, it, vi } from "vitest";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { must } from "@/lib/must";
import { buildLibraryRig } from "@/lib/rigs/library";
import { buildLighthouseRig } from "@/lib/rigs/lighthouse";
import type { Rig } from "@/lib/rigs/kit";
import { stateFor } from "@/lib/rigs/states";
import { listingWindowScene } from "@/lib/rigs/states/listing-windows";

// The kit's shadow texture draws on a canvas; a 2D stub is enough to build rigs.
vi.stubGlobal("document", {
  createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }),
});

// Largest distance any cube travels from the start of a window's hold to its end. A window that only turns the
// camera leaves every cube where it was; the band must move the cubes as well.
function travel(rig: Rig, scene: string): number {
  const state = stateFor(rig === library ? "library" : "lighthouse", scene);
  const formation = must(rig.formations[must(state.formation, `${scene} formation`)], `${scene} formation fn`);
  const move = must(rig.moving[must(state.formation, `${scene} formation`)], `${scene} move`);
  let max = 0;
  for (let n = 0; n < UNIT_COUNT; n++) {
    const start = formation(n, 0, state);
    const end = formation(n, move.reach, state);
    max = Math.max(max, Math.hypot(end.x - start.x, end.y - start.y, end.z - start.z));
  }
  return max;
}

const library = buildLibraryRig();
const lighthouse = buildLighthouseRig();
afterAll(() => {
  library.dispose();
  lighthouse.dispose();
  vi.unstubAllGlobals();
});

describe.each([
  ["library", library, "archive"],
  ["lighthouse", lighthouse, "all"],
] as const)("%s breather windows", (_name, rig, base) => {
  it("keep the cubes moving through a window's hold, not only the camera turn", () => {
    for (const n of [1, 2]) {
      expect(travel(rig, listingWindowScene(base, n)), `window ${n}`).toBeGreaterThan(0.2);
    }
  });
});
