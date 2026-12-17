import { animate, createScope, createTimeline, createTimer, eases, onScroll, scrambleText, stagger, utils, type Timeline, type Timer } from "animejs";
import "animejs/adapters/three";
import type { Object3D } from "three";
import { ink } from "@/lib/engine/palette";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { createViewport, type Viewport } from "@/lib/engine/viewport";
import { applyPose, unitWriter, type Rig } from "@/lib/rigs/kit";
import { phoneSpanOf, rigMeta } from "@/lib/rigs/meta";
import { setupLive, type Live } from "@/lib/motion/live";
import { loadRig } from "@/lib/rigs/registry";
import { createScanner, type Scanner } from "@/lib/rigs/scanner";
import { stateFor } from "@/lib/rigs/states";
import type { ArcTransit, RigName, RigState, RigVariant, Unit } from "@/lib/rigs/types";
import { arcPoints, pointAt, UNIT_KEYS as KEYS } from "@/lib/motion/arc";
import { wake } from "@/lib/motion/idle";
import { engineReady } from "@/lib/motion/transition";
import { clamp, offsetWithin, pad, qs, qsa } from "@/lib/motion/dom";
import { beatAt, collapseByOffset } from "@/lib/motion/chapters";
import { snapToDevicePixel } from "@/lib/motion/snap";

const PAPER = "#ffffff";
const NIGHT = "#12082b";
const INK = "#1a0f33";
const MOON = "#f1ecff";
// Idle step scrubs dim to this opacity; matches .scrub in globals.css. Floor 0.9: text must stay above contrast at rest (owner decision 2026-11-01).
const SCRUB_IDLE = 0.9;

// Inset from the host edge for clamped labels; matches the 16px CSS cap
// on .stage-label so a capped label still fits with this margin each side.
const LABEL_EDGE = 8;

function lookSteps(rig: Rig, s: RigState): [object, Record<string, number | string>][] {
  const m = rig.materials;
  const edge = s.dark ? ink.edgeNeon : ink.edge;
  const edgeOpacity = s.blueprint ? 1 : s.dark ? 0.82 : 0.62;
  const solids = s.blueprint ? 0.05 : 1;
  return [
    [[m.body, m.panel, m.metal, m.violet, m.deep], { opacity: solids }],
    [m.violet, { emissiveIntensity: s.dark ? 0.7 : 0.12 }],
    [m.unit, { emissiveIntensity: s.dark ? 1.15 : 0.3 }],
    [m.glass, { opacity: s.blueprint ? 0 : 0.14 }],
    [m.crystal, { opacity: s.blueprint ? 0.35 : 1, emissiveIntensity: s.glow ?? 1.1 }],
    [rig.grid, { opacity: s.blueprint ? 0.5 : s.dark ? 0.24 : 0 }],
    [rig.shadow, { opacity: s.blueprint ? 0.08 : 0.5 }],
    [m.edge, { color: edge, opacity: edgeOpacity }],
    [m.ghostSolid, { opacity: s.ghost ? 0.04 : solids }],
    [m.ghostEdge, { color: s.ghost ? (s.dark ? ink.edgeNight : ink.violet) : edge, opacity: s.ghost ? 1 : edgeOpacity }],
  ];
}

type PoseSegment = { t0: number; t1: number; from: Record<string, number>; to: Record<string, number> };

function samplePose(track: PoseSegment[], time: number, out: Record<string, number>) {
  let seg: PoseSegment | null = null;
  for (let i = track.length - 1; i >= 0; i--) {
    if (track[i].t0 <= time) {
      seg = track[i];
      break;
    }
  }
  if (!seg) return false;
  const p = easeUnits(Math.min(1, Math.max(0, (time - seg.t0) / Math.max(1, seg.t1 - seg.t0))));
  for (const key in seg.to) {
    const from = seg.from[key] ?? seg.to[key];
    out[key] = from + (seg.to[key] - from) * p;
  }
  return true;
}

function poseSteps(rig: Rig, s: RigState) {
  return Object.keys(rig.parts).map((name) => ({
    target: rig.parts[name],
    params: { ...rig.base[name], ...(s.parts?.[name] ?? {}) } as Record<string, number>,
  }));
}

export type Segment = { t0: number; t1: number; points: Unit[]; ease: (t: number) => number };

const easeUnits = eases.inOut(3);
const linear = (t: number) => t;

function sample(track: Segment[], time: number, base: Unit, out: Unit) {
  let seg: Segment | null = null;
  for (let i = track.length - 1; i >= 0; i--) {
    if (track[i].t0 <= time) {
      seg = track[i];
      break;
    }
  }
  if (!seg) {
    for (const k of KEYS) out[k] = base[k] ?? 1;
    return;
  }
  pointAt(seg.points, seg.ease(Math.min(1, Math.max(0, (time - seg.t0) / Math.max(1, seg.t1 - seg.t0)))), out);
}

/** When the cubes move into states[c]: the transit runs `start` to `end` over `span`, then the hold plays for `hold`. */
export type BeatTiming = { start: number; span: number; end: number; hold: number };

/**
 * Every cube's precomputed track through a page: a staggered transit into each state after the first (straight, or
 * along arcPoints when the rig opts into `arc`), then the state's hold where it lasts over 40px. `timing[c]` times
 * states[c]; timing[0] (the hero) is not read.
 */
export function unitTracks(rig: Rig, states: RigState[], timing: BeatTiming[], from: Unit[], arc?: ArcTransit, holdCyclePx?: number): Segment[][] {
  const tracks: Segment[][] = from.map(() => []);
  const cursor = from.map((u) => ({ ...u }));
  for (let c = 1; c < states.length; c++) {
    const next = states[c];
    const { start, span, end, hold } = timing[c];
    const target = unitsOf(rig, next);
    if (target) {
      cursor.forEach((at, n) => {
        const t0 = start + span * 0.38 * (((n * 7) % UNIT_COUNT) / (UNIT_COUNT - 1));
        const to = { ...at, ...target[n] };
        tracks[n].push({ t0, t1: t0 + span * 0.62, points: arc ? arcPoints(at, to, n, arc) : [at, to], ease: easeUnits });
        cursor[n] = to;
      });
    }
    if (hold > 40) {
      const held = holdPoints(rig, next, cursor, holdCyclePx ? Math.max(1, Math.round(hold / holdCyclePx)) : 1);
      if (held) {
        cursor.forEach((_, n) => {
          tracks[n].push({ t0: end, t1: end + hold, points: held[n], ease: linear });
          cursor[n] = held[n][held[n].length - 1];
        });
      }
    }
  }
  return tracks;
}

// The newer pages' rigs keep their cubes moving through holds of any length: the hold cycle repeats in
// ping-pong passes of about HOLD_CYCLE_VH of scroll, so cube speed no longer depends on chapter height.
// Rigs outside this set keep the single-pass hold exactly as before.
const CONTINUOUS_HOLD_RIGS: ReadonlySet<string> = new Set(["katalyst", "toolkit", "actions", "core", "tools"]);
const HOLD_CYCLE_VH = 0.8;

// The hero hold of an arc rig plays on the clock, not on scroll (the hero chapter scrolls out within 5% of a viewport):
// a sine ping-pong through its keyframes, out and back once per HERO_CYCLE ms, fading out as each cube's first transit
// carries it off, so that transit leaves from wherever the hold has it.
const HERO_CYCLE = 14000;
const SWAY = ["x", "y", "z", "rotateX", "rotateY"] as const;

function heroSway(keys: Unit[], track: Segment[], time: number, clock: number, rest: Unit, out: Unit) {
  const first = track[0];
  const fade = !first || time <= first.t0 ? 1 : 1 - first.ease(Math.min(1, (time - first.t0) / Math.max(1, first.t1 - first.t0)));
  if (fade <= 0) return;
  const last = keys.length - 1;
  const k = ((1 - Math.cos((2 * Math.PI * clock) / HERO_CYCLE)) / 2) * last;
  const i = Math.min(last - 1, Math.floor(k));
  const f = k - i;
  const a = keys[i];
  const b = keys[i + 1];
  for (const key of SWAY) out[key] += (a[key] + (b[key] - a[key]) * f - rest[key]) * fade;
}

function unitsOf(rig: Rig, s: RigState, step = 0): Unit[] | null {
  const f = s.formation ? rig.formations[s.formation] : undefined;
  if (!f) return null;
  return Array.from({ length: UNIT_COUNT }, (_, n) => ({ scale: 1, ...f(n, step, s) }));
}

const AMBIENT = { frames: 8, reach: 1 };

function breathe(u: Unit, n: number, step: number): Unit {
  const t = step * Math.PI * 2;
  return {
    ...u,
    x: u.x + Math.sin(t + n * 1.3) * 0.07,
    y: u.y + Math.sin(t + n * 0.75) * 0.11,
    z: u.z + Math.cos(t + n * 0.9) * 0.07,
    rotateY: (u.rotateY ?? 0) + 90 * step * (n % 2 ? -1 : 1),
  };
}

/**
 * The keyframes each unit plays through a moving hold: its formation sampled across the authored reach.
 * With `passes` > 1 the sampled cycle ping-pongs (forward, back, forward again), so a long hold keeps the
 * cubes moving at the same scroll rate as a short one instead of stretching a single pass ever thinner.
 * The default single pass is the historical behaviour, pinned exactly by spine-tracks.test.ts.
 */
export function holdPoints(rig: Rig, next: RigState, from: Unit[], passes = 1): Unit[][] | null {
  const authored = next.formation ? rig.moving[next.formation] : undefined;
  const move = authored ?? (next.formation ? AMBIENT : undefined);
  if (!move || !unitsOf(rig, next)) return null;
  const series = Array.from({ length: move.frames }, (_, s) => {
    const step = ((s + 1) / move.frames) * move.reach;
    const units = unitsOf(rig, next, step) as Unit[];
    return authored ? units : units.map((u, n) => breathe(u, n, step));
  });
  return from.map((start, n) => {
    const keys = series.map((f) => ({ ...start, x: f[n].x, y: f[n].y, z: f[n].z, rotateX: f[n].rotateX, rotateY: f[n].rotateY }));
    if (passes <= 1 || keys.length < 2) return [start, ...keys];
    const points: Unit[] = [start, ...keys];
    for (let p = 1; p < passes; p++) points.push(...(p % 2 === 1 ? [...keys].reverse() : keys).slice(1));
    return points;
  });
}

function isRigVariant(value: unknown): value is RigVariant {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.key === "string" &&
    typeof v.accent === "string" &&
    typeof v.motif === "string" &&
    Array.isArray(v.labels) &&
    v.labels.every((label) => typeof label === "string")
  );
}

// The stage carries the variant as JSON; anything malformed falls back to no variant.
function readVariant(raw: string | undefined): RigVariant | undefined {
  if (!raw) return undefined;
  try {
    const value: unknown = JSON.parse(raw);
    return isRigVariant(value) ? value : undefined;
  } catch {
    return undefined;
  }
}

export function setupSpine(spine: HTMLElement, reduce: boolean) {
  const stage = qs(spine, "[data-stage]");
  if (!stage || !qs(spine, "[data-scene]")) return () => {};

  // The rig builder arrives as its own chunk; a failed load (or a
  // navigation before it lands) leaves the CSS stage untouched.
  const rigName = (stage.dataset.rig ?? "engine") as RigName;
  let stop: (() => void) | null = null;
  let cancelled = false;
  const variant = readVariant(stage.dataset.variant);
  loadRig(rigName, variant).then(
    (loaded) => {
      if (!cancelled) stop = startEngine(spine, stage, rigName, reduce, loaded);
    },
    () => {
      stage.classList.add("is-fallback");
      engineReady();
    },
  );
  return () => {
    cancelled = true;
    stop?.();
  };
}

type Beats = {
  /** Every scene element under the spine, and the beat each one folds into. */
  scenes: HTMLElement[];
  beatOf: number[];
  /** Scene indices that start a beat. */
  kept: number[];
  chapters: HTMLElement[];
  offsets: number[];
  states: RigState[];
};

// One beat per distinct chapter top: listing cards that share a grid row
// fold into the row's first card, so the row moves the stage once.
function collectBeats(spine: HTMLElement, rigName: RigName): Beats {
  const scenes = qsa(spine, "[data-scene]");
  const sceneOffsets = scenes.map((el) => offsetWithin(el, spine));
  const kept = collapseByOffset(scenes, sceneOffsets);
  const beatOf: number[] = [];
  let beat = -1;
  for (let i = 0; i < scenes.length; i++) {
    if (kept[beat + 1] === i) beat++;
    beatOf.push(beat);
  }
  const chapters = kept.map((i) => scenes[i]);
  return {
    scenes,
    beatOf,
    kept,
    chapters,
    offsets: kept.map((i) => sceneOffsets[i]),
    states: chapters.map((el) => stateFor(rigName, el.dataset.scene ?? "hero")),
  };
}

function startEngine(spine: HTMLElement, stage: HTMLElement, rigName: RigName, reduce: boolean, loaded: Rig) {
  const host = qs(stage, "[data-engine]");
  const header = qs(document, "[data-header]");
  const steps = qs(stage, "[data-stage-steps]");
  const scrubs = qsa(stage, "[data-scrub]");
  const scrubFills = qsa(stage, "[data-scrub-fill]");
  const nameEl = qs(stage, "[data-formation-name]");
  const telemetry = qs(stage, "[data-telemetry]");
  const labels = qsa(stage, "[data-stage-label]");
  let beats = collectBeats(spine, rigName);
  let first = beats.states[0];

  // A lost WebGL context shows the CSS stage until the browser restores it. `failed` marks a stage that never got a
  // frame (prepare rejected), which a later restore must leave on the fallback.
  let lost = false;
  let failed = false;
  // Reduced-motion still frame has no per-frame draw, so a density change
  // with no CSS resize must re-snap labels explicitly; the main path
  // self-heals on the next frame. These closures run after
  // measureLabels/measureHostScreen/draw are defined (density and context
  // events only fire post-mount), so no TDZ issue.
  const vp: Viewport | null = host
    ? createViewport(host, {
        fov: 24,
        onDensity: () => {
          if (reduce) {
            measureLabels();
            measureHostScreen();
            draw();
          }
        },
        onContextLost: () => {
          lost = true;
          stage.classList.remove("is-engine");
          stage.classList.add("is-fallback");
        },
        onContextRestored: () => {
          lost = false;
          if (failed) return;
          stage.classList.remove("is-fallback");
          if (!ready) return;
          stage.classList.add("is-engine");
          measureLabels();
          measureHostScreen();
          draw();
        },
      })
    : null;
  if (!vp) stage.classList.add("is-fallback");
  const rig: Rig | null = vp ? loaded : null;
  const scanner: Scanner | null = rig && !reduce ? createScanner(rig) : null;
  // is-engine flips on first draw (see both ready paths below) so the CSS
  // stage stays visible until WebGL actually has a frame to show.
  if (vp && rig) vp.scene.add(rig.root);

  let dark: boolean | null = null;
  const setDark = (next: boolean) => {
    if (next === dark) return;
    dark = next;
    header?.toggleAttribute("data-dark", next);
    spine.toggleAttribute("data-dark", next);
  };

  if (nameEl) nameEl.textContent = first.name;

  const anchors = labels.map((l) => (rig ? rig.anchors[l.dataset.stageLabel ?? ""] ?? null : null));
  // Shared with hover tracking; updated from the actual snapped label box.
  const labelCenters = labels.map(() => ({ x: NaN, y: NaN }));
  // Label sizes are cached outside the frame loop: .stage__labels is
  // display:none until the stage gains is-engine, so measuring earlier
  // would cache 0 and mis-center every label by half its width. Zeros are
  // never cached; measureLabels runs right after is-engine lands and on
  // resize, and draw only ever reads the cache, never layout.
  const labelWidths: number[] = labels.map(() => 0);
  const labelHeights: number[] = labels.map(() => 0);
  const measureLabels = () => {
    for (let n = 0; n < labels.length; n++) {
      const w = labels[n].offsetWidth;
      const h = labels[n].offsetHeight;
      if (w > 0) labelWidths[n] = w;
      if (h > 0) labelHeights[n] = h;
    }
  };
  // A zero that survives to frame time (fonts still loading, late layout)
  // schedules one out-of-band re-measure instead of reading layout in draw.
  let measureQueued = false;
  const queueMeasure = () => {
    if (measureQueued) return;
    measureQueued = true;
    requestAnimationFrame(() => {
      if (disposed) return;
      measureQueued = false;
      measureLabels();
    });
  };
  // Screen-space snap cache: the host (.stage__engine) starts at a
  // fractional screen offset (a 34% inset is ~489.6px at a 1440px stage),
  // so snapping host-relative coords still lands labels between device
  // pixels. Cache the host's screen origin outside the frame loop — the
  // labels layer is inset:0 of the host, so their origins coincide — and
  // snap the final screen box instead. The stage is sticky (top:0) while
  // the spine scrolls, so the origin is constant while stuck, but it moves
  // with scroll outside the stuck range; refresh on scroll (one read per
  // scroll event, never per frame), on host resize, and after is-engine.
  let hostLeft = 0;
  let hostTop = 0;
  // Cache copy in document coordinates at layout boundaries, not on scroll.
  // The line order supports a linear sweep for each projected label.
  const copyBoxes: { left: number; right: number; top: number; bottom: number }[] = [];
  const copyRange = document.createRange();
  let copyInners = qsa(spine, ".chapter__inner");
  let scrollX = window.scrollX;
  let scrollY = window.scrollY;
  const measureHostScreen = () => {
    if (disposed || !host) return;
    const r = host.getBoundingClientRect();
    hostLeft = r.left;
    hostTop = r.top;
    scrollX = window.scrollX;
    scrollY = window.scrollY;
  };
  const measureCopy = () => {
    if (disposed) return;
    copyBoxes.length = 0;
    const x = window.scrollX;
    const y = window.scrollY;
    for (const inner of copyInners) {
      const walker = document.createTreeWalker(inner, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.textContent?.trim()) continue;
        const parent = node.parentElement;
        // Reveal transforms run from +42px to -30px; split words additionally
        // travel 110% of their own height. Cache their full movement envelope
        // since transforms do not cause ResizeObserver notifications.
        const revealTravel = parent?.closest("[data-reveal], [data-prose], [data-fx='out']") ? 72 : 0;
        const split = Boolean(parent?.closest("[data-split]"));
        copyRange.selectNodeContents(node);
        for (const line of copyRange.getClientRects()) {
          if (!line.width || !line.height) continue;
          const travel = revealTravel + (split ? line.height * 1.1 : 0) + 2;
          copyBoxes.push({ left: line.left + x, right: line.right + x, top: line.top + y - travel, bottom: line.bottom + y + travel });
        }
      }
    }
    copyBoxes.sort((a, b) => a.top - b.top);
  };
  const labelsFor = (s: RigState) => labels.filter((l) => (s.labels ?? []).includes(l.dataset.stageLabel ?? ""));

  const aspect = vp ? vp.width() / vp.height() : 1.4;
  // The phone layout (max-width 899px) alone uses `phoneSpan` where a rig has one, and alone applies the phone scale and
  // look-height lift, so a narrow desktop keeps the span and size its chapter has on desktop.
  const phoneLayout = typeof window !== "undefined" && window.matchMedia("(max-width: 899px)").matches;
  const span = phoneSpanOf(rigName, phoneLayout);
  const zoom = aspect < 1.05 ? 1 + (1.05 - aspect) * 0.95 * span : 1;
  const zoomOf = (s: RigState) => (aspect < 1.05 ? zoom * (s.narrowScale ?? 1) * (phoneLayout ? (s.phoneScale ?? 1) : 1) : 1);
  const liftOf = (s: RigState) => (aspect < 1.05 && phoneLayout ? (s.phoneLift ?? 0) : 0);
  const instances: Unit[] = rig?.swarm
    ? Array.from({ length: UNIT_COUNT }, () => ({ x: 0, y: -50, z: 0, rotateX: 0, rotateY: 0, rotateZ: 0, scale: 0.0001 }))
    : [];
  const writeUnits = rig?.swarm ? unitWriter(rig.swarm, rig.unitIdle) : null;
  let loop: Timer | null = null;
  let startUnits: Unit[] | null = null;
  let timeline: Timeline | null = null;
  const tracks: Segment[][] = instances.map(() => []);
  // Arc rigs (rigMeta arcTransit) curve their transits and play the hero hold on the clock (see heroSway).
  const arc = rigMeta[rigName]?.arcTransit;
  let hero: Unit[][] | null = null;
  const poseTracks: { mount: Object3D; track: PoseSegment[]; pose: Record<string, number> }[] = [];
  const pop = instances.map(() => ({ s: 1 }));

  // Every tweened target at the first beat's values. A timeline tween
  // without an explicit `from` starts at its target's value when it is
  // added, so each build has to start from the same place. A rebuild also
  // undoes a dark tone the reader scrolled into; the first build starts
  // from the page's own light tone, so it sets only a dark first beat.
  const showFirst = (rebuild: boolean) => {
    if (labels.length) utils.set(labels, { opacity: 0 });
    if (steps) utils.set(steps, { opacity: 0 });
    if (first.dark) {
      utils.set(stage, { backgroundColor: NIGHT, color: MOON });
      utils.set(spine, { color: MOON });
    } else if (rebuild) {
      utils.set(stage, { backgroundColor: PAPER, color: INK });
      spine.style.removeProperty("color");
    }
    if (rebuild) setDark(Boolean(first.dark));
    if (vp && rig) {
      utils.set(vp.orbit, { rotateY: first.cam.rot, y: first.cam.y + liftOf(first) });
      utils.set(vp.pitch, { rotateX: first.cam.pitch });
      utils.set(vp.camera, { z: first.cam.dist * zoomOf(first) });
      poseSteps(rig, first).forEach(({ target, params }) => utils.set(target, params));
      lookSteps(rig, first).forEach(([target, params]) => utils.set(target, params));
      if (rig.light) utils.set(rig.light, { intensity: first.light ?? 7 });
      startUnits = unitsOf(rig, first);
      const start = startUnits;
      if (start) instances.forEach((u, n) => Object.assign(u, start[n]));
    }
    labelsFor(first).forEach((l) => utils.set(l, { opacity: 1 }));
  };
  showFirst(false);

  let frame = 0;
  let ready = false;
  let disposed = false;
  // Releases the idle hold the intro takes (see wake); a no-op until the intro starts.
  let releaseIntro = () => {};
  // The rig loads after the page scope's execute has returned, so nothing
  // created here registers with it: the render loop and its scroll observer,
  // the rig's idle loops (several rigs start them without the kit's loop
  // recorder) and the intro would outlive navigation and scope.refresh(),
  // ticking into a disposed viewport. They run in this scope instead, which
  // cleanup reverts.
  const engineScope = createScope();
  // Web-font loads change label sizes without resizing the host, so neither
  // ResizeObserver fires; re-cache once when fonts settle. Guarded: a
  // disposed engine never touches labels.
  document.fonts?.ready.then(() => {
    if (disposed) return;
    measureLabels();
    measureHostScreen();
    measureCopy();
    // Reduced motion has no per-frame draw to pick up the new sizes, so
    // redraw the still frame here; the animated path re-renders next frame.
    if (reduce) draw();
  });
  let live: Live | null = null;
  const placeLabels = () => {
    if (!vp || !ready) return;
    const dpr = window.devicePixelRatio || 1;
    for (let n = 0; n < labels.length; n++) {
      const label = labels[n];
      const anchor = anchors[n];
      if (!anchor) continue;
      if (labelWidths[n] === 0 || labelHeights[n] === 0) queueMeasure();
      const p = vp.project(anchor);
      const width = labelWidths[n];
      const height = labelHeights[n];
      const left = Math.min(Math.max(p.x - width / 2, LABEL_EDGE), Math.max(LABEL_EDGE, vp.width() - width - LABEL_EDGE));
      const maxTop = Math.max(LABEL_EDGE, vp.height() - height - LABEL_EDGE);
      const desired = Math.min(Math.max(p.y - height - 10, LABEL_EDGE), maxTop);
      let top = desired;
      let bestDistance = Infinity;
      let gapStart = LABEL_EDGE;
      const docLeft = hostLeft + scrollX + left;
      const docTop = hostTop + scrollY;
      // A hidden label (opacity "0") is not drawn, so it keeps its anchored position and skips the text sweep.
      const hidden = label.style.opacity === "0";
      // Merge forbidden vertical intervals as we sweep the sorted text lines.
      // Each gap is a valid placement; choose the one nearest the anchor.
      for (const line of hidden ? [] : copyBoxes) {
        if (line.right <= docLeft || line.left >= docLeft + width) continue;
        // A line that ends above the label's top edge can neither hold a gap nor move the sweep, so it is skipped.
        if (line.bottom - docTop + 1 <= LABEL_EDGE) continue;
        const gapEnd = Math.min(maxTop, line.top - docTop - height - 1);
        if (gapEnd >= gapStart) {
          const y = Math.min(Math.max(desired, gapStart), gapEnd);
          const distance = Math.abs(y - desired);
          if (distance < bestDistance) { top = y; bestDistance = distance; }
          if (bestDistance === 0) break;
        }
        gapStart = Math.max(gapStart, line.bottom - docTop + 1);
        if (gapStart > maxTop) break;
      }
      if (gapStart <= maxTop) {
        const y = Math.max(desired, gapStart);
        if (Math.abs(y - desired) < bestDistance) top = y;
      }
      const sx = snapToDevicePixel(hostLeft + left, dpr) - hostLeft;
      const sy = snapToDevicePixel(hostTop + top, dpr) - hostTop;
      labelCenters[n].x = sx + width / 2;
      labelCenters[n].y = sy + height / 2;
      label.style.transform = `translate3d(${sx}px, ${sy}px, 0)`;
    }
  };
  const draw = () => {
    if (!vp || !ready || disposed || lost) return;
    live?.frame();
    if (timeline) {
      const time = timeline.currentTime;
      for (const p of poseTracks) if (samplePose(p.track, time, p.pose)) applyPose(p.mount, p.pose);
    }
    if (timeline && startUnits) {
      const time = timeline.currentTime;
      const clock = loop ? loop.currentTime : 0;
      for (let n = 0; n < instances.length; n++) {
        sample(tracks[n], time, startUnits[n], instances[n]);
        if (hero) heroSway(hero[n], tracks[n], time, clock, startUnits[n], instances[n]);
        instances[n].scale = (instances[n].scale ?? 1) * pop[n].s;
      }
    }
    if (writeUnits) writeUnits(instances, reduce || !loop ? 0 : loop.currentTime / 1000, reduce ? 0 : 1, live?.offsets);
    vp.render();
    placeLabels();
    frame++;
    if (telemetry && frame % 6 === 0 && !live?.busy()) {
      const rot = ((((vp.orbit.rotation.y * 180) / Math.PI) % 360) + 360) % 360;
      const pitch = (vp.pitch.rotation.x * 180) / Math.PI;
      telemetry.textContent = `orbit ${pad(Math.round(rot), 3)}° · pitch ${pitch < 0 ? "−" : "+"}${pad(Math.abs(Math.round(pitch)), 2)}° · dist ${vp.camera.position.z.toFixed(1)}`;
    }
  };

  // Re-cache label sizes whenever the engine host changes size (fonts,
  // viewport or layout shifts). The initial fire happens while labels are
  // still display:none, which measureLabels ignores by never caching zeros.
  // Declared before cleanup so the order is not TDZ-fragile.
  const measureObserver = host ? new ResizeObserver(() => { measureLabels(); measureHostScreen(); measureCopy(); }) : null;
  // Copy added under the spine joins the observed set; observing it fires
  // the observer once, which re-measures the copy.
  const observedCopy = new WeakSet<HTMLElement>();
  const watchCopy = () => {
    copyInners = qsa(spine, ".chapter__inner");
    if (!measureObserver) return;
    for (const inner of copyInners) {
      if (observedCopy.has(inner)) continue;
      observedCopy.add(inner);
      measureObserver.observe(inner);
    }
  };
  if (host && measureObserver) measureObserver.observe(host);
  watchCopy();
  // The stage sticks while the spine scrolls but moves with the page
  // outside the stuck range; keep the cached screen origin fresh without
  // per-frame layout reads.
  const onHostScroll = () => {
    measureHostScreen();
    if (reduce) placeLabels();
  };
  if (host) window.addEventListener("scroll", onHostScroll, { passive: true });

  // Content added under the spine (listing windows, late images) moves every
  // chapter below it. Re-measure once the height settles; nothing in the
  // frame loop reads layout. The observer's first call sees an unchanged
  // height and does nothing.
  let relayout = () => {};
  let laidOutHeight = spine.offsetHeight;
  let growTimer = 0;
  const growth = new ResizeObserver(() => {
    window.clearTimeout(growTimer);
    growTimer = window.setTimeout(() => {
      const height = spine.offsetHeight;
      if (disposed || Math.abs(height - laidOutHeight) <= 1) return;
      laidOutHeight = height;
      watchCopy();
      relayout();
    }, 200);
  });
  growth.observe(spine);

  const cleanup = () => {
    disposed = true;
    engineScope.revert();
    releaseIntro();
    window.clearTimeout(growTimer);
    growth.disconnect();
    timeline?.revert();
    window.removeEventListener("scroll", onHostScroll);
    copyRange.detach();
    measureObserver?.disconnect();
    header?.removeAttribute("data-dark");
    spine.removeAttribute("data-dark");
    stage.classList.remove("is-engine");
    if (lost) stage.classList.remove("is-fallback");
    live?.dispose();
    scanner?.dispose();
    rig?.dispose();
    vp?.dispose();
  };

  const vh = window.innerHeight;
  if (reduce) {
    if (!vp || !rig) engineReady();
    vp
      ?.prepare()
      .then(() => {
        if (disposed) return;
        ready = true;
        if (vp && rig && !lost) stage.classList.add("is-engine");
        measureLabels();
        measureHostScreen();
        measureCopy();
        draw();
        engineReady();
      })
      .catch(() => {
        failed = true;
        stage.classList.add("is-fallback");
        engineReady();
      });
    const observer = new ResizeObserver(() => {
      measureLabels();
      measureHostScreen();
      measureCopy();
      draw();
    });
    if (host) observer.observe(host);
    setDark(Boolean(first.dark));
    // Reduced motion has no timeline, so the tone follows scroll directly: same chapter rule, no tween.
    let vhNow = vh;
    let lastDark: boolean | null = null;
    const syncTone = () => {
      const t = window.scrollY - (spine.getBoundingClientRect().top + window.scrollY);
      const { offsets, states } = beats;
      const tone = beatAt(offsets, t, vhNow * 0.52);
      const dark = Boolean(states[tone].dark);
      if (dark === lastDark) return;
      lastDark = dark;
      setDark(dark);
      utils.set(stage, { backgroundColor: dark ? NIGHT : PAPER, color: dark ? MOON : INK });
    };
    const onResize = () => {
      vhNow = window.innerHeight;
      const next = collectBeats(spine, rigName);
      if (next.chapters.length) beats = next;
      syncTone();
    };
    relayout = onResize;
    window.addEventListener("scroll", syncTone, { passive: true });
    window.addEventListener("resize", onResize);
    syncTone();
    return () => {
      window.removeEventListener("scroll", syncTone);
      window.removeEventListener("resize", onResize);
      observer.disconnect();
      cleanup();
    };
  }

  setDark(Boolean(first.dark));

  let current = 0;
  const setName = (index: number) => {
    if (index === current || !nameEl) return;
    current = index;
    animate(nameEl, {
      textContent: scrambleText({ text: beats.states[index].name, chars: "uppercase", cursor: true }),
      duration: 520,
    });
  };

  // The scroll timeline for the current beats. A rebuild disposes the old
  // timeline (and its scroll observer), returns every target to the first
  // beat, rebuilds from fresh measurements and seeks to where the old one
  // stood, so the stage stays where the reader is. A height change fires no
  // scroll update, so the rebuild sets the name and tone for the reader's
  // position itself.
  const build = () => {
    const rebuilt = timeline !== null;
    const resumeAt = timeline ? timeline.currentTime : 0;
    if (timeline) {
      timeline.revert();
      timeline = null;
      for (const track of tracks) track.length = 0;
      poseTracks.length = 0;
      const next = collectBeats(spine, rigName);
      if (next.chapters.length) beats = next;
      first = beats.states[0];
      showFirst(true);
    }
    const { scenes, beatOf, kept, chapters, offsets, states } = beats;
    const total = Math.max(1, spine.offsetHeight - vh);
    const sceneHeights = scenes.map((el) => el.offsetHeight);
    const heights = kept.map((i) => sceneHeights[i]);
    scenes.forEach((el, i) => utils.set(el, { color: states[Math.max(0, beatOf[i] - 1)].dark ? MOON : INK }));
    const showBeat = (t: number) => {
      setName(beatAt(offsets, t, vh * 0.5));
      setDark(Boolean(states[beatAt(offsets, t, vh * 0.52)].dark));
    };

    const tl: Timeline = createTimeline({
      defaults: { ease: "inOut(3)" },
      autoplay: onScroll({
        target: spine,
        enter: "top top",
        leave: "bottom bottom",
        sync: 0.6,
        onUpdate: (self) => showBeat(self.progress * total),
      }),
    });

    tl.add({ duration: total }, 0);
    timeline = tl;
    if (rig) poseSteps(rig, states[0]).forEach(({ target, params }) => poseTracks.push({ mount: target, track: [], pose: { ...params } }));
    const poseCursor = poseTracks.map((p) => ({ ...p.pose }));
    const timing: BeatTiming[] = [{ start: 0, span: 0, end: 0, hold: 0 }];

    let orbitRot = states[0].cam.rot;
    const spun: Record<string, number> = {};

    for (let c = 1; c < states.length; c++) {
      const next = states[c];
      const prev = states[c - 1];
      const o = offsets[c];
      const start = clamp(o - vh * 0.95, 0, total - 2);
      const end = clamp(o - vh * 0.2, start + 1, total);
      const span = end - start;
      const nextStart = c + 1 < states.length ? clamp(offsets[c + 1] - vh * 0.95, end + 1, total) : total;
      const hold = nextStart - end;
      timing.push({ start, span, end, hold });

      if (rig && vp) {
        let rot = next.cam.rot;
        while (rot - orbitRot > 180) rot -= 360;
        while (rot - orbitRot < -180) rot += 360;
        if (next.lap) while (rot <= orbitRot + 90) rot += 360;
        tl.add(vp.orbit, { rotateY: rot, y: next.cam.y + liftOf(next), duration: span, ease: "inOut(2)" }, start);
        tl.add(vp.pitch, { rotateX: next.cam.pitch, duration: span, ease: "inOut(2)" }, start);
        tl.add(vp.camera, { z: next.cam.dist * zoomOf(next), duration: span, ease: "inOut(2)" }, start);
        orbitRot = rot;

        poseSteps(rig, next).forEach(({ params }, n) => {
          const t0 = start + (span * 0.3 * ((n * 5) % 11)) / 10;
          poseTracks[n].track.push({ t0, t1: t0 + span * 0.62, from: poseCursor[n], to: params });
          poseCursor[n] = params;
        });
        lookSteps(rig, next).forEach(([target, params]) => {
          tl.add(target, { ...params, duration: span * 0.55, ease: "inOut(2)" }, start + span * 0.15);
        });
        if (rig.light) tl.add(rig.light, { intensity: next.light ?? 7, duration: span * 0.6 }, start + span * 0.3);

        if (hold > 40) {
          for (const [name, degrees] of Object.entries(next.spin ?? {})) {
            const spinner = rig.spinners[name];
            if (!spinner) continue;
            spun[name] = (spun[name] ?? 0) + degrees;
            tl.add(spinner, { rotateY: spun[name], duration: hold, ease: "linear" }, end);
          }
          orbitRot += next.formation?.includes("cadence") || next.formation?.includes("race") ? 30 : 12;
          tl.add(vp.orbit, { rotateY: orbitRot, duration: hold, ease: "linear" }, end);
        }
      }

      if (Boolean(next.dark) !== Boolean(prev.dark)) {
        const at = clamp(o - vh * 0.62, 0, total - 2);
        const len = vh * 0.2;
        // Every scene recolours, including row-mates folded into another card's beat (they share its top).
        const through = scenes.filter((_, k) => offsets[beatOf[k]] + sceneHeights[k] > at && offsets[beatOf[k]] < at + len + vh);
        tl.add(stage, { backgroundColor: next.dark ? NIGHT : PAPER, color: next.dark ? MOON : INK, duration: len, ease: "inOut(2)" }, at);
        if (through.length) tl.add(through, { color: next.dark ? MOON : INK, duration: len, ease: "inOut(2)" }, at);
      }

      const nextLabels = next.labels ?? [];
      const prevLabels = prev.labels ?? [];
      const leaving = labelsFor(prev).filter((l) => !nextLabels.includes(l.dataset.stageLabel ?? ""));
      const arriving = labelsFor(next).filter((l) => !prevLabels.includes(l.dataset.stageLabel ?? ""));
      if (leaving.length) tl.add(leaving, { opacity: 0, duration: vh * 0.1 }, start);
      if (arriving.length) tl.add(arriving, { opacity: 1, duration: vh * 0.12, delay: stagger(Math.min(vh * 0.04, (vh * 0.16) / arriving.length)) }, end - vh * 0.16);
    }
    if (rig) {
      unitTracks(rig, states, timing, instances.map((u, n) => startUnits?.[n] ?? u), arc, CONTINUOUS_HOLD_RIGS.has(rigName) ? vh * HOLD_CYCLE_VH : undefined).forEach((track, n) => (tracks[n] = track));
      hero = arc && startUnits ? holdPoints(rig, first, startUnits) : null;
    }

    const stepChapters = chapters.map((el, c) => ({ el, c })).filter(({ el }) => el.dataset.step !== undefined);
    if (steps && stepChapters.length) {
      const firstStep = stepChapters[0].c;
      const lastStep = stepChapters[stepChapters.length - 1].c;
      tl.add(steps, { opacity: 1, duration: vh * 0.2 }, clamp(offsets[firstStep] - vh * 0.4, 0, total - 1));
      tl.add(steps, { opacity: 0, duration: vh * 0.15 }, clamp(offsets[lastStep] + heights[lastStep] - vh * 0.9, 0, total - 1));
      stepChapters.forEach(({ el, c }) => {
        const s = Number(el.dataset.step);
        const from = clamp(offsets[c] - vh * 0.5, 0, total - 1);
        const to = clamp(offsets[c] + heights[c] - vh * 0.5, from + 1, total);
        if (scrubFills[s]) tl.add(scrubFills[s], { scaleX: [0, 1], duration: to - from, ease: "linear" }, from);
        if (scrubs[s]) {
          tl.add(scrubs[s], { opacity: [SCRUB_IDLE, 1], duration: vh * 0.1, ease: "linear" }, from);
          if (c !== lastStep) tl.add(scrubs[s], { opacity: SCRUB_IDLE, duration: vh * 0.1, ease: "linear" }, to);
        }
      });
    }

    if (resumeAt > 0) tl.seek(Math.min(resumeAt, tl.duration));
    // Scroll progress through the spine, in the same pixels as `offsets`.
    if (rebuilt) showBeat(clamp(-spine.getBoundingClientRect().top, 0, total));
  };
  build();
  relayout = build;

  if (vp && rig) {
    const renderLoop = engineScope.execute(() => createTimer({ onUpdate: draw }));
    loop = renderLoop;
    engineScope.execute(() =>
      onScroll({
        target: spine,
        onEnter: () => renderLoop.play(),
        onLeave: () => renderLoop.pause(),
      }),
    );

    live = setupLive(stage, vp, rig, instances, labels, anchors, labelCenters, telemetry);

    utils.set(vp.dolly, { z: 12 });
    if (rig.intro.length) utils.set(rig.intro, { y: 5 });
    if (instances.length) pop.forEach((p) => (p.s = 0.0001));

    engineScope.execute(() => rig.idle.forEach((fn) => fn()));
    scanner?.start();

    const viewport = vp;
    const built = rig;
    viewport
      .prepare()
      .then(() => new Promise((resolve) => requestAnimationFrame(resolve)))
      .then(() => {
        if (disposed) return;
        ready = true;
        if (!lost) stage.classList.add("is-engine");
        measureLabels();
        measureHostScreen();
        measureCopy();
        // The intro starts without input; a slow compile can land after the idle sleep, which would freeze its first
        // frame, so the engine stays awake until the intro has played.
        releaseIntro = wake();
        const intro = engineScope.execute(() =>
          createTimeline({ defaults: { ease: "out(4)" }, onComplete: () => releaseIntro() }).add(viewport.dolly, { z: 0, duration: 2200, ease: "out(3)" }, 0),
        );
        if (built.intro.length) {
          intro.add(built.intro, { y: 0, duration: 1200, ease: "outBack(1.25)", delay: stagger(90) }, 250);
        }
        if (instances.length) {
          pop.forEach((p, n) => intro.add(p, { s: 1, duration: 700, ease: "outBack(2)" }, 1200 + n * 28));
        }
        draw();
        engineReady();
      })
      .catch(() => {
        failed = true;
        stage.classList.add("is-fallback");
        engineReady();
      });
  } else {
    engineReady();
  }

  return cleanup;
}
