import { animate } from "animejs";
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, Group, Mesh, TorusGeometry, Vector3, type Material, type Object3D } from "three";
import { ink } from "@/lib/engine/palette";
import { must } from "@/lib/must";
import { createKit, deg, frac, noise, path, rad, unit, yaw, type Rig, type Vec } from "@/lib/rigs/kit";
import type { Unit } from "@/lib/rigs/types";

const DECK = 0.38;
const AXIS = 2.5;
const EX = -3.5;
const EY = 1.6;
const PX = -1.55;
const PR = 0.85;
const AIM = Math.atan2(AXIS - EY, PX - EX);
const MOUTH: Vec = [EX + Math.cos(AIM) * 0.72, EY + Math.sin(AIM) * 0.72, 0];
const CORE: Vec = [PX, AXIS, 0];
const TX = [-0.3, 0.45, 1.2, 1.95];
const TR = [0, 0.72, 1.3, 0.72];
const ANG = [[90], [90, 210, 330], [60, 120, 180, 240, 300, 360], [30, 150, 270]];
const HX = 2.5;
const RVX = 2.86;
const GX = 3.2;
const GTOP = 3.15;
const RAIL_END = 3.44;
const SX = 3.68;
const RIDE = AXIS + 0.17;
const HEAD: Vec = [HX, AXIS, 0];
const BIN = 1.55;
const DROP: Vec = [SX - 0.05, AXIS - 0.25, 0];
const RACK_Y = 4.5;
const CARDS = [-1.45, -0.95, -0.45, 0.05];
const SOCKETS = [-3.0, -1.5, 0, 1.5, 3.0];
const SOCK_Z = 1.2;
const LX = -0.48;
const SPEC: Vec = [-0.55, 3.75, 1.0];
const LINES: [number, number][] = [
  [0, 3],
  [1, 4],
  [1, 2],
  [2, 3],
  [2, 2],
  [1, 3],
  [2, 3],
  [2, 2],
  [1, 3],
  [0, 2],
];
const TIERS = [3, 6, 12, 6];
const BEND: Vec[] = [
  [PX - 0.42, AXIS + 0.16, 0],
  [PX, AXIS + 0.58, 0],
  [PX + 0.42, AXIS + 0.16, 0],
];
const FEED: Vec[] = [
  [HX - 0.4, AXIS, 0],
  HEAD,
  [HX + 0.22, RIDE, 0],
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

function nodeAt(t: number, i: number): Vec {
  const a = rad(must(must(ANG[t], "tier angles")[i], "tier angle"));
  return [must(TX[t], "tier x"), AXIS + Math.sin(a) * must(TR[t], "tier radius"), Math.cos(a) * must(TR[t], "tier radius")];
}

const child = (j: number) => Math.floor((j + 1) / 2) % 3;

function route(n: number): Vec[] {
  const i = n % 3;
  const j = i * 2 + (Math.floor(n / 3) % 2);
  return [nodeAt(0, 0), nodeAt(1, i), nodeAt(2, j), nodeAt(3, child(j))];
}

function edgesInto(t: number): [Vec, Vec][] {
  if (t === 1) return must(ANG[1], "tier 1 angles").map((_, i) => [nodeAt(0, 0), nodeAt(1, i)]);
  if (t === 2) return must(ANG[2], "tier 2 angles").map((_, j) => [nodeAt(1, Math.floor(j / 2)), nodeAt(2, j)]);
  if (t === 3) return [...must(ANG[2], "tier 2 angles").map((_, j): [Vec, Vec] => [nodeAt(2, j), nodeAt(3, child(j))]), ...must(ANG[3], "tier 3 angles").map((_, k): [Vec, Vec] => [nodeAt(3, k), HEAD])];
  return [];
}

function orbit(n: number, step: number): Vec {
  const t = n < 3 ? 0 : n < 9 ? 1 : n < 21 ? 2 : 3;
  const i = n - must([0, 3, 9, 21][t], "tier start");
  const pulse = Math.sin((step * 2 - t * 0.25) * Math.PI * 2);
  const r = (TR[t] || 0.36) + pulse * 0.08;
  const a = (i / must(TIERS[t], "tier size")) * Math.PI * 2 + step * Math.PI * 2 * (t % 2 ? -1 : 1) + t * 0.8;
  return [must(TX[t], "tier x") + (t ? 0.32 : -0.3) + Math.max(0, pulse) * 0.1, AXIS + Math.sin(a) * r, Math.cos(a) * r];
}

function front(p: Vec): Vec {
  return [p[0], p[1], p[2] + 0.22];
}

function trail(n: number): Vec[] {
  const r = route(n).map(front);
  const last = must(r[r.length - 1], "trail end");
  return [...r, [last[0] + 0.34, last[1], last[2]]];
}

function slot(j: number): Vec {
  return [SX + 0.05 + ((j % 2) - 0.5) * 0.2, BIN + 0.22 + Math.floor(j / 6) * 0.22, ((Math.floor(j / 2) % 3) - 1) * 0.28];
}

function carry(p: Vec, spin = 0): Unit {
  return unit(p, 0, spin, 0, 0.85);
}

function bend(a: Vec, b: Vec, c: Vec, t: number): Vec {
  const u = 1 - t;
  return [a[0] * u * u + 2 * b[0] * u * t + c[0] * t * t, a[1] * u * u + 2 * b[1] * u * t + c[1] * t * t, a[2] * u * u + 2 * b[2] * u * t + c[2] * t * t];
}

function loop(points: Vec[]) {
  const p = path([...points, must(points[0], "loop start")]);
  return (t: number) => p(frac(t));
}

function ray(parent: Object3D, from: Vec, to: Vec, thickness: number, material: Material) {
  const a = new Vector3(...from);
  const b = new Vector3(...to);
  const dir = b.clone().sub(a);
  const mesh = new Mesh(new BoxGeometry(thickness, Math.max(dir.length(), 0.001), thickness), material);
  mesh.position.copy(a.add(b).multiplyScalar(0.5));
  mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), dir.normalize());
  parent.add(mesh);
  return mesh;
}

export function buildPrismRig(): Rig {
  const k = createKit({ floor: 4.4 });
  const { m } = k;

  const bench = k.part("bench");
  for (const x of [-3.72, 3.78]) for (const z of [-1.24, 1.24]) bench.add(k.box(0.48, 0.12, 0.48, m.deep, [x, 0.06, z]));
  bench.add(k.box(8.0, 0.2, 3.0, m.body, [0.05, 0.22, 0]));
  bench.add(k.box(8.04, 0.05, 3.04, m.violet, [0.05, 0.31, 0]));
  bench.add(k.box(7.7, 0.06, 2.7, m.panel, [0.05, 0.35, 0]));
  bench.add(k.box(7.2, 0.012, 0.06, m.violet, [0.1, DECK + 0.006, 0]));
  for (const x of SOCKETS) {
    bench.add(k.box(0.52, 0.05, 0.3, m.deep, [x, DECK + 0.025, SOCK_Z]));
    bench.add(k.box(0.14, 0.03, 0.05, m.crystal, [x, DECK + 0.05, SOCK_Z + 0.19]));
  }

  const emitter = k.part("emitter");
  emitter.add(k.box(0.62, 0.06, 0.62, m.deep, [EX, DECK + 0.03, 0]));
  emitter.add(k.cyl(0.09, 0.12, EY - 0.3 - DECK, 10, m.metal, [EX, (DECK + EY - 0.3) / 2, 0]));
  emitter.add(k.box(0.34, 0.1, 0.7, m.violet, [EX, EY - 0.3, 0]));
  emitter.add(k.cyl(0.08, 0.08, 0.66, 12, m.deep, [EX, EY - 0.2, 0]).rotateX(Math.PI / 2));
  const housing = new Group();
  housing.position.set(EX, EY, 0);
  housing.rotation.z = AIM;
  emitter.add(housing);
  housing.add(k.box(0.9, 0.46, 0.56, m.body, [-0.05, 0, 0]));
  housing.add(k.box(0.92, 0.07, 0.58, m.violet, [-0.05, -0.08, 0]));
  housing.add(k.box(0.1, 0.38, 0.5, m.deep, [-0.54, 0, 0]));
  for (const x of [-0.4, -0.26]) housing.add(k.box(0.04, 0.12, 0.5, m.metal, [x, 0.28, 0]));
  housing.add(k.box(0.36, 0.1, 0.36, m.panel, [0.1, 0.28, 0]));
  const prompt = new Group();
  prompt.position.set(0.1, 0.4, 0);
  housing.add(prompt);
  prompt.add(k.box(0.28, 0.22, 0.02, m.violet));
  housing.add(k.cyl(0.12, 0.17, 0.3, 14, m.metal, [0.53, 0, 0]).rotateZ(-Math.PI / 2));
  const focusHolder = new Group();
  focusHolder.position.set(0.7, 0, 0);
  focusHolder.rotation.z = -Math.PI / 2;
  housing.add(focusHolder);
  const focus = k.spinner("focus", new Group());
  focusHolder.add(focus);
  focus.add(k.torus(0.16, 0.03, m.violet));
  for (const x of [-0.16, 0.16]) focus.add(k.box(0.05, 0.06, 0.1, m.deep, [x, 0, 0]));
  k.anchor("prompt", emitter, [EX - 0.05, EY + 0.75, 0]);

  const beam = k.part("beam");
  const core = k.glowMaterial(ink.neon, 0.85);
  const halo = k.glowMaterial(ink.glow, 0.16);
  const exit: Vec = [must(TX[0], "tier 0 x"), AXIS, 0];
  ray(beam, MOUTH, CORE, 0.045, core);
  ray(beam, MOUTH, CORE, 0.16, halo);
  ray(beam, CORE, exit, 0.04, core);
  ray(beam, CORE, exit, 0.14, halo);
  const lane = new Group();
  const along = new Vector3(CORE[0] - MOUTH[0], CORE[1] - MOUTH[1], 0);
  const reach = along.length();
  lane.position.set(...MOUTH);
  lane.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), along.normalize());
  beam.add(lane);
  const beads = [0, 1].map(() => {
    const b = new Mesh(new BoxGeometry(0.09, 0.2, 0.09), core);
    lane.add(b);
    return b;
  });

  const prism = k.part("prism", { x: PX, y: AXIS });
  const glass = k.solid(new CylinderGeometry(PR, PR, 0.9, 3), m.glass);
  glass.rotation.x = -Math.PI / 2;
  prism.add(glass);
  for (const z of [-0.47, 0.47]) {
    const bezel = k.solid(new TorusGeometry(PR, 0.035, 4, 3), m.violet, [0, 0, z], 40);
    bezel.rotation.z = Math.PI / 2;
    prism.add(bezel);
  }
  prism.add(k.box(0.12, 0.08, 1.04, m.metal, [0, PR + 0.02, 0]));
  const crystal = k.beacon(prism, [0, 0, 0], 0.3, 1.4, 9);
  k.anchor("prism", prism, [0, PR + 0.42, 0]);

  const mount = k.part("mount");
  const SY = AXIS - PR / 2 - 0.05;
  mount.add(k.cyl(0.62, 0.66, 0.1, 24, m.panel, [PX, SY, 0]));
  mount.add(k.cyl(0.67, 0.67, 0.03, 24, m.violet, [PX, SY - 0.05, 0]));
  mount.add(k.cyl(0.16, 0.2, 0.16, 12, m.deep, [PX, SY - 0.13, 0]));
  mount.add(k.cyl(0.06, 0.06, SY - 0.2 - DECK, 10, m.metal, [PX, (SY - 0.2 + DECK) / 2, 0]));
  for (const d of [30, 150, 270]) {
    const a = rad(d);
    const foot: Vec = [PX + Math.sin(a) * 0.95, DECK, Math.cos(a) * 0.95];
    k.rod(mount, foot, [PX + Math.sin(a) * 0.2, SY - 0.15, Math.cos(a) * 0.2], 0.06, m.metal);
    mount.add(k.box(0.24, 0.06, 0.24, m.deep, [foot[0], DECK + 0.03, foot[2]]));
  }
  mount.add(k.box(0.32, 0.06, 0.32, m.deep, [must(TX[0], "tier 0 x"), DECK + 0.03, 0]));
  mount.add(k.cyl(0.045, 0.06, AXIS - 0.24 - DECK, 8, m.metal, [must(TX[0], "tier 0 x"), (AXIS - 0.24 + DECK) / 2, 0]));
  mount.add(k.cyl(0.13, 0.1, 0.06, 12, m.violet, [must(TX[0], "tier 0 x"), AXIS - 0.24, 0]));
  const dialHolder = new Group();
  dialHolder.position.set(PX, SY - 0.1, 0);
  mount.add(dialHolder);
  const dial = k.spinner("dial", new Group());
  dialHolder.add(dial);
  dial.add(k.torus(0.92, 0.022, m.metal));
  for (let n = 0; n < 3; n++) {
    const a = (n / 3) * Math.PI * 2;
    dial.add(k.box(0.14, 0.06, 0.08, m.violet, [Math.sin(a) * 0.92, 0, Math.cos(a) * 0.92]));
    const spoke = k.box(0.03, 0.02, 0.3, m.metal, [Math.sin(a) * 0.77, 0, Math.cos(a) * 0.77]);
    spoke.rotation.y = a;
    dial.add(spoke);
  }

  const pulses = TX.map(() => k.glowMaterial(ink.neon, 0.2));
  TX.forEach((x, t) => {
    const tier = k.part(`tier${t}`, { x, y: AXIS });
    const local = (p: Vec): Vec => [p[0] - x, p[1] - AXIS, p[2]];
    const s = t === 0 ? 1.25 : 1;
    must(ANG[t], "tier angles").forEach((_, i) => {
      const p = local(nodeAt(t, i));
      tier.add(k.box(0.32 * s, 0.32 * s, 0.14, m.panel, p));
      tier.add(k.box(0.22 * s, 0.22 * s, 0.02, t === 0 ? m.crystal : m.violet, [p[0], p[1], p[2] + 0.08]));
    });
    if (TR[t]) {
      const wave = new Mesh(new TorusGeometry(TR[t], 0.014, 6, 64), pulses[t]);
      wave.rotation.y = Math.PI / 2;
      tier.add(wave);
    }
    edgesInto(t).forEach(([from, to]) => {
      k.rod(tier, local(from), local(to), 0.028, m.metal);
      ray(tier, local(from), local(to), 0.07, must(pulses[t], "tier pulse"));
    });
  });
  k.anchor("graph", beam, [must(TX[2], "tier 2 x") + 0.35, AXIS + must(TR[2], "tier 2 radius") + 0.25, 0]);

  const rack = k.part("rack");
  const [x0, x1] = [-1.8, 0.35];
  const mx = (x0 + x1) / 2;
  rack.add(k.box(0.4, 0.06, 0.4, m.deep, [mx, DECK + 0.03, -1.25]));
  rack.add(k.box(0.1, RACK_Y - DECK, 0.1, m.metal, [mx, (RACK_Y + DECK) / 2, -1.25]));
  rack.add(k.box(0.14, 0.3, 0.14, m.violet, [mx, RACK_Y - 0.6, -1.25]));
  rack.add(k.box(0.09, 0.09, 1.25, m.metal, [mx, RACK_Y, -0.62]));
  rack.add(k.box(x1 - x0 + 0.1, 0.12, 0.16, m.body, [(x0 + x1) / 2, RACK_Y, 0]));
  rack.add(k.box(x1 - x0 + 0.12, 0.04, 0.18, m.violet, [(x0 + x1) / 2, RACK_Y - 0.07, 0]));
  CARDS.forEach((x, q) => {
    const card = k.part(`q${q}`, { x, y: RACK_Y + 0.06, rotateX: -84 }, rack, false);
    card.add(k.box(0.42, 0.56, 0.035, m.panel, [0, 0.28, 0]));
    card.add(k.box(0.42, 0.09, 0.045, m.violet, [0, 0.49, 0]));
    card.add(k.box(0.09, 0.09, 0.05, m.crystal, [0, 0.22, 0]));
  });
  k.anchor("questions", rack, [(x0 + x1) / 2, RACK_Y + 0.85, 0]);

  const rail = k.part("rail");
  const funnel = k.cyl(0.12, 0.26, 0.34, 10, m.panel, HEAD);
  funnel.rotation.z = -Math.PI / 2;
  rail.add(funnel);
  const lip = k.torus(0.26, 0.03, m.violet, [HX - 0.17, AXIS, 0], false);
  lip.rotation.y = Math.PI / 2;
  rail.add(lip);
  rail.add(k.box(RAIL_END - HX, 0.06, 0.14, m.metal, [(HX + RAIL_END) / 2, AXIS - 0.07, 0]));
  rail.add(k.box(RAIL_END - HX, 0.03, 0.18, m.violet, [(HX + RAIL_END) / 2, AXIS - 0.115, 0]));
  rail.add(k.box(0.3, 0.06, 0.3, m.deep, [HX, DECK + 0.03, 0]));
  rail.add(k.cyl(0.05, 0.06, AXIS - 0.3 - DECK, 8, m.metal, [HX, (AXIS - 0.3 + DECK) / 2, 0]));
  const stator = k.torus(0.4, 0.025, m.metal, [RVX, AXIS + 0.1, 0], false);
  stator.rotation.y = Math.PI / 2;
  rail.add(stator);
  const reviewHolder = new Group();
  reviewHolder.position.set(RVX, AXIS + 0.1, 0);
  reviewHolder.rotation.z = -Math.PI / 2;
  rail.add(reviewHolder);
  const review = k.spinner("review", new Group());
  reviewHolder.add(review);
  review.add(k.torus(0.32, 0.02, m.violet));
  for (let n = 0; n < 3; n++) {
    const a = (n / 3) * Math.PI * 2;
    review.add(k.box(0.1, 0.08, 0.1, m.deep, [Math.sin(a) * 0.32, 0, Math.cos(a) * 0.32]));
  }
  rail.add(k.box(0.44, 0.06, 0.44, m.deep, [SX, DECK + 0.03, 0]));
  rail.add(k.cyl(0.07, 0.09, BIN - 0.08 - DECK, 10, m.metal, [SX, (BIN - 0.08 + DECK) / 2, 0]));
  rail.add(k.box(0.5, 0.05, 1.02, m.violet, [SX, BIN - 0.06, 0]));
  rail.add(k.box(0.42, 0.04, 0.94, m.panel, [SX, BIN - 0.02, 0]));
  for (const z of [-0.47, 0.47]) rail.add(k.box(0.5, 0.1, 0.04, m.metal, [SX, BIN + 0.02, z]));
  k.ripple(rail, [SX, BIN + 0.01, 0], 0.34, 3, 2600);

  const gate = k.part("gate");
  for (const z of [-0.44, 0.44]) {
    gate.add(k.box(0.3, 0.06, 0.3, m.deep, [GX, DECK + 0.03, z]));
    gate.add(k.box(0.12, GTOP - DECK, 0.12, m.body, [GX, (GTOP + DECK) / 2, z]));
  }
  gate.add(k.box(0.18, 0.16, 1.04, m.panel, [GX, GTOP + 0.08, 0]));
  gate.add(k.box(0.2, 0.05, 1.06, m.violet, [GX, GTOP + 0.02, 0]));
  k.gem(gate, [GX, GTOP + 0.3, 0], 0.09, 1.5);
  for (const [name, z] of [
    ["gateL", -0.38],
    ["gateR", 0.38],
  ] as const) {
    const side = Math.sign(z);
    const leaf = k.part(name, { x: GX, z }, gate, false);
    leaf.add(k.box(0.05, 0.56, 0.36, m.violet, [0, AXIS + 0.24, -side * 0.18]));
    leaf.add(k.box(0.06, 0.36, 0.2, m.panel, [0, AXIS + 0.24, -side * 0.18]));
  }
  k.anchor("ship", gate, [GX, GTOP + 0.62, 0]);

  k.units();

  const flows = Array.from({ length: 27 }, (_, n) => path([MOUTH, ...BEND, [must(TX[0], "tier 0 x") - 0.4, AXIS, 0.22], ...trail(n), ...FEED, [RAIL_END, RIDE, 0], DROP, slot(26 - n)]));
  k.formations["prism:stream"] = (n, step) => carry(must(flows[n], "stream path")(clamp01((n / 26) * 0.85 + step * 0.55)), n * 13);
  k.moving["prism:stream"] = { frames: 32, reach: 1 };

  k.formations["prism:layer"] = (n, step) => {
    const inner = n < 9;
    const i = inner ? n : n - 9;
    const r = inner ? 0.62 : 1.16;
    const a = (i / (inner ? 9 : 18)) * Math.PI * 2 + step * Math.PI * (inner ? 2 : -1.2);
    return unit([LX, AXIS + Math.sin(a) * r, Math.cos(a) * r], 90 - deg(a), 90, 0, inner ? 0.8 : 0.95);
  };
  k.moving["prism:layer"] = { frames: 24, reach: 1 };

  const specSlots = LINES.flatMap(([indent, len], row) =>
    Array.from({ length: len }, (_, c): Vec => {
      const p = yaw([(indent + c) * 0.31, -row * 0.25, 0], -24);
      return [SPEC[0] + p[0], SPEC[1] + p[1], SPEC[2] + p[2]];
    }),
  );
  const drop: Vec[] = [
    [EX + 0.2, EY + 1.3, 0],
    [MOUTH[0] + 0.3, MOUTH[1] + 0.55, 0],
    [MOUTH[0] + 0.32, MOUTH[1] + 0.15, 0],
  ];
  const specLanes = specSlots.map((s) => path([...drop, ...BEND, [-0.6, AXIS + 0.4, 0.7], s]));
  k.formations["prism:spec"] = (n, step) => unit(must(specLanes[n], "spec lane")(clamp01(1.05 - (n / 26) * 1.05 + step * 1.05)), 0, -24, 0, 0.72);
  k.moving["prism:spec"] = { frames: 28, reach: 1 };

  const asks = CARDS.map((x, q) => {
    const z = 0.3 + q * 0.2;
    const lo: Vec = [PX + (q - 1.5) * 0.16, AXIS + 1.2, z];
    const hi: Vec = [x, RACK_Y + 0.34, z];
    const c: Vec = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, z];
    const u: Vec = [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, 0];
    const len = Math.hypot(u[0], u[1]) || 1;
    return { c, u, v: [(-u[1] / len) * 0.26, (u[0] / len) * 0.26] as const };
  });
  k.formations["prism:ask"] = (n, step) => {
    const q = n % 4;
    const { c, u, v } = must(asks[q], "ask");
    const a = ((Math.floor(n / 4) / (q < 3 ? 7 : 6)) + step * 1.5) * Math.PI * 2;
    return unit([c[0] + u[0] * Math.cos(a) + v[0] * Math.sin(a), c[1] + u[1] * Math.cos(a) + v[1] * Math.sin(a), c[2]], 0, deg(a), 0, 0.85);
  };
  k.moving["prism:ask"] = { frames: 32, reach: 1 };

  k.formations["prism:waves"] = (n, step) => unit(orbit(n, step), 0, n * 29 + step * 360, 0, 0.85);
  k.moving["prism:waves"] = { frames: 32, reach: 1 };

  const ships = Array.from({ length: 27 }, (_, n) => {
    return path([...trail(n), ...FEED, [RVX, RIDE, 0], [GX, RIDE, 0], [RAIL_END, RIDE, 0], DROP, slot(n)]);
  });
  k.formations["prism:ship"] = (n, step) => carry(must(ships[n], "ship path")(clamp01(0.85 - (n / 26) * 0.85 + step * 0.75)), n * 13);
  k.moving["prism:ship"] = { frames: 32, reach: 1 };

  k.formations["prism:guess"] = (n, step) => {
    const swirl = step * Math.PI * 2;
    const cloud: Vec = [
      EX + 0.3 + (noise(n, 2) - 0.5) * 1.8 + Math.sin(swirl * 1.5 + n) * 0.3,
      3.7 + (noise(n, 3) - 0.5) * 1.2 + Math.cos(swirl * 1.2 + n * 2) * 0.3,
      0.3 + (noise(n, 4) - 0.5) * 1.8 + Math.sin(swirl + n * 3) * 0.25,
    ];
    const to = orbit(n, step);
    const e = ease((step * 1.5 - noise(n, 8) * 0.5) / 0.5);
    const p = bend(cloud, [PX + 0.3, AXIS + 1.85, (cloud[2] + to[2]) * 0.3], to, e);
    return unit(p, (1 - e) * (noise(n, 5) * 360 + step * 300), (1 - e) * noise(n, 6) * 360 + step * 200, 0, 0.85);
  };
  k.moving["prism:guess"] = { frames: 48, reach: 1 };

  const hostLoops = SOCKETS.map((x, h) => {
    const from: Vec = [PX + 0.25 + (h - 2) * 0.1, AXIS + 0.25, 0.75];
    const mx = (from[0] + x) / 2;
    const curve = new CatmullRomCurve3(
      [from, [mx, AXIS + 0.6, 1.75], [x, DECK + 0.3, SOCK_Z], [mx, 1.2, 1.55]].map((p) => new Vector3(p[0], p[1], p[2])),
      true,
      "centripetal",
    );
    return loop(
      curve
        .getSpacedPoints(80)
        .slice(0, -1)
        .map((p): Vec => [p.x, p.y, p.z]),
    );
  });
  k.formations["prism:hosts"] = (n, step) => {
    const h = n % 5;
    return unit(must(hostLoops[h], "host loop")(Math.floor(n / 5) / (h < 2 ? 6 : 5) + step * 0.8), 0, n * 23, 0, 0.85);
  };
  k.moving["prism:hosts"] = { frames: 32, reach: 1 };

  k.idle.push(
    () => animate(crystal, { rotateY: 360, duration: 12000, ease: "linear", loop: true }),
    () => beads.forEach((b, n) => animate(b, { y: [0, reach], duration: 1500, delay: n * 750, ease: "linear", loop: true })),
    () => pulses.forEach((mat, t) => animate(mat, { opacity: [0.06, 0.6], duration: 1200, delay: t * 300, ease: "inOut(2)", loop: true, alternate: true })),
    () => animate(prompt, { y: [0.36, 0.44], duration: 1800, ease: "inOut(2)", loop: true, alternate: true }),
  );

  return k.finish();
}
