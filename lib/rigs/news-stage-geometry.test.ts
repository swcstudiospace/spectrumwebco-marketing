import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it, vi } from "vitest";
import { Box3, Group, Mesh, PerspectiveCamera, Vector3 } from "three";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { buildAstrolabeRig } from "@/lib/rigs/astrolabe";
import { buildBookRig } from "@/lib/rigs/book";
import { buildCatalogueRig } from "@/lib/rigs/catalogue";
import { buildEngineRig } from "@/lib/rigs/engine";
import { applyPose, BODY_MOVE, LANDING_BODY, LANDING_ORBIT, ORBIT_MOVE, rad, type Formation, type Rig } from "@/lib/rigs/kit";
import { buildLibraryRig } from "@/lib/rigs/library";
import { buildLighthouseRig } from "@/lib/rigs/lighthouse";
import { phoneSpanOf } from "@/lib/rigs/meta";
import { buildPaperRig } from "@/lib/rigs/paper";
import { stateFor } from "@/lib/rigs/states/index";
import { BEAT_VIEWS, beatViewScene, listingWindowScene } from "@/lib/rigs/states/listing-windows";
import type { Cam, RigName, RigState, Unit } from "@/lib/rigs/types";
import { buildWireRig } from "@/lib/rigs/wire";
import { must } from "@/lib/must";

// The kit's shadow texture draws on a canvas; a 2D stub is enough for geometry.
vi.stubGlobal("document", {
  createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }),
});

type Kind = "hero" | "wide" | "normal" | "faq";
type Scene = [key: string, kind: Kind];
type PageName = "library" | "book" | "wire" | "paper" | "catalogue" | "lighthouse" | "astrolabe";
type Move = { frames: number; reach: number };

// Article pages give every card of a chapter its own beat view (components/ArticleBeats.tsx), so each chapter is checked
// with all of its views. Faq chapters render as one card and keep their single scene.
const withViews = (scenes: Scene[]): Scene[] =>
  scenes.flatMap(([scene, kind]): Scene[] =>
    kind === "hero" || kind === "faq" ? [[scene, kind]] : [[scene, kind], ...Array.from({ length: BEAT_VIEWS }, (_, b): Scene => [beatViewScene(scene, b + 1), kind])],
  );

const PAGES: Record<PageName, { rig: RigName; scenes: Scene[] }> = {
  library: { rig: "library", scenes: [["hero", "hero"], ["latest", "normal"], ["archive", "normal"], ["topics", "normal"], ["follow", "normal"]] },
  book: { rig: "book", scenes: withViews([["hero", "hero"], ["intro", "wide"], ...Array.from({ length: 9 }, (_, k): Scene => [`s${k}`, "wide"]), ["s9", "faq"], ["end", "normal"]]) },
  wire: {
    rig: "wire",
    scenes: [
      ["hero", "hero"],
      ["latest", "normal"],
      ["latest.ai", "normal"],
      ["latest.tech", "normal"],
      ["latest.web3", "normal"],
      ["empty", "normal"],
      ["archive", "normal"],
      ...Array.from({ length: 19 }, (_, k): Scene => [listingWindowScene("archive", k + 1), "normal"]),
      ["desks", "normal"],
      ["standards", "normal"],
      ["faq", "faq"],
      ["follow", "normal"],
    ],
  },
  paper: {
    rig: "paper",
    scenes: withViews([
      ["hero", "hero"],
      ["hero.ai", "hero"],
      ["hero.tech", "hero"],
      ["hero.web3", "hero"],
      ["photo", "wide"],
      ["story", "wide"],
      ...Array.from({ length: 16 }, (_, k): Scene => [`s${k}`, "wide"]),
      ["post", "wide"],
      ["sources", "normal"],
      ["faq", "faq"],
      ["end", "normal"],
    ]),
  },
  catalogue: {
    rig: "catalogue",
    scenes: [
      ["hero", "hero"],
      ["catalogue", "wide"],
      ...Array.from({ length: 19 }, (_, k): Scene => [listingWindowScene("catalogue", k + 1), "wide"]),
      ["contact", "normal"],
    ],
  },
  lighthouse: {
    rig: "lighthouse",
    scenes: [
      ["hero", "hero"],
      ["featured", "normal"],
      ["all", "normal"],
      ...Array.from({ length: 19 }, (_, k): Scene => [listingWindowScene("all", k + 1), "normal"]),
      ["access", "normal"],
      ["join", "normal"],
    ],
  },
  astrolabe: {
    rig: "astrolabe",
    scenes: withViews([["hero", "hero"], ["intro", "wide"], ...Array.from({ length: 12 }, (_, k): Scene => [`s${k}`, "wide"]), ["locked", "normal"], ["end", "normal"]]),
  },
};

const VIEWPORTS: [width: number, height: number][] = [
  [1920, 1080],
  [1440, 900],
  [1366, 768],
  [1280, 800],
  [1024, 768],
];
const DRIFTS = [0, 4, 8, 12];
const DESKS = ["ai", "tech", "web3"];

const rigs: Record<PageName, Rig> = {
  library: buildLibraryRig(),
  book: buildBookRig(),
  wire: buildWireRig(),
  paper: buildPaperRig(),
  catalogue: buildCatalogueRig(),
  lighthouse: buildLighthouseRig(),
  astrolabe: buildAstrolabeRig(),
};
for (const rig of Object.values(rigs)) rig.root.updateMatrixWorld(true);
const landing = buildEngineRig();

afterAll(() => {
  for (const rig of Object.values(rigs)) rig.dispose();
  landing.dispose();
  vi.unstubAllGlobals();
});

function stepsFor(move: Move): number[] {
  return [0, ...Array.from({ length: move.frames }, (_, i) => ((i + 1) / move.frames) * move.reach)];
}

function unitsAt(f: Formation, step: number, s: RigState): Required<Unit>[] {
  return Array.from({ length: UNIT_COUNT }, (_, n) => {
    const u = f(n, step, s);
    return { ...u, scale: u.scale ?? 1 };
  });
}

function textRight(kind: Kind, W: number): number {
  const gutter = Math.min(56, Math.max(20, W * 0.04));
  const width = { hero: 700, wide: 560, normal: 540, faq: Math.min(700, W * 0.5) }[kind];
  return gutter + Math.min(width, W - 2 * gutter) - W * 0.34;
}

// Mirrors lib/motion/spine.ts + lib/engine/viewport.ts: the canvas fills 66% of the width from 34%, H - 64 tall.
function cameraFor(cam: Cam, W: number, H: number, span: number, drift: number, fit: { narrowScale?: number; phoneScale?: number; phoneLift?: number } = {}) {
  const cw = W * 0.66;
  const ch = H - 64;
  const aspect = cw / ch;
  const narrow = aspect < 1.05;
  // Only the phone layout (max-width 899px) applies the phone scale and lift; a narrow desktop keeps the narrow scale.
  const phone = W < 900;
  const zoom = narrow ? (1 + (1.05 - aspect) * 0.95 * span) * (fit.narrowScale ?? 1) * (phone ? (fit.phoneScale ?? 1) : 1) : 1;
  const orbit = new Group();
  const pitch = new Group();
  const camera = new PerspectiveCamera(24, aspect, 0.1, 200);
  orbit.position.y = cam.y + (narrow && phone ? (fit.phoneLift ?? 0) : 0);
  orbit.rotation.y = rad(cam.rot + drift);
  pitch.rotation.x = rad(cam.pitch);
  camera.position.z = cam.dist * zoom;
  orbit.add(pitch);
  pitch.add(camera);
  orbit.updateMatrixWorld(true);
  return { camera, cw, ch };
}

const intrusionCache = new Map<string, Map<string, number>>();

/** Pixels by which the leftmost on-canvas unit of each scene reaches into the chapter text column. */
function intrusions(page: PageName, W: number, H: number): Map<string, number> {
  const cacheKey = `${page}@${W}x${H}`;
  const cached = intrusionCache.get(cacheKey);
  if (cached) return cached;
  const { rig: name, scenes } = PAGES[page];
  const rig = rigs[page];
  const parent = rig.swarm?.parent;
  if (!parent) throw new Error(`${page}: rig has no unit swarm`);
  const span = phoneSpanOf(name, W < 900);
  const world = new Vector3();
  const view = new Vector3();
  const ndc = new Vector3();
  const out = new Map<string, number>();
  for (const [scene, kind] of scenes) {
    const s = stateFor(name, scene);
    for (const part of Object.keys(rig.parts)) applyPose(must(rig.parts[part], "rig part"), { ...rig.base[part], ...(s.parts?.[part] ?? {}) });
    rig.root.updateMatrixWorld(true);
    const f = s.formation ? rig.formations[s.formation] : undefined;
    if (!s.formation || !f) {
      out.set(scene, 0);
      continue;
    }
    const steps = stepsFor(rig.moving[s.formation] ?? { frames: 8, reach: 1 });
    const right = textRight(kind, W);
    let worst = 0;
    for (const drift of DRIFTS) {
      const { camera, cw, ch } = cameraFor(s.cam, W, H, span, drift, s);
      const pxPerUnit = (camera.projectionMatrix.elements[0] * cw) / 2;
      for (const step of steps) {
        for (const u of unitsAt(f, step, s)) {
          if (u.scale < 0.05) continue;
          world.set(u.x, u.y, u.z).applyMatrix4(parent.matrixWorld);
          const depth = -view.copy(world).applyMatrix4(camera.matrixWorldInverse).z;
          if (depth <= 0.1) continue;
          ndc.copy(world).project(camera);
          const sx = (ndc.x * 0.5 + 0.5) * cw;
          const sy = (-ndc.y * 0.5 + 0.5) * ch;
          if (sy < 0 || sy > ch || sx > cw) continue;
          const left = sx - (0.12 * Math.sqrt(3) * u.scale * pxPerUnit) / depth;
          worst = Math.max(worst, right - left);
        }
      }
    }
    out.set(scene, Math.round(worst));
  }
  intrusionCache.set(cacheKey, out);
  return out;
}

const machineCache = new Map<string, Map<string, number>>();

/** Pixels by which the machine's leftmost on-canvas vertex reaches into the chapter text column. */
function machineIntrusions(page: PageName, W: number, H: number): Map<string, number> {
  const cacheKey = `${page}@${W}x${H}`;
  const cached = machineCache.get(cacheKey);
  if (cached) return cached;
  const { rig: name, scenes } = PAGES[page];
  const rig = rigs[page];
  const span = phoneSpanOf(name, W < 900);
  const world = new Vector3();
  const view = new Vector3();
  const ndc = new Vector3();
  const out = new Map<string, number>();
  for (const [scene, kind] of scenes) {
    const s = stateFor(name, scene);
    for (const part of Object.keys(rig.parts)) applyPose(must(rig.parts[part], "rig part"), { ...rig.base[part], ...(s.parts?.[part] ?? {}) });
    rig.root.updateMatrixWorld(true);
    const right = textRight(kind, W);
    let worst = 0;
    for (const drift of DRIFTS) {
      const { camera, cw, ch } = cameraFor(s.cam, W, H, span, drift, s);
      rig.root.traverse((o) => {
        if (!(o instanceof Mesh) || o === rig.swarm || o === rig.shadow) return;
        const position = o.geometry.getAttribute("position");
        if (!position) return;
        for (let i = 0; i < position.count; i++) {
          world.fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld);
          const depth = -view.copy(world).applyMatrix4(camera.matrixWorldInverse).z;
          if (depth <= 0.1) continue;
          ndc.copy(world).project(camera);
          const sx = (ndc.x * 0.5 + 0.5) * cw;
          const sy = (-ndc.y * 0.5 + 0.5) * ch;
          if (sy < 0 || sy > ch || sx > cw) continue;
          worst = Math.max(worst, right - sx);
        }
      });
    }
    out.set(scene, Math.round(worst));
  }
  machineCache.set(cacheKey, out);
  return out;
}

function worstMachine(page: PageName, W: number, H: number, heroes: boolean): { scene: string; px: number } {
  const table = machineIntrusions(page, W, H);
  let worst = { scene: "none", px: Number.NEGATIVE_INFINITY };
  for (const [scene, kind] of PAGES[page].scenes) {
    if ((kind === "hero") !== heroes) continue;
    const px = table.get(scene) ?? 0;
    if (px > worst.px) worst = { scene, px };
  }
  return worst;
}

function worstOf(page: PageName, W: number, H: number, heroes: boolean): { scene: string; px: number } {
  const table = intrusions(page, W, H);
  let worst = { scene: "none", px: 0 };
  for (const [scene, kind] of PAGES[page].scenes) {
    if ((kind === "hero") !== heroes) continue;
    const px = table.get(scene) ?? 0;
    if (px > worst.px || worst.scene === "none") worst = { scene, px };
  }
  return worst;
}

// The stage canvas frame, anchored to the landing engine: the machine and every cube keep FRAME_MARGIN px inside the canvas on
// the left and right, stay below the top readout band (READOUT_BAND px tall over the canvas's rightmost READOUT_WIDTH px), and
// reach no further past the canvas bottom than the landing engine's lowest scene does at that viewport. Sampled over the
// hold-turn drift and every cube keyframe, as the text-column checks are.
const FRAME_MARGIN = 24;
const READOUT_BAND = 92;
const READOUT_WIDTH = 260;
const FRAME_VIEWPORTS: [width: number, height: number][] = [
  [1280, 800],
  [1440, 900],
  [1920, 1080],
  [2560, 1440],
];
// The landing engine's scenes (lib/engine/scenes.ts), the bar the frame is anchored to.
const LANDING_SCENES = ["home-core", "home-about", "home-offers", "home-build", "home-blueprint", "home-cadence", "home-ship", "home-who", "home-shelf", "home-faq-0", "home-faq-1", "home-faq-2", "home-outro"];
type Side = "left" | "right" | "bottom" | "top band";
type FrameMiss = { scene: string; side: Side; margin: number };

/** Each scene's least clearance (px) from every side of the canvas frame, over every drift and cube keyframe. */
function frameClearance(rig: Rig, name: RigName, scenes: readonly string[], W: number, H: number): Map<string, Record<Side, number>> {
  const parent = rig.swarm?.parent;
  if (!parent) throw new Error(`${name}: rig has no unit swarm`);
  const span = phoneSpanOf(name, W < 900);
  const world = new Vector3();
  const view = new Vector3();
  const ndc = new Vector3();
  const out = new Map<string, Record<Side, number>>();
  for (const scene of scenes) {
    const s = stateFor(name, scene);
    for (const part of Object.keys(rig.parts)) applyPose(must(rig.parts[part], "rig part"), { ...rig.base[part], ...(s.parts?.[part] ?? {}) });
    rig.root.updateMatrixWorld(true);
    const f = s.formation ? rig.formations[s.formation] : undefined;
    const steps = s.formation && f ? stepsFor(rig.moving[s.formation] ?? { frames: 8, reach: 1 }) : [];
    const worst: Record<Side, number> = { left: Infinity, right: Infinity, bottom: Infinity, "top band": Infinity };
    for (const drift of DRIFTS) {
      const { camera, cw, ch } = cameraFor(s.cam, W, H, span, drift, s);
      const pxPerUnit = (camera.projectionMatrix.elements[0] * cw) / 2;
      const add = (half: number) => {
        const depth = -view.copy(world).applyMatrix4(camera.matrixWorldInverse).z;
        if (depth <= 0.1) return;
        ndc.copy(world).project(camera);
        const r = (half * pxPerUnit) / depth;
        const sx = (ndc.x * 0.5 + 0.5) * cw;
        const sy = (-ndc.y * 0.5 + 0.5) * ch;
        worst.left = Math.min(worst.left, sx - r);
        worst.right = Math.min(worst.right, cw - (sx + r));
        worst.bottom = Math.min(worst.bottom, ch - (sy + r));
        // Only what reaches into the readout's columns counts against the band.
        if (sx + r > cw - READOUT_WIDTH) worst["top band"] = Math.min(worst["top band"], sy - r - READOUT_BAND);
      };
      rig.root.traverse((o) => {
        if (!(o instanceof Mesh) || o === rig.swarm || o === rig.shadow) return;
        const scale = o.getWorldScale(new Vector3());
        if (scale.x < 1e-3 && scale.y < 1e-3 && scale.z < 1e-3) return;
        const position = o.geometry.getAttribute("position");
        if (!position) return;
        for (let i = 0; i < position.count; i++) {
          world.fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld);
          add(0);
        }
      });
      for (const step of steps) {
        for (const u of unitsAt(must(f, "formation"), step, s)) {
          if (u.scale < 0.05) continue;
          world.set(u.x, u.y, u.z).applyMatrix4(parent.matrixWorld);
          add(0.12 * Math.sqrt(3) * u.scale);
        }
      }
    }
    out.set(scene, worst);
  }
  return out;
}

const landingBottomCache = new Map<string, number>();

/** The landing engine's lowest reach (px of clearance above the canvas bottom, negative past it) at a viewport. */
function landingBottom(W: number, H: number): number {
  const key = `${W}x${H}`;
  const hit = landingBottomCache.get(key);
  if (hit !== undefined) return hit;
  const bottom = Math.min(...[...frameClearance(landing, "engine", LANDING_SCENES, W, H).values()].map((worst) => worst.bottom));
  landingBottomCache.set(key, bottom);
  return bottom;
}

/** Every side of every scene that comes closer to the canvas frame than the frame allows, with its clearance (px). */
function frameMisses(rig: Rig, name: RigName, scenes: readonly string[], W: number, H: number): FrameMiss[] {
  const needs: Record<Side, number> = { left: FRAME_MARGIN, right: FRAME_MARGIN, bottom: landingBottom(W, H), "top band": 0 };
  const misses: FrameMiss[] = [];
  for (const [scene, worst] of frameClearance(rig, name, scenes, W, H)) {
    for (const side of Object.keys(needs) as Side[]) if (worst[side] < needs[side]) misses.push({ scene, side, margin: Math.round(worst[side]) });
  }
  return misses;
}

describe("news stage states", () => {
  it.each(["wire", "paper", "catalogue"] as const)("%s: every scene key has its own state instead of the hero fallback", (page) => {
    const { rig, scenes } = PAGES[page];
    const hero = stateFor(rig, "hero");
    for (const [scene] of scenes) {
      if (scene !== "hero") expect(stateFor(rig, scene), `${page} ${scene} fell back to hero`).not.toBe(hero);
    }
  });

  it("paper desk heroes differ from the plain hero by their tab pose", () => {
    const hero = stateFor("paper", "hero");
    for (const desk of DESKS) {
      const state = stateFor("paper", `hero.${desk}`);
      expect(state.parts, `hero.${desk}`).not.toEqual(hero.parts);
      expect(state.parts?.[`tab-${desk}`], `hero.${desk} tab`).toBeDefined();
    }
  });

  it("wire desk scenes differ from the plain latest scene", () => {
    const latest = stateFor("wire", "latest");
    for (const desk of DESKS) expect(stateFor("wire", `latest.${desk}`), `latest.${desk}`).not.toEqual(latest);
  });
});

// The phone camera zooms with phoneSpan where a rig has one, else span, else 1 (lib/motion/spine.ts). The landing engine has
// neither, so its phone span is 1; news and case-study rigs must resolve to that same span on a phone.
describe("phone zoom matches the landing engine", () => {
  it.each(["wire", "paper", "lens", "casestudy"] as const)("%s uses the landing engine's phone span", (name) => {
    expect(phoneSpanOf(name, true)).toBe(phoneSpanOf("engine", true));
  });
});

describe("news stage motion family", () => {
  describe.each(["wire", "paper", "catalogue"] as const)("%s", (page) => {
    const rig = rigs[page];
    const { rig: name, scenes } = PAGES[page];
    const heroFormation = stateFor(name, "hero").formation;
    const used = scenes.map(([scene]) => ({ scene, state: stateFor(name, scene) }));

    it("orbits on the hero with the landing timing at full scale", () => {
      expect(heroFormation).toBeDefined();
      const formation = heroFormation ?? "";
      expect(rig.moving[formation], `${formation} timing`).toEqual(LANDING_ORBIT);
      const f = must(rig.formations[formation], "formation");
      expect(f).toBeDefined();
      const hero = stateFor(name, "hero");
      for (const step of stepsFor(must(rig.moving[formation], `${formation} timing`))) {
        for (const u of unitsAt(f, step, hero)) expect(u.scale, `${formation} step ${step}`).toBe(1);
      }
    });

    it("moves every body formation through a full landing cycle at full scale", () => {
      for (const { scene, state } of used) {
        if (!state.formation || state.formation === heroFormation) continue;
        const f = must(rig.formations[state.formation], "body formation");
        expect(f, `${scene} → ${state.formation}`).toBeDefined();
        expect(rig.moving[state.formation], `${scene} → ${state.formation}`).toEqual(LANDING_BODY);
        for (const step of stepsFor(must(rig.moving[state.formation], `${scene} timing`))) {
          unitsAt(f, step, state).forEach((u, n) => expect(u.scale, `${scene} → ${state.formation} unit ${n} step ${step}`).toBe(1));
        }
      }
    });

    it("turns units at most 45 degrees per keyframe and keeps them inside the ping reach", () => {
      rig.shadow.geometry.computeBoundingSphere();
      const floor = rig.shadow.geometry.boundingSphere?.radius;
      expect(floor).toBeDefined();
      const reach = (floor ?? 0) * 1.25;
      for (const { scene, state } of used) {
        const f = state.formation ? rig.formations[state.formation] : undefined;
        if (!state.formation || !f) continue;
        let prev: Required<Unit>[] | null = null;
        for (const step of stepsFor(rig.moving[state.formation] ?? BODY_MOVE)) {
          const units = unitsAt(f, step, state);
          units.forEach((u, n) => {
            const label = `${scene} → ${state.formation} unit ${n} step ${step.toFixed(3)}`;
            expect(Math.hypot(u.x, u.z), `${label} radius vs ping reach ${reach.toFixed(2)}`).toBeLessThanOrEqual(reach);
            if (prev) expect(Math.abs(u.rotateY - must(prev[n], "previous unit").rotateY), `${label} yaw per keyframe`).toBeLessThanOrEqual(45);
          });
          prev = units;
        }
      }
    });
  });
});

describe("news stage text overlap", () => {
  const PAIRS = [
    ["wire", "library"],
    ["paper", "book"],
    ["catalogue", "library"],
  ] as const;

  describe.each(VIEWPORTS.filter(([W]) => W >= 1280))("at %ix%i", (W, H) => {
    it.each(["wire", "paper", "catalogue"] as const)("%s chapters keep clear of the text column", (page) => {
      const table = intrusions(page, W, H);
      const offenders = PAGES[page].scenes.filter(([scene, kind]) => kind !== "hero" && (table.get(scene) ?? 0) > 0).map(([scene]) => `${scene}:${table.get(scene)}px`);
      expect(offenders, `${page} at ${W}x${H}: ${offenders.join(" ")}`).toEqual([]);
    });

    it.each(["wire", "paper", "catalogue"] as const)("%s machine stays clear of the text column", (page) => {
      const table = machineIntrusions(page, W, H);
      const offenders = PAGES[page].scenes.filter(([scene, kind]) => kind !== "hero" && (table.get(scene) ?? 0) > 0).map(([scene]) => `${scene}:${table.get(scene)}px`);
      expect(offenders, `${page} machine at ${W}x${H}: ${offenders.join(" ")}`).toEqual([]);
    });

    it.each([["wire", "library"], ["paper", "book"], ["catalogue", "library"]] as const)("%s machine intrudes no more than the %s machine", (page, reference) => {
      const ours = worstMachine(page, W, H, true);
      const theirs = worstMachine(reference, W, H, true);
      expect(ours.px, `${page} ${ours.scene} ${ours.px}px vs ${reference} ${theirs.scene} ${theirs.px}px at ${W}x${H}`).toBeLessThanOrEqual(theirs.px);
    });

    it.each(PAIRS)("%s hero intrudes no more than the %s hero", (page, reference) => {
      const ours = worstOf(page, W, H, true);
      const theirs = worstOf(reference, W, H, true);
      expect(ours.px, `${page} ${ours.scene} ${ours.px}px vs ${reference} ${theirs.scene} ${theirs.px}px at ${W}x${H}`).toBeLessThanOrEqual(theirs.px);
    });
  });

  describe.each(VIEWPORTS.filter(([W]) => W === 1024))("at %ix%i", (W, H) => {
    it.each(PAIRS)("%s chapters intrude no more than %s chapters", (page, reference) => {
      const ours = worstOf(page, W, H, false);
      const theirs = worstOf(reference, W, H, false);
      expect(ours.px, `${page} ${ours.scene} ${ours.px}px vs ${reference} ${theirs.scene} ${theirs.px}px at ${W}x${H}`).toBeLessThanOrEqual(theirs.px);
    });

    it.each(PAIRS)("%s hero intrudes no more than the %s hero", (page, reference) => {
      const ours = worstOf(page, W, H, true);
      const theirs = worstOf(reference, W, H, true);
      expect(ours.px, `${page} ${ours.scene} ${ours.px}px vs ${reference} ${theirs.scene} ${theirs.px}px at ${W}x${H}`).toBeLessThanOrEqual(theirs.px);
    });
  });
});

// Hero copy lines as e2e/hero-clearance.spec.ts measures them: every text line and link of the hero chapter on the e2e build
// (fixtures e2e/fixtures/news) after the fonts and the headline reveal settle, on /news, on /news/e2e-lead-story and on that
// article with the worst-wrap title. Each line is [top, bottom, right] in canvas px; the copy starts at the page gutter,
// left of the canvas, so a line reaches from there. As in the e2e, the stage takes the state's own camera with no narrow
// zoom, the cubes bob a tenth of a unit, and a cube keeps 6px off every line.
type CopyLine = [top: number, bottom: number, right: number];
const HERO_COPY: Record<"news" | "article" | "article-worst-title", Record<string, CopyLine[]>> = JSON.parse(
  readFileSync(fileURLToPath(new URL("./news-hero-copy.json", import.meta.url)), "utf8"),
);
const COPY_MARGIN = 6;

/** Every cube of `scene` that crosses a hero copy line at any drift and keyframe, with its worst overlap (px). */
function heroCopyCrossings(page: "wire" | "paper", scene: string, lines: readonly CopyLine[], W: number, H: number): string[] {
  const rig = rigs[page];
  const parent = rig.swarm?.parent;
  if (!parent) throw new Error(`${page}: rig has no unit swarm`);
  const s = stateFor(page, scene);
  const f = must(rig.formations[s.formation ?? ""], `${page} ${scene} formation`);
  const worst = new Map<string, number>();
  const world = new Vector3();
  const view = new Vector3();
  const ndc = new Vector3();
  for (const drift of DRIFTS) {
    const { camera, cw, ch } = cameraFor(s.cam, W, H, 0, drift);
    const pxPerUnit = (camera.projectionMatrix.elements[0] * cw) / 2;
    for (const step of stepsFor(rig.moving[s.formation ?? ""] ?? { frames: 8, reach: 1 })) {
      unitsAt(f, step, s).forEach((u, n) => {
        if (u.scale < 0.05) return;
        for (const bob of [-0.1, 0, 0.1]) {
          world.set(u.x, u.y + bob, u.z).applyMatrix4(parent.matrixWorld);
          const depth = -view.copy(world).applyMatrix4(camera.matrixWorldInverse).z;
          if (depth <= 0.1) continue;
          ndc.copy(world).project(camera);
          const x = (ndc.x * 0.5 + 0.5) * cw;
          const y = (-ndc.y * 0.5 + 0.5) * ch;
          const half = (0.12 * Math.sqrt(3) * u.scale * pxPerUnit) / depth;
          for (const [top, bottom, right] of lines) {
            const vy = Math.min(y + half, bottom + COPY_MARGIN) - Math.max(y - half, top - COPY_MARGIN);
            const vx = right + COPY_MARGIN - (x - half);
            if (vy <= 0 || vx <= 0) continue;
            const key = `unit ${n} / line ${top}-${bottom}`;
            worst.set(key, Math.max(worst.get(key) ?? 0, Math.min(vx, vy)));
          }
        }
      });
    }
  }
  return [...worst].map(([key, px]) => `${scene} ${key} by ${px.toFixed(1)}px`);
}

describe("hero copy", () => {
  const CASES = [
    ["wire", "news", ["hero"]],
    ["paper", "article", ["hero", ...DESKS.map((desk) => `hero.${desk}`)]],
    ["paper", "article-worst-title", ["hero", ...DESKS.map((desk) => `hero.${desk}`)]],
  ] as const;

  describe.each(VIEWPORTS)("at %ix%i", (W, H) => {
    it.each(CASES)("%s hero cubes keep clear of the %s copy", (page, copy, scenes) => {
      const lines = must(HERO_COPY[copy][`${W}x${H}`], `${copy} copy at ${W}x${H}`);
      expect(scenes.flatMap((scene) => heroCopyCrossings(page, scene, lines, W, H))).toEqual([]);
    });
  });
});

// Blog and guide cards are opaque, but the stage between them should not hide behind the next card either. Their objects
// grew to the landing engine's size (casestudy-stage-geometry.test.ts); on the laptop sizes from 1366 up they still keep
// clear of the chapter text, beat views included. A faq chapter's answers span half the viewport, wider than any object
// clears; the paper-against-book comparison above bounds it.
describe("blog and guide stage text overlap", () => {
  describe.each(VIEWPORTS.filter(([W]) => W >= 1366))("at %ix%i", (W, H) => {
    it.each(["library", "book", "lighthouse", "astrolabe"] as const)("%s chapters keep clear of the text column", (page) => {
      const cubes = intrusions(page, W, H);
      const machine = machineIntrusions(page, W, H);
      const offenders = PAGES[page].scenes
        .filter(([scene, kind]) => kind !== "hero" && kind !== "faq" && ((cubes.get(scene) ?? 0) > 0 || (machine.get(scene) ?? 0) > 0))
        .map(([scene]) => `${scene}:${cubes.get(scene)}/${machine.get(scene)}px`);
      expect(offenders, `${page} at ${W}x${H}`).toEqual([]);
    });
  });
});

describe("content stage frame", () => {
  describe.each(FRAME_VIEWPORTS)("at %ix%i", (W, H) => {
    it("holds the landing engine, the bar the frame is anchored to", () => {
      const misses = frameMisses(landing, "engine", LANDING_SCENES, W, H).map(({ scene, side, margin }) => `${scene} ${side} ${margin}px`);
      expect(misses.join("\n"), `landing at ${W}x${H}`).toBe("");
    });

    it.each(["library", "wire", "catalogue", "book", "paper"] as const)("%s keeps the machine and cubes inside the frame the landing engine keeps", (page) => {
      const misses = frameMisses(rigs[page], PAGES[page].rig, PAGES[page].scenes.map(([scene]) => scene), W, H).map(({ scene, side, margin }) => `${scene} ${side} ${margin}px`);
      expect(misses.join("\n"), `${page} at ${W}x${H} (bottom limit ${Math.round(landingBottom(W, H))}px)`).toBe("");
    });
  });
});

describe("blog motion parity", () => {
  // The landing engine and the news rigs draw their cubes at full size; blog and guide rigs match them.
  it.each(["library", "book", "lighthouse", "astrolabe"] as const)("draws every %s formation at the landing cube size", (page) => {
    const rig = rigs[page];
    for (const [formation, f] of Object.entries(rig.formations)) {
      const state = PAGES[page].scenes.map(([scene]) => stateFor(page, scene)).find((s) => s.formation === formation) ?? stateFor(page, "hero");
      for (const step of stepsFor(rig.moving[formation] ?? BODY_MOVE)) {
        unitsAt(f, step, state).forEach((u, n) => expect(u.scale, `${formation} unit ${n} step ${step}`).toBe(1));
      }
    }
  });

  it("keeps the book and library on the shared orbit and body timings", () => {
    expect(rigs.book.moving["book:orbit"]).toEqual(ORBIT_MOVE);
    expect(rigs.book.moving["book:rise"]).toEqual(BODY_MOVE);
    expect(rigs.book.moving["book:spiral"]).toEqual(BODY_MOVE);
    expect(rigs.library.moving["library:orbit"]).toEqual(ORBIT_MOVE);
    expect(rigs.library.moving["library:feature"]).toEqual(BODY_MOVE);
    expect(rigs.library.moving["library:spiral"]).toEqual(BODY_MOVE);
  });
});

describe("rig surfaces", () => {
  // The ping rests on the deck's top face in world space. The engine part is scaled,
  // so the deck top is measured from the built geometry rather than read from a constant.
  const deckTop = (rig: Rig) => {
    rig.root.updateMatrixWorld(true);
    return new Box3().setFromObject(must(rig.parts.base, "base part")).max.y;
  };
  it("rests news units on their decks and blog and catalogue units on the landing deck", () => {
    expect(rigs.wire.surface).toBeCloseTo(deckTop(rigs.wire), 6);
    expect(rigs.paper.surface).toBeCloseTo(deckTop(rigs.paper), 6);
    for (const page of ["book", "library", "catalogue"] as const) expect(rigs[page].surface, page).toBeCloseTo(landing.surface, 6);
  });
  it("keeps the ping frame untransformed, so surface is read in the same frame live.ts draws in", () => {
    for (const page of ["wire", "paper"] as const) {
      const root = rigs[page].root;
      expect(root.position.toArray(), `${page} root position`).toEqual([0, 0, 0]);
      expect(root.scale.toArray(), `${page} root scale`).toEqual([1, 1, 1]);
      expect(root.rotation.toArray(), `${page} root rotation`).toEqual([0, 0, 0, "XYZ"]);
    }
  });
});
