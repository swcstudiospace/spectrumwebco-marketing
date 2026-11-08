import { animate } from "animejs";
import { Group, Mesh, CylinderGeometry } from "three";
import { createKit, frac, noise, roll, scatter, tilt, unit, yaw, type Rig, type Vec } from "@/lib/rigs/kit";
import { must } from "@/lib/must";

export const ORBIT = { y: 2.7, radius: 3.35, tiltX: 14, tiltZ: -9 };

export function orbitPoint(a: number, lift = 0): Vec {
  const local: Vec = [Math.sin(a) * ORBIT.radius, lift, Math.cos(a) * ORBIT.radius];
  const p = tilt(roll(local, ORBIT.tiltZ), ORBIT.tiltX);
  return [p[0], p[1] + ORBIT.y, p[2]];
}

export function buildLaunchRig(): Rig {
  const k = createKit({ floor: 4 });
  const { m } = k;

  const pad = k.part("pad");
  const top = k.plinth(pad, 2.3, 8);
  pad.add(k.cyl(0.72, 0.82, 0.18, 8, m.metal, [0, top + 0.09, 0]));
  pad.add(k.box(0.5, 0.06, 3.4, m.deep, [0, top + 0.01, 0]));
  pad.add(k.torus(0.62, 0.04, m.violet, [0, top + 0.2, 0]));
  for (let n = 0; n < 4; n++) {
    const a = (n / 4) * Math.PI * 2 + Math.PI / 4;
    pad.add(k.box(0.16, 0.34, 0.16, m.panel, [Math.sin(a) * 0.62, top + 0.3, Math.cos(a) * 0.62]));
  }

  const stage1 = k.part("stage1", { y: 2.05 });
  stage1.add(k.cyl(0.42, 0.42, 1.9, 20, m.body, [0, 0, 0]));
  stage1.add(k.cyl(0.43, 0.43, 0.14, 20, m.violet, [0, 0.55, 0]));
  stage1.add(k.cyl(0.43, 0.43, 0.05, 20, m.deep, [0, -0.35, 0]));
  stage1.add(k.cyl(0.24, 0.38, 0.34, 16, m.metal, [0, -1.12, 0]));
  stage1.add(k.cyl(0.36, 0.42, 0.2, 20, m.panel, [0, 1.05, 0]));
  for (let n = 0; n < 4; n++) {
    const fin = new Group();
    fin.rotation.y = (n / 4) * Math.PI * 2 + Math.PI / 4;
    fin.add(k.box(0.06, 0.62, 0.42, m.violet, [0, -0.62, 0.58]));
    stage1.add(fin);
  }
  k.beacon(stage1, [0, -1.02, 0], 0.16, 1.2, 6);
  const flame = k.part("flame", { y: -1.3, scale: 0.0001 }, stage1, false);
  const plume = new Mesh(new CylinderGeometry(0.34, 0.03, 1.7, 18, 1, true), k.glowMaterial(undefined, 0.5));
  plume.position.y = -0.85;
  const core = new Mesh(new CylinderGeometry(0.18, 0.02, 1.1, 12), m.crystal);
  core.position.y = -0.55;
  flame.add(plume, core);

  const stage2 = k.part("stage2", { y: 3.78 });
  stage2.add(k.cyl(0.36, 0.36, 1.1, 20, m.body, [0, 0, 0]));
  stage2.add(k.cyl(0.37, 0.37, 0.1, 20, m.deep, [0, 0.22, 0]));
  stage2.add(k.box(0.12, 0.5, 0.04, m.violet, [0, -0.1, 0.36]));

  const capsule = k.part("capsule", { y: 4.72 });
  capsule.add(k.cyl(0.05, 0.36, 0.78, 20, m.panel, [0, 0, 0]));
  capsule.add(k.cyl(0.365, 0.365, 0.06, 20, m.violet, [0, -0.36, 0]));
  k.gem(capsule, [0, 0.52, 0], 0.07, 1.8);
  k.anchor("rocket", capsule, [0, 0.62, 0]);

  const gantry = k.part("gantry", { x: -1.28 });
  const post = (x: number, z: number) => gantry.add(k.box(0.07, 4.6, 0.07, m.metal, [x, top + 2.3, z]));
  post(-0.3, -0.3);
  post(0.3, -0.3);
  post(-0.3, 0.3);
  post(0.3, 0.3);
  for (let y = top + 0.4; y < top + 4.6; y += 0.52) {
    gantry.add(k.box(0.66, 0.05, 0.05, m.panel, [0, y, 0.3]), k.box(0.66, 0.05, 0.05, m.panel, [0, y, -0.3]));
    gantry.add(k.box(0.05, 0.05, 0.66, m.panel, [-0.3, y, 0]), k.box(0.05, 0.05, 0.66, m.panel, [0.3, y, 0]));
    k.rod(gantry, [-0.3, y, 0.3], [0.3, y + 0.52, 0.3], 0.03, m.metal);
    k.rod(gantry, [-0.3, y, -0.3], [-0.3, y + 0.52, 0.3], 0.03, m.metal);
  }
  gantry.add(k.box(0.86, 0.08, 0.86, m.body, [0, top + 4.62, 0]));
  gantry.add(k.box(0.88, 0.04, 0.88, m.violet, [0, top + 4.68, 0]));
  k.rod(gantry, [0, top + 4.66, 0], [0, top + 5.4, 0], 0.035, m.metal);
  k.gem(gantry, [0, top + 5.5, 0], 0.07, 1.4);

  const swing = (name: string, y: number, length: number) => {
    const arm = k.part(name, { x: 0.3, y }, gantry, false);
    arm.add(k.box(length, 0.12, 0.22, m.body, [length / 2, 0, 0]));
    arm.add(k.box(length - 0.1, 0.04, 0.14, m.violet, [length / 2, 0.08, 0]));
    arm.add(k.box(0.08, 0.34, 0.36, m.deep, [length, 0, 0]));
  };
  swing("armHigh", 3.95, 0.62);
  swing("armLow", 2.55, 0.56);

  const orbit = k.part("orbit", { y: ORBIT.y, rotateX: ORBIT.tiltX, rotateZ: ORBIT.tiltZ, scale: 0.0001 });
  orbit.add(k.torus(ORBIT.radius, 0.028, m.metal));
  orbit.add(k.torus(ORBIT.radius + 0.18, 0.012, m.violet));
  const sats = k.spinner("orbit", new Group());
  orbit.add(sats);
  for (let q = 0; q < 4; q++) {
    const a = (q / 4) * Math.PI * 2 + Math.PI / 4;
    const holder = new Group();
    holder.position.set(Math.sin(a) * ORBIT.radius, 0, Math.cos(a) * ORBIT.radius);
    holder.rotation.y = a;
    sats.add(holder);
    k.cartridge(holder, [0, 0, 0], q % 2 ? m.deep : m.violet).scale.setScalar(0.62);
    holder.add(k.box(0.44, 0.02, 0.26, m.panel, [0.56, 0, 0]), k.box(0.44, 0.02, 0.26, m.panel, [-0.56, 0, 0]));
    k.anchor(`sat-${q}`, holder, [0, 0.3, 0]);
  }

  k.units();

  const stacks = [200, 290, 120].map((d) => yaw([0, 0, 1.75], d));
  k.formations["launch:crates"] = (n) => {
    const s = must(stacks[n % 3], "crate stack");
    const i = Math.floor(n / 3);
    const layer = i < 4 ? 0 : i < 8 ? 1 : 2;
    const j = i % 4;
    const dx = layer === 2 ? 0 : (j % 2) - 0.5;
    const dz = layer === 2 ? 0 : Math.floor(j / 2) - 0.5;
    return unit([s[0] + dx * 0.34, top + 0.14 + layer * 0.29, s[2] + dz * 0.34], 0, (n % 3) * 30, 0);
  };
  k.formations["launch:scatter"] = scatter([0.2, 2.4, 0.3], [6.4, 3.6, 5], 1.7);
  k.formations["launch:grid"] = (n) => unit([((n % 9) - 4) * 0.3, top + 0.12, 1.15 + Math.floor(n / 9) * 0.3], 0, 0, 0);
  k.formations["launch:build"] = (n, step) => {
    const a = n * 0.72 + step * Math.PI * 2;
    return unit([Math.sin(a) * 0.95, 1.0 + n * 0.15, Math.cos(a) * 0.95], 0, (a * 180) / Math.PI, 0);
  };
  k.moving["launch:build"] = { frames: 8, reach: 0.5 };
  k.formations["launch:exhaust"] = (n, step) => {
    const t = frac(noise(n, 3) + step * 0.3);
    const a = n * 2.39996;
    const r = 0.5 + t * 3.1;
    return unit([Math.sin(a) * r, top + 0.2 + Math.sin(t * Math.PI) * (0.4 + noise(n, 5) * 1.3), Math.cos(a) * r], n * 40, n * 25 + t * 200, n * 13);
  };
  k.moving["launch:exhaust"] = { frames: 4, reach: 0.4 };
  k.formations["launch:orbit"] = (n, step) => {
    const a = (n / 27) * Math.PI * 2 + step * Math.PI * 2;
    return unit(orbitPoint(a, Math.sin(n * 1.7) * 0.08), 30, (a * 180) / Math.PI, 20);
  };
  k.moving["launch:orbit"] = { frames: 8, reach: 0.5 };
  k.formations["launch:ring"] = (n, step) => {
    const a = (n / 27) * Math.PI * 2 + step * Math.PI;
    return unit([Math.sin(a) * 3.1, top + 0.3 + (n % 3) * 0.3, Math.cos(a) * 3.1], 0, (a * 180) / Math.PI, 0);
  };
  k.moving["launch:ring"] = { frames: 4, reach: 0.3 };

  k.idle.push(() => animate(plume.scale, { x: [0.9, 1.08], z: [0.9, 1.08], y: [0.92, 1.12], duration: 140, loop: true, alternate: true, ease: "inOut(2)" }));

  return k.finish();
}
