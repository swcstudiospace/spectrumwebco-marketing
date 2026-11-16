import { animate } from "animejs";
import { ConeGeometry, CylinderGeometry, DodecahedronGeometry, DoubleSide, Group, Mesh, TorusGeometry, Vector3, type Material } from "three";
import { createKit, deg, frac, noise, rad, unit, yaw, type Kit, type Rig, type Vec } from "@/lib/rigs/kit";
import { LIGHTHOUSE } from "@/lib/rigs/states/lighthouse";

const BASE = LIGHTHOUSE.base;
const FOOT = LIGHTHOUSE.foot;
const H = LIGHTHOUSE.height;
const GY = FOOT + H;
const LAMP = GY + 0.63;
const F = LIGHTHOUSE.featured;
const DOOR = LIGHTHOUSE.door;
const r = LIGHTHOUSE.radius;

const ROCKS: [number, number, number, number][] = [
  [-1.2, 0.3, 0.55, 0.72],
  [1.1, -0.55, 0.6, 0.62],
  [-0.35, -1.3, 0.5, 0.66],
  [-0.15, 1.42, 0.36, 0.5],
  [-1.3, -0.8, 0.42, 0.55],
  [1.5, 0.35, 0.34, 0.48],
  [-0.95, 1.2, 0.3, 0.42],
  [2.15, -1.3, 0.3, 0.46],
  [-2.1, 1.35, 0.22, 0.4],
];

function beam(k: Kit, length: number, radius: number, opacity: number) {
  const mat = k.glowMaterial(undefined, opacity);
  mat.side = DoubleSide;
  const geo = new ConeGeometry(radius, length, 28, 1, true);
  geo.rotateZ(Math.PI / 2);
  geo.translate(length / 2, 0, 0);
  return new Mesh(geo, mat);
}

function onJetty(d: number, side = 0, y = BASE): Vec {
  return yaw([side, y, d], DOOR);
}

export function buildLighthouseRig(): Rig {
  const k = createKit({ floor: 3.8 });
  const { m } = k;

  const base = k.part("base");
  k.plinth(base, 2.95, 32);
  k.ripple(base, [0, BASE + 0.02, 0], 1.15, 3, 3600);

  const rock = k.part("rock");
  const pedestal = k.cyl(1.2, 1.5, FOOT - BASE, 9, m.body, [0, (FOOT + BASE) / 2, 0]);
  pedestal.rotation.y = 0.3;
  rock.add(pedestal);
  rock.add(k.cyl(1.0, 1.2, 0.05, 9, m.panel, [0, FOOT - 0.02, 0]).rotateY(0.3));
  const stone = new DodecahedronGeometry(1, 0);
  const tones: Material[] = [m.body, m.panel, m.body, m.metal];
  ROCKS.forEach(([x, z, size, h], n) => {
    const s = k.solid(stone, tones[n % tones.length], [x, BASE + h * size * 0.55, z], 12);
    s.scale.set(size, size * h * 1.2, size * (0.8 + noise(n, 3) * 0.4));
    s.rotation.set(noise(n, 5) * 2, noise(n, 7) * 3, noise(n, 9) * 2);
    rock.add(s);
  });
  for (let s = 0; s < 3; s++) {
    const top = FOOT - s * 0.17;
    const step = k.box(0.56, top - BASE, 0.2, s % 2 ? m.panel : m.body, onJetty(1.32 + s * 0.2, 0, (top + BASE) / 2));
    step.rotation.y = rad(DOOR);
    rock.add(step);
  }
  const deck = k.box(0.6, 0.07, 1.25, m.panel, onJetty(2.28, 0, BASE + 0.12));
  deck.rotation.y = rad(DOOR);
  rock.add(deck);
  for (let p = 0; p < 5; p++) {
    const plank = k.box(0.62, 0.02, 0.05, m.metal, onJetty(1.78 + p * 0.25, 0, BASE + 0.165));
    plank.rotation.y = rad(DOOR);
    rock.add(plank);
  }
  for (const side of [-0.28, 0.28]) {
    for (const d of [1.75, 2.8]) rock.add(k.cyl(0.045, 0.045, 0.4, 8, m.metal, onJetty(d, side, BASE + 0.12)));
    k.rod(rock, onJetty(1.75, side, BASE + 0.42), onJetty(2.8, side, BASE + 0.42), 0.03, m.violet);
  }

  const tower = k.part("tower");
  const bands = 5;
  for (let b = 0; b < bands; b++) {
    const y0 = FOOT + (b / bands) * H;
    const y1 = FOOT + ((b + 1) / bands) * H;
    tower.add(k.cyl(r(y1), r(y0), y1 - y0, 20, b % 2 ? m.violet : m.body, [0, (y0 + y1) / 2, 0], 30));
  }
  const windows: [number, number][] = [
    [1.25, DOOR + 150],
    [1.95, DOOR - 70],
    [2.65, DOOR + 40],
  ];
  windows.forEach(([h, a]) => {
    const y = FOOT + h;
    const p = yaw([0, y, r(y) - 0.01], a);
    const win = k.box(0.15, 0.26, 0.06, m.deep, p);
    win.rotation.y = rad(a);
    tower.add(win);
    const sill = k.box(0.22, 0.04, 0.1, m.metal, [p[0], y - 0.15, p[2]]);
    sill.rotation.y = rad(a);
    tower.add(sill);
  });
  k.anchor("tower", tower, yaw([0, FOOT + 2.1, r(FOOT + 2.1)], -40));

  const frame = new Group();
  frame.position.set(0, FOOT, 0);
  frame.rotation.y = rad(DOOR);
  tower.add(frame);
  frame.add(k.box(0.54, 0.84, 0.1, m.violet, [0, 0.42, r(FOOT) - 0.02]));
  frame.add(k.box(0.4, 0.72, 0.06, m.deep, [0, 0.38, r(FOOT) + 0.02]));
  const door = k.part("door", { x: -0.19, y: 0.02, z: r(FOOT) + 0.06 }, frame, false);
  door.add(k.box(0.38, 0.7, 0.05, m.body, [0.19, 0.35, 0]));
  for (let p = 0; p < 3; p++) door.add(k.box(0.3, 0.015, 0.06, m.panel, [0.19, 0.16 + p * 0.2, 0.005]));
  door.add(k.box(0.04, 0.1, 0.06, m.metal, [0.33, 0.34, 0.03]));
  const lock = k.part("lock", { x: 0.12, y: 0.3, z: r(FOOT) + 0.14 }, frame, false);
  lock.add(k.box(0.17, 0.15, 0.07, m.violet));
  lock.add(k.box(0.04, 0.05, 0.075, m.deep, [0, -0.01, 0]));
  const shackle = new Mesh(new TorusGeometry(0.058, 0.016, 6, 16, Math.PI), m.metal);
  shackle.position.y = 0.075;
  lock.add(shackle);
  k.anchor("door", frame, [0, 1.15, r(FOOT) + 0.2]);

  const top = k.part("top");
  top.add(k.cyl(0.82, 0.58, 0.16, 20, m.body, [0, GY + 0.08, 0]));
  top.add(k.cyl(0.84, 0.84, 0.04, 20, m.violet, [0, GY + 0.17, 0]));
  top.add(k.torus(0.8, 0.02, m.metal, [0, GY + 0.47, 0]));
  for (let p = 0; p < 12; p++) {
    const a = (p / 12) * Math.PI * 2;
    top.add(k.box(0.025, 0.3, 0.025, m.metal, [Math.sin(a) * 0.8, GY + 0.33, Math.cos(a) * 0.8]));
  }
  top.add(k.cyl(0.47, 0.52, 0.14, 16, m.panel, [0, GY + 0.26, 0]));
  const glass = new Mesh(new CylinderGeometry(0.42, 0.42, 0.66, 16, 1, true), m.glass);
  glass.position.y = LAMP;
  top.add(glass);
  for (let p = 0; p < 8; p++) {
    const a = ((p + 0.5) / 8) * Math.PI * 2;
    top.add(k.box(0.035, 0.66, 0.035, m.metal, [Math.sin(a) * 0.43, LAMP, Math.cos(a) * 0.43]));
  }
  top.add(k.cyl(0.52, 0.52, 0.06, 16, m.violet, [0, GY + 0.99, 0]));
  top.add(k.cyl(0.07, 0.54, 0.46, 16, m.body, [0, GY + 1.25, 0]));
  top.add(k.cyl(0.09, 0.09, 0.08, 10, m.violet, [0, GY + 1.5, 0]));
  k.rod(top, [0, GY + 1.5, 0], [0, GY + 1.85, 0], 0.025, m.metal);
  k.gem(top, [0, GY + 1.64, 0], 0.06, 1.3);
  const crystal = k.beacon(top, [0, LAMP, 0], 0.15, 1.5, 8);
  k.anchor("lamp", top, [0, GY + 2.05, 0]);

  const sweep = k.part("sweep", { y: LAMP });
  const rotor = new Group();
  sweep.add(rotor);
  for (const side of [0, 1]) {
    const arm = new Group();
    arm.rotation.y = side * Math.PI;
    rotor.add(arm);
    arm.add(k.box(0.05, 0.36, 0.28, m.violet, [0.27, 0, 0]));
    const tilt = new Group();
    tilt.rotation.z = rad(-5);
    arm.add(tilt);
    tilt.add(beam(k, 3.7, 0.95, 0.07), beam(k, 3.7, 0.42, 0.14));
  }

  const spot = k.part("spot", { y: LAMP, scale: 0.0001 });
  const aim = new Group();
  const to = new Vector3(F[0], F[1] + 0.25 - LAMP, F[2]);
  const reach = to.length() - 0.15;
  aim.quaternion.setFromUnitVectors(new Vector3(1, 0, 0), to.normalize());
  spot.add(aim);
  aim.add(beam(k, reach, 0.7, 0.1), beam(k, reach, 0.34, 0.2));

  const featured = k.part("featured", { x: F[0], y: F[1], z: F[2], scale: 0.0001 });
  const float = new Group();
  featured.add(float);
  const water = BASE + 0.11 - F[1];
  float.add(k.cyl(0.32, 0.4, 0.22, 10, m.body, [0, water, 0]));
  float.add(k.cyl(0.41, 0.41, 0.05, 10, m.violet, [0, water + 0.06, 0]));
  k.rod(float, [0, water + 0.1, 0], [0, -0.42, 0], 0.05, m.metal);
  const book = new Group();
  book.rotation.set(rad(-12), rad(-18), 0);
  float.add(book);
  book.add(k.cyl(0.045, 0.045, 0.8, 10, m.deep));
  for (const side of [-1, 1]) {
    const half = new Group();
    half.rotation.y = rad(-side * 26);
    book.add(half);
    half.add(k.box(0.58, 0.8, 0.035, m.violet, [side * 0.29, 0, 0]));
    half.add(k.box(0.52, 0.72, 0.07, m.body, [side * 0.27, 0, 0.05]));
    for (let l = 0; l < 5; l++) half.add(k.box(0.36, 0.025, 0.006, m.panel, [side * 0.28, 0.22 - l * 0.11, 0.088]));
  }
  k.gem(float, [0, 0.62, 0], 0.06, 1.3);
  k.anchor("featured", featured, [0, 0.95, 0]);

  k.units();

  k.formations["lighthouse:buoys"] = (n, step) => {
    const a = (n / 27) * Math.PI * 2 + step * 0.6;
    const rr = 2.35 + (n % 3) * 0.14;
    return unit([Math.sin(a) * rr, BASE + 0.12 + Math.sin(step * 9 + n) * 0.05, Math.cos(a) * rr], 0, deg(a), 0, 1);
  };
  k.moving["lighthouse:buoys"] = { frames: 6, reach: 1 };
  k.formations["lighthouse:spot"] = (n, step) => {
    const a = (n / 27) * Math.PI * 2 + step * Math.PI;
    const rr = 0.78 + (n % 3) * 0.12;
    const p: Vec = [Math.cos(a) * rr, Math.sin(a) * rr * 0.55 + (n % 2) * 0.1, Math.sin(a) * rr * 0.6];
    return unit([F[0] + p[0], F[1] + 0.1 + p[1], F[2] + p[2]], 0, deg(a), 0, 1);
  };
  k.moving["lighthouse:spot"] = { frames: 8, reach: 1 };
  k.formations["lighthouse:spiral"] = (n, step) => {
    const a = n * 0.58 + step * Math.PI;
    const y = FOOT + 0.15 + n * 0.115;
    const rr = r(y) + 0.42;
    return unit([Math.sin(a) * rr, y, Math.cos(a) * rr], 0, deg(a), 0, 1);
  };
  k.moving["lighthouse:spiral"] = { frames: 8, reach: 1 };
  k.formations["lighthouse:queue"] = (n, step) => {
    const lane = (n % 3) - 1;
    const row = Math.floor(n / 3);
    const d = 1.72 + row * 0.3 - step * 0.12;
    const hop = Math.abs(Math.sin(step * Math.PI * 3 + row * 0.9)) * 0.1;
    // Landing-sized cubes need a cube's width between lanes, so the queue hovers above the jetty rails.
    return unit(onJetty(d, lane * 0.27, BASE + 0.62 + hop), 0, DOOR, 0, 1);
  };
  k.moving["lighthouse:queue"] = { frames: 6, reach: 1 };
  k.formations["lighthouse:rise"] = (n, step) => {
    const t = frac(n / 27 + step);
    const a = t * Math.PI * 4 + n * 0.9;
    const rr = 0.6 + t * 1.3;
    return unit([Math.sin(a) * rr, GY + 1.3 + t * 1.7, Math.cos(a) * rr], 0, deg(a), 0, 1);
  };
  k.moving["lighthouse:rise"] = { frames: 8, reach: 0.5 };

  k.idle.push(
    () => animate(rotor, { rotateY: 360, duration: 9000, ease: "linear", loop: true }),
    () => animate(crystal, { rotateY: -360, duration: 6000, ease: "linear", loop: true }),
    () => animate(float, { y: [0, 0.06], rotateZ: [-2, 2], duration: 2100, ease: "inOut(2)", loop: true, alternate: true }),
  );

  return k.finish();
}
