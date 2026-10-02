import { animate } from "animejs";
import { Group, TorusGeometry, type Object3D } from "three";
import { createKit, deg, noise, rad, ring, unit, type Kit, type Rig, type UnitIdle, type Vec } from "@/lib/rigs/kit";
import { SCALES } from "@/lib/rigs/states/scales";
import type { RigState } from "@/lib/rigs/types";

const TOP = 0.56;
const PAN_R = 0.78;
const { pivot: PIVOT, arm: ARM, hang: HANG } = SCALES;
const IDLE: UnitIdle = { spin: 24, tilt: 6, sway: 0, hover: 0.05 };

function tiltOf(s: RigState) {
  return s.parts?.beam?.rotateZ ?? 0;
}

function panTop(tilt: number, side: number): Vec {
  const a = rad(tilt);
  return [side * ARM * Math.cos(a), PIVOT + side * ARM * Math.sin(a) - HANG + 0.1, 0];
}

function taper(k: Kit, parent: Object3D, side: number) {
  const g = new Group();
  g.position.x = side * (ARM / 2 + 0.1);
  g.rotation.z = (-side * Math.PI) / 2;
  const bar = k.cyl(0.07, 0.15, ARM - 0.3, 4, k.m.body);
  bar.rotation.y = Math.PI / 4;
  g.add(bar);
  parent.add(g);
}

function pan(k: Kit, parent: Object3D) {
  const { m } = k;
  const swing = new Group();
  parent.add(swing);
  swing.add(k.torus(0.09, 0.025, m.metal, [0, -0.1, 0], false));
  swing.add(k.cyl(0.06, 0.06, 0.1, 8, m.metal, [0, -0.25, 0]));
  for (let c = 0; c < 3; c++) {
    const a = rad(60 + c * 120);
    k.rod(swing, [0, -0.3, 0], [Math.sin(a) * (PAN_R - 0.1), -HANG + 0.12, Math.cos(a) * (PAN_R - 0.1)], 0.028, m.metal);
  }
  swing.add(k.cyl(PAN_R, PAN_R * 0.55, 0.18, 32, m.body, [0, -HANG, 0]));
  swing.add(k.torus(PAN_R, 0.035, m.violet, [0, -HANG + 0.09, 0]));
  swing.add(k.cyl(PAN_R - 0.1, PAN_R - 0.1, 0.02, 32, m.panel, [0, -HANG + 0.095, 0]));
  swing.add(k.cyl(0.12, 0.06, 0.1, 12, m.deep, [0, -HANG - 0.13, 0]));
  return swing;
}

export function buildScalesRig(): Rig {
  const k = createKit({ floor: 3.6, unitIdle: IDLE });
  const { m } = k;

  const base = k.part("base");
  k.plinth(base, 2.0, 8);

  const pillar = k.part("pillar");
  const pedestal = [
    k.cyl(0.78, 0.92, 0.28, 8, m.body, [0, TOP + 0.14, 0]),
    k.cyl(0.8, 0.8, 0.05, 8, m.violet, [0, TOP + 0.3, 0]),
    k.cyl(0.5, 0.66, 0.3, 8, m.panel, [0, TOP + 0.47, 0]),
  ];
  pedestal.forEach((p) => (p.rotation.y = Math.PI / 8));
  pillar.add(...pedestal);
  const colBottom = TOP + 0.62;
  const colTop = PIVOT - 0.4;
  pillar.add(k.cyl(0.18, 0.24, colTop - colBottom, 12, m.panel, [0, (colTop + colBottom) / 2, 0]));
  pillar.add(k.torus(0.25, 0.04, m.violet, [0, colBottom + 0.14, 0]), k.torus(0.2, 0.035, m.metal, [0, colTop - 0.1, 0]));
  pillar.add(k.box(0.5, 0.16, 0.64, m.body, [0, PIVOT - 0.4, 0]));
  pillar.add(k.box(0.42, 0.8, 0.06, m.body, [0, PIVOT - 0.02, 0.26]), k.box(0.42, 0.8, 0.06, m.body, [0, PIVOT - 0.02, -0.26]));
  pillar.add(k.box(0.46, 0.08, 0.6, m.violet, [0, PIVOT + 0.42, 0]));
  for (const z of [0.31, -0.31]) pillar.add(k.cyl(0.11, 0.11, 0.05, 12, m.violet, [0, PIVOT, z]).rotateX(Math.PI / 2));
  pillar.add(k.cyl(0.04, 0.08, 0.34, 8, m.metal, [0, PIVOT + 0.62, 0]));
  const crystal = k.beacon(pillar, [0, PIVOT + 1.0, 0], 0.17, 1.5, 7);
  const arc = k.solid(new TorusGeometry(0.95, 0.028, 6, 36, rad(76)), m.metal, [0, PIVOT, 0.4], 40);
  arc.rotation.z = rad(-128);
  pillar.add(arc);
  pillar.add(k.box(0.06, 0.06, 0.24, m.metal, [0, PIVOT - 0.95, 0.28]));
  for (let t = 0; t < 9; t++) {
    const a = rad(-128 + t * 9.5);
    const tick = k.box(t === 4 ? 0.04 : 0.022, t === 4 ? 0.16 : 0.1, 0.022, t === 4 ? m.violet : m.deep, [Math.cos(a) * 0.95, PIVOT + Math.sin(a) * 0.95, 0.42]);
    tick.rotation.z = a + Math.PI / 2;
    pillar.add(tick);
  }
  k.anchor("balance", pillar, [0, PIVOT + 1.4, 0]);
  k.anchor("clauses", pillar, [-0.95, 2.55, 0.45]);

  const beam = k.part("beam", { y: PIVOT });
  taper(k, beam, -1);
  taper(k, beam, 1);
  beam.add(k.cyl(0.3, 0.3, 0.14, 24, m.violet).rotateX(Math.PI / 2));
  beam.add(k.cyl(0.22, 0.22, 0.34, 24, m.body).rotateX(Math.PI / 2));
  beam.add(k.cyl(0.07, 0.07, 0.66, 10, m.metal).rotateX(Math.PI / 2));
  beam.add(k.cyl(0.09, 0.09, 0.24, 12, m.metal, [0, 0, 0.24]).rotateX(Math.PI / 2));
  beam.add(k.box(0.045, 0.82, 0.03, m.deep, [0, -0.5, 0.37]));
  k.gem(beam, [0, -0.96, 0.37], 0.05, 1.3);
  for (const side of [-1, 1]) {
    beam.add(k.cyl(0.1, 0.1, 0.28, 12, m.violet, [side * ARM, 0, 0]).rotateX(Math.PI / 2));
    beam.add(k.cyl(0.05, 0.05, 0.34, 8, m.metal, [side * ARM, 0, 0]).rotateX(Math.PI / 2));
  }
  const rider = k.part("rider", { x: 1.1 }, beam, false);
  rider.add(k.box(0.2, 0.3, 0.3, m.deep), k.box(0.21, 0.06, 0.31, m.violet, [0, 0.05, 0]));
  rider.add(k.cyl(0.04, 0.04, 0.12, 8, m.metal, [0, 0.2, 0]));

  const swings: Object3D[] = [];
  (["hangL", "hangR"] as const).forEach((name, n) => {
    const side = n ? 1 : -1;
    const mount = k.part(name, { x: side * ARM }, beam, false);
    swings.push(pan(k, mount));
    k.anchor(n ? "ours" : "yours", mount, [0, -HANG + 0.3, 0]);
  });

  const clauses = k.part("clauses");
  const turn = k.spinner("clauses", new Group());
  turn.position.y = 2.15;
  clauses.add(turn);
  const collar = new Group();
  turn.add(collar);
  collar.add(k.cyl(0.3, 0.3, 0.12, 16, m.deep));
  collar.add(k.torus(0.72, 0.022, m.metal, [0, 0.24, 0]), k.torus(0.72, 0.022, m.metal, [0, -0.24, 0]));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const g = new Group();
    g.position.set(Math.sin(a) * 0.76, 0, Math.cos(a) * 0.76);
    g.rotation.y = a;
    collar.add(g);
    const lead = i % 4 === 0;
    g.add(k.box(0.3, 0.42, 0.035, lead ? m.violet : m.body));
    g.add(k.box(0.2, 0.045, 0.01, lead ? m.body : m.deep, [0, 0.13, 0.022]));
    for (let l = 0; l < 3; l++) g.add(k.box(l === 2 ? 0.13 : 0.2, 0.02, 0.01, lead ? m.panel : m.metal, [l === 2 ? -0.035 : 0, 0.04 - l * 0.07, 0.022]));
    if (i % 3 === 0) k.rod(collar, [Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3], [Math.sin(a) * 0.74, 0, Math.cos(a) * 0.74], 0.03, m.metal);
  }

  const bench = k.part("bench", { x: 0.42, z: 1.2, rotateY: 20 });
  bench.add(k.cyl(0.3, 0.33, 0.1, 24, m.body, [0, TOP + 0.05, 0]));
  bench.add(k.cyl(0.25, 0.27, 0.04, 24, m.violet, [0, TOP + 0.12, 0]));
  bench.add(k.cyl(0.07, 0.1, 0.27, 8, m.body, [0.85, TOP + 0.135, 0]));
  const gavel = k.part("gavel", { x: 0.85, y: TOP + 0.27, rotateZ: -42 }, bench, false);
  gavel.add(k.cyl(0.04, 0.05, 0.74, 8, m.metal, [-0.42, 0, 0]).rotateZ(Math.PI / 2));
  gavel.add(k.cyl(0.06, 0.06, 0.16, 10, m.violet).rotateX(Math.PI / 2));
  gavel.add(k.cyl(0.13, 0.13, 0.44, 16, m.body, [-0.85, 0, 0]).rotateX(Math.PI / 2));
  gavel.add(k.cyl(0.1, 0.1, 0.46, 16, m.deep, [-0.85, 0, 0]).rotateX(Math.PI / 2));
  for (const z of [0.15, -0.15]) gavel.add(k.cyl(0.137, 0.137, 0.05, 16, m.violet, [-0.85, 0, z]).rotateX(Math.PI / 2));
  k.anchor("gavel", bench, [0.3, TOP + 0.95, 0]);

  const rack = k.part("rack", { x: -0.85, z: 1.05, rotateY: -30 });
  rack.add(k.box(0.86, 0.06, 0.34, m.panel, [0, TOP + 0.03, 0]));
  rack.add(k.box(0.88, 0.02, 0.36, m.violet, [0, TOP + 0.065, 0]));
  const sizes: [number, number, number][] = [
    [-0.29, 0.13, 0.26],
    [-0.04, 0.11, 0.22],
    [0.17, 0.09, 0.18],
    [0.33, 0.065, 0.14],
  ];
  sizes.forEach(([x, r, h], n) => {
    const y = TOP + 0.075;
    rack.add(k.cyl(r, r, h, 16, n === 0 ? m.deep : m.metal, [x, y + h / 2, 0]));
    rack.add(k.cyl(r * 0.35, r * 0.35, 0.05, 8, m.metal, [x, y + h + 0.025, 0]));
    rack.add(k.cyl(r * 0.55, r * 0.55, 0.04, 12, m.violet, [x, y + h + 0.07, 0]));
  });

  k.units();

  k.formations["scales:orbit"] = ring(3.5, 2.3, 0.25);
  k.moving["scales:orbit"] = { frames: 6, reach: 0.4 };
  k.formations["scales:weigh"] = (n, _step, s) => {
    const tilt = tiltOf(s);
    const left = Math.max(6, Math.min(21, 13 + Math.round(tilt * 0.7)));
    const side = n < left ? -1 : 1;
    const i = side < 0 ? n : n - left;
    const layer = Math.floor(i / 9);
    const c = i % 9;
    const g = 0.23 * (1 - layer * 0.1);
    const p = panTop(tilt, side);
    return unit([p[0] + ((c % 3) - 1) * g, p[1] + 0.1 + layer * 0.21, p[2] + (Math.floor(c / 3) - 1) * g], 0, side * 15 + layer * 30, 0, 0.78);
  };
  k.formations["scales:transfer"] = (n, step, s) => {
    const tilt = tiltOf(s);
    const a = panTop(tilt, -1);
    const b = panTop(tilt, 1);
    const t = Math.min(1, noise(n, 7) * 0.55 + step * 0.45);
    const bow = Math.sin(t * Math.PI);
    return unit([a[0] + (b[0] - a[0]) * t, a[1] + 0.25 + (b[1] - a[1]) * t + bow * 2.2, bow * 0.9], t * 180, n * 30, 0, 0.7);
  };
  k.moving["scales:transfer"] = { frames: 8, reach: 1 };
  k.formations["scales:tiers"] = (n, step) => {
    const tier = n % 3;
    const i = Math.floor(n / 3);
    const a = (i / 9) * Math.PI * 2 + tier * 0.35 + step * Math.PI * (tier % 2 ? -1 : 1);
    return unit([Math.sin(a) * 1.08, 1.82 + tier * 0.33, Math.cos(a) * 1.08], 0, deg(a), 0, 0.72);
  };
  k.moving["scales:tiers"] = { frames: 8, reach: 0.5 };
  k.formations["scales:spiral"] = (n, step) => {
    const a = n * 0.72 + step * Math.PI * 2;
    return unit([Math.sin(a) * 1.3, 1.05 + n * 0.085, Math.cos(a) * 1.3], 0, deg(a), 0, 0.75);
  };
  k.moving["scales:spiral"] = { frames: 8, reach: 0.5 };

  k.idle.push(
    () => animate(crystal, { rotateY: 360, duration: 9000, ease: "linear", loop: true }),
    () => animate(beam, { rotateZ: [-1.4, 1.4], duration: 3400, ease: "inOut(2)", loop: true, alternate: true }),
    () => swings.forEach((s, n) => animate(s, { rotateX: [-2.4, 2.4], duration: 2600 + n * 300, ease: "inOut(2)", loop: true, alternate: true })),
    () => animate(collar, { rotateY: 360, duration: 40000, ease: "linear", loop: true }),
  );

  return k.finish();
}
