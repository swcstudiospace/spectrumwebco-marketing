/**
 * Rig motion probe: how the 27 stage cubes move on a rig, scene by scene, the way lib/motion/spine.ts plays them.
 *
 *   npx tsx scripts/rig-motion-probe.ts                    # all eight rigs
 *   npx tsx scripts/rig-motion-probe.ts wire paper         # some of them (landing is always measured as the bar)
 *   npx tsx scripts/rig-motion-probe.ts casestudy:pumpgrok # a case-study variant (default ompos)
 *
 * Rigs: landing (lib/rigs/engine.ts over lib/engine/scenes.ts), tools, library, wire, catalogue, book, paper, casestudy.
 * Scenes are the page orders the geometry tests enumerate (news-stage-geometry.test.ts PAGES and LANDING_SCENES,
 * casestudy-stage-geometry.test.ts SCENES, tools.test.ts CHAPTERS). Desk alternates (latest.ai, hero.web3, empty) are
 * measured as holds but left out of the transition sequence: a page shows one of them.
 *
 * Model (spine.ts startEngine): a transit moves each cube from where its last hold ended to the next formation at step 0,
 * eased inOut(3) over 0.62 of the beat and starting 0.38 * ((n * 7) % 27) / 26 into it; the parts ease to the next pose on
 * their own offsets. The path is a straight lerp, or spine.ts arcPoints where the rig sets rigMeta arcTransit. A hold
 * plays holdPoints (spine.ts) linearly. The first scene gets no hold track, so a hero's cubes rest (unitIdle bob and spin
 * only), except on arc rigs, whose hero hold plays on the clock (spine.ts heroSway); their first transit is measured from
 * the hero hold's far end. The machine is every mesh under rig.root but the swarm and shadow (as
 * in the geometry tests), as world AABBs per mesh; glow (depthWrite off), glass and torus meshes are skipped as see-through
 * or hollow. Camera math is the tests' cameraFor at 1440x900, drift 0.
 *
 * Columns, world units (a cube is about 0.24):
 *   travel   mean / min over transits of the mean cube transit length;  rewind  share of cube transits reversing the hold
 *   hold     mean cube path over a played hold;  mono  CV of that path across cubes (0 = every cube travels alike)
 *   gap      least cube-centre distance;  overlap  share of frames with two cubes closer than one cube
 *   inHold / inMove  share of cube samples inside a machine AABB;  cross  cubes per transit whose path enters the machine
 *   lock     |mean transit direction| (1 = all cubes move one way);  spread  RMS of projected centres (px)
 *   aspect   minor/major axis of the projected cloud;  sym  mirror error / spread (0 = left-right symmetric)
 *   idle     the rig's unitIdle spin / tilt / sway / hover
 *
 * Then, per rig: its formations, worst scenes and transits, and numbered findings against the landing bar (stacked or
 * clumping cubes, cubes parked in the machine, static holds, one formation repeated, transits through the machine,
 * snap-backs, lockstep slides). Thresholds are in `findings`.
 */
import { Box3, Group, Mesh, PerspectiveCamera, TorusGeometry, Vector3, type Material } from "three";
import { eases } from "animejs";
import { CASE_STUDY_VARIANTS } from "@/lib/case-study-engine";
import { CASESTUDY_MAX_BEATS, CASESTUDY_SCENES, beatScene } from "@/lib/case-study-stage";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { arcPoints, pointAt } from "@/lib/motion/arc";
import { holdPoints } from "@/lib/motion/spine";
import { must } from "@/lib/must";
import { buildBookRig } from "@/lib/rigs/book";
import { buildCasestudyRig } from "@/lib/rigs/casestudy";
import { buildCatalogueRig } from "@/lib/rigs/catalogue";
import { buildEngineRig } from "@/lib/rigs/engine";
import { applyPose, rad, type Rig } from "@/lib/rigs/kit";
import { buildLibraryRig } from "@/lib/rigs/library";
import { buildPaperRig } from "@/lib/rigs/paper";
import { rigMeta } from "@/lib/rigs/meta";
import { stateFor } from "@/lib/rigs/states/index";
import { BEAT_VIEWS, beatViewScene, listingWindowScene } from "@/lib/rigs/states/listing-windows";
import { buildToolsRig } from "@/lib/rigs/tools";
import type { Cam, RigName, RigState, Unit } from "@/lib/rigs/types";
import { buildWireRig } from "@/lib/rigs/wire";

// The kit's shadow texture draws on a canvas; the geometry tests' 2D stub is enough.
Object.assign(globalThis, {
  document: { createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }) },
});

type V = [number, number, number];
type Cloud = { at: (V | null)[]; size: number[] };
type Poses = Record<string, Record<string, number>>;
type Probe = { rig: RigName; build: () => Rig; scenes: string[] };

const range = <T>(n: number, f: (k: number) => T): T[] => Array.from({ length: n }, (_, k) => f(k));
const views = (keys: [string, boolean][]) => keys.flatMap(([k, v]) => (v ? [k, ...range(BEAT_VIEWS, (b) => beatViewScene(k, b + 1))] : [k]));
const windows = (base: string) => [base, ...range(19, (k) => listingWindowScene(base, k + 1))];
const ALTERNATE = /\.(ai|tech|web3)$|^empty$/;
const LANDING = ["home-core", "home-about", "home-offers", "home-build", "home-blueprint", "home-cadence", "home-ship", "home-who", "home-shelf", "home-faq-0", "home-faq-1", "home-faq-2", "home-outro"];

const PROBES: Record<string, (variant?: string) => Probe> = {
  landing: () => ({ rig: "engine", build: buildEngineRig, scenes: LANDING }),
  tools: () => ({ rig: "tools", build: buildToolsRig, scenes: ["hero", "agents", "stack", "sandbox", "desk", "plan", "outro"] }),
  library: () => ({ rig: "library", build: buildLibraryRig, scenes: ["hero", "latest", "archive", "topics", "follow"] }),
  wire: () => ({
    rig: "wire",
    build: buildWireRig,
    scenes: ["hero", "latest", "latest.ai", "latest.tech", "latest.web3", "empty", ...windows("archive"), "desks", "standards", "faq", "follow"],
  }),
  catalogue: () => ({ rig: "catalogue", build: buildCatalogueRig, scenes: ["hero", ...windows("catalogue"), "contact"] }),
  book: () => ({ rig: "book", build: buildBookRig, scenes: views([["hero", false], ["intro", true], ...range(9, (k): [string, boolean] => [`s${k}`, true]), ["s9", false], ["end", true]]) }),
  paper: () => ({
    rig: "paper",
    build: buildPaperRig,
    scenes: views([
      ...["hero", "hero.ai", "hero.tech", "hero.web3"].map((k): [string, boolean] => [k, false]),
      ...["photo", "story", ...range(16, (k) => `s${k}`), "post", "sources"].map((k): [string, boolean] => [k, true]),
      ["faq", false],
      ["end", true],
    ]),
  }),
  casestudy: (variant = "ompos") => ({
    rig: "casestudy",
    build: () => buildCasestudyRig(must(CASE_STUDY_VARIANTS[variant], `case-study variant ${variant}`)),
    scenes: ["hero", ...range(CASESTUDY_MAX_BEATS, beatScene), CASESTUDY_SCENES.faq, CASESTUDY_SCENES.sources, CASESTUDY_SCENES.related, CASESTUDY_SCENES.download, CASESTUDY_SCENES.back],
  }),
};

const easeUnits = eases.inOut(3);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const dist = (a: V, b: V) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const cv = (xs: number[]) => {
  const m = mean(xs);
  return m > 1e-6 ? Math.sqrt(mean(xs.map((x) => (x - m) ** 2))) / m : 0;
};
const f = (x: number, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : "-");
const pct = (x: number) => `${(x * 100).toFixed(0)}%`;

function unitsOf(rig: Rig, s: RigState, step = 0): Unit[] {
  const formation = must(rig.formations[must(s.formation, `${s.name} formation`)], `${s.formation} formation`);
  return range(UNIT_COUNT, (n) => ({ scale: 1, ...formation(n, step, s) }));
}

const posesOf = (rig: Rig, s: RigState): Poses =>
  Object.fromEntries(Object.keys(rig.parts).map((n): [string, Record<string, number>] => [n, { ...rig.base[n], ...(s.parts?.[n] ?? {}) } as Record<string, number>]));

function setPoses(rig: Rig, poses: Poses) {
  for (const [n, part] of Object.entries(rig.parts)) applyPose(part, must(poses[n], `${n} pose`));
  rig.root.updateMatrixWorld(true);
}

// spine.ts poseTracks: part i starts 0.3 * ((i * 5) % 11) / 10 into the beat and eases over 0.62 of it.
function blendPoses(from: Poses, to: Poses, t: number): Poses {
  return Object.fromEntries(
    Object.keys(to).map((n, i): [string, Record<string, number>] => {
      const p = easeUnits(clamp01((t - (0.3 * ((i * 5) % 11)) / 10) / 0.62));
      const a = must(from[n], n);
      const b = must(to[n], n);
      return [
        n,
        Object.fromEntries(
          Object.keys(b).map((k): [string, number] => {
            const end = must(b[k], k);
            const start = a[k] ?? end;
            return [k, start + (end - start) * p];
          }),
        ),
      ];
    }),
  );
}

function machine(rig: Rig): Box3[] {
  const glass = rig.materials.glass;
  const scale = new Vector3();
  const out: Box3[] = [];
  rig.root.traverse((o) => {
    if (!(o instanceof Mesh) || o === rig.swarm || o === rig.shadow || !o.visible || o.geometry instanceof TorusGeometry) return;
    const mats: Material[] = Array.isArray(o.material) ? o.material : [o.material];
    if (mats.some((m) => m === glass || !m.depthWrite)) return;
    o.getWorldScale(scale);
    if (scale.x < 1e-3 && scale.y < 1e-3 && scale.z < 1e-3) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    out.push(must(o.geometry.boundingBox ?? undefined, "bounding box").clone().applyMatrix4(o.matrixWorld));
  });
  return out;
}

const inside = (boxes: Box3[], p: V) => boxes.some((b) => p[0] >= b.min.x && p[0] <= b.max.x && p[1] >= b.min.y && p[1] <= b.max.y && p[2] >= b.min.z && p[2] <= b.max.z);

function cloudOf(rig: Rig, units: Unit[]): Cloud {
  const swarm = must(rig.swarm ?? undefined, "swarm");
  const parent = must(swarm.parent ?? undefined, "swarm parent");
  if (!swarm.geometry.boundingBox) swarm.geometry.computeBoundingBox();
  const ext = must(swarm.geometry.boundingBox ?? undefined, "unit box").getSize(new Vector3());
  const unit = Math.max(ext.x, ext.y, ext.z) * parent.getWorldScale(new Vector3()).x;
  const v = new Vector3();
  return {
    at: units.map((u) => ((u.scale ?? 1) < 0.05 ? null : (v.set(u.x, u.y, u.z).applyMatrix4(parent.matrixWorld).toArray() as V))),
    size: units.map((u) => unit * (u.scale ?? 1)),
  };
}

/** Least centre distance, and whether any two visible cubes sit closer than one cube. */
function clump(c: Cloud): { gap: number; overlap: boolean } {
  let gap = Number.POSITIVE_INFINITY;
  let overlap = false;
  for (let i = 0; i < c.at.length; i++) {
    const a = c.at[i];
    if (!a) continue;
    for (let j = i + 1; j < c.at.length; j++) {
      const b = c.at[j];
      if (!b) continue;
      const d = dist(a, b);
      gap = Math.min(gap, d);
      if (d < (must(c.size[i], "size") + must(c.size[j], "size")) / 2) overlap = true;
    }
  }
  return { gap, overlap };
}

// news-stage-geometry.test.ts cameraFor: the canvas fills 66% of the width, H - 64 tall; at 1440x900 no narrow zoom applies.
function project(cam: Cam, pts: V[], W = 1440, H = 900): [number, number][] {
  const cw = W * 0.66;
  const ch = H - 64;
  const orbit = new Group();
  const pitch = new Group();
  const camera = new PerspectiveCamera(24, cw / ch, 0.1, 200);
  orbit.position.y = cam.y;
  orbit.rotation.y = rad(cam.rot);
  pitch.rotation.x = rad(cam.pitch);
  camera.position.z = cam.dist;
  orbit.add(pitch);
  pitch.add(camera);
  orbit.updateMatrixWorld(true);
  const v = new Vector3();
  return pts.map((p) => {
    v.set(...p).project(camera);
    return [(v.x * 0.5 + 0.5) * cw, (-v.y * 0.5 + 0.5) * ch];
  });
}

/** RMS spread (px), minor/major axis ratio, and mirror error over spread of a projected cloud. */
function silhouette(pts: [number, number][]) {
  const cx = mean(pts.map((p) => p[0]));
  const cy = mean(pts.map((p) => p[1]));
  const xx = mean(pts.map((p) => (p[0] - cx) ** 2));
  const yy = mean(pts.map((p) => (p[1] - cy) ** 2));
  const xy = mean(pts.map((p) => (p[0] - cx) * (p[1] - cy)));
  const root = Math.sqrt(((xx - yy) / 2) ** 2 + xy ** 2);
  const spread = Math.sqrt(xx + yy);
  const mirror = mean(pts.map(([x, y]) => Math.min(...pts.map((q) => Math.hypot(2 * cx - x - q[0], y - q[1])))));
  return { spread, aspect: Math.sqrt(Math.max(0, (xx + yy) / 2 - root) / Math.max(1e-9, (xx + yy) / 2 + root)), sym: spread > 0 ? mirror / spread : 0 };
}

type SceneStat = {
  scene: string;
  formation: string;
  authored: boolean;
  played: boolean;
  hold: number;
  mono: number;
  frames: number;
  overlaps: number;
  gap: number;
  restGap: number;
  inHold: number;
  spread: number;
  aspect: number;
  sym: number;
};
type MoveStat = { from: string; to: string; same: boolean; travel: number; cross: number; lock: number; rewind: number; inMove: number; gap: number; overlaps: number; frames: number };
type Report = { name: string; rig: Rig; scenes: SceneStat[]; moves: MoveStat[]; rewinds: [number, number] };

function measure(name: string, probe: Probe): Report {
  const rig = probe.build();
  const arc = rigMeta[probe.rig].arcTransit;
  const states = new Map(probe.scenes.map((k): [string, RigState] => [k, stateFor(probe.rig, k)]));
  const holdEnds = new Map<string, { end: Unit[]; velocity: (V | null)[] }>();
  const scenes: SceneStat[] = [];

  for (const [key, s] of states) {
    const rest = unitsOf(rig, s);
    const held = must(holdPoints(rig, s, rest) ?? undefined, `${key} hold`);
    setPoses(rig, posesOf(rig, s));
    const boxes = machine(rig);
    const keys = range(must(held[0], "hold").length, (k) => held.map((h) => must(h[k], "hold key")));
    // Keyframes and their midpoints: the spine lerps linearly between keyframes.
    const frames = keys.flatMap((u, k) => {
      const next = keys[k + 1];
      return next ? [u, u.map((a, n) => ({ ...a, x: (a.x + must(next[n], "u").x) / 2, y: (a.y + must(next[n], "u").y) / 2, z: (a.z + must(next[n], "u").z) / 2 }))] : [u];
    });
    const clouds = frames.map((u) => cloudOf(rig, u));
    const keyClouds = keys.map((u) => cloudOf(rig, u));
    const paths = range(UNIT_COUNT, (n) =>
      keyClouds.slice(1).reduce((sum, c, k) => {
        const a = must(keyClouds[k], "cloud").at[n];
        const b = c.at[n];
        return a && b ? sum + dist(a, b) : sum;
      }, 0),
    ).filter((_, n) => must(keyClouds[0], "cloud").at[n]);
    const last = must(keyClouds[keyClouds.length - 1], "last");
    const before = must(keyClouds[Math.max(0, keyClouds.length - 2)], "before");
    holdEnds.set(key, {
      end: must(keys[keys.length - 1], "end"),
      velocity: last.at.map((p, n) => {
        const q = before.at[n];
        return p && q ? [p[0] - q[0], p[1] - q[1], p[2] - q[2]] : null;
      }),
    });
    let samples = 0;
    let within = 0;
    let overlaps = 0;
    let gap = Number.POSITIVE_INFINITY;
    for (const c of clouds) {
      const k = clump(c);
      gap = Math.min(gap, k.gap);
      if (k.overlap) overlaps++;
      for (const p of c.at) {
        if (!p) continue;
        samples++;
        if (inside(boxes, p)) within++;
      }
    }
    const visible = must(clouds[0], "rest").at.filter((p): p is V => p !== null);
    const shape = visible.length > 2 ? silhouette(project(s.cam, visible)) : { spread: 0, aspect: 0, sym: 0 };
    scenes.push({
      scene: key,
      formation: must(s.formation, "formation"),
      authored: Boolean(rig.moving[must(s.formation, "formation")]),
      played: Boolean(arc) || (key !== probe.scenes[0] && !key.startsWith("hero")),
      hold: mean(paths),
      mono: cv(paths),
      frames: clouds.length,
      overlaps,
      gap,
      restGap: clump(must(clouds[0], "rest")).gap,
      inHold: samples ? within / samples : 0,
      ...shape,
    });
  }

  const sequence = probe.scenes.filter((k) => !ALTERNATE.test(k));
  const moves: MoveStat[] = [];
  const rewinds: [number, number] = [0, 0];
  for (let c = 1; c < sequence.length; c++) {
    const a = must(sequence[c - 1], "from");
    const b = must(sequence[c], "to");
    const sa = must(states.get(a), a);
    const sb = must(states.get(b), b);
    const first = c === 1;
    const from = first && !arc ? unitsOf(rig, sa) : must(holdEnds.get(a), a).end;
    const target = unitsOf(rig, sb);
    const to = from.map((u, n) => ({ ...u, ...must(target[n], "target") }));
    const arcs = arc ? from.map((u, n) => arcPoints(u, must(to[n], "to"), n, arc)) : null;
    const pa = posesOf(rig, sa);
    const pb = posesOf(rig, sb);
    const T = 16;
    const crossed = new Set<number>();
    let samples = 0;
    let within = 0;
    let overlaps = 0;
    let gap = Number.POSITIVE_INFINITY;
    const clouds: Cloud[] = [];
    for (let i = 0; i <= T; i++) {
      const t = i / T;
      setPoses(rig, blendPoses(pa, pb, t));
      const boxes = machine(rig);
      const ps = range(UNIT_COUNT, (n) => easeUnits(clamp01((t - (0.38 * ((n * 7) % UNIT_COUNT)) / (UNIT_COUNT - 1)) / 0.62)));
      const units = from.map((u, n) => {
        const v = must(to[n], "to");
        const p = must(ps[n], "p");
        if (arcs) {
          const at = { ...u };
          pointAt(must(arcs[n], "arc"), p, at);
          return at;
        }
        const lerp = (x: number, y: number) => x + (y - x) * p;
        return { ...u, x: lerp(u.x, v.x), y: lerp(u.y, v.y), z: lerp(u.z, v.z), scale: lerp(u.scale ?? 1, v.scale ?? 1) };
      });
      const cloud = cloudOf(rig, units);
      clouds.push(cloud);
      const k = clump(cloud);
      gap = Math.min(gap, k.gap);
      if (k.overlap) overlaps++;
      cloud.at.forEach((p, n) => {
        if (!p) return;
        samples++;
        if (!inside(boxes, p)) return;
        within++;
        const pn = must(ps[n], "p");
        if (pn > 0.02 && pn < 0.98) crossed.add(n);
      });
    }
    const start = must(clouds[0], "start");
    const end = must(clouds[T], "end");
    const ds = range(UNIT_COUNT, (n) => {
      const p = start.at[n];
      const q = end.at[n];
      return p && q ? ([q[0] - p[0], q[1] - p[1], q[2] - p[2]] as V) : null;
    });
    const lengths = ds.filter((d): d is V => d !== null).map((d) => Math.hypot(...d));
    const sum: V = [0, 0, 0];
    let moving = 0;
    let reversed = 0;
    let judged = 0;
    ds.forEach((d, n) => {
      if (!d) return;
      const len = Math.hypot(...d);
      if (len < 0.05) return;
      moving++;
      for (let k = 0; k < 3; k++) sum[k] += must(d[k], "d") / len;
      const vel = first ? null : must(holdEnds.get(a), a).velocity[n];
      const speed = vel ? Math.hypot(...vel) : 0;
      if (!vel || speed < 1e-3) return;
      judged++;
      if ((vel[0] * d[0] + vel[1] * d[1] + vel[2] * d[2]) / (speed * len) < -0.5) reversed++;
    });
    rewinds[0] += reversed;
    rewinds[1] += judged;
    moves.push({
      from: a,
      to: b,
      same: sa.formation === sb.formation,
      travel: mean(lengths),
      cross: crossed.size,
      lock: moving ? Math.hypot(...sum) / moving : 0,
      rewind: judged ? reversed / judged : 0,
      inMove: samples ? within / samples : 0,
      gap,
      overlaps,
      frames: T + 1,
    });
  }
  return { name, rig, scenes, moves, rewinds };
}

type Summary = {
  travel: number;
  minTravel: number;
  minAt: string;
  rewind: number;
  hold: number;
  mono: number;
  gap: number;
  overlap: number;
  inHold: number;
  inMove: number;
  cross: number;
  lock: number;
  spread: number;
  aspect: number;
  sym: number;
  formations: number;
  idle: string;
};

function summary(r: Report): Summary {
  const played = r.scenes.filter((s) => s.played);
  const frames = r.scenes.reduce((a, s) => a + s.frames, 0) + r.moves.reduce((a, m) => a + m.frames, 0);
  const overlaps = r.scenes.reduce((a, s) => a + s.overlaps, 0) + r.moves.reduce((a, m) => a + m.overlaps, 0);
  const minMove = r.moves.reduce<MoveStat | null>((lo, m) => (!lo || m.travel < lo.travel ? m : lo), null);
  return {
    travel: mean(r.moves.map((m) => m.travel)),
    minTravel: minMove?.travel ?? 0,
    minAt: minMove ? `${minMove.from}>${minMove.to}` : "-",
    rewind: r.rewinds[1] ? r.rewinds[0] / r.rewinds[1] : 0,
    hold: mean(played.map((s) => s.hold)),
    mono: mean(played.map((s) => s.mono)),
    gap: Math.min(...r.scenes.map((s) => s.gap), ...r.moves.map((m) => m.gap)),
    overlap: frames ? overlaps / frames : 0,
    inHold: mean(r.scenes.map((s) => s.inHold)),
    inMove: mean(r.moves.map((m) => m.inMove)),
    cross: mean(r.moves.map((m) => m.cross)),
    lock: mean(r.moves.map((m) => m.lock)),
    spread: mean(r.scenes.map((s) => s.spread)),
    aspect: mean(r.scenes.map((s) => s.aspect)),
    sym: mean(r.scenes.map((s) => s.sym)),
    formations: new Set(r.scenes.map((s) => s.formation)).size,
    idle: `${r.rig.unitIdle.spin}/${r.rig.unitIdle.tilt}/${r.rig.unitIdle.sway}/${r.rig.unitIdle.hover}`,
  };
}

function table(rows: string[][]) {
  const widths = must(rows[0], "header").map((_, c) => Math.max(...rows.map((r) => (r[c] ?? "").length)));
  const line = (r: string[]) => `| ${r.map((x, c) => x.padEnd(must(widths[c], "width"))).join(" | ")} |`;
  return [line(must(rows[0], "header")), `|${widths.map((w) => "-".repeat(w + 2)).join("|")}|`, ...rows.slice(1).map(line)].join("\n");
}

function byFormation(r: Report) {
  const groups = new Map<string, SceneStat[]>();
  for (const s of r.scenes) groups.set(s.formation, [...(groups.get(s.formation) ?? []), s]);
  return [...groups].map(([formation, ss]) => {
    const played = ss.filter((s) => s.played);
    return {
      formation,
      scenes: ss.length,
      authored: must(ss[0], "scene").authored,
      hold: played.length ? mean(played.map((s) => s.hold)) : Number.NaN,
      mono: played.length ? mean(played.map((s) => s.mono)) : Number.NaN,
      overlap: ss.reduce((a, s) => a + s.overlaps, 0) / ss.reduce((a, s) => a + s.frames, 0),
      gap: Math.min(...ss.map((s) => s.gap)),
      restGap: Math.min(...ss.map((s) => s.restGap)),
      inHold: mean(ss.map((s) => s.inHold)),
      spread: mean(ss.map((s) => s.spread)),
      sym: mean(ss.map((s) => s.sym)),
    };
  });
}

/** Numbered findings against the landing bar, one per kind. Thresholds are relative to landing where it has a value. */
function findings(r: Report, bar: Summary): string[] {
  const out: string[] = [];
  const forms = byFormation(r);
  const moves = r.moves;
  const list = (xs: string[], n = 6) => `${xs.slice(0, n).join(", ")}${xs.length > n ? ` (+${xs.length - n} more)` : ""}`;
  const flag = (label: string, hits: string[]) => {
    if (hits.length) out.push(`${label}: ${list(hits)}`);
  };
  const by = <T>(xs: T[], key: (x: T) => number) => [...xs].sort((a, b) => key(b) - key(a));
  flag(
    "stacked cubes at rest (two or more share a centre, so fewer than 27 read)",
    forms.filter((g) => g.restGap < 0.02).map((g) => `${g.formation} gap ${f(g.restGap)}`),
  );
  flag(
    "cubes pass through each other mid-hold (centres within 0.02)",
    forms.filter((g) => g.gap < 0.02 && g.restGap >= 0.02).map((g) => `${g.formation} gap ${f(g.gap)}`),
  );
  flag(
    `clumps (touching cubes in > ${pct(Math.max(0.1, bar.overlap * 2))} of hold frames; landing ${pct(bar.overlap)})`,
    by(forms.filter((g) => g.overlap > Math.max(0.1, bar.overlap * 2)), (g) => g.overlap).map((g) => `${g.formation} ${pct(g.overlap)}`),
  );
  flag(
    `parks cubes inside the machine (landing ${pct(bar.inHold)})`,
    forms.filter((g) => g.inHold > Math.max(0.05, bar.inHold * 2)).map((g) => `${g.formation} ${pct(g.inHold)}`),
  );
  flag(
    `static hold (under half the landing's ${f(bar.hold)} per cube)`,
    by(forms.filter((g) => Number.isFinite(g.hold) && g.hold < bar.hold * 0.5), (g) => -g.hold).map((g) => `${g.formation} ${f(g.hold)}`),
  );
  flag("no authored move (ambient breathe only)", forms.filter((g) => !g.authored).map((g) => g.formation));
  flag(
    `small silhouette (under 60% of the landing's ${f(bar.spread, 0)} px)`,
    forms.filter((g) => g.spread < bar.spread * 0.6).map((g) => `${g.formation} ${f(g.spread, 0)}px`),
  );
  const runs: string[] = [];
  for (let i = 0, start = 0; i <= moves.length; i++) {
    if (i < moves.length && must(moves[i], "move").same) continue;
    if (i - start >= 2) runs.push(`${must(moves[start], "move").from}..${must(moves[i - 1], "move").to} ${i - start + 1} scenes`);
    start = i + 1;
  }
  flag("one formation repeats (the same loop plays chapter after chapter)", runs);
  const cut = Math.max(6, Math.ceil(bar.cross * 1.5));
  flag(
    `cuts through the machine (>= ${cut} cubes on a path through it; landing mean ${f(bar.cross, 1)})`,
    by(moves.filter((m) => m.cross >= cut), (m) => m.cross).map((m) => `${m.from}>${m.to} ${m.cross}`),
  );
  flag(
    "snap-back (> 30% of cubes reverse the way their hold was moving)",
    by(moves.filter((m) => m.rewind > 0.3), (m) => m.rewind).map((m) => `${m.from}>${m.to} ${pct(m.rewind)}`),
  );
  flag(
    "lockstep (lock > 0.8: the whole cloud slides one way)",
    by(moves.filter((m) => m.lock > 0.8), (m) => m.lock).map((m) => `${m.from}>${m.to} ${f(m.lock)}`),
  );
  return out;
}

function main() {
  const args = process.argv.slice(2);
  const wanted = args.length ? args : Object.keys(PROBES);
  const runs = ["landing", ...wanted.filter((w) => w !== "landing")];
  const reports = runs.map((arg) => {
    const [name, variant] = arg.split(":") as [string, string | undefined];
    const probe = PROBES[name];
    if (!probe) throw new Error(`unknown rig ${name}; one of ${Object.keys(PROBES).join(", ")}`);
    return measure(arg, probe(variant));
  });
  const sums = reports.map((r) => [r, summary(r)] as const);
  const bar = must(sums[0], "landing")[1];
  const header = ["rig", "scenes", "forms", "travel", "min travel (at)", "rewind", "hold", "mono", "gap", "overlap", "inHold", "inMove", "cross", "lock", "spread", "aspect", "sym", "idle s/t/sw/h"];
  console.log(
    table([
      header,
      ...sums.map(([r, s]) => [r.name, String(r.scenes.length), String(s.formations), f(s.travel), `${f(s.minTravel)} (${s.minAt})`, pct(s.rewind), f(s.hold), f(s.mono), f(s.gap), pct(s.overlap), pct(s.inHold), pct(s.inMove), f(s.cross, 1), f(s.lock), f(s.spread, 0), f(s.aspect), f(s.sym), s.idle]),
    ]),
  );
  console.log(
    "\nSpine-wide: departure stagger is the spine's (n*7)%27 hash over 0.38 of the beat, the same on every rig. Transits are straight lerps and heroes play no hold, except on arc rigs (rigMeta arcTransit): curved transits, hero hold on the clock.",
  );
  for (const [r] of sums) {
    console.log(`\n## ${r.name}\n`);
    const forms = byFormation(r);
    const shown = forms.length > 14 ? [...forms].sort((a, b) => b.overlap - a.overlap).slice(0, 14) : forms;
    if (shown.length < forms.length) console.log(`${forms.length} formations; the ${shown.length} with most overlap:\n`);
    console.log(
      table([
        ["formation", "scenes", "authored", "hold", "mono", "overlap", "gap", "inHold", "spread", "sym"],
        ...shown.map((g) => [g.formation, String(g.scenes), g.authored ? "yes" : "no", f(g.hold), f(g.mono), pct(g.overlap), f(g.gap), pct(g.inHold), f(g.spread, 0), f(g.sym)]),
      ]),
    );
    const worst = <T>(xs: T[], key: (x: T) => number, n = 3) => [...xs].sort((a, b) => key(b) - key(a)).slice(0, n);
    console.log(`worst overlap: ${worst(r.scenes, (s) => s.overlaps / s.frames).map((s) => `${s.scene} ${pct(s.overlaps / s.frames)}`).join(", ")}`);
    console.log(`worst crossing: ${worst(r.moves, (m) => m.cross).map((m) => `${m.from}>${m.to} ${m.cross}`).join(", ")}`);
    console.log(`flattest holds: ${worst(r.scenes.filter((s) => s.played), (s) => -s.hold).map((s) => `${s.scene} ${f(s.hold)}`).join(", ")}`);
    console.log(`worst rewind: ${worst(r.moves, (m) => m.rewind).map((m) => `${m.from}>${m.to} ${pct(m.rewind)}`).join(", ")}`);
    if (r.name !== "landing") findings(r, bar).forEach((x, i) => console.log(`${i + 1}. ${x}`));
    r.rig.dispose();
  }
}

main();
