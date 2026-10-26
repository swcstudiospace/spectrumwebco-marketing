import { animate } from "animejs";
import { BoxGeometry, Group, LatheGeometry, Mesh, Vector2, type Object3D } from "three";
import { ink } from "@/lib/engine/palette";
import { createKit, deg, frac, noise, path, rad, tilt, unit, yaw, type Rig, type Vec } from "@/lib/rigs/kit";
import { REALM } from "@/lib/rigs/states/realm";
import type { RigState, Unit } from "@/lib/rigs/types";

const R = REALM;
const D = R.deck;
const A = R.wall;
const H = R.height;
const CELLS = R.cellA.length;
const CORNER = A / Math.cos(Math.PI / 8);
const SIDE = 2 * A * Math.tan(Math.PI / 8);
const GATE = { w: 1.0, h: 1.3 };
const ROOF = 0.7;
// Cubes fit a 0.58 glass cell at the seated size; anywhere else they read larger against the plinth.
const SEATED = 0.85;
const FREE = 1;
// The guard ring is the widest thing on the stage, so its riders stay small to clear the chapter text.
const RIDER = 0.8;
const LANE = D + 0.32;
const KEY_X = [-0.3, 0, 0.3];
const KEY_Z = [-0.15, 0.15];
const POSTS = [90, 150, 210, 270];
const LANES = [-58, -20, 20, 58];

const wave = (t: number) => 0.5 - 0.5 * Math.cos(t * Math.PI * 2);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => {
  const e = clamp01(t);
  return e * e * (3 - 2 * e);
};
// Units materialise at the start of a path and shrink away at its end, so a looping flow never visibly wraps.
const fade = (t: number) => Math.min(1, t / 0.1, (1 - t) / 0.1);

function at(a: number, r: number, y: number): Vec {
  return [Math.sin(rad(a)) * r, y, Math.cos(rad(a)) * r];
}

const QUEUE = at(0, 4.5, LANE + 0.1);
const GATE_OUT = at(0, A + 0.32, LANE);
const GATE_IN = at(0, A - 0.4, LANE);
const HUB = at(0, 0.55, LANE + 0.1);

function keyAt(i: number): Vec {
  const c = R.console;
  const local = tilt([KEY_X[i % 3], 0.1, KEY_Z[Math.floor(i / 3)]], c.slope);
  const p = yaw([local[0], local[1] + c.deckY, local[2] + 0.05], c.a);
  const base = at(c.a, c.r, D);
  return [base[0] + p[0], base[1] + p[1], base[2] + p[2]];
}

function cellBase(i: number, s: RigState) {
  const pose = s.parts?.[`cell${i}`];
  return { y: pose?.y ?? D, z: pose?.z ?? R.cellR };
}

function inCell(i: number, local: Vec, s: RigState): Vec {
  const b = cellBase(i, s);
  return yaw([local[0], b.y + local[1], b.z + local[2]], R.cellA[i]);
}

// Five cubes share a cell in two columns so a full cell never pokes through its glass.
function slot(j: number): Vec {
  return [j % 2 ? 0.12 : -0.12, 0.17 + Math.floor(j / 2) * 0.22, 0];
}

/** The route every session's cube takes: lead-in, through the gate, across the hub, into its cell. */
function through(c: number, s: RigState, lead: Vec[], j = 1) {
  return path([...lead, GATE_OUT, GATE_IN, HUB, inCell(c, slot(j), s)]);
}

function gateOpen(s: RigState) {
  return R.barX.reduce((sum, _, i) => sum + 1 - clamp01(s.parts?.[`bar${i}`]?.scale ?? 1), 0) / R.barX.length;
}

function ride(i: number, count: number, step: number, s: RigState): Unit {
  const a = (i / count) * 360 + step * (s.spin?.policy ?? 0);
  return unit(at(a, R.ringR, R.ringY + 0.13), 0, a, 0, RIDER);
}

function sit(c: number, j: number, step: number, s: RigState, gap = 0.2): Unit {
  const a = step * Math.PI * 2 + c + j;
  return unit(inCell(c, [Math.sin(a) * 0.1, 0.17 + j * gap + Math.sin(step * Math.PI * 2 + c + j * 2) * 0.03, Math.cos(a) * 0.1], s), 0, deg(a), 0, SEATED);
}

function flow(i: number, count: number, step: number, c: number, s: RigState, lead: Vec[]): Unit {
  const t = frac(i / count + step);
  return unit(through(c, s, lead)(t), 0, i * 41, 0, FREE * fade(t));
}

function annulus(inner: number, outer: number, h: number, seg: number) {
  const profile = [new Vector2(inner, -h / 2), new Vector2(outer, -h / 2), new Vector2(outer, h / 2), new Vector2(inner, h / 2), new Vector2(inner, -h / 2)];
  return new LatheGeometry(profile, seg);
}

export function buildRealmRig(): Rig {
  const k = createKit({ floor: 4.8 });
  const { m } = k;
  const leds: Object3D[] = [];
  const led = (parent: Object3D, w: number, h: number, at3: Vec) => {
    const mesh = new Mesh(new BoxGeometry(w, h, 0.02), m.crystal);
    mesh.position.set(...at3);
    parent.add(mesh);
    leds.push(mesh);
    return mesh;
  };

  const base = k.part("base");
  k.plinth(base, 3.4, 8, 0.34);

  const enclosure = k.part("enclosure");
  const floor = k.cyl(CORNER - 0.05, CORNER - 0.05, 0.03, 8, m.deep, [0, D + 0.015, 0]);
  floor.rotation.y = Math.PI / 8;
  enclosure.add(floor);
  enclosure.add(k.box(0.18, 0.012, 1.4, m.violet, [0, D + 0.036, 1.2]));
  enclosure.add(k.cyl(0.34, 0.4, 0.16, 8, m.panel, [0, D + 0.1, 0]));
  enclosure.add(k.cyl(0.3, 0.3, 0.02, 8, m.violet, [0, D + 0.19, 0]));
  const dispatch = k.gem(enclosure, [0, D + 0.46, 0], 0.1, 1.5);
  k.ripple(enclosure, [0, D + 0.05, 0], 0.4, 3, 2600);

  for (let i = 0; i < 8; i++) {
    const a = i * 45;
    const wall = new Group();
    wall.position.set(...at(a, A, D));
    wall.rotation.y = rad(a);
    enclosure.add(wall);
    const post = k.box(0.1, H + 0.06, 0.1, m.metal, at(a + 22.5, CORNER, D + H / 2));
    post.rotation.y = rad(a + 22.5);
    enclosure.add(post);
    if (i > 0) {
      wall.add(k.box(SIDE, H, 0.05, m.glass, [0, H / 2, 0]));
      wall.add(k.box(SIDE + 0.06, 0.16, 0.14, m.body, [0, 0.08, 0]));
      wall.add(k.box(SIDE + 0.06, 0.1, 0.14, m.violet, [0, H - 0.05, 0]));
      continue;
    }
    const reach = GATE.w / 2 + 0.06;
    const filler = SIDE / 2 - reach - 0.06;
    for (const s of [-1, 1]) {
      wall.add(k.box(0.12, H, 0.16, m.body, [s * reach, H / 2, 0]));
      wall.add(k.box(filler, H, 0.05, m.glass, [s * (reach + 0.06 + filler / 2), H / 2, 0]));
      wall.add(k.box(filler + 0.06, 0.16, 0.14, m.body, [s * (reach + 0.06 + filler / 2), 0.08, 0]));
      led(wall, 0.05, 0.12, [s * (GATE.w / 2 + 0.01), 0.9, 0.09]);
    }
    wall.add(k.box(SIDE + 0.06, H - GATE.h, 0.16, m.body, [0, (H + GATE.h) / 2, 0]));
    wall.add(k.box(SIDE + 0.06, 0.06, 0.18, m.violet, [0, H - 0.03, 0]));
    wall.add(k.box(GATE.w, 0.03, 0.5, m.violet, [0, 0.015, 0.1]));
    led(wall, 0.5, 0.05, [0, GATE.h + 0.11, 0.09]);
  }
  k.anchor("gate", enclosure, [0, D + H + 0.3, A + 0.05]);
  const scan = new Mesh(new BoxGeometry(GATE.w - 0.1, 0.03, 0.03), k.glowMaterial(ink.neon, 0.7));
  scan.position.set(0, D + 0.2, A - 0.3);
  enclosure.add(scan);

  const roof = k.part("roof");
  const dome = k.cyl(0.8, CORNER + 0.02, ROOF, 8, m.glass, [0, D + H + ROOF / 2, 0]);
  dome.rotation.y = Math.PI / 8;
  roof.add(dome);
  for (let i = 0; i < 8; i++) k.rod(roof, at(22.5 + i * 45, CORNER, D + H + 0.02), at(22.5 + i * 45, 0.78, D + H + ROOF), 0.05, m.metal);
  const cap = k.cyl(0.62, 0.74, 0.12, 8, m.violet, [0, D + H + ROOF + 0.06, 0]);
  cap.rotation.y = Math.PI / 8;
  roof.add(cap, k.cyl(0.08, 0.18, 0.9, 8, m.panel, [0, D + H + ROOF + 0.57, 0]));
  const crystal = k.beacon(roof, [0, D + H + ROOF + 1.5, 0], 0.26, 1.7, 8.5);
  k.ripple(roof, [0, D + H + ROOF + 0.13, 0], 0.7, 3, 2600);
  k.anchor("realm", roof, [0, D + H + ROOF + 2.3, 0]);

  for (let i = 0; i < CELLS; i++) {
    const pivot = new Group();
    pivot.rotation.y = rad(R.cellA[i]);
    k.root.add(pivot);
    const cell = k.part(`cell${i}`, { y: D, z: R.cellR }, pivot);
    cell.add(k.box(0.7, 0.08, 0.7, m.deep, [0, 0.04, 0]));
    cell.add(k.box(0.64, 0.03, 0.64, m.violet, [0, 0.095, 0]));
    cell.add(k.box(0.58, 0.64, 0.58, m.glass, [0, 0.43, 0]));
    led(cell, 0.18, 0.04, [0, 0.06, 0.355]);
    if (i === 0) k.anchor("cells", cell, [0, 1.05, 0]);
  }

  R.barX.forEach((x, i) => {
    const bar = k.part(`bar${i}`, { x, y: D, z: A });
    bar.add(k.box(0.06, GATE.h - 0.04, 0.06, m.violet, [0, (GATE.h - 0.04) / 2, 0]));
    bar.add(k.box(0.1, 0.05, 0.1, m.crystal, [0, GATE.h - 0.065, 0]));
  });

  const policy = k.part("policy");
  const ring = k.spinner("policy", new Group());
  ring.position.y = R.ringY;
  policy.add(ring);
  ring.add(k.torus(R.ringR, 0.035, m.violet));
  ring.add(k.solid(annulus(R.ringR - 0.26, R.ringR - 0.04, 0.05, 48), m.panel));
  for (let n = 0; n < 12; n++) {
    const a = n * 30;
    const tooth = k.box(0.1, 0.14, 0.28, n % 3 === 0 ? m.violet : m.deep, at(a, R.ringR + 0.02, 0));
    tooth.rotation.y = rad(a);
    ring.add(tooth);
  }
  const sweep = new Group();
  ring.add(sweep);
  sweep.add(new Mesh(new BoxGeometry(0.03, 0.03, 1.1), k.glowMaterial(ink.neon, 0.7)).translateZ(R.ringR - 0.62));
  sweep.add(k.box(0.16, 0.1, 0.2, m.crystal, [0, 0, R.ringR - 0.02]));
  for (const a of POSTS) {
    policy.add(k.cyl(0.16, 0.2, 0.1, 6, m.body, at(a, R.ringR, D + 0.05)));
    k.rod(policy, at(a, R.ringR, D + 0.08), at(a, R.ringR, R.ringY - 0.08), 0.07, m.metal);
    policy.add(k.box(0.26, 0.06, 0.26, m.violet, at(a, R.ringR, R.ringY - 0.06)));
  }
  k.anchor("policy", policy, at(52, R.ringR + 0.1, R.ringY + 0.5));

  const c = R.console;
  const [cx, , cz] = at(c.a, c.r, 0);
  const desk = k.part("console", { x: cx, y: D, z: cz, rotateY: c.a });
  desk.add(k.cyl(0.46, 0.52, 0.16, 6, m.body, [0, 0.08, 0]));
  desk.add(k.box(0.64, 0.5, 0.4, m.panel, [0, 0.4, 0]));
  const slab = new Group();
  slab.position.set(0, c.deckY, 0.05);
  slab.rotation.x = rad(c.slope);
  desk.add(slab);
  slab.add(k.box(1.02, 0.07, 0.66, m.body));
  slab.add(k.box(1.04, 0.03, 0.68, m.violet, [0, -0.045, 0]));
  R.tools.forEach((_, i) => {
    const key = k.part(`key${i}`, {}, slab, false);
    key.add(k.box(0.2, 0.06, 0.2, i % 2 ? m.panel : m.violet, [KEY_X[i % 3], 0.065, KEY_Z[Math.floor(i / 3)]]));
  });
  const screen = new Group();
  screen.position.set(0, 0.98, -0.3);
  screen.rotation.x = rad(-12);
  desk.add(screen);
  screen.add(k.box(0.96, 0.62, 0.05, m.deep));
  R.tools.forEach((_, i) => led(screen, 0.56 - (i % 3) * 0.08, 0.035, [-0.12, -0.24 + i * 0.09, 0.032]));
  k.anchor("contract", desk, [0, 1.7, 0]);

  k.units();

  k.formations["realm:work"] = (n, step, s) => {
    if (n < 12) return sit(n % CELLS, Math.floor(n / CELLS), step, s, 0.25);
    if (n < 21) return flow(n - 12, 9, step, (n - 12) % CELLS, s, [QUEUE]);
    return ride(n - 21, 6, step, s);
  };
  k.moving["realm:work"] = { frames: 24, reach: 1 };

  k.formations["realm:cells"] = (n, step, s) => {
    if (n < 18) return sit(n % CELLS, Math.floor(n / CELLS), step, s);
    return flow(n - 18, 9, step, (n - 18) % CELLS, s, [QUEUE]);
  };
  k.moving["realm:cells"] = { frames: 24, reach: 1 };

  const [kx, ky, kz] = keyAt(1);
  const consoleTop: Vec = [kx, ky + 1.0, kz];
  k.formations["realm:keys"] = (n, step, s) => {
    if (n < 18) {
      const key = n % 6;
      const t = frac(Math.floor(n / 6) / 3 + step + key * 0.07);
      const p = keyAt(key);
      return unit([p[0], p[1] + 0.2 + t * 1.0, p[2]], 0, key * 60 + t * 180, 0, FREE * fade(t));
    }
    return flow(n - 18, 9, step, (n - 18) % CELLS, s, [consoleTop, at(-28, 3.6, LANE + 0.5)]);
  };
  k.moving["realm:keys"] = { frames: 28, reach: 1 };

  k.formations["realm:policy"] = (n, step, s) => {
    if (n < 18) return ride(n, 18, step, s);
    const i = n - 18;
    const a = i * 40 - step * (s.spin?.policy ?? 0) * 0.5;
    return unit(at(a, 1.68, D + 0.5 + Math.sin(step * Math.PI * 2 + i) * 0.05), 0, a, 0, FREE);
  };
  k.moving["realm:policy"] = { frames: 24, reach: 1 };

  // One bar open leaves a single-cube checkpoint; all bars open lets the whole queue stream through.
  k.formations["realm:held"] = (n, step, s) => {
    if (n < 6) return sit(n, 0, step, s);
    const open = ease((gateOpen(s) - 0.5) / 0.5);
    if (n < 21) {
      const i = n - 6;
      const waiting: Vec = [i % 2 ? 0.14 : -0.14, LANE + Math.sin(step * Math.PI * 2 + i) * 0.02, A + 0.42 + Math.floor(i / 2) * 0.27];
      const t = frac(i / 15 + step);
      const moving = through(i % CELLS, s, [QUEUE])(t);
      const p: Vec = [waiting[0] + (moving[0] - waiting[0]) * open, waiting[1] + (moving[1] - waiting[1]) * open, waiting[2] + (moving[2] - waiting[2]) * open];
      return unit(p, 0, i * 41, 0, FREE * (1 - open + open * fade(t)));
    }
    const i = n - 21;
    const t = frac(i / 6 + step);
    const dwell = 0.22 * (1 - open);
    const from = 0.38;
    const rest = through(i % CELLS, s, [GATE_OUT]);
    let p: Vec;
    if (t < from) p = path([QUEUE, GATE_OUT])(t / from);
    else if (t < from + dwell) p = [0, LANE + Math.sin(((t - from) / dwell) * Math.PI) * 0.12, A + 0.12];
    else p = rest((t - from - dwell) / (1 - from - dwell));
    return unit(p, 0, i * 41, 0, FREE * fade(t));
  };
  k.moving["realm:held"] = { frames: 32, reach: 1 };

  k.formations["realm:sessions"] = (n, step, s) => {
    if (n < 18) return sit(n % CELLS, Math.floor(n / CELLS), step, s);
    if (n < 24) {
      const i = n - 18;
      return unit(inCell(i, [0, 0.95 + wave(step + i / CELLS) * 0.1, 0], s), 0, R.cellA[i] + step * 360, 0, FREE);
    }
    const a = (n - 24) * 120 + step * 360;
    return unit(at(a, 0.5, D + 1.0), 0, a, 0, FREE);
  };
  k.moving["realm:sessions"] = { frames: 24, reach: 1 };

  k.formations["realm:surfaces"] = (n, step, s) => {
    const l = n % 4;
    const a = LANES[l];
    return flow(Math.floor(n / 4), l < 3 ? 7 : 6, step, n % CELLS, s, [at(a, 4.9, LANE + 0.55), at(a * 0.4, 3.7, LANE + 0.2)]);
  };
  k.moving["realm:surfaces"] = { frames: 32, reach: 1 };

  k.formations["realm:spread"] = (n, step, s) => {
    const from: Vec = [((n % 3) - 1) * 0.3, LANE, 3.1 + Math.floor(n / 3) * 0.2];
    const e = ease((step - noise(n, 5) * 0.5) / 0.45);
    return unit(through(n % CELLS, s, [from], Math.floor(n / CELLS))(e), 0, n * 41, 0, SEATED);
  };
  k.moving["realm:spread"] = { frames: 40, reach: 1 };

  k.formations["realm:beacon"] = (n, step) => {
    const t = Math.min(1, noise(n, 9) * 0.62 + step * 0.5);
    const a = (n / 27) * Math.PI * 2 + t * Math.PI * 2.2 + step * Math.PI;
    const r = 3.1 - Math.pow(t, 1.6) * 2.65;
    return unit([Math.sin(a) * r, 0.9 + t * 2.7, Math.cos(a) * r], 0, deg(a), 0, FREE);
  };
  k.moving["realm:beacon"] = { frames: 28, reach: 1 };

  k.formations["realm:docked"] = (n, step, s) => {
    if (n < 18) return sit(n % CELLS, Math.floor(n / CELLS), step, s);
    return ride(n - 18, 9, step, s);
  };
  k.moving["realm:docked"] = { frames: 24, reach: 1 };

  k.idle.push(
    () => k.loop(animate(crystal, { rotateY: 360, duration: 12000, ease: "linear", loop: true })),
    () => k.loop(animate(dispatch, { rotateY: 360, duration: 6000, ease: "linear", loop: true })),
    () => k.loop(animate(sweep, { rotateY: 360, duration: 6400, ease: "linear", loop: true })),
    () => k.loop(animate(scan.position, { y: [D + 0.12, D + GATE.h - 0.1], duration: 2200, ease: "inOut(2)", loop: true, alternate: true })),
    () => leds.forEach((l, n) => k.loop(animate(l.scale, { x: [0.25, 1], duration: 700 + (n % 5) * 160, ease: "inOut(2)", loop: true, alternate: true }))),
  );

  return k.finish();
}
