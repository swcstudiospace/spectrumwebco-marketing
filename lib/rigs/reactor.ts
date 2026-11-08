import { animate, stagger } from "animejs";
import { BoxGeometry, CylinderGeometry, Group, LatheGeometry, Mesh, Vector2, type Material, type Object3D } from "three";
import { createKit, deg, frac, noise, path, rad, roll, tilt, unit, yaw, type Kit, type Rig, type Vec } from "@/lib/rigs/kit";
import { REACTOR } from "@/lib/rigs/states/reactor";
import type { RigState } from "@/lib/rigs/types";
import { must } from "@/lib/must";

const R = REACTOR;
const CELLS = R.cellA.length;
const FULL = 0;
const TOP = 4.95;
const cellAngle = (i: number) => must(R.cellA[i], "reactor cell angle");

function annulus(k: Kit, inner: number, outer: number, h: number, seg: number, material: Material, y = 0) {
  const profile = [new Vector2(inner, -h / 2), new Vector2(outer, -h / 2), new Vector2(outer, h / 2), new Vector2(inner, h / 2), new Vector2(inner, -h / 2)];
  return k.solid(new LatheGeometry(profile, seg), material, [0, y, 0]);
}

function layerY(s: RigState, i: number) {
  return s.parts?.[must(R.layers[i], "reactor layer")]?.y ?? must(R.compact[i], "reactor compact height");
}

function inCell(i: number, local: Vec, s: RigState): Vec {
  const pose = s.parts?.[`cell${i}`];
  return yaw([local[0], local[1] + (pose?.y ?? 0), local[2] + (pose?.z ?? R.cellR)], cellAngle(i));
}

function slot(i: number): Vec {
  const layer = Math.floor(i / 4);
  return [((i % 2) - 0.5) * 0.3, layer < 3 ? 0.36 + layer * 0.24 : 1.42 + (layer - 3) * 0.27, ((Math.floor(i / 2) % 2) - 0.5) * 0.3];
}

function loop(points: Vec[]) {
  const p = path([...points, must(points[0], "loop start")]);
  return (t: number) => p(frac(t));
}

function bend(a: Vec, b: Vec, c: Vec, t: number): Vec {
  const u = 1 - t;
  return [a[0] * u * u + 2 * b[0] * u * t + c[0] * t * t, a[1] * u * u + 2 * b[1] * u * t + c[1] * t * t, a[2] * u * u + 2 * b[2] * u * t + c[2] * t * t];
}

const wave = (t: number) => 0.5 - 0.5 * Math.cos(t * Math.PI * 2);

function onRing(a: number, r: number, y: number): Vec {
  return [Math.sin(a) * r, y, Math.cos(a) * r];
}

export function buildReactorRig(): Rig {
  const k = createKit({ floor: 4.4 });
  const { m } = k;

  const base = k.part("base");
  k.plinth(base, 2.1, 10, 0.32);
  base.add(k.torus(R.cellR, 0.025, m.violet, [0, 0.015, 0]));
  R.cellA.forEach((a) => {
    k.rod(base, yaw([0, 0.72, R.cellR - 0.38], a), yaw([0, 0.72, 1.45], a), 0.09, m.metal);
    const prop = k.box(0.18, 0.14, 0.18, m.deep, yaw([0, R.deck + 0.07, 1.95], a));
    prop.rotation.y = rad(a);
    base.add(prop);
  });

  const column = k.part("column");
  column.add(k.cyl(0.48, 0.52, 0.16, 10, m.panel, [0, R.deck + 0.08, 0]));
  const tube = new Mesh(new CylinderGeometry(0.42, 0.42, TOP - R.deck, 20, 1, true), m.glass);
  tube.position.y = (TOP + R.deck) / 2;
  column.add(tube);
  for (let n = 0; n < 5; n++) {
    const a = rad(n * 72);
    column.add(k.box(0.06, TOP - R.deck, 0.06, m.metal, [Math.sin(a) * 0.44, (TOP + R.deck) / 2, Math.cos(a) * 0.44]));
  }
  column.add(k.cyl(0.52, 0.52, 0.05, 10, m.violet, [0, TOP - 0.02, 0]));
  column.add(k.cyl(0.42, 0.52, 0.16, 10, m.body, [0, TOP + 0.08, 0]));
  column.add(k.cyl(0.11, 0.2, 0.3, 10, m.violet, [0, TOP + 0.31, 0]));
  k.gem(column, [0, TOP + 0.62, 0], 0.11, 1.5);
  const crystal = k.beacon(column, [0, 4.1, 0], 0.3, 2.9, 7.5);
  [1.14, 1.86, 2.56].forEach((y) => k.gem(column, [0, y, 0], 0.13, 1.5));
  k.ripple(column, [0, TOP + 0.17, 0], 0.32, 3, 2600);
  k.anchor("core", column, [0, TOP + 0.95, 0]);

  const runtime = k.part("runtime", { y: R.compact[0] });
  runtime.add(annulus(k, 0.5, 1.4, 0.36, 10, m.body));
  runtime.add(annulus(k, 1.37, 1.45, 0.05, 10, m.violet, 0.12));
  const leds: Object3D[] = [];
  [...R.cellA, ...R.armA].forEach((a, n) => {
    const proto = n >= CELLS;
    const socket = k.box(proto ? 0.38 : 0.32, 0.2, 0.14, proto ? m.violet : m.deep, yaw([0, -0.06, 1.4], a));
    socket.rotation.y = rad(a);
    runtime.add(socket);
    if (proto) return;
    const led = new Mesh(new BoxGeometry(0.12, 0.05, 0.02), m.crystal);
    led.position.set(...yaw([0, -0.06, 1.48], a));
    led.rotation.y = rad(a);
    runtime.add(led);
    leds.push(led);
  });

  const memory = k.part("memory", { y: R.compact[1] });
  memory.add(annulus(k, 0.5, 0.72, 0.42, 10, m.deep));
  const platters = k.spinner("memory", new Group());
  memory.add(platters);
  [m.panel, m.metal, m.panel].forEach((mat, n) => platters.add(annulus(k, 0.72, 1.62, 0.07, 40, mat, -0.12 + n * 0.12)));
  platters.add(k.torus(1.63, 0.03, m.violet, [0, 0.16, 0]));
  for (let n = 0; n < 6; n++) {
    const a = (n / 6) * 360;
    const mark = k.box(0.08, 0.03, n % 3 === 0 ? 0.5 : 0.3, n % 3 === 0 ? m.violet : m.deep, yaw([0, 0.17, 1.25], a));
    mark.rotation.y = rad(a);
    platters.add(mark);
  }
  k.anchor("memory", memory, yaw([0, 0.3, 1.65], -50));

  const skills = k.part("skills", { y: R.compact[2] });
  skills.add(annulus(k, 0.5, 1.0, 0.3, 10, m.body));
  skills.add(k.torus(1.0, 0.03, m.violet, [0, 0.15, 0]));
  const carousel = k.spinner("skills", new Group());
  skills.add(carousel);
  for (let n = 0; n < 10; n++) {
    const a = n * 36 + 18;
    const fin = k.box(0.07, 0.34, 0.46, n % 2 ? m.metal : m.panel, yaw([0, 0, 1.18], a));
    fin.rotation.y = rad(a);
    carousel.add(fin);
  }
  k.anchor("skills", skills, yaw([0, 0.3, 1.42], 50));

  const sandbox = k.part("sandbox", { y: R.compact[3] });
  sandbox.add(annulus(k, 0.5, 1.12, 0.24, 10, m.panel));
  sandbox.add(k.torus(1.12, 0.03, m.violet, [0, 0.12, 0]));
  const minis: Object3D[] = [];
  R.cellA.forEach((a) => {
    const mini = new Group();
    mini.position.set(...yaw([0, 0.14, 0.86], a));
    mini.rotation.y = rad(a);
    sandbox.add(mini);
    mini.add(k.box(0.32, 0.04, 0.32, m.violet, [0, 0.02, 0]));
    mini.add(k.box(0.27, 0.27, 0.27, m.glass, [0, 0.18, 0]));
    k.gem(mini, [0, 0.18, 0], 0.06, 1.4);
    minis.push(mini);
  });

  const ledger = k.part("ledger", { y: R.compact[4] });
  ledger.add(annulus(k, 0.5, 0.68, 0.22, 10, m.body));
  const tape = k.spinner("ledger", new Group());
  ledger.add(tape);
  tape.add(k.torus(1.78, 0.075, m.metal), k.torus(1.62, 0.025, m.violet));
  for (let n = 0; n < 3; n++) {
    const a = n * 120 + 60;
    const spoke = k.box(0.06, 0.05, 0.96, m.body, yaw([0, 0, 1.15], a));
    spoke.rotation.y = rad(a);
    tape.add(spoke);
  }
  for (let n = 0; n < 24; n++) {
    const a = n * 15;
    const major = n % 6 === 0;
    const tick = k.box(0.05, 0.09, major ? 0.32 : 0.18, major ? m.violet : m.deep, yaw([0, 0.09, 1.78], a));
    tick.rotation.y = rad(a);
    tape.add(tick);
  }
  ledger.add(k.box(0.14, 0.34, 0.2, m.violet, [0, 0, 1.98]));
  const head = new Mesh(new BoxGeometry(0.1, 0.06, 0.02), m.crystal);
  head.position.set(0, 0.06, 2.09);
  ledger.add(head);
  k.anchor("ledger", ledger, [0, 0.35, 1.98]);

  const fans: Object3D[] = [];
  R.arms.forEach((name, i) => {
    const pivot = new Group();
    pivot.rotation.y = rad(must(R.armA[i], "reactor arm angle"));
    k.root.add(pivot);
    const arm = k.part(name, {}, pivot);
    const z = R.armR;
    const y = R.portY;
    arm.add(k.box(0.72, 0.1, 0.72, m.deep, [0, 0.05, z]));
    arm.add(k.box(0.3, 1.66, 0.3, m.body, [0, 0.93, z]));
    arm.add(k.box(0.34, 0.06, 0.34, m.violet, [0, 1.3, z]));
    arm.add(k.box(0.64, 0.6, 0.4, m.panel, [0, y, z]));
    arm.add(k.box(0.66, 0.07, 0.42, i === 0 ? m.violet : m.deep, [0, y + 0.2, z]));
    arm.add(k.torus(0.19, 0.03, m.violet, [0, y - 0.04, z - 0.21], false));
    for (const x of [-0.09, 0.09]) k.rod(arm, [x, y - 0.12, z - 0.2], [x, 0.86, 1.52], 0.07, m.metal);
    k.rod(arm, [0, y - 0.04, z - 0.2], [0, 0.93, 1.52], 0.04, m.violet);
    arm.add(k.box(0.36, 0.28, 0.16, m.violet, [0, 0.82, 1.52]));
    const fan = new Group();
    fan.position.set(0, y, z + 0.21);
    arm.add(fan);
    fan.add(k.torus(0.25, 0.03, m.metal, [0, 0, 0], false));
    for (let v = 0; v < 3; v++) fan.add(k.box(0.04, 0.46, 0.025, m.deep).rotateZ((v * Math.PI) / 3));
    fans.push(fan);
    if (i === 0) k.anchor("protocols", arm, [0, y + 0.45, z]);
  });

  for (let i = 0; i < CELLS; i++) {
    const pivot = new Group();
    pivot.rotation.y = rad(cellAngle(i));
    k.root.add(pivot);
    const cell = k.part(`cell${i}`, { z: R.cellR }, pivot);
    cell.add(k.box(0.92, 0.1, 0.92, m.deep, [0, 0.05, 0]));
    cell.add(k.box(0.84, 0.05, 0.84, m.violet, [0, 0.125, 0]));
    cell.add(k.box(0.76, 0.9, 0.76, m.glass, [0, 0.6, 0]));
    cell.add(k.box(0.84, 0.07, 0.84, m.glass, [0, 1.085, 0]));
    const led = new Mesh(new BoxGeometry(0.2, 0.05, 0.02), m.crystal);
    led.position.set(0, 0.25, 0.39);
    cell.add(led);
    leds.push(led);
    if (i === FULL) k.anchor("sandbox", cell, [0, 1.25, 0]);
  }

  k.units();

  k.formations["reactor:halo"] = (n, step) => {
    const a = (n / 27) * Math.PI * 2 + step * Math.PI * 2;
    const p = tilt(onRing(a, 2.5, 0), 12);
    return unit([p[0], p[1] + 2.95, p[2]], 0, deg(a) + 90, 0, 0.9);
  };
  k.moving["reactor:halo"] = { frames: 24, reach: 1 };

  const feeds = R.cellA.map((a) => loop([yaw([0.17, 1.02, 1.62], a), yaw([0.17, 1.02, 2.45], a), yaw([-0.17, 1.02, 2.45], a), yaw([-0.17, 1.02, 1.62], a)]));
  k.formations["reactor:feed"] = (n, step, s) => {
    if (n < CELLS) return unit(inCell(n, [0, 0.6 + Math.sin(step * Math.PI * 2 + n) * 0.06, 0], s), 0, cellAngle(n) + step * 360, 0, 1.5);
    const j = n - CELLS;
    const lane = j % CELLS;
    const count = Math.ceil((27 - CELLS - lane) / CELLS);
    const feed = must(feeds[lane], "reactor feed path");
    return unit(feed(Math.floor(j / CELLS) / count + step * 2), 0, R.cellA[lane], 0, 0.85);
  };
  k.moving["reactor:feed"] = { frames: 28, reach: 1 };

  k.formations["reactor:memory"] = (n, step, s) => {
    const shell = n % 3;
    const i = Math.floor(n / 3);
    const r = 2.0 + shell * 0.38 + Math.sin(step * Math.PI * 4 + i) * 0.08;
    const a = (i / 9) * Math.PI * 2 + shell * 0.7 + step * Math.PI * (shell === 1 ? -1.4 : 1.4);
    const p = roll(tilt(onRing(a, r, 0), shell === 1 ? -6 : 6), shell === 2 ? 4 : 0);
    return unit([p[0], p[1] + layerY(s, 1) + 0.14 + shell * 0.14, p[2]], 0, deg(a) + 90, 0, 0.85);
  };
  k.moving["reactor:memory"] = { frames: 24, reach: 1 };

  k.formations["reactor:ledger"] = (n, step, s) => {
    const top = layerY(s, 4) + 0.38;
    if (n < 10) {
      const c = n % CELLS;
      const j = Math.floor(n / CELLS);
      const a = step * Math.PI * 3 + j * Math.PI + c;
      return unit(inCell(c, [Math.sin(a) * 0.17, 0.45 + j * 0.3, Math.cos(a) * 0.17], s), 0, cellAngle(c) + deg(a), 0, 0.85);
    }
    if (n < 15) {
      const c = n - 10;
      const p = bend(inCell(c, [0, 1.5, 0], s), yaw([0, top + 0.3, 3.0], cellAngle(c)), yaw([0, top + 0.3, 1.86], cellAngle(c)), wave(step + c / CELLS));
      return unit(p, 0, R.cellA[c], 0, 0.85);
    }
    const a = rad((n - 15) * 30 + step * (s.spin?.ledger ?? 0));
    return unit(onRing(a, 1.78, top), 0, deg(a), 0, 0.8);
  };
  k.moving["reactor:ledger"] = { frames: 28, reach: 1 };

  const ports = R.armA.map((a) =>
    loop(
      [
        [0.17, 2.9, 5.6],
        [0.17, 2.06, 3.95],
        [0.17, 2.0, 3.05],
        [0.17, 1.22, 1.85],
        [-0.17, 1.22, 1.85],
        [-0.17, 2.0, 3.05],
        [-0.17, 2.06, 3.95],
        [-0.17, 2.9, 5.6],
      ].map((p) => yaw(p as Vec, a)),
    ),
  );
  k.formations["reactor:protocols"] = (n, step) => {
    const arm = n % 2;
    const port = must(ports[arm], "reactor port path");
    return unit(port(Math.floor(n / 2) / (arm ? 13 : 14) + step * 0.6), 0, R.armA[arm], 0, 0.85);
  };
  k.moving["reactor:protocols"] = { frames: 32, reach: 1 };

  k.formations["reactor:scaffold"] = (n, step, s) => {
    if (n >= 25) {
      const a = (n - 25) * Math.PI + step * Math.PI * 2;
      return unit(onRing(a, 0.75, layerY(s, 4) + 0.75), 0, deg(a), 0, 1);
    }
    const c = n % CELLS;
    const l = Math.floor(n / CELLS);
    const a = rad(cellAngle(c) + step * (l % 2 ? -144 : 144));
    return unit(onRing(a, 2.2, layerY(s, l) + 0.32), 0, deg(a), 0, 0.9);
  };
  k.moving["reactor:scaffold"] = { frames: 24, reach: 1 };

  k.formations["reactor:spread"] = (n, step, s) => {
    const target = n % CELLS;
    const from = slot(n);
    const to = slot(Math.floor(n / CELLS));
    const t = Math.min(1, Math.max(0, target === FULL ? (step - 0.55) / 0.4 : (step - noise(n, 5) * 0.5) / 0.42));
    const e = t * t * (3 - 2 * t);
    let d = cellAngle(target) - cellAngle(FULL);
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    const pose = s.parts?.[`cell${FULL}`];
    const hop = target === FULL ? 0.25 : 1.7;
    const arc = Math.sin(e * Math.PI);
    const local: Vec = [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e + arc * hop + (pose?.y ?? 0), from[2] + (to[2] - from[2]) * e + (pose?.z ?? R.cellR) - arc * (hop > 1 ? 0.35 : 0)];
    return unit(yaw(local, cellAngle(FULL) + d * e), 0, cellAngle(FULL) + d * e, 0, 0.85);
  };
  k.moving["reactor:spread"] = { frames: 40, reach: 1 };

  k.formations["reactor:beacon"] = (n, step) => {
    const t = Math.min(1, noise(n, 9) * 0.62 + step * 0.5);
    const a = (n / 27) * Math.PI * 2 + t * Math.PI * 2.2 + step * Math.PI;
    const r = 2.35 - Math.pow(Math.max(0, (t - 0.7) / 0.3), 1.5) * 1.7;
    return unit(onRing(a, r, 1.7 + t * 3.8), 0, deg(a), 0, 0.8);
  };
  k.moving["reactor:beacon"] = { frames: 28, reach: 1 };

  k.formations["reactor:docked"] = (n, step, s) => {
    if (n < 20) {
      const c = n % CELLS;
      const j = Math.floor(n / CELLS);
      const level = j >> 1;
      const a = step * Math.PI * 4 * (level ? -1 : 1) + (j & 1) * Math.PI + c;
      return unit(inCell(c, [Math.sin(a) * 0.17, 0.42 + level * 0.3, Math.cos(a) * 0.17], s), 0, cellAngle(c) + deg(a), 0, 0.85);
    }
    const a = rad(((n - 20) / 7) * 360 + 12 + step * (s.spin?.ledger ?? 0));
    return unit(onRing(a, 1.78, layerY(s, 4) + 0.38), 0, deg(a), 0, 0.8);
  };
  k.moving["reactor:docked"] = { frames: 24, reach: 1 };

  k.idle.push(
    () => animate(crystal, { rotateY: 360, duration: 12000, ease: "linear", loop: true }),
    () => fans.forEach((f, n) => animate(f, { rotateZ: n ? -360 : 360, duration: 5200, ease: "linear", loop: true })),
    () => animate(minis, { y: [0.14, 0.26], duration: 1400, ease: "inOut(2)", loop: true, alternate: true, delay: stagger(220) }),
    () => leds.forEach((l, n) => animate(l.scale, { x: [0.25, 1], duration: 700 + (n % 5) * 160, ease: "inOut(2)", loop: true, alternate: true })),
  );

  return k.finish();
}
