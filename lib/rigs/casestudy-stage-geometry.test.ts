import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it, vi } from "vitest";
import { Group, Matrix4, Mesh, PerspectiveCamera, Vector3 } from "three";
import { CASESTUDY_MAX_BEATS, CASESTUDY_SCENES, beatScene } from "@/lib/case-study-stage";
import { CASE_STUDY_VARIANTS } from "@/lib/case-study-engine";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { must } from "@/lib/must";

import { buildCasestudyRig } from "@/lib/rigs/casestudy";
import { loadRig } from "@/lib/rigs/registry";
import { buildEngineRig } from "@/lib/rigs/engine";
import { applyPose, rad, type Rig } from "@/lib/rigs/kit";
import { rigMeta } from "@/lib/rigs/meta";
import { buildPaperRig } from "@/lib/rigs/paper";
import { stateFor } from "@/lib/rigs/states/index";
import { astrolabeStates } from "@/lib/rigs/states/astrolabe";
import { bookStates } from "@/lib/rigs/states/book";
import { catalogueStates } from "@/lib/rigs/states/catalogue";
import { libraryStates } from "@/lib/rigs/states/library";
import { lighthouseStates } from "@/lib/rigs/states/lighthouse";
import { paperStates } from "@/lib/rigs/states/paper";
import type { StateTable } from "@/lib/rigs/states/util";
import { wireStates } from "@/lib/rigs/states/wire";
import type { RigName, RigState } from "@/lib/rigs/types";
import { buildWireRig } from "@/lib/rigs/wire";

// The kit's shadow texture draws on a canvas; a 2D stub is enough for geometry.
vi.stubGlobal("document", {
  createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }),
});

type Kind = "hero" | "wide" | "faq";
type Scene = [key: string, kind: Kind];
type HeroLine = { top: number; bottom: number; right: number };
type Canvas = { cw: number; ch: number; textRight: number; lines?: HeroLine[]; phone: boolean };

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
// The least share of the phone stage band a news or case-study object may fill, whatever the landing's thinnest object measures.
const PHONE_FILL_FLOOR = 0.6;
// Share of the landing engine's chapter footprint the case-study, wire and paper objects keep on a laptop: at least its
// own size (owner decision 2026-11-16: content objects are as large as the landing engine).
const FOOTPRINT_SHARE = 1;
// The hero's real yaw is the orbit's hold turn (0 to 12, spine.ts:536-537), the always-on sway (±5, live.ts:68), and on a
// hover device the pointer aim (up to ±7 yaw and ±3 pitch, live.ts:473-475 and 504-505): rot−12 to rot+24. It is sampled
// every 4 degrees, at pitch −3, 0 and +3.
const HERO_YAW = [-12, -8, -4, 0, 4, 8, 12, 16, 20, 24];
const HERO_PITCH = [-3, 0, 3];
// A phone has no pointer aim (live.ts:168 reads mouse only), so it sees the sway and the hold turn at pitch zero.
const HERO_TOUCH_YAW = [-5, -1, 3, 7, 11, 15, 17];
const SLOW = 180_000;
// The stage canvas frame, anchored to the landing engine (same gate as news-stage-geometry.test.ts "content stage frame"):
// the machine and every cube keep FRAME_MARGIN px inside the canvas on the left and right, stay below the top readout band
// (READOUT_BAND px tall over the canvas's rightmost READOUT_WIDTH px), and reach no further past the canvas bottom than the
// landing engine's lowest scene at that viewport, sampled over the hold-turn drift FRAME_DRIFTS.
const FRAME_MARGIN = 24;
const FRAME_DRIFTS = [0, 4, 8, 12];
const READOUT_BAND = 92;
const READOUT_WIDTH = 260;
const FRAME_VIEWPORTS: [width: number, height: number][] = [
  [1280, 800],
  [1440, 900],
  [1920, 1080],
  [2560, 1440],
];

const SCENES: Scene[] = [
  ["hero", "hero"],
  ...Array.from({ length: CASESTUDY_MAX_BEATS }, (_, n): Scene => [beatScene(n), "wide"]),
  [CASESTUDY_SCENES.faq, "faq"],
  [CASESTUDY_SCENES.sources, "wide"],
  [CASESTUDY_SCENES.related, "wide"],
  [CASESTUDY_SCENES.download, "wide"],
  [CASESTUDY_SCENES.back, "wide"],
];

// The blog, news, guides and case-study listing rigs, by the state table their pages read.
const CONTENT_TABLES = {
  library: libraryStates,
  book: bookStates,
  lighthouse: lighthouseStates,
  astrolabe: astrolabeStates,
  wire: wireStates,
  paper: paperStates,
  catalogue: catalogueStates,
} satisfies Partial<Record<RigName, StateTable>>;
type ContentRig = keyof typeof CONTENT_TABLES;

const variants = Object.values(CASE_STUDY_VARIANTS);
const rigs = new Map<string, Rig>(variants.map((v) => [v.key, buildCasestudyRig(v)]));
const engine = rigs.get("ompos") as Rig;
const landing = buildEngineRig();
// The landing engine's scenes are the reference the case-study machine is measured against (lib/engine/scenes.ts:73-133).
// Their camera distances run 20.5 to 28 with a median of 22.5; home-core, the hero, is 20.5. The faq scenes are the faq kind; the rest are wide chapters.
const LANDING_SCENES: Scene[] = [
  ["home-core", "hero"],
  ["home-about", "wide"],
  ["home-offers", "wide"],
  ["home-build", "wide"],
  ["home-blueprint", "wide"],
  ["home-cadence", "wide"],
  ["home-ship", "wide"],
  ["home-who", "wide"],
  ["home-shelf", "wide"],
  ["home-faq-0", "faq"],
  ["home-faq-1", "faq"],
  ["home-faq-2", "faq"],
  ["home-outro", "wide"],
];

afterAll(() => {
  for (const rig of rigs.values()) rig.dispose();
  landing.dispose();
  vi.unstubAllGlobals();
});

// Hero copy lines, measured per text line on the production page (scratch build, Playwright) after the intro animation
// settles. Each line is [top, bottom, right] in canvas px. Every study's cubes, and the machine (the same in every study),
// are measured against that study's own copy; the landing has its own copy.
type CopyTable = Record<string, [number, number, number][]>;
const HERO_JSON: { landing: CopyTable; studies: Record<string, CopyTable> } = JSON.parse(
  readFileSync(fileURLToPath(new URL("./casestudy-hero-copy.json", import.meta.url)), "utf8"),
);
function canvasFor(W: number, H: number, kind: Kind, layout: "case" | "landing" = "case", study?: string): Canvas {
  if (W <= PHONE.width) return { cw: W, ch: H - PHONE_HEADER - H * PHONE_CARD_SHARE, textRight: Number.NEGATIVE_INFINITY, phone: true };
  const gutter = Math.min(56, Math.max(20, W * 0.04));
  // Wide and faq columns, measured on the production page (scratch build of a5bb891 with the owner's four files): landing
  // wide 540, faq min(700, 0.5W). The case-study model is an upper bound of /case-studies/autonogrammer (wide 349 to 560,
  // faq 447 to 560): wide 560 and faq min(700, 0.5W), so its intrusion checks are conservative.
  if (kind === "hero") {
    const table = layout === "landing" ? HERO_JSON.landing : must(HERO_JSON.studies[study ?? ""], `hero copy for ${study}`);
    const rows = table[`${W}x${H}`];
    if (!rows) throw new Error(`no measured hero copy lines at ${W}x${H}`);
    const lines = rows.map(([top, bottom, right]): HeroLine => ({ top, bottom, right }));
    return { cw: W * 0.66, ch: H - HEADER, textRight: Math.max(...lines.map((line) => line.right)), lines, phone: false };
  }
  const width = layout === "landing" ? { wide: 540, faq: Math.min(700, W * 0.5) }[kind] : { wide: 560, faq: Math.min(700, W * 0.5) }[kind];
  return { cw: W * 0.66, ch: H - HEADER, textRight: gutter + Math.min(width, W - 2 * gutter) - W * 0.34, phone: false };
}

// Mirrors lib/motion/spine.ts + lib/engine/viewport.ts: fov 24, the narrow-aspect zoom and the orbit/pitch chain.
function cameraFor(name: RigName, state: RigState, canvas: Canvas, turn: number, pitchOffset = 0) {
  const aspect = canvas.cw / canvas.ch;
  const span = (canvas.phone ? rigMeta[name].phoneSpan : undefined) ?? rigMeta[name].span ?? 1;
  const zoom = aspect < 1.05 ? (1 + (1.05 - aspect) * 0.95 * span) * (state.narrowScale ?? 1) * (canvas.phone ? (state.phoneScale ?? 1) : 1) : 1;
  const orbit = new Group();
  const pitch = new Group();
  const camera = new PerspectiveCamera(24, aspect, 0.1, 200);
  orbit.position.y = state.cam.y + (aspect < 1.05 && canvas.phone ? (state.phoneLift ?? 0) : 0);
  orbit.rotation.y = rad(state.cam.rot + turn);
  pitch.rotation.x = rad(state.cam.pitch + pitchOffset);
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
    // applyPose clamps a part's scale to at least 0.0001, so a scale-0 part (the landing's away bays) is drawn as a point
    // at its origin. That point would still widen the envelope and the intrusion bound, so every-axis-under-1e-3 is skipped.
    const worldScale = o.getWorldScale(new Vector3());
    if (worldScale.x < 1e-3 && worldScale.y < 1e-3 && worldScale.z < 1e-3) return;
    const position = o.geometry.getAttribute("position");
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld);
      out.push(v.x, v.y, v.z);
    }
  });
  return Float32Array.from(out);
}

type Extent = { left: number; right: number; top: number; bottom: number };
// `band`: the least clearance (px) under the top readout band of anything reaching into the readout's columns.
type Profile = { units: number; machine: number; extent: Extent; bounds: Extent; band: number };

const EMPTY = (): Extent => ({ left: Number.POSITIVE_INFINITY, right: Number.NEGATIVE_INFINITY, top: Number.POSITIVE_INFINITY, bottom: Number.NEGATIVE_INFINITY });

function grow(e: Extent, x: number, y: number, half = 0) {
  e.left = Math.min(e.left, x - half);
  e.right = Math.max(e.right, x + half);
  e.top = Math.min(e.top, y - half);
  e.bottom = Math.max(e.bottom, y + half);
}

const cache = new Map<string, Profile>();

// Pointer aim is mouse-only (live.ts:168), so a phone sees the sway and the hold turn at pitch zero, and a desktop also
// sees the aim (up to ±7 yaw and ±3 pitch, live.ts:473-475). These are the hero's real views.
function heroViews(W: number): [number, number][] {
  if (W <= PHONE.width) return HERO_TOUCH_YAW.map((yaw): [number, number] => [yaw, 0]);
  return HERO_YAW.flatMap((yaw) => HERO_PITCH.map((pitch): [number, number] => [yaw, pitch]));
}

// The copy's right edge over a vertical span: the widest line overlapping [y − reach, y + reach], so an object is matched by
// its whole height and not by its centre. Lines are canvas px, as the projected centre is. The case side is the union of studies.
function copyRightAt(lines: HeroLine[], y: number, reach: number): number | undefined {
  let right: number | undefined;
  for (const line of lines) if (line.bottom >= y - reach && line.top <= y + reach) right = Math.max(right ?? Number.NEGATIVE_INFINITY, line.right);
  return right;
}

// The variant key of a case-study rig, which names its own hero copy; any other rig has none.
const studyOf = (rig: Rig): string | undefined => [...rigs].find(([, r]) => r === rig)?.[0];

/**
 * Worst intrusion (px) of the cubes and of the machine into the chapter text column over a turn of camera
 * angles and every keyframe of the scene's cube motion, and the on-canvas extent of both.
 * `extent` is the smallest bounding box over the turn (how much of the canvas the object always fills),
 * `bounds` the union of all of them (how far it ever reaches). A case-study hero's machine is measured on every study's rig
 * against that study's copy; the other case-study cubes are measured at the four quarter turns, and every other rig in full.
 */
function profile(rig: Rig, name: RigName, scene: string, kind: Kind, W: number, H: number, frameOnly = false): Profile {
  const full = rig === engine || rig === landing || name !== "casestudy";
  // The hero is swept over its real yaw; the other kinds keep the orbit grid at zero pitch. The frame check samples the
  // hold-turn drift the news frame gate samples (news-stage-geometry.test.ts DRIFTS).
  const views = frameOnly ? FRAME_DRIFTS.map((yaw): [number, number] => [yaw, 0]) : kind === "hero" ? heroViews(W) : (full ? TURNS : QUARTERS).map((yaw): [number, number] => [yaw, 0]);
  const key = `${rig.swarm?.uuid ?? ""}|${name}|${scene}|${W}x${H}|${frameOnly}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const state = stateFor(name, scene);
  const formation = state.formation ? rig.formations[state.formation] : undefined;
  const move = state.formation ? rig.moving[state.formation] : undefined;
  if (!formation || !move) throw new Error(`${name}/${scene}: no formation`);
  const swarmParent = rig.swarm?.parent;
  if (!swarmParent) throw new Error(`${name}: no swarm`);
  // The frame gate needs only the canvas size, so it also runs at viewports with no measured hero copy.
  const canvas = frameOnly ? { ...canvasFor(W, H, "wide"), textRight: Number.NEGATIVE_INFINITY } : canvasFor(W, H, kind, rig === landing ? "landing" : "case", studyOf(rig));
  const points = full || kind === "hero" ? machinePoints(rig, state) : new Float32Array();
  const steps = [0, ...Array.from({ length: move.frames }, (_, i) => ((i + 1) / move.frames) * move.reach)];
  const bobs = [-rig.unitIdle.hover, rig.unitIdle.hover];
  const world = new Vector3();
  const mvp = new Matrix4();
  const result: Profile = { units: Number.NEGATIVE_INFINITY, machine: Number.NEGATIVE_INFINITY, extent: EMPTY(), bounds: EMPTY(), band: Number.POSITIVE_INFINITY };
  let narrowest = Number.POSITIVE_INFINITY;
  for (const [turn, pitchOffset] of views) {
    const camera = cameraFor(name, state, canvas, turn, pitchOffset);
    const pxPerUnit = (camera.projectionMatrix.elements[0] * canvas.cw) / 2;
    const view = camera.matrixWorldInverse.elements;
    const clip = mvp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).elements;
    const seen = EMPTY();
    // Screen position of a world point, `half` world units of radius around it; returns how far its left edge reaches
    // into the copy at that height, or null when it is behind the camera, off the canvas, or level with no text line.
    const project = (x: number, y: number, z: number, half: number) => {
      const depth = -(view[2] * x + view[6] * y + view[10] * z + view[14]);
      if (depth <= 0.1) return null;
      const w = clip[3] * x + clip[7] * y + clip[11] * z + clip[15];
      const sx = (((clip[0] * x + clip[4] * y + clip[8] * z + clip[12]) / w) * 0.5 + 0.5) * canvas.cw;
      const sy = (-((clip[1] * x + clip[5] * y + clip[9] * z + clip[13]) / w) * 0.5 + 0.5) * canvas.ch;
      const px = (half * pxPerUnit) / depth;
      grow(seen, sx, sy, px);
      grow(result.bounds, sx, sy, px);
      if (sx + px > canvas.cw - READOUT_WIDTH) result.band = Math.min(result.band, sy - px - READOUT_BAND);
      if (sy < 0 || sy > canvas.ch || sx > canvas.cw) return null;
      const right = canvas.lines ? copyRightAt(canvas.lines, sy, px) : canvas.textRight;
      return right === undefined ? null : right - (sx - px);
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

// Intrusion counts only where an object reaches the copy: a negative value is clear of it. Floored at zero the same way
// landingWorst floors the landing reference, so "never intrudes more" compares intrusions, not clearances.
function worstHero(rig: Rig, name: RigName, scenes: Scene[], W: number, H: number, part: "units" | "machine"): number {
  return Math.max(0, ...scenes.filter(([, kind]) => kind === "hero").map(([scene, kind]) => profile(rig, name, scene, kind, W, H)[part]));
}

// Owner decision (2026-11-08): the case-study machine is measured against the landing engine, not the book engine.
// home-outro's card spans the full viewport (measured), so it has no text-column edge to intrude into and is left
// out of the text reference. It stays in LANDING_SCENES, so the footprint baseline is unchanged.
const FULL_WIDTH_SCENES: Record<string, true> = { "home-outro": true };
function landingWorst(W: number, H: number, kind: Kind, part: "units" | "machine"): number {
  return Math.max(0, ...LANDING_SCENES.filter(([scene, k]) => k === kind && !FULL_WIDTH_SCENES[scene]).map(([scene, k]) => profile(landing, "engine", scene, k, W, H)[part]));
}

// A phone object's width share of the stage band, from its smallest turn over the phone camera.
function phoneWidthShare(rig: Rig, name: RigName, scene: string, kind: Kind): number {
  const { extent } = profile(rig, name, scene, kind, PHONE.width, PHONE.height);
  return (extent.right - extent.left) / PHONE.width;
}
// The thinnest landing object on a phone is the floor every news and case-study object keeps. The landing engine has the
// default phone span (1), so this is the Landing size the rigs match (lib/rigs/meta.ts). home-outro is full width, as in landingWorst.
let landingFill: number | undefined;
function landingPhoneFill(): number {
  if (landingFill === undefined) landingFill = Math.min(...LANDING_SCENES.filter(([scene, kind]) => kind !== "faq" && !FULL_WIDTH_SCENES[scene]).map(([scene, kind]) => phoneWidthShare(landing, "engine", scene, kind)));
  return landingFill;
}

// The phone fill every news and case-study object must reach: the absolute floor, or the landing's thinnest object if that is larger.
function phoneFillBar(): number {
  return Math.max(PHONE_FILL_FLOOR, landingPhoneFill());
}

describe.each(DESKTOP)("case study stage at %ix%i", (W, H) => {
  it("keeps the machine and every study's cubes no further into the chapter text column than the landing engine, per kind", { timeout: SLOW }, () => {
    const offenders: string[] = [];
    for (const rig of rigs.values()) {
      for (const [scene, kind] of SCENES) {
        if (kind === "hero") continue;
        const p = profile(rig, "casestudy", scene, kind, W, H);
        if (p.units > landingWorst(W, H, kind, "units")) offenders.push(`${rig === engine ? "ompos" : "study"} ${scene} cubes ${Math.round(p.units)}px`);
        if (p.machine > landingWorst(W, H, kind, "machine")) offenders.push(`${scene} machine ${Math.round(p.machine)}px`);
      }
    }
    expect([...new Set(offenders)], `${W}x${H}`).toEqual([]);
  });

  it("never intrudes more than the landing engine on the hero", { timeout: SLOW }, () => {
    // The worst study, not the first to fail: each study's cubes and machine are measured against that study's own copy,
    // and the maximum is asserted, so the message carries the true maximum at this size.
    const cubes = Math.max(...[...rigs.values()].map((rig) => worstHero(rig, "casestudy", SCENES, W, H, "units")));
    expect(cubes, `cubes, worst of ${rigs.size} studies at ${W}x${H}`).toBeLessThanOrEqual(worstHero(landing, "engine", LANDING_SCENES, W, H, "units"));
    expect(Math.max(...[...rigs.values()].map((rig) => worstHero(rig, "casestudy", SCENES, W, H, "machine"))), "machine").toBeLessThanOrEqual(worstHero(landing, "engine", LANDING_SCENES, W, H, "machine"));
  });
});

describe("case study stage at 1024x768", () => {
  it("keeps its cubes no further into the text than the landing engine, on the hero and in the chapters", { timeout: SLOW }, () => {
    const [W, H] = OLD_LAPTOP;
    const chapters = (rig: Rig, name: RigName, scenes: Scene[]) =>
      Math.max(...scenes.filter(([, kind]) => kind !== "hero").map(([scene, kind]) => profile(rig, name, scene, kind, W, H).units));
    expect(chapters(engine, "casestudy", SCENES), "chapters").toBeLessThanOrEqual(chapters(landing, "engine", LANDING_SCENES));
    expect(worstHero(engine, "casestudy", SCENES, W, H, "units"), "hero").toBeLessThanOrEqual(worstHero(landing, "engine", LANDING_SCENES, W, H, "units"));
  });
});

// Mean bounding-box area of the object (machine and cubes) over the chapters `keep` selects.
function chapterArea(rig: Rig, name: RigName, scenes: Scene[], W: number, H: number, keep: (scene: string, kind: Kind) => boolean) {
  const areas = scenes.filter(([scene, kind]) => keep(scene, kind)).map(([scene, kind]) => {
    const { extent } = profile(rig, name, scene, kind, W, H);
    return (extent.right - extent.left) * (extent.bottom - extent.top);
  });
  return areas.reduce((sum, a) => sum + a, 0) / areas.length;
}
const isCaseChapter = (scene: string, kind: Kind) => kind === "wide" && scene !== CASESTUDY_SCENES.download && scene !== CASESTUDY_SCENES.back;
// Breather windows are views of a chapter already counted, so the chapter mean leaves them out; the phone check keeps them.
// Beat views are cards of their own (components/ArticleBeats.tsx), so they count.
const isNewsChapter = (scene: string, kind: Kind) => kind === "wide" && !scene.startsWith("hero") && !/-\d+$/.test(scene);

describe("case study stage footprint", () => {

  it.each([
    [1440, 900],
    [1280, 800],
  ])("is about as large on screen as the landing engine at %ix%i", { timeout: SLOW }, (W, H) => {
    expect(chapterArea(engine, "casestudy", SCENES, W, H, isCaseChapter) / chapterArea(landing, "engine", LANDING_SCENES, W, H, isCaseChapter)).toBeGreaterThanOrEqual(FOOTPRINT_SHARE);
  });

  it("is no thinner than the landing engine on a phone and never leaves the stage band", { timeout: SLOW }, () => {
    const { width: W, height: H } = PHONE;
    const canvas = canvasFor(W, H, "wide");
    const thin: string[] = [];
    for (const [scene, kind] of SCENES) {
      const { bounds } = profile(engine, "casestudy", scene, kind, W, H);
      expect(bounds.left, `${scene} left`).toBeGreaterThanOrEqual(PHONE_MARGIN);
      expect(bounds.right, `${scene} right`).toBeLessThanOrEqual(canvas.cw - PHONE_MARGIN);
      expect(bounds.top, `${scene} top`).toBeGreaterThanOrEqual(PHONE_MARGIN);
      expect(bounds.bottom, `${scene} bottom`).toBeLessThanOrEqual(canvas.ch - PHONE_MARGIN);
      if (kind !== "faq") {
        const share = phoneWidthShare(engine, "casestudy", scene, kind);
        // The hero is exempt from the absolute floor by owner decision (smaller hero on phones, 52-11): it keeps the landing bar.
        const bar = scene === "hero" ? landingPhoneFill() : phoneFillBar();
        if (share < bar) thin.push(`${scene} ${share.toFixed(3)}`);
      }
    }
    expect(thin, `case-study scenes thinner than the phone fill bar (${phoneFillBar().toFixed(3)})`).toEqual([]);
  });
});

describe("news stage footprint", () => {
  const newsRig = { wire: buildWireRig(), paper: buildPaperRig() };
  const newsStates = { wire: wireStates, paper: paperStates };
  // Every state the news page can show: the hero keys open it, the faq chapter is narrow, the rest are chapters.
  const newsScenes = (name: "wire" | "paper"): Scene[] => Object.keys(newsStates[name]).map((key): Scene => [key, key.split("~")[0] === "faq" ? "faq" : "wide"]);

  describe.each(["wire", "paper"] as const)("%s", (name) => {
    const rig = newsRig[name];
    const scenes = newsScenes(name);

    it.each([
      [1440, 900],
      [1280, 800],
    ])("is about as large on screen as the landing engine at %ix%i", { timeout: SLOW }, (W, H) => {
      expect(chapterArea(rig, name, scenes, W, H, isNewsChapter) / chapterArea(landing, "engine", LANDING_SCENES, W, H, isCaseChapter)).toBeGreaterThanOrEqual(FOOTPRINT_SHARE);
    });

    it("is no thinner than the landing engine on a phone and never leaves the stage band", { timeout: SLOW }, () => {
      const { width: W, height: H } = PHONE;
      const canvas = canvasFor(W, H, "wide");
      const leaves: string[] = [];
      const thin: string[] = [];
      for (const [scene, kind] of scenes) {
        const { bounds } = profile(rig, name, scene, kind, W, H);
        if (bounds.left < PHONE_MARGIN || bounds.right > canvas.cw - PHONE_MARGIN || bounds.top < PHONE_MARGIN || bounds.bottom > canvas.ch - PHONE_MARGIN) leaves.push(scene);
        if (kind !== "faq") {
          const share = phoneWidthShare(rig, name, scene, kind);
          if (share < phoneFillBar()) thin.push(`${scene} ${share.toFixed(3)}`);
        }
      }
      expect(leaves, "news scenes that leave the phone stage band").toEqual([]);
      expect(thin, `news scenes thinner than the phone fill bar (${phoneFillBar().toFixed(3)})`).toEqual([]);
    });
  });
});

// Owner decision (phase 58): the blog, news, guides and case-study listing objects read at least at the landing engine's size
// on a laptop. The mean covers every chapter and beat view a page can show; listing windows are views of a chapter already
// counted. The case-study article keeps its own 0.85 share above: closer beats would reach further into the text than the
// landing engine at 1280x800.
describe("content stage footprint", () => {
  const built = new Map<ContentRig, Rig>();
  afterAll(() => {
    for (const rig of built.values()) rig.dispose();
  });

  it.each(Object.keys(CONTENT_TABLES) as ContentRig[])("%s is at least as large on screen as the landing engine at 1440x900", { timeout: SLOW }, async (name) => {
    const rig = built.get(name) ?? (await loadRig(name));
    built.set(name, rig);
    rig.root.updateMatrixWorld(true);
    const keys = Object.keys(CONTENT_TABLES[name]).filter((key) => {
      const base = key.split("~")[0] ?? key;
      return !base.startsWith("hero") && base !== "faq" && !/-\d+$/.test(key);
    });
    const scenes = keys.map((key): Scene => [key, "wide"]);
    const share = chapterArea(rig, name, scenes, 1440, 900, () => true) / chapterArea(landing, "engine", LANDING_SCENES, 1440, 900, isCaseChapter);
    expect(share, `${name} chapter-mean footprint vs the landing engine`).toBeGreaterThanOrEqual(1);
  });
});

describe("case study stage frame", () => {
  describe.each(FRAME_VIEWPORTS)("at %ix%i", (W, H) => {
    it("keeps the machine and every study's cubes inside the frame the landing engine keeps", { timeout: SLOW }, () => {
      const cw = W * 0.66;
      const ch = H - HEADER;
      // The landing engine's lowest reach at this viewport (px above the canvas bottom, negative past it).
      const floor = Math.min(...LANDING_SCENES.map(([scene, kind]) => ch - profile(landing, "engine", scene, kind, W, H, true).bounds.bottom));
      const misses: string[] = [];
      for (const [study, rig] of rigs) {
        for (const [scene, kind] of SCENES) {
          const { bounds, band } = profile(rig, "casestudy", scene, kind, W, H, true);
          const sides: [string, number, number][] = [
            ["left", bounds.left, FRAME_MARGIN],
            ["right", cw - bounds.right, FRAME_MARGIN],
            ["bottom", ch - bounds.bottom, floor],
            ["top band", band, 0],
          ];
          for (const [side, clearance, need] of sides) if (clearance < need) misses.push(`${study} ${scene} ${side} ${Math.round(clearance)}px`);
        }
      }
      expect(misses.join("\n"), `case study at ${W}x${H} (bottom limit ${Math.round(floor)}px)`).toBe("");
    });
  });
});
