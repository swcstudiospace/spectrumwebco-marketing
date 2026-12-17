import { afterAll, describe, expect, it, vi } from "vitest";
import { Group, Mesh, PerspectiveCamera, Vector3 } from "three";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { buildEngineRig } from "@/lib/rigs/engine";
import { applyPose, BODY_MOVE, ORBIT_MOVE, rad, type Formation, type Rig } from "@/lib/rigs/kit";
import { buildReactorRig } from "@/lib/rigs/reactor";
import { stateFor } from "@/lib/rigs/states/index";
import { engineState } from "@/lib/rigs/states/engine";
import { coreStates } from "@/lib/rigs/states/core";
import { buildCoreRig } from "@/lib/rigs/core";
import type { Cam, RigState, Unit } from "@/lib/rigs/types";
import { must } from "@/lib/must";

// The kit's shadow texture draws on a canvas; a 2D stub is enough for geometry.
vi.stubGlobal("document", {
  createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }),
});

type Kind = "hero" | "wide" | "faq";
type Scene = [key: string, kind: Kind];

// The tool page's chapters in order (app/tools/[slug]/page.tsx): hero, about, the four sections, who, faq, get, next.
const SCENES: Scene[] = [
  ["hero", "hero"],
  ["about", "wide"],
  ...Array.from({ length: 4 }, (_, k): Scene => [`s${k}`, "wide"]),
  ["who", "wide"],
  ["faq", "faq"],
  ["get", "wide"],
  ["next", "wide"],
];
const VIEWPORTS: [width: number, height: number][] = [
  [1920, 1080],
  [1440, 900],
  [1366, 768],
  [1280, 800],
  [1024, 768],
];
const DRIFTS = [0, 4, 8, 12];
// The core rig resolves to the landing engine's span (1) until its rigMeta entry lands with the page
// integration, so its cameras here take span 1 — the same resolution phoneSpanOf gives an unlisted rig.
const CORE_SPAN = 1;

const core = buildCoreRig();
const reactor = buildReactorRig();
const landing = buildEngineRig();
for (const rig of [core, reactor, landing]) rig.root.updateMatrixWorld(true);

afterAll(() => {
  core.dispose();
  reactor.dispose();
  landing.dispose();
  vi.unstubAllGlobals();
});

function stateOf(rig: Rig, scene: string): RigState {
  if (rig === core) return must(coreStates[scene], `core ${scene} state`);
  if (rig === landing) return engineState(scene);
  return stateFor("reactor", scene);
}

function stepsFor(move: { frames: number; reach: number }): number[] {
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
  const width = { hero: 700, wide: 560, faq: Math.min(700, W * 0.5) }[kind];
  return gutter + Math.min(width, W - 2 * gutter) - W * 0.34;
}

// Mirrors lib/motion/spine.ts + lib/engine/viewport.ts: the canvas fills 66% of the width from 34%, H - 64 tall.
function cameraFor(cam: Cam, W: number, H: number, span: number, drift: number, fit: { narrowScale?: number; phoneScale?: number; phoneLift?: number } = {}) {
  const cw = W * 0.66;
  const ch = H - 64;
  const aspect = cw / ch;
  const narrow = aspect < 1.05;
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

function applyState(rig: Rig, s: RigState): void {
  for (const part of Object.keys(rig.parts)) applyPose(must(rig.parts[part], "rig part"), { ...rig.base[part], ...(s.parts?.[part] ?? {}) });
  rig.root.updateMatrixWorld(true);
}

/** Pixels by which the leftmost on-canvas unit of each scene reaches into the chapter text column. */
function unitIntrusions(rig: Rig, span: number, W: number, H: number): Map<string, number> {
  const parent = rig.swarm?.parent;
  if (!parent) throw new Error("rig has no unit swarm");
  const world = new Vector3();
  const view = new Vector3();
  const ndc = new Vector3();
  const out = new Map<string, number>();
  for (const [scene, kind] of SCENES) {
    const s = stateOf(rig, scene);
    applyState(rig, s);
    const f = s.formation ? rig.formations[s.formation] : undefined;
    if (!s.formation || !f) throw new Error(`${scene} has no formation`);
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
  return out;
}

/** Pixels by which the machine's leftmost on-canvas vertex of each scene reaches into the chapter text column. */
function machineIntrusions(rig: Rig, span: number, W: number, H: number): Map<string, number> {
  const world = new Vector3();
  const view = new Vector3();
  const ndc = new Vector3();
  const out = new Map<string, number>();
  for (const [scene, kind] of SCENES) {
    const s = stateOf(rig, scene);
    applyState(rig, s);
    const right = textRight(kind, W);
    let worst = 0;
    for (const drift of DRIFTS) {
      const { camera, cw, ch } = cameraFor(s.cam, W, H, span, drift, s);
      rig.root.traverse((o) => {
        if (!(o instanceof Mesh) || o === rig.swarm || o === rig.shadow) return;
        const scale = o.getWorldScale(new Vector3());
        if (scale.x < 1e-3 && scale.y < 1e-3 && scale.z < 1e-3) return;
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
  return out;
}

function worstChapter(table: Map<string, number>): { scene: string; px: number } {
  let worst = { scene: "none", px: 0 };
  for (const [scene, kind] of SCENES) {
    const px = table.get(scene) ?? 0;
    if (kind !== "hero" && px > worst.px) worst = { scene, px };
  }
  return worst;
}

// The stage canvas frame, anchored to the landing engine (news-stage-geometry.test.ts "content stage frame"):
// FRAME_MARGIN px inside the canvas on the left and right, below the top readout band, and no further past
// the canvas bottom than the landing engine's lowest scene at that viewport.
const FRAME_MARGIN = 24;
const READOUT_BAND = 92;
const READOUT_WIDTH = 260;
const FRAME_VIEWPORTS: [width: number, height: number][] = [
  [1280, 800],
  [1440, 900],
  [1920, 1080],
  [2560, 1440],
];
const LANDING_SCENES = ["home-core", "home-about", "home-offers", "home-build", "home-blueprint", "home-cadence", "home-ship", "home-who", "home-shelf", "home-faq-0", "home-faq-1", "home-faq-2", "home-outro"];
type Side = "left" | "right" | "bottom" | "top band";
type FrameMiss = { scene: string; side: Side; margin: number };

/** Each scene's least clearance (px) from every side of the canvas frame, over every drift and cube keyframe. */
function frameClearance(rig: Rig, scenes: readonly string[], span: number, W: number, H: number): Map<string, Record<Side, number>> {
  const parent = rig.swarm?.parent;
  if (!parent) throw new Error("rig has no unit swarm");
  const world = new Vector3();
  const view = new Vector3();
  const ndc = new Vector3();
  const out = new Map<string, Record<Side, number>>();
  for (const scene of scenes) {
    const s = stateOf(rig, scene);
    applyState(rig, s);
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
  const bottom = Math.min(...[...frameClearance(landing, LANDING_SCENES, 1, W, H).values()].map((worst) => worst.bottom));
  landingBottomCache.set(key, bottom);
  return bottom;
}

/** Every side of every scene that comes closer to the canvas frame than the frame allows, with its clearance (px). */
function frameMisses(rig: Rig, scenes: readonly string[], span: number, W: number, H: number): FrameMiss[] {
  const needs: Record<Side, number> = { left: FRAME_MARGIN, right: FRAME_MARGIN, bottom: landingBottom(W, H), "top band": 0 };
  const misses: FrameMiss[] = [];
  for (const [scene, worst] of frameClearance(rig, scenes, span, W, H)) {
    for (const side of Object.keys(needs) as Side[]) if (worst[side] < needs[side]) misses.push({ scene, side, margin: Math.round(worst[side]) });
  }
  return misses;
}

describe("core stage states", () => {
  it("has a scene per tool-page chapter, each its own state", () => {
    expect(Object.keys(coreStates).sort()).toEqual(SCENES.map(([scene]) => scene).sort());
  });

  // A pose on a missing part, a spin without a spinner or a label without an anchor is silently dropped by the spine.
  it("only poses, spins and labels what the rig builds", () => {
    for (const [scene, state] of Object.entries(coreStates)) {
      for (const part of Object.keys(state.parts ?? {})) expect(core.parts[part], `${scene} part ${part}`).toBeDefined();
      for (const spinner of Object.keys(state.spin ?? {})) expect(core.spinners[spinner], `${scene} spinner ${spinner}`).toBeDefined();
      for (const label of state.labels ?? []) expect(core.anchors[label], `${scene} label ${label}`).toBeDefined();
      expect(core.formations[state.formation ?? ""], `${scene} formation ${state.formation}`).toBeDefined();
      expect(core.moving[state.formation ?? ""], `${scene} moving ${state.formation}`).toBeDefined();
    }
  });
});

describe("core stage motion parity", () => {
  const heroFormation = coreStates.hero?.formation;

  it("orbits on the hero with the shared orbit timing", () => {
    expect(heroFormation).toBeDefined();
    expect(core.moving[heroFormation ?? ""]).toEqual(ORBIT_MOVE);
  });

  it("moves every body formation through the shared body cycle at full cube scale", () => {
    for (const [scene] of SCENES) {
      const s = must(coreStates[scene], `${scene} state`);
      if (!s.formation || s.formation === heroFormation) continue;
      expect(core.moving[s.formation], `${scene} → ${s.formation}`).toEqual(BODY_MOVE);
      const f = must(core.formations[s.formation], "body formation");
      for (const step of stepsFor(BODY_MOVE)) {
        unitsAt(f, step, s).forEach((u, n) => expect(u.scale, `${scene} → ${s.formation} unit ${n} step ${step}`).toBe(1));
      }
    }
  });

  it("turns units at most 45 degrees per keyframe and keeps them inside the ping reach", () => {
    core.shadow.geometry.computeBoundingSphere();
    const floor = core.shadow.geometry.boundingSphere?.radius;
    expect(floor).toBeDefined();
    const reach = (floor ?? 0) * 1.25;
    for (const [scene] of SCENES) {
      const s = must(coreStates[scene], `${scene} state`);
      const f = s.formation ? core.formations[s.formation] : undefined;
      if (!s.formation || !f) continue;
      let prev: Required<Unit>[] | null = null;
      for (const step of stepsFor(core.moving[s.formation] ?? BODY_MOVE)) {
        const units = unitsAt(f, step, s);
        units.forEach((u, n) => {
          const label = `${scene} → ${s.formation} unit ${n} step ${step.toFixed(3)}`;
          expect(Math.hypot(u.x, u.z), `${label} radius vs ping reach ${reach.toFixed(2)}`).toBeLessThanOrEqual(reach);
          if (prev) expect(Math.abs(u.rotateY - must(prev[n], "previous unit").rotateY), `${label} yaw per keyframe`).toBeLessThanOrEqual(45);
        });
        prev = units;
      }
    }
  });

  it("rests its surface on the landing deck, like the blog rigs", () => {
    expect(core.surface).toBeCloseTo(landing.surface, 6);
  });
});

describe("core registry and phase pointer clearance", () => {
  it("keeps every registry cube clear of the hub drum", () => {
    const f = must(core.formations["core:registry"], "core:registry formation");
    const s = must(coreStates.s2, "s2 state");
    // The hub's outermost face at the registry height is its ports at radius 2.21; a cube's
    // inward face sits 0.12 (half its 0.24 side) inside its centre.
    for (const step of stepsFor(BODY_MOVE)) {
      for (const u of unitsAt(f, step, s)) {
        expect(Math.hypot(u.x, u.z) - 0.12, `registry unit radius at step ${step}`).toBeGreaterThan(2.21);
      }
    }
  });

  it("keeps phase-loop cubes below the phase pointer at the front bearing", () => {
    const s = must(coreStates.about, "about state");
    applyState(core, s);
    const hub = must(core.parts.hub, "hub part");
    let pointerBottom = Infinity;
    let found = 0;
    hub.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      const params = (o.geometry as { parameters?: { width?: number; height?: number } }).parameters;
      if (params?.width !== 0.12 || params?.height !== 0.34) return;
      found++;
      pointerBottom = o.getWorldPosition(new Vector3()).y - params.height / 2;
    });
    expect(found, "phase pointer mesh").toBe(1);
    const f = must(core.formations["core:loop"], "core:loop formation");
    let checked = 0;
    for (const step of stepsFor(must(core.moving["core:loop"], "core:loop moving"))) {
      for (const u of unitsAt(f, step, s)) {
        const bearing = Math.atan2(u.x, u.z);
        const wrapped = Math.atan2(Math.sin(bearing), Math.cos(bearing));
        if (Math.abs(wrapped) > 0.15) continue;
        checked++;
        expect(u.y + 0.12, `loop cube top near the front at step ${step}`).toBeLessThan(pointerBottom);
      }
    }
    expect(checked, "cubes passing the pointer").toBeGreaterThan(0);
  });
});

describe("core stage text overlap", () => {
  describe.each(VIEWPORTS.filter(([W]) => W >= 1280))("at %ix%i", (W, H) => {
    it("chapters keep clear of the text column", () => {
      const worst = worstChapter(unitIntrusions(core, CORE_SPAN, W, H));
      expect(worst.px, `core ${worst.scene} reaches ${worst.px}px into the text at ${W}x${H}`).toBe(0);
    });

    it("hero cubes intrude no more than the reactor hero's", () => {
      const ours = unitIntrusions(core, CORE_SPAN, W, H).get("hero") ?? 0;
      const theirs = unitIntrusions(reactor, 1.1, W, H).get("hero") ?? 0;
      expect(ours, `core hero ${ours}px vs reactor hero ${theirs}px at ${W}x${H}`).toBeLessThanOrEqual(theirs);
    });

    it("machine chapters intrude no more than the reactor's", () => {
      const ours = worstChapter(machineIntrusions(core, CORE_SPAN, W, H));
      const theirs = worstChapter(machineIntrusions(reactor, 1.1, W, H));
      expect(ours.px, `core ${ours.scene} ${ours.px}px vs reactor ${theirs.scene} ${theirs.px}px at ${W}x${H}`).toBeLessThanOrEqual(theirs.px);
    });

    it("machine hero intrudes no more than the reactor hero's machine", () => {
      const ours = machineIntrusions(core, CORE_SPAN, W, H).get("hero") ?? 0;
      const theirs = machineIntrusions(reactor, 1.1, W, H).get("hero") ?? 0;
      expect(ours, `core hero machine ${ours}px vs reactor ${theirs}px at ${W}x${H}`).toBeLessThanOrEqual(theirs);
    });
  });

  describe.each(VIEWPORTS.filter(([W]) => W === 1024))("at %ix%i", (W, H) => {
    it("chapters intrude no more than reactor chapters", () => {
      const ours = worstChapter(unitIntrusions(core, CORE_SPAN, W, H));
      const theirs = worstChapter(unitIntrusions(reactor, 1.1, W, H));
      expect(ours.px, `core ${ours.scene} ${ours.px}px vs reactor ${theirs.scene} ${theirs.px}px at ${W}x${H}`).toBeLessThanOrEqual(theirs.px);
    });

    it("hero intrudes no more than the reactor hero", () => {
      const ours = unitIntrusions(core, CORE_SPAN, W, H).get("hero") ?? 0;
      const theirs = unitIntrusions(reactor, 1.1, W, H).get("hero") ?? 0;
      expect(ours, `core hero ${ours}px vs reactor hero ${theirs}px at ${W}x${H}`).toBeLessThanOrEqual(theirs);
    });
  });
});

describe("core content stage frame", () => {
  describe.each(FRAME_VIEWPORTS)("at %ix%i", (W, H) => {
    it("holds the landing engine, the bar the frame is anchored to", () => {
      const misses = frameMisses(landing, LANDING_SCENES, 1, W, H).map(({ scene, side, margin }) => `${scene} ${side} ${margin}px`);
      expect(misses.join("\n"), `landing at ${W}x${H}`).toBe("");
    });

    it("keeps the machine and cubes inside the frame the landing engine keeps", () => {
      const misses = frameMisses(
        core,
        SCENES.map(([scene]) => scene),
        CORE_SPAN,
        W,
        H,
      ).map(({ scene, side, margin }) => `${scene} ${side} ${margin}px`);
      expect(misses.join("\n"), `core at ${W}x${H} (bottom limit ${Math.round(landingBottom(W, H))}px)`).toBe("");
    });
  });
});
