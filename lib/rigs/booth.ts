import { animate } from "animejs";
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Group, Mesh, Shape, SphereGeometry, TorusGeometry, type Object3D } from "three";
import { ink } from "@/lib/engine/palette";
import { must } from "@/lib/must";
import { createKit, deg, noise, ring, tilt, unit, yaw, type Kit, type Rig, type Vec } from "@/lib/rigs/kit";
import { BOOTH } from "@/lib/rigs/states/booth";
import type { RigState } from "@/lib/rigs/types";

const PAD = 0.48;
const MAST: Vec = [-1.72, PAD, -0.95];
const MAST_TOP = 5.25;
const W = 2.7;
const H = 1.62;

function rounded(w: number, h: number, r: number, depth: number) {
  const s = new Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const g = new ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 6 });
  g.translate(0, 0, -depth / 2);
  return g;
}

function onScreen(local: Vec, s: RigState): Vec {
  const face = s.parts?.screen?.rotateY ?? 0;
  const p = yaw(tilt(local, BOOTH.screenTilt), face);
  return [p[0], p[1] + BOOTH.screenY, p[2]];
}

function slotTop(i: number, s: RigState): Vec {
  const base = BOOTH.slotAt(i);
  const pose = { ...base, ...(s.parts?.[`slot${i}`] ?? {}) };
  return [pose.x ?? 0, (pose.y ?? BOOTH.ledge) + 0.2, pose.z ?? 0];
}

function avatar(k: Kit, parent: Object3D, at: Vec, size: number, material = k.m.crystal) {
  const head = k.solid(new SphereGeometry(0.27 * size, 20, 14), material, [at[0], at[1] + 0.3 * size, at[2]], 40);
  head.scale.z = 0.4;
  const bust = k.solid(new CylinderGeometry(0.3 * size, 0.56 * size, 0.46 * size, 28), size < 0.5 ? k.m.metal : k.m.violet, [at[0], at[1] - 0.3 * size, at[2]], 40);
  bust.scale.z = 0.4;
  parent.add(head, bust);
  return head;
}

export function buildBoothRig(): Rig {
  const k = createKit({ floor: 3.8 });
  const { m } = k;

  const pad = k.part("pad");
  pad.add(k.cyl(3.08, 3.14, BOOTH.ledge, 48, m.panel, [0, BOOTH.ledge / 2, 0]));
  pad.add(k.torus(3.1, 0.03, m.violet, [0, BOOTH.ledge, 0]));
  pad.add(k.cyl(2.0, 2.12, 0.3, 48, m.body, [0, BOOTH.ledge + 0.15, 0]));
  pad.add(k.cyl(2.14, 2.14, 0.05, 48, m.violet, [0, 0.33, 0]));
  pad.add(k.cyl(1.8, 1.86, 0.06, 48, m.panel, [0, PAD - 0.03, 0]));
  const dial = new Group();
  pad.add(dial);
  dial.add(k.torus(1.5, 0.02, m.violet, [0, PAD + 0.005, 0]), k.torus(1.05, 0.018, m.metal, [0, PAD + 0.005, 0]), k.torus(0.62, 0.03, m.violet, [0, PAD + 0.005, 0]));
  for (let t = 0; t < 24; t++) {
    const a = (t / 24) * Math.PI * 2;
    const tick = k.box(0.04, 0.012, t % 6 === 0 ? 0.22 : 0.1, t % 6 === 0 ? m.violet : m.metal, [Math.sin(a) * 1.3, PAD + 0.006, Math.cos(a) * 1.3]);
    tick.rotation.y = a;
    dial.add(tick);
  }
  pad.add(k.cyl(0.3, 0.4, 0.2, 16, m.deep, [0, PAD + 0.1, 0]));
  pad.add(k.torus(0.32, 0.025, m.violet, [0, PAD + 0.2, 0]));
  k.gem(pad, [0, PAD + 0.36, 0], 0.16, 0.9);
  k.ripple(pad, [0, PAD + 0.02, 0], 0.62, 3, 2800);
  k.anchor("pad", pad, [1.35, 0.75, 1.35]);

  const beam = k.part("beam");
  const cone = new Mesh(new CylinderGeometry(1.2, 0.26, 1.3, 32, 1, true), k.glowMaterial(ink.glow, 0.1));
  cone.position.y = PAD + 0.3 + 0.65;
  beam.add(cone);
  const scans = [0, 1, 2].map(() => {
    const mat = k.glowMaterial(ink.neon, 0);
    const r = new Mesh(new TorusGeometry(0.28, 0.012, 6, 40), mat);
    r.rotation.x = Math.PI / 2;
    beam.add(r);
    return { r, mat };
  });

  const screen = k.part("screen", { y: BOOTH.screenY, rotateX: BOOTH.screenTilt });
  const float = new Group();
  screen.add(float);
  float.add(k.solid(rounded(W, H, 0.2, 0.1), m.body));
  float.add(k.solid(rounded(W - 0.2, H - 0.2, 0.12, 0.02), m.deep, [0, 0, 0.055]));
  float.add(k.box(W - 0.6, H - 0.5, 0.03, m.panel, [0, 0, -0.065]));
  float.add(k.box(W - 0.6, 0.06, 0.035, m.violet, [0, 0.45, -0.07]));
  avatar(k, float, [0, -0.13, 0.08], 1);
  const halo = k.torus(0.42, 0.014, m.violet, [0, 0.19, 0.1], false);
  halo.rotation.x = 1.25;
  float.add(halo);
  float.add(k.solid(rounded(0.62, 0.4, 0.06, 0.02), m.panel, [0.8, -0.43, 0.075]));
  avatar(k, float, [0.8, -0.45, 0.09], 0.3, m.metal);
  float.add(k.solid(rounded(0.44, 0.14, 0.07, 0.02), m.violet, [-0.92, 0.54, 0.075]));
  float.add(k.box(0.06, 0.06, 0.02, m.crystal, [-1.06, 0.54, 0.09]));
  const bars: Object3D[] = [];
  for (let b = 0; b < 5; b++) {
    const bar = k.box(0.045, 0.24, 0.02, m.crystal, [-1.05 + b * 0.07, -0.46, 0.08]);
    bars.push(bar);
    float.add(bar);
  }
  const controls = new Group();
  controls.position.set(0, -H / 2 - 0.22, 0.02);
  float.add(controls);
  controls.add(k.solid(rounded(1.1, 0.26, 0.13, 0.08), m.body));
  [m.panel, m.panel, m.violet].forEach((mat, b) => controls.add(k.cyl(0.075, 0.075, 0.04, 16, mat, [-0.3 + b * 0.3, 0, 0.05]).rotateX(Math.PI / 2)));
  const scan = new Mesh(new BoxGeometry(W - 0.2, 0.022, 0.01), k.glowMaterial(ink.neon, 0.5));
  scan.position.z = 0.075;
  float.add(scan);
  k.anchor("host", float, [0, H / 2 + 0.35, 0]);

  for (let i = 0; i < BOOTH.slots; i++) {
    const tile = k.part(`slot${i}`, BOOTH.slotAt(i));
    tile.add(k.box(0.58, 0.1, 0.42, m.body, [0, 0.05, 0]));
    tile.add(k.box(0.46, 0.02, 0.3, i % 3 === 0 ? m.metal : m.panel, [0, 0.105, 0]));
    tile.add(k.box(0.2, 0.012, 0.04, m.deep, [-0.1, 0.12, -0.07]), k.box(0.12, 0.012, 0.04, m.deep, [-0.14, 0.12, 0.03]));
    const lit = k.part(`lit${i}`, { y: 0.125, scale: 0.0001 }, tile, false);
    lit.add(k.box(0.46, 0.03, 0.3, m.crystal));
    k.gem(lit, [0.15, 0.12, 0.02], 0.06, 1.5);
    if (i === BOOTH.chosen) k.anchor("slots", tile, [0, 0.35, 0]);
  }

  const mast = k.part("mast", { x: MAST[0], z: MAST[2] });
  mast.add(k.cyl(0.3, 0.36, 0.2, 8, m.body, [0, PAD + 0.1, 0]));
  mast.add(k.cyl(0.32, 0.32, 0.04, 8, m.violet, [0, PAD + 0.2, 0]));
  const legs: Vec[] = [0, 1, 2].map((l) => {
    const a = (l / 3) * Math.PI * 2;
    return [Math.sin(a), 0, Math.cos(a)];
  });
  const bottom = PAD + 0.2;
  const top = 4.3;
  legs.forEach(([x, , z]) => k.rod(mast, [x * 0.22, bottom, z * 0.22], [x * 0.08, top, z * 0.08], 0.05, m.metal));
  for (let b = 1; b < 6; b++) {
    const y = bottom + ((top - bottom) * b) / 6;
    const r = 0.22 - (0.14 * b) / 6;
    for (let l = 0; l < 3; l++) {
      const [ax, , az] = must(legs[l], "booth leg");
      const [bx, , bz] = must(legs[(l + 1) % 3], "booth leg");
      k.rod(mast, [ax * r, y, az * r], [bx * r, y, bz * r], 0.03, m.body);
    }
  }
  mast.add(k.cyl(0.03, 0.03, MAST_TOP - top, 8, m.metal, [0, (MAST_TOP + top) / 2, 0]));
  [0.36, 0.27, 0.18].forEach((r, n) => mast.add(k.torus(r, 0.025, n === 1 ? m.metal : m.violet, [0, 4.35 + n * 0.25, 0])));
  const crystal = k.beacon(mast, [0, MAST_TOP + 0.12, 0], 0.15, 1.5, 7);
  k.ripple(mast, [0, MAST_TOP, 0], 0.3, 3, 2200);
  k.anchor("mast", mast, [0, MAST_TOP + 0.55, 0]);

  k.units();

  k.formations["booth:orbit"] = ring(3.5, 1.45, 0.22);
  k.moving["booth:orbit"] = { frames: 6, reach: 0.4 };
  const fw = W + 0.34;
  const fh = H + 0.34;
  const loop = 2 * (fw + fh);
  k.formations["booth:frame"] = (n, step, s) => {
    let d = (((n / 27 + step * 0.25) % 1) + 1) % 1;
    d *= loop;
    let p: Vec;
    if (d < fw) p = [-fw / 2 + d, fh / 2, 0.1];
    else if (d < fw + fh) p = [fw / 2, fh / 2 - (d - fw), 0.1];
    else if (d < 2 * fw + fh) p = [fw / 2 - (d - fw - fh), -fh / 2, 0.1];
    else p = [-fw / 2, -fh / 2 + (d - 2 * fw - fh), 0.1];
    return unit(onScreen(p, s), 0, s.parts?.screen?.rotateY ?? 0, 0, 0.5);
  };
  k.moving["booth:frame"] = { frames: 8, reach: 1 };
  k.formations["booth:beam"] = (n, step) => {
    const t = Math.min(1, noise(n, 4) * 0.5 + step * 0.5);
    const a = n * 2.4 + t * 3;
    const r = 0.3 + t * 0.85;
    return unit([Math.sin(a) * r, PAD + 0.35 + t * 1.3, Math.cos(a) * r], 0, deg(a), 0, 0.4 + t * 0.3);
  };
  k.moving["booth:beam"] = { frames: 8, reach: 1 };
  k.formations["booth:calendar"] = (n, _step, s) => {
    const lit = Array.from({ length: BOOTH.slots }, (_, i) => i).filter((i) => (s.parts?.[`lit${i}`]?.scale ?? 0) > 0.5);
    const list = lit.length ? lit : [BOOTH.chosen];
    const i = must(list[n % list.length], "booth calendar slot");
    const j = Math.floor(n / list.length);
    const p = slotTop(i, s);
    return unit([p[0], p[1] + 0.1 + j * 0.26, p[2]], 0, (i / BOOTH.slots) * 360, 0, 0.62);
  };
  k.formations["booth:check"] = (n, _step, s) => {
    const a: Vec = [-0.66, 0.02, 0];
    const b: Vec = [-0.22, -0.43, 0];
    const c: Vec = [0.74, 0.6, 0];
    const [from, to, t] = n < 9 ? [a, b, n / 8] : [b, c, (n - 8) / 18];
    const face = s.parts?.screen?.rotateY ?? 0;
    const p = yaw([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, 0.45], face);
    return unit([p[0], p[1] + 1.5, p[2]], 0, face, 45, 0.52);
  };
  k.formations["booth:signal"] = (n, step) => {
    const wave = n % 3;
    const i = Math.floor(n / 3);
    const a = (i / 9) * Math.PI * 2 + wave * 0.35 + step * Math.PI * (wave % 2 ? -0.6 : 0.6);
    const r = 0.8 + wave * 0.7 + step * 0.35;
    return unit([MAST[0] + Math.sin(a) * r, MAST_TOP - wave * 0.3, MAST[2] + Math.cos(a) * r], 0, deg(a), 0, 0.72 - wave * 0.1);
  };
  k.moving["booth:signal"] = { frames: 8, reach: 1 };

  k.idle.push(
    () => animate(float, { y: [-0.05, 0.05], duration: 2800, ease: "inOut(2)", loop: true, alternate: true }),
    () => animate(scan, { y: [H / 2 - 0.12, -H / 2 + 0.12], duration: 2600, ease: "inOut(1.5)", loop: true }),
    () => bars.forEach((b, n) => animate(b.scale, { y: [0.25, 1], duration: 260 + n * 70, ease: "inOut(2)", loop: true, alternate: true })),
    () => animate(dial, { rotateY: 360, duration: 30000, ease: "linear", loop: true }),
    () => animate(crystal, { rotateY: 360, duration: 9000, ease: "linear", loop: true }),
    () =>
      scans.forEach(({ r, mat }, n) => {
        animate(r, { y: [PAD + 0.35, PAD + 1.6], duration: 2400, delay: n * 800, ease: "linear", loop: true });
        animate(r.scale, { x: [1, 4.2], y: [1, 4.2], z: [1, 4.2], duration: 2400, delay: n * 800, ease: "linear", loop: true });
        animate(mat, { opacity: [0.7, 0], duration: 2400, delay: n * 800, ease: "linear", loop: true });
      }),
  );

  return k.finish();
}
