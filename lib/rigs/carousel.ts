import { animate } from "animejs";
import { CylinderGeometry, Group, Mesh, type Object3D } from "three";
import { createKit, rad, ring, unit, yaw, type Kit, type Rig } from "@/lib/rigs/kit";
import { CAROUSEL } from "@/lib/rigs/states/carousel";

function miniBase(k: Kit, parent: Object3D) {
  parent.add(k.box(0.96, 0.1, 0.66, k.m.body, [0, 0.05, 0]));
  parent.add(k.box(0.98, 0.03, 0.68, k.m.violet, [0, 0.11, 0]));
}

function miniKanban(k: Kit, g: Object3D) {
  const { m } = k;
  miniBase(k, g);
  [3, 2, 1].forEach((count, c) => {
    const x = (c - 1) * 0.3;
    g.add(k.box(0.025, 0.72, 0.025, m.metal, [x - 0.12, 0.48, -0.12]), k.box(0.025, 0.72, 0.025, m.metal, [x + 0.12, 0.48, -0.12]));
    g.add(k.box(0.28, 0.08, 0.04, c === 2 ? m.violet : m.deep, [x, 0.86, -0.12]));
    for (let n = 0; n < count; n++) g.add(k.box(0.2, 0.13, 0.025, m.violet, [x, 0.7 - n * 0.17, -0.1]));
  });
}

function miniReels(k: Kit, g: Object3D) {
  const { m } = k;
  miniBase(k, g);
  const reels: Object3D[] = [];
  [-0.21, 0.21].forEach((x) => {
    const holder = new Group();
    holder.position.set(x, 0.46, -0.05);
    holder.rotation.x = Math.PI / 2;
    const spin = new Group();
    holder.add(spin);
    spin.add(k.cyl(0.2, 0.2, 0.05, 20, m.panel));
    spin.add(k.cyl(0.06, 0.06, 0.08, 10, m.violet));
    for (let s = 0; s < 3; s++) {
      const spoke = k.box(0.03, 0.06, 0.34, m.metal);
      spoke.rotation.y = (s / 3) * Math.PI;
      spin.add(spoke);
    }
    g.add(holder);
    reels.push(spin);
  });
  g.add(k.box(0.62, 0.08, 0.02, m.deep, [0, 0.22, 0.02]));
  return reels;
}

function miniLanes(k: Kit, g: Object3D) {
  const { m } = k;
  miniBase(k, g);
  const heights = [0.3, 0.55, 0.42, 0.78, 0.36, 0.5];
  heights.forEach((h, n) => g.add(k.box(0.1, h, 0.1, n === 3 ? m.violet : m.panel, [(n - 2.5) * 0.14, 0.12 + h / 2, -0.05])));
  k.gem(g, [(3 - 2.5) * 0.14, 1.06, -0.05], 0.06, 1.3);
}

function miniCircuit(k: Kit, g: Object3D) {
  const { m } = k;
  miniBase(k, g);
  const track = k.torus(0.26, 0.035, m.deep, [0, 0.16, 0.02]);
  track.scale.set(1.35, 1, 1);
  g.add(track);
  g.add(k.box(0.12, 0.5, 0.1, m.panel, [0, 0.39, -0.2]));
  for (let n = 0; n < 3; n++) g.add(k.box(0.26 - n * 0.06, 0.04, 0.03, n === 0 ? m.violet : m.metal, [0, 0.58 - n * 0.08, -0.14]));
  [0.4, 1.9, 3.6].forEach((a, n) => {
    const car = k.box(0.12, 0.05, 0.06, n === 0 ? m.violet : m.body, [Math.sin(a) * 0.35, 0.21, Math.cos(a) * 0.26 + 0.02]);
    car.rotation.y = a + Math.PI / 2;
    g.add(car);
  });
}

export function buildCarouselRig(): Rig {
  const k = createKit({ floor: 3.9 });
  const { m } = k;

  const base = k.part("base");
  const top = k.plinth(base, 1.55, 8);

  const spindle = k.part("spindle");
  spindle.add(k.cyl(0.72, 0.8, 0.3, 6, m.panel, [0, top + 0.15, 0]));
  spindle.add(k.cyl(0.72, 0.72, 0.18, 6, m.panel, [0, 3.35, 0]));
  const shell = new Mesh(new CylinderGeometry(0.64, 0.64, 2.4, 6, 1, true), m.glass);
  shell.position.y = 2.1;
  spindle.add(shell);
  for (let n = 0; n < 6; n++) {
    const a = (n / 6) * Math.PI * 2;
    spindle.add(k.box(0.07, 2.4, 0.07, m.metal, [Math.sin(a) * 0.66, 2.1, Math.cos(a) * 0.66]));
  }
  spindle.add(k.cyl(0.46, 0.62, 0.22, 8, m.body, [0, 3.55, 0]));
  spindle.add(k.cyl(0.14, 0.22, 0.4, 12, m.violet, [0, 3.86, 0]));
  k.gem(spindle, [0, 4.25, 0], 0.11, 1.6);
  const crystal = k.beacon(spindle, [0, 2.1, 0], 0.36, 1.9);

  const turret = k.part("turret", { rotateY: CAROUSEL.turret(0) });
  turret.add(k.cyl(1.25, 1.3, 0.2, 12, m.body, [0, 0.95, 0]));
  turret.add(k.cyl(1.27, 1.27, 0.05, 12, m.violet, [0, 1.07, 0]));
  const reels: Object3D[] = [];
  for (let q = 0; q < 4; q++) {
    const arm = new Group();
    arm.rotation.y = rad(q * 90);
    turret.add(arm);
    arm.add(k.box(0.3, 0.12, 1.5, m.panel, [0, 0.95, 1.8]));
    arm.add(k.box(0.12, 0.05, 1.4, q % 2 ? m.deep : m.violet, [0, 1.03, 1.8]));
    arm.add(k.cyl(0.7, 0.74, 0.14, 8, m.body, [0, 0.92, CAROUSEL.radius]));
    arm.add(k.torus(0.72, 0.03, m.metal, [0, 1.0, CAROUSEL.radius]));
    const p = yaw([0, 0, CAROUSEL.radius], q * 90);
    const cart = k.part(`cart${q}`, { x: p[0], y: 1.02, z: p[2], rotateY: q * 90 }, turret, false);
    if (q === 0) miniKanban(k, cart);
    if (q === 1) reels.push(...miniReels(k, cart));
    if (q === 2) miniLanes(k, cart);
    if (q === 3) miniCircuit(k, cart);
    k.anchor(`bay-${q}`, cart, [0, 1.15, 0]);
  }

  k.units();
  k.formations["carousel:halo"] = ring(3.9, 2.5);
  k.moving["carousel:halo"] = { frames: 4, reach: 0.35 };
  k.formations["carousel:present"] = (n, step, s) => {
    const { focus = 0, turret: t = 0 } = (s.extra ?? {}) as { focus?: number; turret?: number };
    const c = yaw([0, 0, CAROUSEL.eject.r], focus * 90 + t);
    const a = (n / 27) * Math.PI * 2 + step * Math.PI * 2;
    const r = 1.05 + (n % 3) * 0.12;
    return unit([c[0] + Math.sin(a) * r, CAROUSEL.eject.y + 0.5 + Math.sin(a * 2) * 0.12 + (n % 3) * 0.12, c[2] + Math.cos(a) * r], 20, (a * 180) / Math.PI, 0, 0.75);
  };
  k.moving["carousel:present"] = { frames: 8, reach: 0.5 };

  k.idle.push(
    () => animate(crystal, { rotateY: 360, duration: 16000, ease: "linear", loop: true }),
    () => reels.forEach((r, n) => animate(r, { rotateY: n ? -360 : 360, duration: 4200, ease: "linear", loop: true })),
  );

  return k.finish();
}
