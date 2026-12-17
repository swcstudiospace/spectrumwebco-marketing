import { afterAll, describe, expect, it, vi } from "vitest";
import { Group, Mesh, PerspectiveCamera, Vector3 } from "three";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { buildActionsRig } from "@/lib/rigs/actions";
import { buildEngineRig } from "@/lib/rigs/engine";
import { applyPose, LANDING_BODY, LANDING_ORBIT, rad, type Formation, type Rig } from "@/lib/rigs/kit";
import { phoneSpanOf, rigMeta } from "@/lib/rigs/meta";
import { buildReactorRig } from "@/lib/rigs/reactor";
import { actionsStates } from "@/lib/rigs/states/actions";
import { stateFor } from "@/lib/rigs/states/index";
import type { Cam, RigState, Unit } from "@/lib/rigs/types";
import { must } from "@/lib/must";

// The kit's shadow texture draws on a canvas; a 2D stub is enough for geometry.
vi.stubGlobal("document", {
  createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }),
});

// The span the integration step registers for this rig in lib/rigs/meta.ts: the reactor's, the reference
// tool rig, with no phoneSpan — so on a phone the actions stage zooms exactly as the reactor does.
const ACTIONS_SPAN = 1.1;

type Kind = "hero" | "wide" | "faq";
type Scene = [key: string, kind: Kind];
type RigKey = "actions" | "reactor";
type Move = { frames: number; reach: number };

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

const rigs: Record<RigKey, Rig> = { actions: buildActionsRig(), reactor: buildReactorRig() };
const landing = buildEngineRig();
for (const rig of [...Object.values(rigs), landing]) rig.root.updateMatrixWorld(true);

afterAll(() => {
  for (const rig of Object.values(rigs)) rig.dispose();
  landing.dispose();
  vi.unstubAllGlobals();
});

function stateOf(rig: RigKey, scene: string): RigState {
  return rig === "actions" ? must(actionsStates[scene], `actions ${scene} state`) : stateFor("reactor", scene);
}

function spanOf(rig: RigKey): number {
  return rig === "actions" ? ACTIONS_SPAN : (rigMeta.reactor.span ?? 1);
}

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
  const width = { hero: 700, wide: 560, faq: Math.min(700, W * 0.5) }[kind];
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

function poseFor(rig: Rig, s: RigState): void {
  for (const part of Object.keys(rig.parts)) applyPose(must(rig.parts[part], "rig part"), { ...rig.base[part], ...(s.parts?.[part] ?? {}) });
  rig.root.updateMatrixWorld(true);
}

/** Pixels by which the leftmost on-canvas unit of each scene reaches into the chapter text column. */
function intrusions(name: RigKey, W: number, H: number): Map<string, number> {
  const rig = rigs[name];
  const parent = rig.swarm?.parent;
  if (!parent) throw new Error(`${name}: rig has no unit swarm`);
  const span = spanOf(name);
  const world = new Vector3();
  const view = new Vector3();
  const ndc = new Vector3();
  const out = new Map<string, number>();
  for (const [scene, kind] of SCENES) {
    const s = stateOf(name, scene);
    poseFor(rig, s);
    const f = s.formation ? rig.formations[s.formation] : undefined;
    if (!s.formation || !f) throw new Error(`${name} ${scene} has no formation`);
    const steps = stepsFor(must(rig.moving[s.formation], "formation moving config"));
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

/** Pixels by which the machine's leftmost on-canvas vertex reaches into the chapter text column. */
function machineIntrusions(name: RigKey, W: number, H: number): Map<string, number> {
  const rig = rigs[name];
  const span = spanOf(name);
  const world = new Vector3();
  const view = new Vector3();
  const ndc = new Vector3();
  const out = new Map<string, number>();
  for (const [scene, kind] of SCENES) {
    const s = stateOf(name, scene);
    poseFor(rig, s);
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
  return out;
}

function worstChapter(table: Map<string, number>, heroes: boolean): { scene: string; px: number } {
  let worst = { scene: "none", px: 0 };
  for (const [scene, kind] of SCENES) {
    if ((kind === "hero") !== heroes) continue;
    const px = table.get(scene) ?? 0;
    if (px > worst.px) worst = { scene, px };
  }
  return worst;
}

describe("actions stage states", () => {
  it("gives every scene its own state, formation and timing", () => {
    const rig = rigs.actions;
    for (const [scene] of SCENES) {
      const s = stateOf("actions", scene);
      expect(s.formation, `${scene} formation`).toBeDefined();
      expect(rig.formations[s.formation ?? ""], `${scene} → ${s.formation}`).toBeDefined();
      expect(rig.moving[s.formation ?? ""], `${scene} → ${s.formation} timing`).toBeDefined();
    }
  });

  it("takes the reactor's span, so its narrow and phone zoom match the reference tool rig", () => {
    expect(rigMeta.reactor.span).toBe(ACTIONS_SPAN);
    expect(phoneSpanOf("reactor", true)).toBe(ACTIONS_SPAN);
    expect(phoneSpanOf("reactor", false)).toBe(ACTIONS_SPAN);
  });
});

describe("actions motion parity with the landing engine", () => {
  const rig = rigs.actions;

  it("orbits on the hero with the landing timing at full scale", () => {
    expect(rig.moving["actions:orbit"]).toEqual(LANDING_ORBIT);
    const f = must(rig.formations["actions:orbit"], "hero formation");
    const hero = stateOf("actions", "hero");
    for (const step of stepsFor(LANDING_ORBIT)) {
      for (const u of unitsAt(f, step, hero)) expect(u.scale, `orbit step ${step}`).toBe(1);
    }
  });

  it("moves every body formation through a full landing cycle at full scale", () => {
    for (const [scene] of SCENES) {
      const s = stateOf("actions", scene);
      if (!s.formation || s.formation === "actions:orbit") continue;
      expect(rig.moving[s.formation], `${scene} → ${s.formation} timing`).toEqual(LANDING_BODY);
      const f = must(rig.formations[s.formation], `${scene} formation`);
      for (const step of stepsFor(LANDING_BODY)) {
        unitsAt(f, step, s).forEach((u, n) => expect(u.scale, `${scene} → ${s.formation} unit ${n} step ${step}`).toBe(1));
      }
    }
  });

  it("turns units at most 45 degrees per keyframe and keeps them inside the ping reach", () => {
    rig.shadow.geometry.computeBoundingSphere();
    const floor = rig.shadow.geometry.boundingSphere?.radius;
    expect(floor).toBeDefined();
    const reach = (floor ?? 0) * 1.25;
    for (const [scene] of SCENES) {
      const s = stateOf("actions", scene);
      const f = s.formation ? rig.formations[s.formation] : undefined;
      if (!s.formation || !f) continue;
      let prev: Required<Unit>[] | null = null;
      for (const step of stepsFor(must(rig.moving[s.formation], "formation moving config"))) {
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
});

describe("actions stage text overlap", () => {
  describe.each(VIEWPORTS.filter(([W]) => W >= 1280))("at %ix%i", (W, H) => {
    it("chapters keep clear of the text column", () => {
      const worst = worstChapter(intrusions("actions", W, H), false);
      expect(worst.px, `actions ${worst.scene} reaches ${worst.px}px into the text at ${W}x${H}`).toBe(0);
    });

    it("machine chapters keep clear of the text column", () => {
      const worst = worstChapter(machineIntrusions("actions", W, H), false);
      expect(worst.px, `actions machine ${worst.scene} reaches ${worst.px}px into the text at ${W}x${H}`).toBe(0);
    });

    it("hero intrudes no more than the reactor hero", () => {
      const ours = intrusions("actions", W, H).get("hero") ?? 0;
      const theirs = intrusions("reactor", W, H).get("hero") ?? 0;
      expect(ours, `actions hero ${ours}px vs reactor hero ${theirs}px at ${W}x${H}`).toBeLessThanOrEqual(theirs);
    });

    it("hero machine intrudes no more than the reactor hero machine", () => {
      const ours = machineIntrusions("actions", W, H).get("hero") ?? 0;
      const theirs = machineIntrusions("reactor", W, H).get("hero") ?? 0;
      expect(ours, `actions hero machine ${ours}px vs reactor hero machine ${theirs}px at ${W}x${H}`).toBeLessThanOrEqual(theirs);
    });
  });

  describe.each(VIEWPORTS.filter(([W]) => W === 1024))("at %ix%i", (W, H) => {
    it("chapters intrude no more than reactor chapters", () => {
      const ours = worstChapter(intrusions("actions", W, H), false);
      const theirs = worstChapter(intrusions("reactor", W, H), false);
      expect(ours.px, `actions ${ours.scene} ${ours.px}px vs reactor ${theirs.scene} ${theirs.px}px at ${W}x${H}`).toBeLessThanOrEqual(theirs.px);
    });

    it("hero intrudes no more than the reactor hero", () => {
      const ours = intrusions("actions", W, H).get("hero") ?? 0;
      const theirs = intrusions("reactor", W, H).get("hero") ?? 0;
      expect(ours, `actions hero ${ours}px vs reactor hero ${theirs}px at ${W}x${H}`).toBeLessThanOrEqual(theirs);
    });
  });
});

// The stage canvas frame, anchored to the landing engine: the machine and every cube keep FRAME_MARGIN px inside the
// canvas on the left and right, stay below the top readout band (READOUT_BAND px tall over the canvas's rightmost
// READOUT_WIDTH px), and reach no further past the canvas bottom than the landing engine's lowest scene does at that
// viewport. Sampled over the hold-turn drift and every cube keyframe, as the text-column checks are.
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
function frameClearance(rig: Rig, getState: (scene: string) => RigState, span: number, scenes: readonly string[], W: number, H: number): Map<string, Record<Side, number>> {
  const parent = rig.swarm?.parent;
  if (!parent) throw new Error("rig has no unit swarm");
  const world = new Vector3();
  const view = new Vector3();
  const ndc = new Vector3();
  const out = new Map<string, Record<Side, number>>();
  for (const scene of scenes) {
    const s = getState(scene);
    poseFor(rig, s);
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
  const bottom = Math.min(...[...frameClearance(landing, (scene) => stateFor("engine", scene), phoneSpanOf("engine", W < 900), LANDING_SCENES, W, H).values()].map((worst) => worst.bottom));
  landingBottomCache.set(key, bottom);
  return bottom;
}

/** Every side of every scene that comes closer to the canvas frame than the frame allows, with its clearance (px). */
function frameMisses(rig: Rig, getState: (scene: string) => RigState, span: number, scenes: readonly string[], W: number, H: number): FrameMiss[] {
  const needs: Record<Side, number> = { left: FRAME_MARGIN, right: FRAME_MARGIN, bottom: landingBottom(W, H), "top band": 0 };
  const misses: FrameMiss[] = [];
  for (const [scene, worst] of frameClearance(rig, getState, span, scenes, W, H)) {
    for (const side of Object.keys(needs) as Side[]) if (worst[side] < needs[side]) misses.push({ scene, side, margin: Math.round(worst[side]) });
  }
  return misses;
}

describe("actions stage frame", () => {
  describe.each(FRAME_VIEWPORTS)("at %ix%i", (W, H) => {
    it("holds the landing engine, the bar the frame is anchored to", () => {
      const misses = frameMisses(landing, (scene) => stateFor("engine", scene), phoneSpanOf("engine", W < 900), LANDING_SCENES, W, H).map(({ scene, side, margin }) => `${scene} ${side} ${margin}px`);
      expect(misses.join("\n"), `landing at ${W}x${H}`).toBe("");
    });

    it("keeps the machine and cubes inside the frame the landing engine keeps", () => {
      const scenes = SCENES.map(([scene]) => scene);
      const misses = frameMisses(rigs.actions, (scene) => stateOf("actions", scene), ACTIONS_SPAN, scenes, W, H).map(({ scene, side, margin }) => `${scene} ${side} ${margin}px`);
      expect(misses.join("\n"), `actions at ${W}x${H} (bottom limit ${Math.round(landingBottom(W, H))}px)`).toBe("");
    });
  });
});
