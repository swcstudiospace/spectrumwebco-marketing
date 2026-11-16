import { describe, expect, it } from "vitest";
import { stateFor } from "@/lib/rigs/states";
import { must } from "@/lib/must";
import { astrolabeStates } from "@/lib/rigs/states/astrolabe";
import { bookStates } from "@/lib/rigs/states/book";
import { paperStates } from "@/lib/rigs/states/paper";
import type { RigName } from "@/lib/rigs/types";
import {
  addBeatViews,
  addListingWindows,
  BEAT_TURN,
  BEAT_VIEWS,
  beatViewScene,
  LISTING_MAX_WINDOWS,
  LISTING_WINDOW_TURN,
  listingWindowScene,
  nearerOnDesktop,
} from "./listing-windows";
import { st, type StateTable } from "./util";

describe("listingWindowScene", () => {
  it("keeps the base key for window 0 and suffixes later windows", () => {
    expect(listingWindowScene("archive", 0)).toBe("archive");
    expect(listingWindowScene("archive", 3)).toBe("archive-3");
  });

  it("cycles past the cap, so neighbouring windows never share a key", () => {
    expect(listingWindowScene("archive", LISTING_MAX_WINDOWS - 1)).toBe(`archive-${LISTING_MAX_WINDOWS - 1}`);
    expect(listingWindowScene("archive", LISTING_MAX_WINDOWS)).toBe("archive-1");
    for (let n = 0; n < LISTING_MAX_WINDOWS * 3; n++) {
      expect(listingWindowScene("archive", n + 1), `window ${n + 1}`).not.toBe(listingWindowScene("archive", n));
    }
  });

  it("closes the cycle on whole turns, so the camera moves on one step after the last window", () => {
    expect(((LISTING_MAX_WINDOWS - 1) * LISTING_WINDOW_TURN) % 360).toBe(0);
  });
});

describe("addListingWindows", () => {
  it("turns the camera one step per window, keeps the base look and shows no stage labels", () => {
    const table: StateTable = {
      archive: st("Archive", [148, -22, 20.5, 2.5], { formation: "library:spiral", glow: 1.4, labels: ["catalog"] }),
    };
    addListingWindows(table, "archive");
    expect(table["archive-2"]).toEqual({
      name: "Archive",
      cam: { rot: 148 + 2 * LISTING_WINDOW_TURN, pitch: -22, dist: 20.5, y: 2.5 },
      formation: "library:spiral",
      glow: 1.4,
      labels: [],
    });
    expect(table.archive.cam.rot).toBe(148);
    expect(table.archive.labels).toEqual(["catalog"]);
  });
});

// Every listing base the pages number their cards with (lib/listing-pages.ts): blog, news, guides and case studies.
describe.each([
  ["library", "archive"],
  ["lighthouse", "all"],
  ["wire", "archive"],
  ["catalogue", "catalogue"],
] as const)("%s listing windows", (rig, base) => {
  it("gives every window its own state, never the hero fallback", () => {
    const hero = stateFor(rig, "hero");
    for (let n = 0; n < LISTING_MAX_WINDOWS * 2; n++) {
      expect(stateFor(rig, listingWindowScene(base, n)), `window ${n}`).not.toBe(hero);
    }
  });
});

// Lateral and depth of a point at (x, z) for a camera at rot: lateral is its offset along the camera's right vector,
// depth its offset toward the camera.
const screen = (rot: number, x: number, z: number) => {
  const a = (rot * Math.PI) / 180;
  return { lateral: x * Math.cos(a) - z * Math.sin(a), depth: x * Math.sin(a) + z * Math.cos(a) };
};

describe("addListingWindows sway", () => {
  it("keeps a swayed part where the base window puts it, at every window's camera turn", () => {
    const table: StateTable = { archive: st("Archive", [38, -20, 21.5, 2.6], { formation: "wire:ticker" }) };
    addListingWindows(table, "archive", { engine: { x: 0.7 } });
    const base = screen(38, 0.7, 0);
    for (let n = 1; n < LISTING_MAX_WINDOWS; n++) {
      const view = must(table[listingWindowScene("archive", n)], `window ${n}`);
      const pose = must(view.parts?.engine, `engine pose in window ${n}`);
      const got = screen(view.cam.rot, pose.x ?? 0, pose.z ?? 0);
      expect(got.lateral, `window ${n} lateral`).toBeCloseTo(base.lateral, 9);
      expect(got.depth, `window ${n} depth`).toBeCloseTo(base.depth, 9);
    }
  });

  it("turns an offset with depth as well, as the catalogue poses its machine", () => {
    const at = { x: 0.34, z: -0.94 };
    const table: StateTable = { catalogue: st("Seven studies", [70, -18, 24, 3.4], { parts: { engine: at, units: at } }) };
    addListingWindows(table, "catalogue", { engine: at, units: at });
    const base = screen(70, at.x, at.z);
    for (const n of [1, 7, LISTING_MAX_WINDOWS - 1]) {
      const view = must(table[listingWindowScene("catalogue", n)], `window ${n}`);
      for (const part of ["engine", "units"]) {
        const pose = must(view.parts?.[part], `${part} pose in window ${n}`);
        const got = screen(view.cam.rot, pose.x ?? 0, pose.z ?? 0);
        expect(got.lateral, `window ${n} ${part} lateral`).toBeCloseTo(base.lateral, 9);
        expect(got.depth, `window ${n} ${part} depth`).toBeCloseTo(base.depth, 9);
      }
    }
  });
});

describe("beatViewScene", () => {
  it("keeps the base key for beat 0 and cycles later beats through the views", () => {
    expect(beatViewScene("s3", 0)).toBe("s3");
    expect(beatViewScene("s3", Number.NaN)).toBe("s3");
    expect(beatViewScene("s3", 1)).toBe("s3~1");
    expect(beatViewScene("s3", BEAT_VIEWS)).toBe(`s3~${BEAT_VIEWS}`);
    expect(beatViewScene("s3", BEAT_VIEWS + 1)).toBe("s3~1");
  });

  it("closes the camera cycle on a whole turn, so the view after the last one moves on one step", () => {
    expect((BEAT_VIEWS * BEAT_TURN) % 360).toBe(0);
  });
});

describe("addBeatViews", () => {
  it("turns the camera, keeps the look and moves the cubes to the next body formation", () => {
    const table: StateTable = { s0: st("Chapter 01", [30, -26, 17.5, 2.7], { formation: "book:rise", dark: true, labels: ["sec-0"], glow: 1.2 }) };
    addBeatViews(table, "s0", { body: ["book:rise", "book:spiral"] });
    expect(table["s0~1"]).toEqual({
      name: "Chapter 01",
      cam: { rot: 30 + BEAT_TURN, pitch: -26, dist: 17.5, y: 2.7 },
      formation: "book:spiral",
      dark: true,
      labels: ["sec-0"],
      glow: 1.2,
    });
    expect(table["s0~2"]?.formation).toBe("book:rise");
  });
});

describe("nearerOnDesktop", () => {
  it("brings the desktop camera closer and restores the old distance on narrow canvases", () => {
    const table: StateTable = { hero: st("Hero", [0, 0, 20, 2]), s0: st("Chapter", [0, 0, 20, 2], { narrowScale: 1.25 }) };
    nearerOnDesktop(table, 0.8);
    expect(table.hero?.cam.dist).toBe(20);
    expect(table.s0?.cam.dist).toBeCloseTo(16, 9);
    expect((table.s0?.cam.dist ?? 0) * (table.s0?.narrowScale ?? 1)).toBeCloseTo(20 * 1.25, 9);
  });
});

// Article pages give every beat of a section its own view (components/ArticleBeats.tsx), on every chapter key.
const ARTICLE_TABLES: [RigName, StateTable][] = [
  ["book", bookStates],
  ["paper", paperStates],
  ["astrolabe", astrolabeStates],
];

describe.each(ARTICLE_TABLES)("%s beat views", (rig, table) => {
  const chapters = Object.keys(table).filter((key) => !key.startsWith("hero") && !key.includes("~"));

  it("gives every chapter beat its own state, never the hero fallback", () => {
    const hero = stateFor(rig, "hero");
    for (const base of chapters) {
      for (let b = 0; b <= 20; b++) {
        const scene = beatViewScene(base, b);
        expect(table[scene], `${scene} defined`).toBeDefined();
        expect(stateFor(rig, scene), `${scene} fell back to hero`).not.toBe(hero);
      }
    }
  });

  it("never repeats a state between neighbouring beats, and moves the cubes on every beat", () => {
    for (const base of chapters) {
      for (let b = 0; b < 20; b++) {
        const a = stateFor(rig, beatViewScene(base, b));
        const next = stateFor(rig, beatViewScene(base, b + 1));
        expect(next, `${base} beat ${b} → ${b + 1}`).not.toBe(a);
        expect(next.formation, `${base} beat ${b} → ${b + 1} formation`).not.toBe(a.formation);
        expect(next.cam.rot, `${base} beat ${b} → ${b + 1} camera`).not.toBe(a.cam.rot);
      }
    }
  });

  it("keeps each chapter's name, tone and labels in its views", () => {
    for (const base of chapters) {
      const state = stateFor(rig, base);
      for (let b = 1; b <= BEAT_VIEWS; b++) {
        const view = stateFor(rig, beatViewScene(base, b));
        expect(view.name, `${base}~${b}`).toBe(state.name);
        expect(Boolean(view.dark), `${base}~${b}`).toBe(Boolean(state.dark));
        expect(view.labels, `${base}~${b}`).toEqual(state.labels);
      }
    }
  });
});
