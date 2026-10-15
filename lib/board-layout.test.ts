import { describe, expect, it } from "vitest";
import { stageLayout } from "./stage-float";
import { rectClearsCallBar, solveBoardLayout } from "./board-layout";

const wide = stageLayout({ W: 1280, H: 720, narrow: false, presenting: false });
const phone = stageLayout({ W: 390, H: 700, narrow: true, presenting: false });
const sharing = stageLayout({ W: 1280, H: 720, narrow: false, presenting: true });

describe("solveBoardLayout", () => {
  it("defaults to Ming's right column", () => {
    expect(wide?.mode).toBe("columns");
    expect(wide?.columns).not.toBeNull();
    const placed = solveBoardLayout({ layout: wide, mingPresent: true });
    expect(placed.status).toBe("right");
    expect(placed.live).toEqual(wide?.columns?.right);
    expect(placed.structure).toBeNull();
    expect(placed.dock).toBeNull();
    if (wide && placed.live) expect(rectClearsCallBar(wide, placed.live, 1280)).toBe(true);
  });

  it("uses the left column or both columns from one plan", () => {
    const left = solveBoardLayout({ layout: wide, preference: "left", mingPresent: true });
    expect(left.status).toBe("left");
    expect(left.live).toEqual(wide?.columns?.left);

    const both = solveBoardLayout({ layout: wide, preference: "both", mingPresent: true });
    expect(both.status).toBe("both");
    expect(both.structure).toEqual(wide?.columns?.left);
    expect(both.live).toEqual(wide?.columns?.right);
    if (wide && both.structure && both.live) {
      expect(rectClearsCallBar(wide, both.structure, 1280)).toBe(true);
      expect(rectClearsCallBar(wide, both.live, 1280)).toBe(true);
    }
  });

  it("docks with a text status when the stage is narrow, shared, or Ming is missing", () => {
    const narrow = solveBoardLayout({ layout: phone, narrow: true, mingPresent: true });
    expect(narrow.status).toBe("narrow");
    expect(narrow.dock).not.toBeNull();
    if (phone?.caption && narrow.dock) {
      expect(narrow.dock.y + narrow.dock.h).toBeLessThanOrEqual(phone.caption.y);
      expect(rectClearsCallBar(phone, narrow.dock, 390)).toBe(true);
    }

    const shared = solveBoardLayout({ layout: sharing, presenting: true, mingPresent: true });
    expect(shared.status).toBe("shared-content");
    expect(shared.dock).not.toBeNull();
    if (sharing?.caption && shared.dock) expect(shared.dock.y + shared.dock.h).toBeLessThanOrEqual(sharing.caption.y);

    const missing = solveBoardLayout({ layout: wide, mingPresent: false });
    expect(missing.status).toBe("stage-docked");
    expect(missing.live).toBeNull();
    expect(missing.structure).toBeNull();
    expect(missing.dock).not.toBeNull();
    if (wide?.caption && missing.dock) {
      expect(missing.dock.y + missing.dock.h).toBeLessThanOrEqual(wide.caption.y);
      expect(rectClearsCallBar(wide, missing.dock, 1280)).toBe(true);
    }
  });

  it("keeps a usable side rail when the caption clamp leaves no room", () => {
    const squat = stageLayout({ W: 390, H: 432, narrow: true, presenting: false });
    const placed = solveBoardLayout({ layout: squat, narrow: true, mingPresent: true });
    expect(placed.dock).not.toBeNull();
    expect(placed.dock?.h).toBeGreaterThanOrEqual(44);
    expect(placed.dock?.w).toBeGreaterThanOrEqual(72);
    if (squat?.caption && placed.dock) {
      expect(placed.dock.y + placed.dock.h).toBeLessThanOrEqual(squat.caption.y);
      expect(rectClearsCallBar(squat, placed.dock, 390)).toBe(true);
    }
    const rail = solveBoardLayout({ layout: squat, narrow: true, mingPresent: true, rail: true });
    expect(rail.dock?.h).toBeGreaterThanOrEqual(44);
    expect(rail.dock?.w).toBeGreaterThanOrEqual(72);

    const landscape = stageLayout({ W: 608, H: 388, narrow: false, presenting: false });
    const landed = solveBoardLayout({ layout: landscape, mingPresent: true });
    expect(landed.dock).not.toBeNull();
    expect(landed.dock?.h).toBeGreaterThanOrEqual(44);
    expect(landed.dock?.w).toBeGreaterThanOrEqual(72);
    if (landscape?.caption && landed.dock) {
      expect(landed.dock.y + landed.dock.h).toBeLessThanOrEqual(landscape.caption.y);
      expect(rectClearsCallBar(landscape, landed.dock, 608)).toBe(true);
    }
  });

  it("gives the collapsed rail enough width for a short label", () => {
    const rail = solveBoardLayout({ layout: phone, narrow: true, mingPresent: true, rail: true });
    expect(rail.dock).not.toBeNull();
    expect(rail.dock?.w).toBeGreaterThanOrEqual(72);
    expect(rail.dock?.h).toBeGreaterThanOrEqual(32);
  });

  it("hides without a rect and snaps when motion is reduced", () => {
    const hidden = solveBoardLayout({ layout: wide, preference: "hidden", mingPresent: true });
    expect(hidden.status).toBe("hidden");
    expect(hidden.live).toBeNull();
    expect(hidden.structure).toBeNull();
    expect(hidden.dock).toBeNull();

    const snap = solveBoardLayout({ layout: wide, mingPresent: true, reducedMotion: true });
    expect(snap.motion).toBe("snap");
    const move = solveBoardLayout({ layout: wide, mingPresent: true, reducedMotion: false });
    expect(move.motion).toBe("move");
  });
});
