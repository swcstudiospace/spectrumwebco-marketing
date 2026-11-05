import { animate } from "animejs";
import {
  BoxGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Mesh,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
  type Material,
  type Object3D,
} from "three";
import { ink } from "@/lib/engine/palette";
import { createKit, path, rad, tilt, unit, yaw, type Kit, type Rig, type Vec } from "@/lib/rigs/kit";
import type { RigState } from "@/lib/rigs/types";
import { must } from "@/lib/must";

const DECK = 0.46;
const TIER = 1.38;
const TOP = 2.16;
const PLINTH = 2.38;
const CROWN = 3.55;
const CELL = 0.36;
const APO = CELL * Math.cos(Math.PI / 6);
const MOUTH = 0.28;
const LIP = 0.18;
const RL = 2.14;
const RU = 1.54;
const RP = 3.0;
const RIDE = DECK + 0.26;
const STEP = 360 / 7;
const STAGES: [number, ...number[]] = [-100, -60, -20, 20, 56];
const VERIFY = 20;
const TRACK: [number, number] = [-108, 62];
const DOCK = { a: 74, r: 4.0, top: 0.28 };
const HUMAN = { a: -78, r: 4.0, deck: 1.9 };

type Bay = { a: number; r: number; y: number };

// Geometry only: 14 bays on two tiers are stations, not a roster. The swarm is A01 (the spire) plus 29 specialists.
const BAYS: Bay[] = Array.from({ length: 14 }, (_, i) =>
  i < 7 ? { a: STEP / 4 + i * STEP, r: RL, y: DECK } : { a: (STEP * 3) / 4 + (i - 7) * STEP, r: RU, y: TIER },
);
const BUSY = [0, 1, 2, 5, 6, 7, 8, 11, 12, 13];

function at(a: number, r: number, y: number): Vec {
  return [Math.sin(rad(a)) * r, y, Math.cos(rad(a)) * r];
}

function perch(b: Bay, turn = 0, lift = 0): Vec {
  return at(b.a + turn, b.r + 0.08, b.y + APO * 2 + 0.24 + lift);
}

function slot(j: number): Vec {
  const k = j % 7;
  const [x, , z] = at(DOCK.a, DOCK.r, 0);
  const a = rad(k * 60 - 30);
  const d = k === 0 ? 0 : 0.3;
  return [x + Math.sin(a) * d, DOCK.top + 0.24 + Math.floor(j / 7) * 0.27, z + Math.cos(a) * d];
}

function coil(j: number, step: number): Vec {
  const [x, , z] = at(DOCK.a, DOCK.r, 0);
  const a = rad(j * 95 + step * 720);
  return [x + Math.sin(a) * 0.3, DOCK.top + 0.28 + j * 0.07, z + Math.cos(a) * 0.3];
}

function mix(a: Vec, b: Vec, t: number): Vec {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function bend(a: Vec, b: Vec, c: Vec, t: number): Vec {
  const u = 1 - t;
  return [a[0] * u * u + 2 * b[0] * u * t + c[0] * t * t, a[1] * u * u + 2 * b[1] * u * t + c[1] * t * t, a[2] * u * u + 2 * b[2] * u * t + c[2] * t * t];
}

const wave = (t: number) => 0.5 - 0.5 * Math.cos(t * Math.PI * 2);
const ease = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};

function hex(r: number, depth: number) {
  return new CylinderGeometry(r, r, depth, 6).rotateY(Math.PI / 6).rotateX(Math.PI / 2);
}

function band(r0: number, r1: number, a0: number, a1: number, depth: number) {
  const s = new Shape();
  s.absarc(0, 0, r1, rad(a0 - 90), rad(a1 - 90), false);
  s.absarc(0, 0, r0, rad(a1 - 90), rad(a0 - 90), true);
  return new ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 48 }).rotateX(-Math.PI / 2);
}

function beam(parent: Object3D, from: Vec, to: Vec, thickness: number, material: Material) {
  const a = new Vector3(...from);
  const b = new Vector3(...to);
  const dir = b.clone().sub(a);
  const mesh = new Mesh(new BoxGeometry(thickness, Math.max(dir.length(), 0.001), thickness), material);
  mesh.position.copy(a.add(b).multiplyScalar(0.5));
  mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), dir.normalize());
  parent.add(mesh);
  return mesh;
}

function station(k: Kit, parent: Object3D, a: number) {
  const g = new Group();
  g.rotation.y = rad(a);
  parent.add(g);
  for (const s of [-1, 1]) g.add(k.box(0.07, 0.62, 0.07, k.m.metal, [0, DECK + 0.31, RP + s * 0.24]));
  g.add(k.box(0.1, 0.08, 0.62, k.m.violet, [0, DECK + 0.66, RP]));
  return g;
}

type Cells = { cell: BufferGeometry; face: BufferGeometry; gate: BufferGeometry; rim: BufferGeometry };

function bay(k: Kit, parent: Object3D, b: Bay, i: number, geo: Cells) {
  const { m } = k;
  const g = new Group();
  g.position.set(...at(b.a, b.r, b.y));
  g.rotation.y = rad(b.a);
  parent.add(g);
  g.add(k.solid(geo.cell, m.body, [0, APO, 0]));
  g.add(k.solid(geo.face, m.deep, [0, APO, MOUTH + 0.012]));
  const rim = new Mesh(geo.rim, m.crystal);
  rim.position.set(0, APO, MOUTH + 0.022);
  g.add(rim);
  g.add(k.box(0.44, 0.045, LIP, m.panel, [0, 0.0225, MOUTH + LIP / 2]));
  const gate = k.part(`gate${i}`, { y: APO + 0.26, z: MOUTH + 0.036, rotateX: 90 }, g, false);
  gate.add(k.solid(geo.gate, m.violet, [0, -0.26, 0]));
  gate.add(k.box(0.46, 0.06, 0.04, m.deep, [0, -0.26, 0.03]));
}

export function buildHiveRig(): Rig {
  const k = createKit({ floor: 4.4 });
  const { m } = k;

  const deck = k.part("deck");
  deck.add(k.cyl(3.52, 3.62, 0.3, 14, m.body, [0, 0.15, 0]));
  deck.add(k.cyl(3.56, 3.56, 0.05, 14, m.violet, [0, 0.3, 0]));
  deck.add(k.cyl(3.42, 3.48, 0.14, 14, m.panel, [0, 0.39, 0]));

  const hive = k.part("hive");
  hive.add(k.cyl(1.9, 1.96, 0.84, 14, m.body, [0, DECK + 0.42, 0]));
  hive.add(k.cyl(2.04, 2.04, 0.03, 14, m.violet, [0, 1.315, 0]));
  hive.add(k.cyl(1.98, 2.0, 0.05, 14, m.panel, [0, 1.355, 0]));
  hive.add(k.cyl(1.3, 1.36, TOP - 0.04 - TIER, 14, m.body, [0, (TOP - 0.04 + TIER) / 2, 0]));
  hive.add(k.cyl(1.4, 1.4, 0.04, 14, m.violet, [0, TOP - 0.02, 0]));
  const lower = k.spinner("lower", new Group());
  const upper = k.spinner("upper", new Group());
  hive.add(lower, upper);
  const cells: Cells = { cell: hex(CELL, MOUTH * 2), face: hex(0.3, 0.02), gate: hex(0.3, 0.03), rim: new TorusGeometry(0.33, 0.026, 4, 6) };
  BAYS.forEach((b, i) => bay(k, i < 7 ? lower : upper, b, i, cells));
  const cable = k.glowMaterial(ink.neon, 0.55);
  ([
    ["linksLower", lower, 0],
    ["linksUpper", upper, 7],
  ] as const).forEach(([name, tier, from]) => {
    const links = k.part(name, { y: CROWN, scale: 0.0001 }, tier, false);
    BAYS.slice(from, from + 7).forEach((b) => beam(links, at(b.a, 0.9, 0), at(b.a, b.r, b.y + APO * 2 + 0.01 - CROWN), 0.022, cable));
  });
  k.anchor("bays", hive, at(40, 1.9, 2.3));

  const spire = k.part("spire");
  spire.add(k.cyl(0.98, 1.1, 0.22, 6, m.panel, [0, PLINTH - 0.11, 0]));
  spire.add(k.cyl(0.3, 0.46, 1.9, 6, m.body, [0, PLINTH + 0.95, 0]));
  for (const a of [0, 120, 240]) k.rod(spire, at(a, 0.5, PLINTH + 0.04), at(a, 0.34, PLINTH + 1.84), 0.06, m.metal);
  spire.add(k.cyl(0.47, 0.47, 0.08, 6, m.violet, [0, PLINTH + 0.36, 0]));
  spire.add(k.cyl(0.5, 0.38, 0.34, 6, m.violet, [0, 4.43, 0]));
  spire.add(k.cyl(0.52, 0.5, 0.07, 6, m.deep, [0, 4.5, 0]));
  spire.add(k.cyl(0.2, 0.42, 0.12, 6, m.panel, [0, 4.66, 0]));
  const hub = new Group();
  hub.position.y = CROWN;
  spire.add(hub);
  const crown = k.spinner("crown", new Group());
  hub.add(crown);
  crown.add(k.torus(0.9, 0.035, m.metal), k.torus(0.4, 0.05, m.violet));
  const nodes: Object3D[] = [];
  for (let s = 0; s < 3; s++) {
    const a = s * 120 + 60;
    const spoke = k.box(0.05, 0.04, 0.5, m.metal, at(a, 0.65, 0));
    spoke.rotation.y = rad(a);
    const node = k.cyl(0.1, 0.1, 0.12, 6, m.violet, at(a, 0.9, 0));
    crown.add(spoke, node);
    nodes.push(node);
  }
  const crystal = k.beacon(spire, [0, 5.06, 0], 0.24, 1.6, 7);
  k.anchor("orchestrator", spire, [0, 5.75, 0]);

  const pipe = k.part("pipeline");
  pipe.add(k.solid(band(RP - 0.19, RP + 0.19, TRACK[0], TRACK[1], 0.035), m.metal, [0, DECK, 0], 30));
  for (const r of [RP - 0.2, RP + 0.2]) {
    const rail = k.solid(new TorusGeometry(r, 0.022, 4, 64, rad(TRACK[1] - TRACK[0])).rotateX(Math.PI / 2), m.violet, [0, DECK + 0.05, 0], 40);
    rail.rotation.y = rad(TRACK[1] - 90);
    pipe.add(rail);
  }
  const tick = new BoxGeometry(0.05, 0.012, 0.26);
  for (let a = TRACK[0] + 6; a < TRACK[1]; a += 12) {
    if (STAGES.some((s) => Math.abs(s - a) < 5)) continue;
    const light = new Mesh(tick, m.crystal);
    light.position.set(...at(a, RP, DECK + 0.042));
    light.rotation.y = rad(a);
    pipe.add(light);
  }
  STAGES.filter((a) => a !== VERIFY).forEach((a, s) => {
    const arch = station(k, pipe, a);
    if (s === 0) arch.add(k.cyl(0.27, 0.09, 0.3, 6, m.violet, [0, DECK + 0.85, RP]));
  });
  const verify = new Group();
  verify.rotation.y = rad(VERIFY);
  pipe.add(verify);
  for (const s of [-1, 1]) verify.add(k.box(0.12, 1.2, 0.12, m.body, [0, DECK + 0.6, RP + s * 0.28]));
  verify.add(k.box(0.18, 0.18, 0.84, m.violet, [0, DECK + 1.29, RP]));
  const sill = new Mesh(new BoxGeometry(0.06, 0.03, 0.44), m.crystal);
  sill.position.set(0, DECK + 1.18, RP);
  verify.add(sill);
  k.gem(verify, [0, DECK + 1.56, RP], 0.1, 1.4);
  const scan = new Mesh(new BoxGeometry(0.03, 0.025, 0.46), k.glowMaterial(ink.neon, 0.7));
  scan.position.set(0, DECK + 0.5, RP);
  verify.add(scan);
  const barrier = k.part("barrier", { x: -0.1, y: DECK + 0.36, z: RP + 0.28, rotateX: 84 }, verify, false);
  barrier.add(k.box(0.06, 0.06, 0.54, m.violet, [0, 0, -0.29]));
  const tip = new Mesh(new BoxGeometry(0.07, 0.07, 0.07), m.crystal);
  tip.position.z = -0.57;
  barrier.add(tip);
  k.anchor("gate", verify, [0, DECK + 2.0, RP]);
  const from = at(TRACK[1], RP + 0.02, DECK + 0.02);
  const pad = at(DOCK.a, DOCK.r, DOCK.top);
  const gang = mix(from, pad, 1 - 0.4 / Math.hypot(pad[0] - from[0], pad[2] - from[2]));
  const ramp = new Vector3(gang[0] - from[0], gang[1] - from[1], gang[2] - from[2]);
  const deckway = k.box(0.34, 0.035, ramp.length(), m.metal);
  deckway.position.set(...mix(from, gang, 0.5));
  deckway.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), ramp.normalize());
  pipe.add(deckway);

  const dock = k.part("dock", { x: pad[0], z: pad[2], rotateY: DOCK.a });
  dock.add(k.cyl(0.42, 0.48, 0.2, 6, m.body, [0, 0.1, 0]));
  dock.add(k.cyl(0.46, 0.46, 0.03, 6, m.violet, [0, 0.215, 0]));
  dock.add(k.cyl(0.38, 0.42, 0.05, 6, m.panel, [0, 0.255, 0]));
  for (const s of [-1, 1]) dock.add(k.box(0.08, 1.32, 0.08, m.body, [s * 0.48, DOCK.top + 0.66, 0]));
  dock.add(k.box(1.1, 0.12, 0.14, m.violet, [0, DOCK.top + 1.38, 0]));
  const flag = k.gem(dock, [0, DOCK.top + 1.6, 0], 0.08, 1.4);
  k.ripple(dock, [0, DOCK.top + 0.01, 0], 0.38, 3, 2600);
  k.anchor("release", dock, [0, DOCK.top + 1.95, 0]);

  const [hx, , hz] = at(HUMAN.a, HUMAN.r, 0);
  const human = k.part("console", { x: hx, z: hz, rotateY: HUMAN.a });
  human.add(k.cyl(0.3, 0.36, 0.16, 6, m.body, [0, 0.08, 0]));
  human.add(k.cyl(0.32, 0.32, 0.03, 6, m.violet, [0, 0.175, 0]));
  human.add(k.cyl(0.09, 0.12, HUMAN.deck - 0.28, 6, m.metal, [0, (HUMAN.deck + 0.04) / 2, 0]));
  human.add(k.cyl(0.52, 0.42, 0.12, 6, m.panel, [0, HUMAN.deck - 0.06, 0]));
  human.add(k.cyl(0.54, 0.54, 0.03, 6, m.violet, [0, HUMAN.deck - 0.1, 0]));
  human.add(k.box(0.06, 0.24, 0.06, m.metal, [0, HUMAN.deck + 0.12, -0.2]));
  const desk = k.box(0.62, 0.05, 0.24, m.violet, [0, HUMAN.deck + 0.26, -0.2]);
  desk.rotation.x = 0.3;
  const screen = k.box(0.6, 0.36, 0.035, m.deep, [0, HUMAN.deck + 0.52, -0.3]);
  screen.rotation.x = -0.25;
  const lit = new Mesh(new BoxGeometry(0.5, 0.26, 0.012), m.crystal);
  lit.position.set(0, HUMAN.deck + 0.52, -0.278);
  lit.rotation.x = -0.25;
  human.add(desk, screen, lit);
  human.add(k.cyl(0.1, 0.14, 0.34, 8, m.deep, [0, HUMAN.deck + 0.17, 0.16], 40));
  human.add(k.solid(new SphereGeometry(0.095, 12, 8), m.deep, [0, HUMAN.deck + 0.45, 0.16], 40));
  k.anchor("human", human, [0, HUMAN.deck + 0.95, 0]);

  const mid = mix(from, gang, 0.6);
  const exit: Vec[] = [
    [mid[0], mid[1] + 0.3, mid[2]],
    [pad[0], DOCK.top + 0.55, pad[2]],
  ];
  const trackPts: Vec[] = [];
  for (let a = TRACK[0]; a <= TRACK[1] + 0.01; a += 4) trackPts.push(at(a, RP, RIDE));
  const run = trackPts.filter((p) => Math.atan2(p[0], p[2]) > rad(STAGES[0] + 2));
  const flows = Array.from({ length: 27 }, (_, n) => path([at(STAGES[0], RP, DECK + 1.25), at(STAGES[0], RP, RIDE), ...run, ...exit, slot(26 - n)]));

  const route: Vec[] = [
    at(TRACK[0], RP, RIDE),
    at(STAGES[0], RP, RIDE),
    at(-94, 1.4, 3.05),
    at(-82, 1.22, CROWN + 0.08),
    at(-70, 1.35, 3.1),
    perch(must(BAYS[12], "bay 12")),
    perch(must(BAYS[6], "bay 6")),
    at(-28, RP, RIDE),
    ...[-13, 2, 17, 32, 47, TRACK[1]].map((a) => at(a, RP, RIDE)),
    ...exit,
    slot(0),
  ];
  const curve = new CatmullRomCurve3(
    route.map((p) => new Vector3(...p)),
    false,
    "centripetal",
  );
  const thread = k.part("thread", { scale: 0.0001 }, k.root, false);
  thread.add(new Mesh(new TubeGeometry(curve, 260, 0.026, 4, false), k.glowMaterial(ink.neon, 0.7)));

  const orbits = k.part("orbits", { y: 3.35, scale: 0.0001 }, k.root, false);
  const orbit = k.glowMaterial(ink.neon, 0.4);
  for (let t = 0; t < 3; t++) {
    const o = new Mesh(new TorusGeometry(2.05, 0.012, 4, 96), orbit);
    o.rotation.order = "YXZ";
    o.rotation.set(Math.PI / 2 + rad(24), rad(t * 120 + 30), 0);
    orbits.add(o);
  }

  k.units();

  const turn = (s: RigState, name: string, step: number) => step * (s.spin?.[name] ?? 0);

  k.formations["hive:work"] = (n, step) => {
    if (n < 10) {
      const b = must(BAYS[must(BUSY[n], "busy bay")], "bay");
      return unit(perch(b, 0, 0.16 * wave(step * 2 + n * 0.17)), 0, b.a, 0, 0.9);
    }
    if (n < 12) {
      const a = (n - 10) * 180 + 40 + step * 360;
      return unit(at(a, 1.22, CROWN + 0.16), 0, a, 0, 0.8);
    }
    if (n < 24) {
      const a = STAGES[0] + ((n - 12) / 12) * (TRACK[1] - STAGES[0]) + step * 90;
      return unit(at(a, RP, RIDE), 0, a, 0, 0.9);
    }
    return unit(coil(n - 24, step), 0, (n - 24) * 95 + step * 720, 0, 0.85);
  };
  k.moving["hive:work"] = { frames: 24, reach: 1 };

  k.formations["hive:loop"] = (n, step) => {
    const a = STAGES[0] + (n / 27) * 360 + step * 180;
    return unit(at(a, RP, RIDE + 0.05 + Math.sin(rad(a * 3)) * 0.05), 0, a, 0, 0.9);
  };
  k.moving["hive:loop"] = { frames: 24, reach: 1 };

  k.formations["hive:team"] = (n, step, s) => {
    if (n < 14) {
      const b = must(BAYS[n], "team bay");
      const t = turn(s, n < 7 ? "lower" : "upper", step);
      return unit(perch(b, t), 0, b.a + t, 0, 0.9);
    }
    const m = n - 14;
    const b = must(BAYS[m], "team bay");
    const t = turn(s, m < 7 ? "lower" : "upper", step);
    const w = 0.06 + 0.82 * wave(step * 1.5 + m / 13);
    return unit(mix(at(b.a + t, 1.14, CROWN + 0.14), at(b.a + t, b.r + 0.02, b.y + APO * 2 + 0.56), w), 0, b.a + t, 0, 0.8);
  };
  k.moving["hive:team"] = { frames: 28, reach: 1 };

  k.formations["hive:held"] = (n, step, s) => {
    if (n < 14) {
      const a = (n / 14) * 360 + step * 180;
      return unit(at(a, 2.55, 2.25 + Math.sin(rad(a * 2)) * 0.08), 0, a, 0, 0.86);
    }
    if (n < 23) {
      const q = n - 14;
      const a = VERIFY - 10 - q * 6 - (24 + q * 7) * Math.pow(1 - Math.min(1, step), 1.6);
      return unit(at(a, RP, RIDE), 0, a, 0, 0.9);
    }
    const lift = s.parts?.console?.y ?? 0;
    if (n < 25) {
      const r = n - 23;
      const gate = at(VERIFY - 5.5, RP + (r ? 0.13 : -0.13), RIDE);
      if (step < 0.55) {
        const hop = Math.abs(Math.sin((step / 0.55) * Math.PI * 2));
        return unit([gate[0], gate[1] + hop * 0.6, gate[2]], 0, VERIFY, 0, 0.86);
      }
      const e = ease((step - 0.55) / 0.45);
      const screen = at(HUMAN.a + (r ? 6 : -6), HUMAN.r - 0.72, HUMAN.deck + 0.5 + lift);
      return unit(bend(gate, at(-30, 3.5, 2.6), screen, e), 0, VERIFY + (HUMAN.a - VERIFY) * e, 0, 0.86);
    }
    const a = (n - 25) * 180 + step * 360;
    const [hx, , hz] = at(HUMAN.a, HUMAN.r, 0);
    return unit([hx + Math.sin(rad(a)) * 0.5, HUMAN.deck + 0.95 + lift, hz + Math.cos(rad(a)) * 0.5], 0, a, 0, 0.86);
  };
  k.moving["hive:held"] = { frames: 28, reach: 1 };

  k.formations["hive:flow"] = (n, step) => unit(must(flows[n], "flow path")(Math.min(1, (n / 27) * 0.95 + step * 0.55)), 0, n * 13, 0, 0.88);
  k.moving["hive:flow"] = { frames: 32, reach: 1 };

  k.formations["hive:trace"] = (n, step) => {
    const p = curve.getPointAt(Math.min(1, (n / 26) * 0.6 + step * 0.4));
    return unit([p.x, p.y + 0.1, p.z], 0, n * 13, 0, 0.88);
  };
  k.moving["hive:trace"] = { frames: 32, reach: 1 };

  k.formations["hive:teams"] = (n, step) => {
    const team = n % 3;
    const a = Math.floor(n / 3) * 40 + team * 13 + step * (team % 2 ? -200 : 200);
    const p = yaw(tilt(at(a, 2.05, 0), 24), team * 120 + 30);
    return unit([p[0], 3.35 + p[1], p[2]], 0, a + team * 120, 0, 0.9);
  };
  k.moving["hive:teams"] = { frames: 24, reach: 1 };

  k.formations["hive:surge"] = (n, step) => {
    const j = Math.floor(n / 3);
    const t = j / 8;
    const a = (n % 3) * 120 + j * 34 + step * 240;
    return unit(at(a, 2.75 - t * 1.95, 2.0 + t * 2.7 + Math.sin(rad(a * 2)) * 0.06), 0, a, 0, 0.95 - t * 0.3);
  };
  k.moving["hive:surge"] = { frames: 24, reach: 1 };

  k.formations["hive:rest"] = (n, step, s) => {
    if (n < 14) {
      const b = must(BAYS[n], "rest bay");
      const t = turn(s, n < 7 ? "lower" : "upper", step);
      return unit(perch(b, t), 0, b.a + t, 0, 0.9);
    }
    return unit(coil(n - 14, step), 0, (n - 14) * 95 + step * 720, 0, 0.85);
  };
  k.moving["hive:rest"] = { frames: 24, reach: 1 };

  k.idle.push(
    () => animate(crystal, { rotateY: 360, duration: 9000, ease: "linear", loop: true }),
    () => animate(flag, { rotateY: -360, duration: 7000, ease: "linear", loop: true }),
    () => animate(scan, { y: [DECK + 0.14, DECK + 1.08], duration: 2200, ease: "inOut(2)", loop: true, alternate: true }),
    () => nodes.forEach((node, n) => animate(node, { y: [-0.05, 0.05], duration: 1500 + n * 260, ease: "inOut(2)", loop: true, alternate: true })),
  );

  return k.finish();
}
