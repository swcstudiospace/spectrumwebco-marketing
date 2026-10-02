import { animate } from "animejs";
import { BoxGeometry, CircleGeometry, DoubleSide, ExtrudeGeometry, Group, Mesh, PlaneGeometry, Shape, SphereGeometry, TorusGeometry, type Object3D } from "three";
import { createKit, deg, frac, unit, type Kit, type Rig } from "@/lib/rigs/kit";
import { GATE } from "@/lib/rigs/states/gate";

const BASE = GATE.base;
const TOP = GATE.top;
const R = GATE.arch;
const DOME = { r: 3.05, h: 1.62 };

function sector(r0: number, r1: number, a0: number, a1: number, depth: number) {
  const s = new Shape();
  s.absarc(0, 0, r1, a0, a1, false);
  s.absarc(0, 0, r0, a1, a0, true);
  const g = new ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 8 });
  g.translate(0, 0, -depth / 2);
  return g;
}

function keyCard(k: Kit, parent: Object3D, i: number) {
  const { m } = k;
  parent.add(k.box(0.9, 0.56, 0.08, m.body));
  parent.add(k.box(0.92, 0.1, 0.1, i % 2 ? m.deep : m.violet, [0, 0.2, 0]));
  parent.add(k.box(0.17, 0.13, 0.1, m.metal, [-0.26, -0.06, 0]));
  parent.add(k.box(0.36, 0.025, 0.09, m.panel, [-0.17, -0.2, 0]));
  const face = new Group();
  face.position.set(0.2, -0.05, 0.05);
  parent.add(face);
  if (i === 0) face.add(k.torus(0.11, 0.03, m.violet, [0, 0, 0], false));
  if (i === 1) k.gem(face, [0, 0, 0.01], 0.12, 1.3);
  if (i === 2) {
    face.add(k.box(0.3, 0.2, 0.02, m.panel));
    k.rod(face, [-0.14, 0.09, 0.02], [0, -0.02, 0.02], 0.025, m.violet);
    k.rod(face, [0.14, 0.09, 0.02], [0, -0.02, 0.02], 0.025, m.violet);
  }
  if (i === 3) {
    face.add(k.box(0.16, 0.27, 0.03, m.deep));
    const dot = new BoxGeometry(0.035, 0.035, 0.01);
    for (let d = 0; d < 6; d++) {
      const led = new Mesh(dot, m.crystal);
      led.position.set(((d % 2) - 0.5) * 0.06, 0.07 - Math.floor(d / 2) * 0.065, 0.02);
      face.add(led);
    }
  }
  if (i === 4) {
    face.add(k.cyl(0.13, 0.13, 0.05, 6, m.violet).rotateX(Math.PI / 2));
    face.add(k.cyl(0.07, 0.07, 0.07, 6, m.deep).rotateX(Math.PI / 2));
  }
}

export function buildGateRig(): Rig {
  const k = createKit({ floor: 3.7 });
  const { m } = k;

  const base = k.part("base");
  k.plinth(base, 2.6, 8);
  base.add(k.box(1.9, 0.02, 4.1, m.panel, [0, BASE + 0.01, 0]));
  base.add(k.box(0.04, 0.03, 4.1, m.violet, [-0.95, BASE + 0.02, 0]), k.box(0.04, 0.03, 4.1, m.violet, [0.95, BASE + 0.02, 0]));
  for (let c = 0; c < 3; c++) {
    const z = 0.9 + c * 0.42;
    k.rod(base, [-0.22, BASE + 0.035, z], [0, BASE + 0.035, z - 0.2], 0.04, m.metal);
    k.rod(base, [0.22, BASE + 0.035, z], [0, BASE + 0.035, z - 0.2], 0.04, m.metal);
  }

  const gate = k.part("gate");
  const tall = TOP - BASE;
  for (const side of [-1, 1]) {
    const x = side * R;
    gate.add(k.box(0.78, 0.22, 0.92, m.panel, [x, BASE + 0.11, 0]));
    gate.add(k.box(0.55, tall, 0.7, m.body, [x, BASE + tall / 2, 0]));
    gate.add(k.box(0.36, tall - 0.5, 0.02, m.panel, [x, BASE + tall / 2, 0.36]));
    gate.add(k.box(0.36, tall - 0.5, 0.02, m.panel, [x, BASE + tall / 2, -0.36]));
    gate.add(k.box(0.04, tall - 0.2, 0.72, m.violet, [x - side * 0.2, BASE + tall / 2, 0]));
    const strip = new Mesh(new BoxGeometry(0.03, tall - 0.3, 0.28), m.crystal);
    strip.position.set(x - side * 0.285, BASE + tall / 2, 0);
    gate.add(strip);
    gate.add(k.box(0.3, 0.46, 0.1, m.panel, [x, BASE + 1.2, 0.4]));
    gate.add(k.box(0.2, 0.025, 0.12, m.deep, [x, BASE + 1.36, 0.41]));
    k.gem(gate, [x + side * 0.08, BASE + 1.08, 0.47], 0.03, 1);
    gate.add(k.box(0.36, 1.0, 0.24, m.body, [side * 0.99, BASE + 0.5, 0]));
    gate.add(k.box(0.38, 0.04, 0.26, m.violet, [side * 0.99, BASE + 1.02, 0]));
  }
  const pieces = 9;
  const gap = 0.012;
  for (let s = 0; s < pieces; s++) {
    const a0 = (s / pieces) * Math.PI + gap;
    const a1 = ((s + 1) / pieces) * Math.PI - gap;
    const key = s === 4;
    const piece = k.solid(sector(R - 0.275, R + (key ? 0.42 : 0.275), a0, a1, key ? 0.82 : 0.7), key ? m.violet : s % 2 ? m.panel : m.body, [0, TOP, 0], 24);
    gate.add(piece);
  }
  gate.add(k.solid(sector(R + 0.3, R + 0.42, 0.02, Math.PI - 0.02, 0.3), m.metal, [0, TOP, -0.56], 24));
  const inner = new Mesh(new TorusGeometry(R - 0.285, 0.022, 6, 48, Math.PI), m.crystal);
  inner.position.set(0, TOP, 0);
  gate.add(inner);
  GATE.sockets.forEach((d) => {
    const a = (d * Math.PI) / 180;
    const slot = k.box(0.34, 0.2, 0.06, m.deep, [Math.cos(a) * R, TOP + Math.sin(a) * R, 0.36]);
    slot.rotation.z = a - Math.PI / 2;
    gate.add(slot);
  });
  const crystal = k.beacon(gate, [0, TOP + R + 0.78, 0], 0.2, 1.6, 7);
  k.anchor("gate", gate, [0, TOP + R + 1.2, 0]);

  for (const side of [-1, 1]) {
    const flap = k.part(side < 0 ? "flapL" : "flapR", { x: side * 0.81, y: BASE + 0.62, z: 0 });
    flap.add(k.box(0.76, 0.6, 0.03, m.glass, [-side * 0.38, 0, 0]));
    flap.add(k.box(0.76, 0.05, 0.05, m.violet, [-side * 0.38, 0.3, 0]));
  }
  k.anchor("flaps", gate, [0, BASE + 1.5, 0]);

  const runway = k.part("runway", { y: BASE + 0.03, scale: 0.0001 });
  const lane = k.glowMaterial(undefined, 0.22);
  const glowLane = new Mesh(new PlaneGeometry(1.7, 4.0), lane);
  glowLane.rotation.x = -Math.PI / 2;
  runway.add(glowLane);
  const tile = new BoxGeometry(1.1, 0.02, 0.1);
  for (let t = 0; t < 8; t++) {
    const light = new Mesh(tile, m.crystal);
    light.position.z = -1.75 + t * 0.5;
    runway.add(light);
  }
  for (const x of [-0.86, 0.86]) {
    const edge = new Mesh(new BoxGeometry(0.05, 0.03, 4.0), m.crystal);
    edge.position.x = x;
    runway.add(edge);
  }

  const curtain = k.part("curtain", { y: BASE + tall / 2 });
  const haze = k.glowMaterial(undefined, 0.07);
  haze.side = DoubleSide;
  const sheet = new Mesh(new PlaneGeometry(2.3, tall), haze);
  const cap = new Mesh(new CircleGeometry(R - 0.3, 32, 0, Math.PI), haze);
  cap.position.y = tall / 2;
  curtain.add(sheet, cap);
  const sweep = new Group();
  curtain.add(sweep);
  const beamMat = k.glowMaterial(undefined, 0.22);
  beamMat.side = DoubleSide;
  const fan = new Mesh(new PlaneGeometry(2.3, 0.9), beamMat);
  fan.rotation.x = -Math.PI / 2;
  sweep.add(fan);
  const bar = new Mesh(new BoxGeometry(2.3, 0.03, 0.05), m.crystal);
  sweep.add(bar);
  sweep.add(k.box(0.1, 0.1, 0.18, m.violet, [-1.16, 0, 0]), k.box(0.1, 0.1, 0.18, m.violet, [1.16, 0, 0]));

  const safe = k.part("safe", { x: GATE.safe[0], z: GATE.safe[2], rotateY: 30 });
  safe.add(k.cyl(0.36, 0.4, 0.86, 8, m.body, [0, BASE + 0.43, 0]));
  safe.add(k.cyl(0.38, 0.38, 0.05, 8, m.violet, [0, BASE + 0.88, 0]));
  safe.add(k.cyl(0.28, 0.36, 0.08, 8, m.panel, [0, BASE + 0.94, 0]));
  safe.add(k.box(0.36, 0.5, 0.04, m.panel, [0, BASE + 0.45, 0.37]));
  safe.add(k.torus(0.09, 0.022, m.violet, [0, BASE + 0.48, 0.4], false));
  k.anchor("safe", safe, [0, BASE + 1.75, 0]);

  const bobs: Object3D[] = [];
  for (let i = 0; i < GATE.keys; i++) {
    const key = k.part(`key${i}`, GATE.orbit(i));
    const bob = new Group();
    key.add(bob);
    keyCard(k, bob, i);
    bobs.push(bob);
    k.anchor(`key-${i}`, key, [0, 0.42, 0]);
  }

  const shield = k.part("shield", { scale: 0.0001 });
  const dome = new Group();
  dome.position.y = BASE - 0.02;
  dome.scale.set(1, DOME.h, 1);
  shield.add(dome);
  dome.add(new Mesh(new SphereGeometry(DOME.r, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), m.glass));
  for (let q = 0; q < 4; q++) {
    const arc = new Mesh(new TorusGeometry(DOME.r, 0.018, 6, 48, Math.PI), m.violet);
    arc.rotation.y = (q / 4) * Math.PI;
    dome.add(arc);
  }
  [0.42, 0.78].forEach((h) => {
    const band = new Mesh(new TorusGeometry(DOME.r * Math.cos(Math.asin(h)), 0.016, 6, 64), m.violet);
    band.rotation.x = Math.PI / 2;
    band.position.y = DOME.r * h;
    dome.add(band);
  });
  const rim = new Mesh(new TorusGeometry(DOME.r, 0.04, 6, 64), m.crystal);
  rim.rotation.x = Math.PI / 2;
  dome.add(rim);
  k.anchor("shield", shield, [0, BASE + DOME.r * DOME.h + 0.3, 0]);

  k.units();

  k.formations["gate:halo"] = (n, step) => {
    const side = n % 2;
    const j = Math.floor(n / 2);
    const sway = Math.sin(step * Math.PI * 2 + j * 0.7) * 3;
    const a = ((side ? -20 + j * 6.9 + sway : 200 - j * 6.9 - sway) * Math.PI) / 180;
    const r = 2.3 + (j % 2) * 0.24;
    return unit([Math.cos(a) * r, TOP + Math.sin(a) * r, (n % 3) * 0.16 - 0.16], 0, 0, deg(a), 0.78);
  };
  k.moving["gate:halo"] = { frames: 6, reach: 1 };
  k.formations["gate:queue"] = (n, step) => {
    const lane = n % 3;
    const row = Math.floor(n / 3);
    const hop = Math.abs(Math.sin(step * Math.PI * 3 + row * 0.8));
    return unit([(lane - 1) * 0.42, BASE + 0.2 + hop * 0.14, 0.8 + row * 0.42 - step * 0.14], 0, 0, 0, 0.74);
  };
  k.moving["gate:queue"] = { frames: 6, reach: 1 };
  k.formations["gate:pass"] = (n, step) => {
    const t = frac(n / 27 + step);
    const a = t * Math.PI * 2;
    return unit([1.7 - Math.cos(a) * 1.7, 1.45 + Math.sin(a * 2) * 0.28, -Math.sin(a) * 3.1], 0, n * 24, 0, 0.74);
  };
  k.moving["gate:pass"] = { frames: 14, reach: 1 };
  k.formations["gate:shell"] = (n, step) => {
    const band = n % 3;
    const j = Math.floor(n / 3);
    const lat = ((18 + band * 24) * Math.PI) / 180;
    const lon = (j / 9) * Math.PI * 2 + band * 0.35 + step * (band % 2 ? -1 : 1) * 1.2;
    const r = DOME.r * 1.05;
    return unit([Math.sin(lon) * Math.cos(lat) * r, BASE + Math.sin(lat) * DOME.r * DOME.h * 1.03, Math.cos(lon) * Math.cos(lat) * r], 0, deg(lon), 0, 0.7);
  };
  k.moving["gate:shell"] = { frames: 8, reach: 1 };

  k.idle.push(
    () => animate(sweep, { y: [-tall / 2 + 0.3, tall / 2 - 0.15], duration: 2400, ease: "inOut(2)", loop: true, alternate: true }),
    () => animate(crystal, { rotateY: 360, duration: 9000, ease: "linear", loop: true }),
    () => bobs.forEach((b, n) => animate(b, { y: [0, 0.09], rotateY: [-6, 6], duration: 1600 + n * 230, ease: "inOut(2)", loop: true, alternate: true })),
  );

  return k.finish();
}
