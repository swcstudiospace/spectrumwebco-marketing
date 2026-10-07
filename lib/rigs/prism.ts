import { animate } from "animejs";
import { BoxGeometry, CylinderGeometry, Group, Mesh, TorusGeometry, Vector3, type Material, type Object3D } from "three";
import { ink } from "@/lib/engine/palette";
import { createKit, deg, noise, path, rad, unit, yaw, type Rig, type UnitIdle, type Vec } from "@/lib/rigs/kit";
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
const RIDE = AXIS + 0.08;
const HEAD: Vec = [HX, AXIS, 0];
const BIN = 1.55;
const DROP: Vec = [SX - 0.05, AXIS - 0.25, 0];
const RACK_Y = 4.5;
const CARDS = [-1.45, -0.95, -0.45, 0.05];
const SOCKETS = [-3.0, -1.5, 0, 1.5, 3.0];
const SOCK_Z = 1.2;
const LX = -0.66;
const SPEC: Vec = [-0.55, 3.75, 1.0];
const LINES = [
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
const TILE: UnitIdle = { spin: 0, tilt: 5, sway: 9, hover: 0.05 };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function nodeAt(t: number, i: number): Vec {
  const a = rad(ANG[t][i]);
  return [TX[t], AXIS + Math.sin(a) * TR[t], Math.cos(a) * TR[t]];
}

const child = (j: number) => Math.floor((j + 1) / 2) % 3;

function route(n: number): Vec[] {
  const i = n % 3;
  const j = i * 2 + (Math.floor(n / 3) % 2);
  return [nodeAt(0, 0), nodeAt(1, i), nodeAt(2, j), nodeAt(3, child(j))];
}

function edgesInto(t: number): [Vec, Vec][] {
  if (t === 1) return ANG[1].map((_, i) => [nodeAt(0, 0), nodeAt(1, i)]);
  if (t === 2) return ANG[2].map((_, j) => [nodeAt(1, Math.floor(j / 2)), nodeAt(2, j)]);
  if (t === 3) return [...ANG[2].map((_, j): [Vec, Vec] => [nodeAt(2, j), nodeAt(3, child(j))]), ...ANG[3].map((_, k): [Vec, Vec] => [nodeAt(3, k), HEAD])];
  return [];
}

function dock(n: number) {
  if (n < 3) return { t: 0, at: nodeAt(0, 0), slot: n, count: 3 };
  const [t, from] = n < 9 ? [1, 3] : n < 21 ? [2, 9] : [3, 21];
  const m = n - from;
  return { t, at: nodeAt(t, m >> 1), slot: m & 1, count: 2 };
}

const NODES: Vec[] = ANG.flatMap((list, t) => list.map((_, i) => nodeAt(t, i)));

function slot(j: number): Vec {
  return [SX, BIN + 0.03 + Math.floor(j / 3) * 0.058, ((j % 3) - 1) * 0.3];
}

function carry(p: Vec): Unit {
  if (p[0] < PX - 0.02) return unit(p, 0, 0, deg(AIM), 0.4);
  if (p[0] < HX - 0.1) return unit(p, 0, 0, 0, 0.78);
  if (p[0] < RAIL_END + 0.02) return unit(p, 0, 0, 0, 0.8);
  return unit(p, -90, 0, 0, 0.8);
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
  const k = createKit({ floor: 4.4, unitGeometry: new BoxGeometry(0.4, 0.3, 0.05), unitIdle: TILE });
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
  const exit: Vec = [TX[0], AXIS, 0];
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
  mount.add(k.box(0.32, 0.06, 0.32, m.deep, [TX[0], DECK + 0.03, 0]));
  mount.add(k.cyl(0.045, 0.06, AXIS - 0.24 - DECK, 8, m.metal, [TX[0], (AXIS - 0.24 + DECK) / 2, 0]));
  mount.add(k.cyl(0.13, 0.1, 0.06, 12, m.violet, [TX[0], AXIS - 0.24, 0]));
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
    ANG[t].forEach((_, i) => {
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
      ray(tier, local(from), local(to), 0.07, pulses[t]);
    });
  });
  k.anchor("graph", beam, [TX[2] + 0.35, AXIS + TR[2] + 0.25, 0]);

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
  const stator = k.torus(0.34, 0.025, m.metal, [RVX, AXIS - 0.06, 0], false);
  stator.rotation.y = Math.PI / 2;
  rail.add(stator);
  const reviewHolder = new Group();
  reviewHolder.position.set(RVX, AXIS - 0.06, 0);
  reviewHolder.rotation.z = -Math.PI / 2;
  rail.add(reviewHolder);
  const review = k.spinner("review", new Group());
  reviewHolder.add(review);
  review.add(k.torus(0.26, 0.02, m.violet));
  for (let n = 0; n < 3; n++) {
    const a = (n / 3) * Math.PI * 2;
    review.add(k.box(0.1, 0.08, 0.1, m.deep, [Math.sin(a) * 0.26, 0, Math.cos(a) * 0.26]));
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

  const flows = Array.from({ length: 27 }, (_, n) => path([MOUTH, CORE, ...route(n), HEAD, [RAIL_END, RIDE, 0], DROP, slot(26 - n)]));
  k.formations["prism:stream"] = (n, step) => carry(flows[n](Math.min(1, (n / 26) * 1.12 + step * 0.5)));
  k.moving["prism:stream"] = { frames: 10, reach: 1 };

  k.formations["prism:layer"] = (n, step) => {
    const inner = n < 9;
    const i = inner ? n : n - 9;
    const r = inner ? 0.62 : 1.16;
    const a = (i / (inner ? 9 : 18)) * Math.PI * 2 + step * (inner ? 1.4 : -0.9);
    return unit([LX, AXIS + Math.sin(a) * r, Math.cos(a) * r], 90 - deg(a), 90, 0, inner ? 0.62 : 0.8);
  };
  k.moving["prism:layer"] = { frames: 8, reach: 1 };

  const specSlots = LINES.flatMap(([indent, len], row) =>
    Array.from({ length: len }, (_, c): Vec => {
      const p = yaw([(indent + c) * 0.31, -row * 0.25, 0], -24);
      return [SPEC[0] + p[0], SPEC[1] + p[1], SPEC[2] + p[2]];
    }),
  );
  const specLanes = specSlots.map((s) => path([MOUTH, CORE, [-0.6, AXIS + 0.4, 0.7], s]));
  k.formations["prism:spec"] = (n, step) => {
    const t = clamp01(2.0 - (n / 26) * 1.7 + step * 1.5);
    const p = specLanes[n](t);
    if (p[0] < PX) return unit(p, 0, 0, deg(AIM), 0.4);
    return unit(p, 0, -24, 0, 0.5 + 0.22 * clamp01((t - 0.6) / 0.4));
  };
  k.moving["prism:spec"] = { frames: 10, reach: 1 };

  k.formations["prism:ask"] = (n, step) => {
    const row = Math.floor(n / 9);
    const col = n % 9;
    const a = -60 + col * 15;
    const r = 1.5 + row * 0.42;
    const flip = clamp01((step * 1.4 - col / 8 - row * 0.08) * 4);
    return unit([PX + 0.5 + Math.sin(rad(a)) * r, AXIS - 0.55 + Math.cos(rad(a)) * r + flip * 0.08, 0.95 - row * 0.12], 0, flip * 180, a * (2 * flip - 1), 0.9 - row * 0.06);
  };
  k.moving["prism:ask"] = { frames: 8, reach: 1 };

  k.formations["prism:waves"] = (n, step) => {
    const d = dock(n);
    const a = (d.slot / d.count) * Math.PI * 2 + step * Math.PI * 2 * (d.t % 2 ? -1 : 1) + d.t * 0.8;
    const pulse = Math.max(0, Math.sin(step * Math.PI * 4 - d.t * 1.2));
    const r = 0.3 + pulse * 0.08;
    return unit([d.at[0] + Math.sin(a) * r, d.at[1] + pulse * 0.1, d.at[2] + Math.cos(a) * r], 0, deg(a), 0, 0.7 + pulse * 0.16);
  };
  k.moving["prism:waves"] = { frames: 12, reach: 1 };

  const ships = Array.from({ length: 27 }, (_, n) => {
    const r = route(n);
    return path([r[2], r[3], HEAD, [RVX, RIDE, 0], [GX, RIDE, 0], [RAIL_END, RIDE, 0], DROP, slot(n)]);
  });
  k.formations["prism:ship"] = (n, step) => carry(ships[n](clamp01(1.25 - (n / 26) * 1.5 + step * 0.6)));
  k.moving["prism:ship"] = { frames: 10, reach: 1 };

  k.formations["prism:guess"] = (n, step) => {
    if (n >= 14) {
      const p = NODES[n - 14];
      return unit([p[0], p[1], p[2] + 0.2], 0, 0, 0, 0.66);
    }
    return unit(
      [
        EX + 0.3 + (noise(n, 2) - 0.5) * 2.2 + Math.sin(step * 9 + n) * 0.16,
        3.1 + (noise(n, 3) - 0.5) * 2.0 + Math.cos(step * 7 + n * 2) * 0.14,
        0.3 + (noise(n, 4) - 0.5) * 2.2,
      ],
      noise(n, 5) * 360 + step * 140,
      noise(n, 6) * 360 + step * 220,
      noise(n, 7) * 90,
    );
  };
  k.moving["prism:guess"] = { frames: 6, reach: 1 };

  const hostLanes = Array.from({ length: 27 }, (_, n) => {
    const x = SOCKETS[n % 5];
    const j = Math.floor(n / 5);
    return path([CORE, [(x + PX) / 2, AXIS + 0.6, SOCK_Z / 2], [x, 1.3, SOCK_Z], [x, DECK + 0.1 + j * 0.1, SOCK_Z]]);
  });
  k.formations["prism:hosts"] = (n, step) => {
    const t = clamp01(1.3 - Math.floor(n / 5) * 0.3 + step * 0.9);
    const flat = clamp01((t - 0.8) / 0.2);
    return unit(hostLanes[n](t), -90 * flat, 0, 0, 0.7 + flat * 0.15);
  };
  k.moving["prism:hosts"] = { frames: 8, reach: 1 };

  k.idle.push(
    () => animate(crystal, { rotateY: 360, duration: 12000, ease: "linear", loop: true }),
    () => beads.forEach((b, n) => animate(b, { y: [0, reach], duration: 1500, delay: n * 750, ease: "linear", loop: true })),
    () => pulses.forEach((mat, t) => animate(mat, { opacity: [0.06, 0.6], duration: 1200, delay: t * 300, ease: "inOut(2)", loop: true, alternate: true })),
    () => animate(prompt, { y: [0.36, 0.44], duration: 1800, ease: "inOut(2)", loop: true, alternate: true }),
  );

  return k.finish();
}
