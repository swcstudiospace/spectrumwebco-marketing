import { afterAll, describe, expect, it, vi } from "vitest";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { must } from "@/lib/must";
import { buildAstrolabeRig } from "@/lib/rigs/astrolabe";
import { buildBookRig } from "@/lib/rigs/book";
import { buildLibraryRig } from "@/lib/rigs/library";
import { buildLighthouseRig } from "@/lib/rigs/lighthouse";
import { buildPaperRig } from "@/lib/rigs/paper";
import type { Rig } from "@/lib/rigs/kit";
import { stateFor } from "@/lib/rigs/states";
import { astrolabeStates } from "@/lib/rigs/states/astrolabe";
import { bookStates } from "@/lib/rigs/states/book";
import { BEAT_VIEWS, beatViewScene, listingWindowScene } from "@/lib/rigs/states/listing-windows";
import { paperStates } from "@/lib/rigs/states/paper";
import type { StateTable } from "@/lib/rigs/states/util";
import type { RigName } from "@/lib/rigs/types";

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
const articles: [RigName, Rig, StateTable][] = [
  ["book", buildBookRig(), bookStates],
  ["paper", buildPaperRig(), paperStates],
  ["astrolabe", buildAstrolabeRig(), astrolabeStates],
];
afterAll(() => {
  library.dispose();
  lighthouse.dispose();
  for (const [, rig] of articles) rig.dispose();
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

// Largest distance any cube moves between the rest poses of two neighbouring beats. A beat that kept its formation
// would only turn the camera; every beat must re-target the cubes the way a landing chapter does.
function beatTravel(name: RigName, rig: Rig, from: string, to: string): number {
  const a = stateFor(name, from);
  const b = stateFor(name, to);
  const fa = must(rig.formations[must(a.formation, `${from} formation`)], `${from} formation fn`);
  const fb = must(rig.formations[must(b.formation, `${to} formation`)], `${to} formation fn`);
  let max = 0;
  for (let n = 0; n < UNIT_COUNT; n++) {
    const p = fa(n, 0, a);
    const q = fb(n, 0, b);
    max = Math.max(max, Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z));
  }
  return max;
}

describe.each(articles)("%s beat views", (name, rig, table) => {
  it("move the cubes between every pair of neighbouring beats, the wrap from the last view included", () => {
    for (const base of Object.keys(table).filter((key) => !key.startsWith("hero") && !key.includes("~"))) {
      for (let b = 0; b <= BEAT_VIEWS; b++) {
        const from = beatViewScene(base, b);
        const to = beatViewScene(base, b + 1);
        expect(beatTravel(name, rig, from, to), `${from} → ${to}`).toBeGreaterThan(0.2);
      }
    }
  });
});

// components/ArticleBeats.tsx renders a chapter with n cards as its base and views 1 to n-1, then the next chapter's
// base. Whatever the card count, that first card must re-target the cubes away from the formation the last card held.
// The boundaries an article can show: the intro into chapter 0, each chapter into the next (a faq takes the next
// chapter's base), any chapter into the end card, and chapter 15 into the faq on chapter 14 (app/blog/[slug]/page.tsx).
describe("book chapter boundaries", () => {
  const [, rig] = must(articles[0], "book rig");
  const boundaries: [from: string, to: string][] = [
    ["intro", "s0"],
    ...Array.from({ length: 15 }, (_, k): [string, string] => [`s${k}`, `s${k + 1}`]),
    ...Array.from({ length: 16 }, (_, k): [string, string] => [`s${k}`, "end"]),
    ["s15", "s14"],
  ];

  it("change formation and move the cubes into the next chapter for every card count from 1 to 20", () => {
    for (const [base, next] of boundaries) {
      for (let cards = 1; cards <= 20; cards++) {
        const last = beatViewScene(base, cards - 1);
        expect(stateFor("book", next).formation, `${last} → ${next}`).not.toBe(stateFor("book", last).formation);
        expect(beatTravel("book", rig, last, next), `${last} → ${next}`).toBeGreaterThan(0.2);
      }
    }
  });
});
