import { animate } from "animejs";
import { BoxGeometry, ConeGeometry, ExtrudeGeometry, Group, Matrix4, Mesh, Path, Quaternion, Shape, TorusGeometry, Vector3, type BufferGeometry, type Material, type Object3D } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { createKit, deg, noise, rad, ring, roll, tilt, unit, type Kit, type Rig, type Vec } from "@/lib/rigs/kit";
import { ASTROLABE } from "@/lib/rigs/states/astrolabe";
import type { RigState } from "@/lib/rigs/types";
import { must } from "@/lib/must";

const BASE = ASTROLABE.base;
const C = ASTROLABE.center;
const RO = must(ASTROLABE.rings[0], "astrolabe outer ring");
const RM = must(ASTROLABE.rings[1], "astrolabe middle ring");
const RI = must(ASTROLABE.rings[2], "astrolabe inner ring");
const CRADLE = 2.3;
const TIP = 1.05;

function band(r0: number, r1: number, depth: number, from = 0, to = Math.PI * 2) {
  const s = new Shape();
  if (to - from >= Math.PI * 2) {
    s.absarc(0, 0, r1, 0, Math.PI * 2, false);
    const hole = new Path();
    hole.absarc(0, 0, r0, 0, Math.PI * 2, true);
    s.holes.push(hole);
  } else {
    s.absarc(0, 0, r1, from, to, false);
    s.absarc(0, 0, r0, to, from, true);
  }
  const g = new ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 40 });
  g.translate(0, 0, -depth / 2);
  return g;
}

function ticks(k: Kit, parent: Object3D, radius: number, depth: number, count: number, material: Material, major: Material) {
  const minor: BufferGeometry[] = [];
  const big: BufferGeometry[] = [];
  const q = new Quaternion();
  for (let t = 0; t < count; t++) {
    const a = (t / count) * Math.PI * 2;
    const long = t % (count / 4) === 0;
    for (const side of [-1, 1]) {
      const g = new BoxGeometry(0.025, long ? 0.1 : 0.055, 0.012);
      q.setFromAxisAngle(new Vector3(0, 0, 1), a - Math.PI / 2);
      g.applyMatrix4(new Matrix4().compose(new Vector3(Math.cos(a) * radius, Math.sin(a) * radius, side * (depth / 2 + 0.006)), q, new Vector3(1, 1, 1)));
      (long ? big : minor).push(g);
    }
  }
  const merged = (list: BufferGeometry[], mat: Material) => {
    const geo = mergeGeometries(list);
    list.forEach((g) => g.dispose());
    parent.add(k.solid(geo, mat, undefined, 30));
  };
  merged(minor, material);
  merged(big, major);
}

function gimbalRing(k: Kit, parent: Object3D, r1: number, width: number, depth: number, body: Material, mark: Material, major: Material) {
  const spin = new Group();
  parent.add(spin);
  spin.add(k.solid(band(r1 - width, r1, depth), body, undefined, 30));
  ticks(k, spin, r1 - width / 2, depth, 24, mark, major);
  k.gem(spin, [0, r1 - width / 2, 0], 0.075, 1.2);
  return spin;
}

function pin(k: Kit, parent: Object3D, axis: "x" | "y", from: number, to: number, material: Material) {
  for (const side of [-1, 1]) {
    const mid = side * (from + to) / 2;
    const p = k.cyl(0.05, 0.05, to - from, 10, material, axis === "x" ? [mid, 0, 0] : [0, mid, 0]);
    if (axis === "x") p.rotation.z = Math.PI / 2;
    parent.add(p);
  }
}

function needleDir(s: RigState): Vec {
  const n = s.parts?.needle ?? {};
  return tilt(roll([0, 1, 0], n.rotateZ ?? 0), n.rotateX ?? 0);
}

export function buildAstrolabeRig(): Rig {
  const k = createKit({ floor: 3.4 });
  const { m } = k;

  const base = k.part("base");
  k.plinth(base, 2.2, 8);
  base.add(k.torus(1.62, 0.018, m.violet, [0, BASE + 0.01, 0]));
  base.add(k.torus(1.3, 0.012, m.metal, [0, BASE + 0.01, 0]));
  for (let t = 0; t < 16; t++) {
    const a = (t / 16) * Math.PI * 2;
    const len = t % 4 === 0 ? 0.5 : 0.24;
    const tick = k.box(0.03, 0.012, len, t % 4 === 0 ? m.violet : m.metal, [Math.sin(a) * (1.62 - len / 2), BASE + 0.012, Math.cos(a) * (1.62 - len / 2)]);
    tick.rotation.y = a;
    base.add(tick);
  }
  for (let q = 0; q < 4; q++) {
    const a = (q / 4) * Math.PI * 2 + Math.PI / 4;
    k.gem(base, [Math.sin(a) * 1.78, BASE + 0.12, Math.cos(a) * 1.78], 0.06, 1.3);
  }

  const stand = k.part("stand");
  const top = C - CRADLE;
  stand.add(k.cyl(0.62, 0.78, 0.14, 12, m.body, [0, BASE + 0.07, 0]));
  stand.add(k.cyl(0.26, 0.44, top - BASE - 0.22, 12, m.panel, [0, (top + BASE) / 2 - 0.04, 0]));
  stand.add(k.torus(0.33, 0.035, m.violet, [0, BASE + 0.26, 0]));
  stand.add(k.cyl(0.36, 0.28, 0.1, 12, m.body, [0, top - 0.1, 0]));

  const yoke = k.part("yoke");
  const hub = new Group();
  hub.position.y = C;
  yoke.add(hub);
  hub.add(k.solid(band(CRADLE - 0.17, CRADLE, 0.22, Math.PI + 0.02, Math.PI * 2 - 0.02), m.body, undefined, 30));
  hub.add(k.solid(band(CRADLE - 0.2, CRADLE - 0.16, 0.26, Math.PI + 0.05, Math.PI * 2 - 0.05), m.violet, undefined, 30));
  hub.add(k.cyl(0.2, 0.24, 0.14, 12, m.metal, [0, -CRADLE - 0.02, 0]));
  pin(k, hub, "x", RO - 0.01, CRADLE - 0.12, m.metal);
  for (const side of [-1, 1]) {
    const knob = k.cyl(0.12, 0.12, 0.08, 14, m.violet, [side * (CRADLE + 0.02), 0, 0]);
    knob.rotation.z = Math.PI / 2;
    hub.add(knob);
    k.gem(hub, [side * (CRADLE + 0.12), 0, 0], 0.05, 1);
  }

  const outer = k.part("outer", { y: C }, yoke, false);
  const spinO = gimbalRing(k, outer, RO, 0.13, 0.16, m.body, m.deep, m.violet);
  pin(k, outer, "y", RM - 0.01, RO - 0.12, m.metal);
  k.anchor("rings", outer, [0, RO + 0.35, 0]);

  const middle = k.part("middle", {}, outer, false);
  const spinM = gimbalRing(k, middle, RM, 0.11, 0.14, m.panel, m.violet, m.deep);
  pin(k, middle, "x", RI - 0.01, RM - 0.1, m.metal);

  const inner = k.part("inner", {}, middle, false);
  const spinI = gimbalRing(k, inner, RI, 0.1, 0.12, m.violet, m.body, m.crystal);

  const needle = k.part("needle", { y: C });
  const whirl = new Group();
  needle.add(whirl);
  const up = k.solid(new ConeGeometry(0.1, TIP - 0.12, 4), m.violet, [0, (TIP + 0.12) / 2, 0], 20);
  const down = k.solid(new ConeGeometry(0.1, TIP - 0.12, 4), m.metal, [0, -(TIP + 0.12) / 2, 0], 20);
  down.rotation.x = Math.PI;
  whirl.add(up, down);
  whirl.add(k.torus(0.17, 0.022, m.metal, [0, 0, 0]));
  const crystal = k.beacon(whirl, [0, 0, 0], 0.2, 1.35, 7);
  k.anchor("needle", needle, [0, TIP + 0.15, 0]);
  for (let s = 0; s < ASTROLABE.sections; s++) k.anchor(`sec-${s}`, needle, [0, TIP + 0.15, 0]);

  const clasp = k.part("clasp", { y: C, scale: 0.0001 });
  clasp.add(k.box(2 * RO + 0.1, 0.14, 0.08, m.violet, [0, 0, 0.2]));
  clasp.add(k.box(0.14, 2 * RO + 0.1, 0.08, m.violet, [0, 0, 0.2]));
  clasp.add(k.box(0.6, 0.6, 0.14, m.deep, [0, 0, 0.26]));
  clasp.add(k.box(0.5, 0.5, 0.02, m.panel, [0, 0, 0.34]));
  k.gem(clasp, [0, 0.03, 0.36], 0.06, 1.1);
  clasp.add(k.box(0.05, 0.12, 0.02, m.deep, [0, -0.08, 0.35]));
  const shackle = new Mesh(new TorusGeometry(0.2, 0.045, 8, 24, Math.PI), m.metal);
  shackle.position.set(0, 0.3, 0.26);
  clasp.add(shackle);
  const corners: [number, number][] = [
    [0, RO - 0.06],
    [0, -RO + 0.06],
    [RO - 0.06, 0],
    [-RO + 0.06, 0],
  ];
  for (const [x, y] of corners) {
    clasp.add(k.box(0.26, 0.26, 0.34, m.body, [x, y, 0]));
  }
  k.anchor("clasp", clasp, [0, 0.72, 0.3]);
  k.anchor("astrolabe", base, [0, C + RO + 0.6, 0]);

  k.units();

  k.formations["astrolabe:orbit"] = ring(3.2, C - 0.3, 0.35);
  k.moving["astrolabe:orbit"] = { frames: 6, reach: 0.4 };
  const orbits: Vec[] = [
    [0, 0, 0],
    [62, 0, 30],
    [-58, 0, -30],
  ];
  k.formations["astrolabe:shells"] = (n, step) => {
    const o = must(orbits[n % 3], "astrolabe orbit");
    const j = Math.floor(n / 3);
    const a = (j / 9) * Math.PI * 2 + step * Math.PI * (n % 2 ? 1 : -1) * 0.8;
    const rr = 2.72 + (n % 3) * 0.1;
    const p = tilt(roll([Math.cos(a) * rr, 0, Math.sin(a) * rr], o[2]), o[0]);
    return unit([p[0], C + p[1] * 0.92, p[2]], 0, deg(a), 0, 1);
  };
  k.moving["astrolabe:shells"] = { frames: 8, reach: 1 };
  k.formations["astrolabe:pointer"] = (n, step, s) => {
    const d = needleDir(s);
    const strand = n % 3;
    const j = Math.floor(n / 3);
    const t = j / 8;
    const wave = Math.sin(step * Math.PI * 4 - j * 0.9) * 0.12;
    const side = roll(tilt([0.18, 0, 0], strand * 120), strand * 40);
    const dist = TIP + 0.32 + t * 2 + wave;
    // Wide enough apart that landing-sized cubes on neighbouring strands do not merge at the needle tip.
    const spread = 0.72 + t * 0.4;
    return unit(
      [d[0] * dist + side[0] * spread * 3, C + d[1] * dist + side[1] * spread * 3, d[2] * dist + side[2] * spread * 3],
      0,
      n * 30,
      0,
      1,
    );
  };
  k.moving["astrolabe:pointer"] = { frames: 8, reach: 1 };
  k.formations["astrolabe:spiral"] = (n, step) => {
    const a = n * 0.7 + step * Math.PI * 2;
    return unit([Math.sin(a) * 2.7, 0.9 + n * 0.17, Math.cos(a) * 2.7], 0, deg(a), 0, 1);
  };
  k.moving["astrolabe:spiral"] = { frames: 8, reach: 0.5 };
  k.formations["astrolabe:seal"] = (n, step) => {
    const a = rad(-150 + (n / 26) * 300 + Math.sin(step * Math.PI * 2 + n) * 1.5);
    const rr = CRADLE + 0.42 + (n % 2) * 0.14;
    return unit([Math.sin(a) * rr, C + Math.cos(a) * rr, 0.12], 0, 0, -deg(a), 1);
  };
  k.moving["astrolabe:seal"] = { frames: 6, reach: 1 };
  k.formations["astrolabe:stars"] = (n, step) => {
    const az = noise(n, 3) * Math.PI * 2 + step * 0.5;
    const el = 0.15 + noise(n, 7) * 1.2;
    const rr = 3.0 + noise(n, 11) * 0.8;
    return unit([Math.sin(az) * Math.cos(el) * rr, C + Math.sin(el) * rr * 0.8, Math.cos(az) * Math.cos(el) * rr], n * 17, deg(az), n * 11, 1);
  };
  k.moving["astrolabe:stars"] = { frames: 6, reach: 1 };

  k.idle.push(
    () => animate(spinO, { rotateZ: 360, duration: 34000, ease: "linear", loop: true }),
    () => animate(spinM, { rotateZ: -360, duration: 24000, ease: "linear", loop: true }),
    () => animate(spinI, { rotateZ: 360, duration: 16000, ease: "linear", loop: true }),
    () => animate(whirl, { rotateY: 360, duration: 8000, ease: "linear", loop: true }),
    () => animate(crystal, { rotateY: -360, duration: 5000, ease: "linear", loop: true }),
  );

  return k.finish();
}
