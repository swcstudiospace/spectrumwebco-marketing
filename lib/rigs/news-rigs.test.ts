import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { must } from "@/lib/must";
import { BODY_MOVE, ORBIT_MOVE, type Rig } from "@/lib/rigs/kit";
import { rigMeta } from "@/lib/rigs/meta";
import { loadRig } from "@/lib/rigs/registry";
import { astrolabeStates } from "@/lib/rigs/states/astrolabe";
import { bookStates } from "@/lib/rigs/states/book";
import { casestudyStates } from "@/lib/rigs/states/casestudy";
import { catalogueStates } from "@/lib/rigs/states/catalogue";
import { stateFor } from "@/lib/rigs/states/index";
import { libraryStates } from "@/lib/rigs/states/library";
import { lighthouseStates } from "@/lib/rigs/states/lighthouse";
import { PAPER, paperStates } from "@/lib/rigs/states/paper";
import type { StateTable } from "@/lib/rigs/states/util";
import { wireStates } from "@/lib/rigs/states/wire";
import type { RigName, RigState } from "@/lib/rigs/types";

// The kit's shadow texture draws on a canvas; a 2D stub is enough to build rigs.
vi.stubGlobal("document", {
  createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }),
});

const RIG_NAMES = Object.keys(rigMeta) as RigName[];
const DESKS = ["ai", "tech", "web3"];
const SECTIONS = Array.from({ length: PAPER.sections }, (_, k) => `s${k}`);
const ARTICLE_SCENES = ["hero", ...DESKS.map((d) => `hero.${d}`), "photo", "story", ...SECTIONS, "post", "sources", "faq", "end"];
const INDEX_SCENES = ["hero", "latest", ...DESKS.map((d) => `latest.${d}`), "empty", "archive", "desks", "standards", "faq", "follow"];
const CATALOGUE_SCENES = ["hero", "catalogue", "contact"];
const SHEETS = Array.from({ length: PAPER.sheets }, (_, i) => `sheet${i}`);
const TABLES: [RigName, StateTable][] = [
  ["wire", wireStates],
  ["paper", paperStates],
  ["catalogue", catalogueStates],
  ["casestudy", casestudyStates],
  ["library", libraryStates],
  ["book", bookStates],
  ["lighthouse", lighthouseStates],
  ["astrolabe", astrolabeStates],
];

const rigs = new Map<RigName, Rig>();

// Loading every rig pulls three.js and all rig modules, slow on a loaded machine.
beforeAll(async () => {
  for (const name of RIG_NAMES) {
    const rig = await loadRig(name);
    rig.root.updateMatrixWorld(true);
    rigs.set(name, rig);
  }
}, 60_000);

afterAll(() => {
  for (const rig of rigs.values()) rig.dispose();
  vi.unstubAllGlobals();
});

function built(name: RigName): Rig {
  const rig = rigs.get(name);
  if (!rig) throw new Error(`${name} rig was not built`);
  return rig;
}

function sheetPose(state: RigState, sheet: string) {
  const pose = state.parts?.[sheet];
  if (!pose) throw new Error(`${state.name} has no ${sheet} pose`);
  return { y: pose.y ?? Number.NaN, rotateY: pose.rotateY ?? 0 };
}

function stepsFor(move: { frames: number; reach: number }): number[] {
  return [0, ...Array.from({ length: move.frames }, (_, i) => ((i + 1) / move.frames) * move.reach)];
}

function formationsOf(rig: RigName, scenes: string[]) {
  const seen = new Map<string, RigState>();
  for (const scene of scenes) {
    const state = stateFor(rig, scene);
    if (state.formation && !seen.has(state.formation)) seen.set(state.formation, state);
  }
  return [...seen.entries()];
}

describe("news stage wiring", () => {
  // A pose on a missing part or a label without an anchor is silently dropped by the spine.
  it.each(TABLES)("%s states only pose built parts, show anchored labels and use defined formations", (name, table) => {
    const rig = built(name);
    const parts = new Set(Object.keys(rig.parts));
    const anchors = new Set(Object.keys(rig.anchors));
    for (const [scene, state] of Object.entries(table)) {
      for (const part of Object.keys(state.parts ?? {})) expect(parts.has(part), `${scene} poses missing part ${part}`).toBe(true);
      for (const label of state.labels ?? []) expect(anchors.has(label), `${scene} shows unanchored label ${label}`).toBe(true);
      if (state.formation) expect(rig.formations[state.formation], `${scene} formation ${state.formation}`).toBeDefined();
    }
  });
});

describe("Rotary Press delivery stack", () => {
  it("fans further through the article and never folds a sheet back from s0 to s15", () => {
    const order = ["hero", "photo", "story", ...SECTIONS];
    const fanned = (state: RigState) => SHEETS.filter((sheet) => sheetPose(state, sheet).rotateY > 0).length;
    for (let k = 1; k < order.length; k++) {
      const prev = stateFor("paper", must(order[k - 1], "scene"));
      const next = stateFor("paper", must(order[k], "scene"));
      expect(fanned(next), `${order[k - 1]} → ${order[k]}`).toBeGreaterThanOrEqual(fanned(prev));
      for (const sheet of SHEETS) {
        expect(sheetPose(next, sheet).rotateY, `${sheet} ${order[k - 1]} → ${order[k]}`).toBeGreaterThanOrEqual(sheetPose(prev, sheet).rotateY);
      }
    }
    expect(fanned(stateFor("paper", "s0"))).toBe(1);
    expect(fanned(stateFor("paper", `s${PAPER.sheets - 1}`))).toBe(PAPER.sheets);
  });

  it("keeps every sheet above the one below it in every article scene", () => {
    for (const scene of ARTICLE_SCENES) {
      const state = stateFor("paper", scene);
      for (let i = 1; i < PAPER.sheets; i++) {
        expect(sheetPose(state, `sheet${i}`).y, `${scene} sheet${i} vs sheet${i - 1}`).toBeGreaterThan(sheetPose(state, `sheet${i - 1}`).y);
      }
    }
  });
});

describe("news motion family", () => {
  describe.each([
    ["wire", INDEX_SCENES],
    ["paper", ARTICLE_SCENES],
    ["catalogue", CATALOGUE_SCENES],
  ] as const)("%s", (name, scenes) => {
    const used = formationsOf(name, [...scenes]);

    it("keeps every formation off the +x side the old stages leaned to", () => {
      const rig = built(name);
      for (const [formation, state] of used) {
        const f = must(rig.formations[formation], `${formation} formation`);
        for (const step of stepsFor(rig.moving[formation] ?? BODY_MOVE)) {
          let sum = 0;
          for (let n = 0; n < UNIT_COUNT; n++) sum += f(n, step, state).x;
          expect(sum / UNIT_COUNT, `${formation} step ${step.toFixed(3)} centroid x`).toBeLessThan(0.4);
        }
      }
    });

    it("centres the hero orbit on the rig", () => {
      const rig = built(name);
      const hero = stateFor(name, "hero");
      const f = rig.formations[hero.formation ?? ""];
      expect(f).toBeDefined();
      const orbit = must(f, "hero formation");
      for (const step of stepsFor(ORBIT_MOVE)) {
        let x = 0;
        let z = 0;
        for (let n = 0; n < UNIT_COUNT; n++) {
          const u = orbit(n, step, hero);
          x += u.x;
          z += u.z;
        }
        expect(Math.abs(x / UNIT_COUNT), `step ${step} centroid x`).toBeLessThan(0.05);
        expect(Math.abs(z / UNIT_COUNT), `step ${step} centroid z`).toBeLessThan(0.05);
      }
    });

    it("moves every unit without a wrap jump between keyframes", () => {
      const rig = built(name);
      for (const [formation, state] of used) {
        const f = must(rig.formations[formation], `${formation} formation`);
        const steps = stepsFor(rig.moving[formation] ?? BODY_MOVE);
        for (let n = 0; n < UNIT_COUNT; n++) {
          for (let k = 1; k < steps.length; k++) {
            const a = f(n, must(steps[k - 1], "step"), state);
            const b = f(n, must(steps[k], "step"), state);
            const jump = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
            expect(jump, `${formation} unit ${n} keyframe ${k}`).toBeLessThanOrEqual(1);
          }
        }
      }
    });
  });
});

describe("ping surface", () => {
  it("lifts the ping only on the news rigs and leaves every other rig on the floor", () => {
    for (const name of RIG_NAMES) {
      const rig = built(name);
      if (name === "wire" || name === "paper") expect(rig.surface, name).toBeGreaterThan(0);
      else expect(rig.surface, name).toBe(0);
    }
  });
});

describe("article stage tone", () => {
  it("keeps only the sources chapter on the blueprint stage", () => {
    expect(ARTICLE_SCENES.filter((scene) => stateFor("paper", scene).blueprint)).toEqual(["sources"]);
  });
});
