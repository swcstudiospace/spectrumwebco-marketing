import { afterAll, describe, expect, it, vi } from "vitest";
import { Box3, Group, Mesh, PerspectiveCamera, Vector3 } from "three";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { buildBookRig } from "@/lib/rigs/book";
import { buildCatalogueRig } from "@/lib/rigs/catalogue";
import { applyPose, BODY_MOVE, ORBIT_MOVE, rad, type Formation, type Rig } from "@/lib/rigs/kit";
import { buildLibraryRig } from "@/lib/rigs/library";
import { phoneSpanOf } from "@/lib/rigs/meta";
import { buildPaperRig } from "@/lib/rigs/paper";
import { stateFor } from "@/lib/rigs/states/index";
import { listingWindowScene } from "@/lib/rigs/states/listing-windows";
import type { Cam, RigName, RigState, Unit } from "@/lib/rigs/types";
import { buildWireRig } from "@/lib/rigs/wire";
import { must } from "@/lib/must";

// The kit's shadow texture draws on a canvas; a 2D stub is enough for geometry.
vi.stubGlobal("document", {
  createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }),
});

type Kind = "hero" | "wide" | "normal" | "faq";
type Scene = [key: string, kind: Kind];
type PageName = "library" | "book" | "wire" | "paper" | "catalogue";
type Move = { frames: number; reach: number };

const PAGES: Record<PageName, { rig: RigName; scenes: Scene[] }> = {
  library: { rig: "library", scenes: [["hero", "hero"], ["latest", "normal"], ["archive", "normal"], ["topics", "normal"], ["follow", "normal"]] },
  book: { rig: "book", scenes: [["hero", "hero"], ["intro", "wide"], ...Array.from({ length: 9 }, (_, k): Scene => [`s${k}`, "wide"]), ["s9", "faq"], ["end", "normal"]] },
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
    scenes: [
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
    ],
  },
  catalogue: {
    rig: "catalogue",
    scenes: [
      ["hero", "hero"],
      ["catalogue", "wide"],
      ["contact", "normal"],
    ],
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
};
for (const rig of Object.values(rigs)) rig.root.updateMatrixWorld(true);

afterAll(() => {
  for (const rig of Object.values(rigs)) rig.dispose();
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
    expect(phoneSpanOf(name, true)).toBe(1);
  });
  it("engine's phone span is 1", () => {
    expect(phoneSpanOf("engine", true)).toBe(1);
  });
  it.each([
    ["wire", 1.15],
    ["paper", 1.2],
    ["lens", 1.2],
    ["casestudy", 0.2],
  ] as const)("%s keeps its own span on desktop", (name, span) => {
    expect(phoneSpanOf(name, false)).toBe(span);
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
      expect(rig.moving[formation]).toEqual({ frames: 4, reach: 1 });
      const f = must(rig.formations[formation], "formation");
      expect(f).toBeDefined();
      const hero = stateFor(name, "hero");
      for (const step of stepsFor({ frames: 4, reach: 1 })) {
        for (const u of unitsAt(f, step, hero)) expect(u.scale, `${formation} step ${step}`).toBe(1);
      }
    });

    it("moves every body formation through a full landing cycle at landing cube scale", () => {
      for (const { scene, state } of used) {
        if (!state.formation || state.formation === heroFormation) continue;
        expect(rig.moving[state.formation], `${scene} → ${state.formation}`).toEqual({ frames: 16, reach: 0.96 });
        const f = must(rig.formations[state.formation], "body formation");
        expect(f, `${scene} → ${state.formation}`).toBeDefined();
        for (const step of stepsFor({ frames: 16, reach: 0.96 })) {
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

describe("blog motion parity", () => {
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
  it("rests news units on their decks and blog and catalogue units on the floor", () => {
    expect(rigs.wire.surface).toBeCloseTo(deckTop(rigs.wire), 6);
    expect(rigs.paper.surface).toBeCloseTo(deckTop(rigs.paper), 6);
    expect(rigs.book.surface).toBe(0);
    expect(rigs.library.surface).toBe(0);
    expect(rigs.catalogue.surface).toBe(0);
  });
});
