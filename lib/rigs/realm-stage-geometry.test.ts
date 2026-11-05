import { afterAll, describe, expect, it, vi } from "vitest";
import { Group, PerspectiveCamera, Vector3 } from "three";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { rad, type Formation, type Rig } from "@/lib/rigs/kit";
import { rigMeta } from "@/lib/rigs/meta";
import { buildReactorRig } from "@/lib/rigs/reactor";
import { buildRealmRig } from "@/lib/rigs/realm";
import { stateFor } from "@/lib/rigs/states/index";
import type { Cam, RigName, RigState } from "@/lib/rigs/types";
import { must } from "@/lib/must";

// The kit's shadow texture draws on a canvas; a 2D stub is enough for geometry.
vi.stubGlobal("document", {
  createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }),
});

type Kind = "hero" | "wide" | "faq";
type Scene = [key: string, kind: Kind];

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

const rigs: Partial<Record<RigName, Rig>> = { realm: buildRealmRig(), reactor: buildReactorRig() };
for (const rig of Object.values(rigs)) rig?.root.updateMatrixWorld(true);

afterAll(() => {
  for (const rig of Object.values(rigs)) rig?.dispose();
  vi.unstubAllGlobals();
});

function textRight(kind: Kind, W: number): number {
  const gutter = Math.min(56, Math.max(20, W * 0.04));
  const width = { hero: 700, wide: 560, faq: Math.min(700, W * 0.5) }[kind];
  return gutter + Math.min(width, W - 2 * gutter) - W * 0.34;
}

// Mirrors lib/motion/spine.ts + lib/engine/viewport.ts: the canvas fills 66% of the width from 34%, H - 64 tall.
function cameraFor(cam: Cam, W: number, H: number, span: number, drift: number) {
  const cw = W * 0.66;
  const ch = H - 64;
  const aspect = cw / ch;
  const zoom = aspect < 1.05 ? 1 + (1.05 - aspect) * 0.95 * span : 1;
  const orbit = new Group();
  const pitch = new Group();
  const camera = new PerspectiveCamera(24, aspect, 0.1, 200);
  orbit.position.y = cam.y;
  orbit.rotation.y = rad(cam.rot + drift);
  pitch.rotation.x = rad(cam.pitch);
  camera.position.z = cam.dist * zoom;
  orbit.add(pitch);
  pitch.add(camera);
  orbit.updateMatrixWorld(true);
  return { camera, cw, ch };
}

function units(f: Formation, step: number, s: RigState) {
  return Array.from({ length: UNIT_COUNT }, (_, n) => ({ scale: 1, ...f(n, step, s) }));
}

/** Pixels by which the leftmost on-canvas unit of each scene reaches into the chapter text column. */
function intrusions(name: RigName, W: number, H: number): Map<string, number> {
  const rig = rigs[name];
  const parent = rig?.swarm?.parent;
  if (!rig || !parent) throw new Error(`${name}: rig has no unit swarm`);
  const span = rigMeta[name].span ?? 1;
  const world = new Vector3();
  const view = new Vector3();
  const ndc = new Vector3();
  const out = new Map<string, number>();
  for (const [scene, kind] of SCENES) {
    const s = stateFor(name, scene);
    const f = s.formation ? rig.formations[s.formation] : undefined;
    if (!s.formation || !f) throw new Error(`${name} ${scene} has no formation`);
    const move = must(rig.moving[s.formation], "formation moving config");
    const steps = [0, ...Array.from({ length: move.frames }, (_, i) => ((i + 1) / move.frames) * move.reach)];
    const right = textRight(kind, W);
    let worst = 0;
    for (const drift of DRIFTS) {
      const { camera, cw, ch } = cameraFor(s.cam, W, H, span, drift);
      const pxPerUnit = (camera.projectionMatrix.elements[0] * cw) / 2;
      for (const step of steps) {
        for (const u of units(f, step, s)) {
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

function worstChapter(name: RigName, W: number, H: number): { scene: string; px: number } {
  const table = intrusions(name, W, H);
  let worst = { scene: "none", px: 0 };
  for (const [scene, kind] of SCENES) {
    const px = table.get(scene) ?? 0;
    if (kind !== "hero" && px > worst.px) worst = { scene, px };
  }
  return worst;
}

describe("realm stage text overlap", () => {
  describe.each(VIEWPORTS.filter(([W]) => W >= 1280))("at %ix%i", (W, H) => {
    it("chapters keep clear of the text column", () => {
      const worst = worstChapter("realm", W, H);
      expect(worst.px, `realm ${worst.scene} reaches ${worst.px}px into the text at ${W}x${H}`).toBe(0);
    });

    it("hero intrudes no more than the reactor hero", () => {
      const ours = intrusions("realm", W, H).get("hero") ?? 0;
      const theirs = intrusions("reactor", W, H).get("hero") ?? 0;
      expect(ours, `realm hero ${ours}px vs reactor hero ${theirs}px at ${W}x${H}`).toBeLessThanOrEqual(theirs);
    });
  });

  describe.each(VIEWPORTS.filter(([W]) => W === 1024))("at %ix%i", (W, H) => {
    it("chapters intrude no more than reactor chapters", () => {
      const ours = worstChapter("realm", W, H);
      const theirs = worstChapter("reactor", W, H);
      expect(ours.px, `realm ${ours.scene} ${ours.px}px vs reactor ${theirs.scene} ${theirs.px}px at ${W}x${H}`).toBeLessThanOrEqual(theirs.px);
    });

    it("hero intrudes no more than the reactor hero", () => {
      const ours = intrusions("realm", W, H).get("hero") ?? 0;
      const theirs = intrusions("reactor", W, H).get("hero") ?? 0;
      expect(ours, `realm hero ${ours}px vs reactor hero ${theirs}px at ${W}x${H}`).toBeLessThanOrEqual(theirs);
    });
  });
});
