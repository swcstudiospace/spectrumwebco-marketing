import { afterAll, describe, expect, it, vi } from "vitest";
import { Group, Matrix4, Mesh, PerspectiveCamera, Vector3 } from "three";
import { CASESTUDY_MAX_BEATS, CASESTUDY_SCENES, beatScene } from "@/lib/case-study-stage";
import { CASE_STUDY_VARIANTS } from "@/lib/case-study-engine";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { must } from "@/lib/must";
import { buildBookRig } from "@/lib/rigs/book";
import { buildCasestudyRig } from "@/lib/rigs/casestudy";
import { applyPose, rad, type Rig } from "@/lib/rigs/kit";
import { rigMeta } from "@/lib/rigs/meta";
import { stateFor } from "@/lib/rigs/states/index";
import type { RigName, RigState } from "@/lib/rigs/types";

// The kit's shadow texture draws on a canvas; a 2D stub is enough for geometry.
vi.stubGlobal("document", {
  createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }),
});

type Kind = "hero" | "wide" | "faq";
type Scene = [key: string, kind: Kind];
type Canvas = { cw: number; ch: number; textRight: number };

// Mirrors the CSS stage: desktop paints the canvas over the right 66% below the 64px header; phones
// give it the full width between the 60px header and the bottom third that the cards cover.
const HEADER = 64;
const PHONE_HEADER = 60;
const PHONE_CARD_SHARE = 0.34;
const PHONE = { width: 390, height: 844 };
const DESKTOP: [width: number, height: number][] = [
  [1920, 1080],
  [1440, 900],
  [1366, 768],
  [1280, 800],
];
const OLD_LAPTOP: [number, number] = [1024, 768];
// The orbit keeps turning between chapters, so every state is checked at a full turn of camera angles.
const TURNS = Array.from({ length: 12 }, (_, i) => i * 30);
const QUARTERS = [0, 90, 180, 270];
const PHONE_MARGIN = 4;
// Share of the stage band's width the object always fills on a phone, and of the book engine's chapter
// footprint it keeps on a laptop.
const PHONE_FILL = 0.6;
const FOOTPRINT_SHARE = 0.85;
const DRIFTS = [0, 4, 8, 12];
const SLOW = 180_000;

const SCENES: Scene[] = [
  ["hero", "hero"],
  ...Array.from({ length: CASESTUDY_MAX_BEATS }, (_, n): Scene => [beatScene(n), "wide"]),
  [CASESTUDY_SCENES.faq, "faq"],
  [CASESTUDY_SCENES.sources, "wide"],
  [CASESTUDY_SCENES.related, "wide"],
  [CASESTUDY_SCENES.download, "wide"],
  [CASESTUDY_SCENES.back, "wide"],
];

const variants = Object.values(CASE_STUDY_VARIANTS);
const rigs = new Map<string, Rig>(variants.map((v) => [v.key, buildCasestudyRig(v)]));
const engine = rigs.get("ompos") as Rig;
const book = buildBookRig();
const BOOK_SCENES: Scene[] = [["hero", "hero"], ...Array.from({ length: 9 }, (_, k): Scene => [`s${k}`, "wide"])];

afterAll(() => {
  for (const rig of rigs.values()) rig.dispose();
  book.dispose();
  vi.unstubAllGlobals();
});

function canvasFor(W: number, H: number, kind: Kind): Canvas {
  if (W <= PHONE.width) return { cw: W, ch: H - PHONE_HEADER - H * PHONE_CARD_SHARE, textRight: Number.NEGATIVE_INFINITY };
  const gutter = Math.min(56, Math.max(20, W * 0.04));
  const width = { hero: 700, wide: 560, faq: Math.min(700, W * 0.5) }[kind];
  return { cw: W * 0.66, ch: H - HEADER, textRight: gutter + Math.min(width, W - 2 * gutter) - W * 0.34 };
}

// Mirrors lib/motion/spine.ts + lib/engine/viewport.ts: fov 24, the narrow-aspect zoom and the orbit/pitch chain.
function cameraFor(name: RigName, state: RigState, canvas: Canvas, turn: number) {
  const aspect = canvas.cw / canvas.ch;
  const zoom = aspect < 1.05 ? 1 + (1.05 - aspect) * 0.95 * (rigMeta[name].span ?? 1) : 1;
  const orbit = new Group();
  const pitch = new Group();
  const camera = new PerspectiveCamera(24, aspect, 0.1, 200);
  orbit.position.y = state.cam.y;
  orbit.rotation.y = rad(state.cam.rot + turn);
  pitch.rotation.x = rad(state.cam.pitch);
  camera.position.z = state.cam.dist * zoom;
  orbit.add(pitch);
  pitch.add(camera);
  orbit.updateMatrixWorld(true);
  return camera;
}

// Every vertex of the machine in world space with the state's part poses applied; the cubes and the
// shadow disc are not part of it.
function machinePoints(rig: Rig, state: RigState): Float32Array {
  for (const name of Object.keys(rig.parts)) applyPose(must(rig.parts[name], "rig part"), { ...rig.base[name], ...(state.parts?.[name] ?? {}) });
  rig.root.updateMatrixWorld(true);
  const out: number[] = [];
  const v = new Vector3();
  rig.root.traverse((o) => {
    if (!(o instanceof Mesh) || o === rig.swarm || o === rig.shadow) return;
    const position = o.geometry.getAttribute("position");
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld);
      out.push(v.x, v.y, v.z);
    }
  });
  return Float32Array.from(out);
}

type Extent = { left: number; right: number; top: number; bottom: number };
type Profile = { units: number; machine: number; extent: Extent; bounds: Extent };

const EMPTY = (): Extent => ({ left: Number.POSITIVE_INFINITY, right: Number.NEGATIVE_INFINITY, top: Number.POSITIVE_INFINITY, bottom: Number.NEGATIVE_INFINITY });

function grow(e: Extent, x: number, y: number, half = 0) {
  e.left = Math.min(e.left, x - half);
  e.right = Math.max(e.right, x + half);
  e.top = Math.min(e.top, y - half);
  e.bottom = Math.max(e.bottom, y + half);
}

const cache = new Map<string, Profile>();

/**
 * Worst intrusion (px) of the cubes and of the machine into the chapter text column over a turn of camera
 * angles and every keyframe of the scene's cube motion, and the on-canvas extent of both.
 * `extent` is the smallest bounding box over the turn (how much of the canvas the object always fills),
 * `bounds` the union of all of them (how far it ever reaches). The machine is the same for every study,
 * so only the reference rigs and the ompos engine are measured in full; the other studies' cubes are
 * measured at the four quarter turns.
 */
function profile(rig: Rig, name: RigName, scene: string, kind: Kind, W: number, H: number): Profile {
  const full = rig === engine || rig === book;
  const turns = kind === "hero" ? DRIFTS : full ? TURNS : QUARTERS;
  const key = `${rig.swarm?.uuid ?? ""}|${name}|${scene}|${W}x${H}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const state = stateFor(name, scene);
  const formation = state.formation ? rig.formations[state.formation] : undefined;
  const move = state.formation ? rig.moving[state.formation] : undefined;
  if (!formation || !move) throw new Error(`${name}/${scene}: no formation`);
  const swarmParent = rig.swarm?.parent;
  if (!swarmParent) throw new Error(`${name}: no swarm`);
  const canvas = canvasFor(W, H, kind);
  const points = full ? machinePoints(rig, state) : new Float32Array();
  const steps = [0, ...Array.from({ length: move.frames }, (_, i) => ((i + 1) / move.frames) * move.reach)];
  const bobs = [-rig.unitIdle.hover, rig.unitIdle.hover];
  const world = new Vector3();
  const mvp = new Matrix4();
  const result: Profile = { units: Number.NEGATIVE_INFINITY, machine: Number.NEGATIVE_INFINITY, extent: EMPTY(), bounds: EMPTY() };
  let narrowest = Number.POSITIVE_INFINITY;
  for (const turn of turns) {
    const camera = cameraFor(name, state, canvas, turn);
    const pxPerUnit = (camera.projectionMatrix.elements[0] * canvas.cw) / 2;
    const view = camera.matrixWorldInverse.elements;
    const clip = mvp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).elements;
    const seen = EMPTY();
    // Screen position of a world point, `half` world units of radius around it; returns how far its
    // left edge reaches into the text column, or null when it is behind the camera or off the canvas.
    const project = (x: number, y: number, z: number, half: number) => {
      const depth = -(view[2] * x + view[6] * y + view[10] * z + view[14]);
      if (depth <= 0.1) return null;
      const w = clip[3] * x + clip[7] * y + clip[11] * z + clip[15];
      const sx = (((clip[0] * x + clip[4] * y + clip[8] * z + clip[12]) / w) * 0.5 + 0.5) * canvas.cw;
      const sy = (-((clip[1] * x + clip[5] * y + clip[9] * z + clip[13]) / w) * 0.5 + 0.5) * canvas.ch;
      const px = (half * pxPerUnit) / depth;
      grow(seen, sx, sy, px);
      grow(result.bounds, sx, sy, px);
      return sy < 0 || sy > canvas.ch || sx > canvas.cw ? null : canvas.textRight - (sx - px);
    };
    for (const step of steps) {
      for (let n = 0; n < UNIT_COUNT; n++) {
        const u = formation(n, step, state);
        const scale = u.scale ?? 1;
        for (const bob of bobs) {
          world.set(u.x, u.y + bob, u.z).applyMatrix4(swarmParent.matrixWorld);
          const hitPx = project(world.x, world.y, world.z, 0.12 * Math.sqrt(3) * scale);
          if (hitPx !== null) result.units = Math.max(result.units, hitPx);
        }
      }
    }
    for (let i = 0; i < points.length; i += 3) {
      const hitPx = project(must(points[i], "machine vertex x"), must(points[i + 1], "machine vertex y"), must(points[i + 2], "machine vertex z"), 0);
      if (hitPx !== null) result.machine = Math.max(result.machine, hitPx);
    }
    const width = seen.right - seen.left;
    if (width < narrowest) {
      narrowest = width;
      result.extent = seen;
    }
  }
  cache.set(key, result);
  return result;
}

function worstHero(rig: Rig, name: RigName, scenes: Scene[], W: number, H: number, part: "units" | "machine"): number {
  return Math.max(...scenes.filter(([, kind]) => kind === "hero").map(([scene, kind]) => profile(rig, name, scene, kind, W, H)[part]));
}

describe.each(DESKTOP)("case study stage at %ix%i", (W, H) => {
  it("keeps the machine and every study's cubes clear of the chapter text column in every non-hero scene", { timeout: SLOW }, () => {
    const offenders: string[] = [];
    for (const rig of rigs.values()) {
      for (const [scene, kind] of SCENES) {
        if (kind === "hero") continue;
        const p = profile(rig, "casestudy", scene, kind, W, H);
        if (p.units > 0) offenders.push(`${rig === engine ? "ompos" : "study"} ${scene} cubes ${Math.round(p.units)}px`);
        if (p.machine > 0) offenders.push(`${scene} machine ${Math.round(p.machine)}px`);
      }
    }
    expect([...new Set(offenders)], `${W}x${H}`).toEqual([]);
  });

  it("never intrudes more than the blog book engine on the hero", { timeout: SLOW }, () => {
    for (const rig of rigs.values()) {
      expect(worstHero(rig, "casestudy", SCENES, W, H, "units"), "cubes").toBeLessThanOrEqual(worstHero(book, "book", BOOK_SCENES, W, H, "units"));
    }
    expect(worstHero(engine, "casestudy", SCENES, W, H, "machine"), "machine").toBeLessThanOrEqual(worstHero(book, "book", BOOK_SCENES, W, H, "machine"));
  });
});

describe("case study stage at 1024x768", () => {
  it("keeps its cubes no further into the text than the book engine, on the hero and in the chapters", { timeout: SLOW }, () => {
    const [W, H] = OLD_LAPTOP;
    const chapters = (rig: Rig, name: RigName, scenes: Scene[]) =>
      Math.max(...scenes.filter(([, kind]) => kind !== "hero").map(([scene, kind]) => profile(rig, name, scene, kind, W, H).units));
    expect(chapters(engine, "casestudy", SCENES), "chapters").toBeLessThanOrEqual(chapters(book, "book", BOOK_SCENES));
    expect(worstHero(engine, "casestudy", SCENES, W, H, "units"), "hero").toBeLessThanOrEqual(worstHero(book, "book", BOOK_SCENES, W, H, "units"));
  });
});

describe("case study stage footprint", () => {
  // Mean bounding-box area of the object (machine and cubes) over a page's chapters.
  const chapterArea = (rig: Rig, name: RigName, scenes: Scene[], W: number, H: number) => {
    const areas = scenes.filter(([scene, kind]) => kind === "wide" && scene !== CASESTUDY_SCENES.download && scene !== CASESTUDY_SCENES.back).map(([scene, kind]) => {
      const { extent } = profile(rig, name, scene, kind, W, H);
      return (extent.right - extent.left) * (extent.bottom - extent.top);
    });
    return areas.reduce((sum, a) => sum + a, 0) / areas.length;
  };

  it.each([
    [1440, 900],
    [1280, 800],
  ])("is about as large on screen as the blog book engine at %ix%i", { timeout: SLOW }, (W, H) => {
    expect(chapterArea(engine, "casestudy", SCENES, W, H) / chapterArea(book, "book", BOOK_SCENES, W, H)).toBeGreaterThanOrEqual(FOOTPRINT_SHARE);
  });

  it("fills the stage band on a phone and never leaves it", () => {
    const { width: W, height: H } = PHONE;
    const canvas = canvasFor(W, H, "wide");
    for (const [scene, kind] of SCENES) {
      const { extent, bounds } = profile(engine, "casestudy", scene, kind, W, H);
      expect(bounds.left, `${scene} left`).toBeGreaterThanOrEqual(PHONE_MARGIN);
      expect(bounds.right, `${scene} right`).toBeLessThanOrEqual(canvas.cw - PHONE_MARGIN);
      expect(bounds.top, `${scene} top`).toBeGreaterThanOrEqual(PHONE_MARGIN);
      expect(bounds.bottom, `${scene} bottom`).toBeLessThanOrEqual(canvas.ch - PHONE_MARGIN);
      if (scene !== CASESTUDY_SCENES.faq) expect((extent.right - extent.left) / canvas.cw, `${scene} width share`).toBeGreaterThanOrEqual(PHONE_FILL);
    }
  });
});
