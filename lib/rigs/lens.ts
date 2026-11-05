import { animate } from "animejs";
import { Group, type Object3D } from "three";
import { createKit, deg, frac, noise, path, ring, unit, type Kit, type Rig, type Vec } from "@/lib/rigs/kit";
import { LENS } from "@/lib/rigs/states/lens";
import { must } from "@/lib/must";

const axial = (z: number, parent: Object3D) => {
  const holder = new Group();
  holder.position.set(0, 0, z);
  holder.rotation.x = Math.PI / 2;
  parent.add(holder);
  return holder;
};

function print(k: Kit, parent: Object3D, i: number) {
  const { m } = k;
  const mount = k.part(`print${i}`, { x: LENS.prints[i], y: LENS.wireY, z: LENS.printZ }, parent, false);
  const sway = new Group();
  mount.add(sway);
  sway.add(k.box(0.1, 0.12, 0.08, m.metal, [0, -0.04, 0]));
  sway.add(k.box(0.9, 0.7, 0.02, m.violet, [0, -0.45, -0.012]));
  sway.add(k.box(0.84, 0.64, 0.03, m.panel, [0, -0.45, 0]));
  sway.add(k.box(0.7, 0.46, 0.035, i === 1 ? m.violet : m.deep, [0, -0.41, 0.004]));
  [0.12, 0.24, 0.17].forEach((h, b) => sway.add(k.box(0.11, h, 0.04, i === 1 ? m.deep : m.violet, [-0.2 + b * 0.16, -0.64 + h / 2, 0.01])));
  sway.add(k.box(0.09, 0.09, 0.04, m.crystal, [0.22, -0.27, 0.012]));
  return sway;
}

export function buildLensRig(): Rig {
  const k = createKit({ floor: 3.4 });
  const { m } = k;

  const base = k.part("base");
  const deck = k.plinth(base, 2.1, 8);

  const tripod = k.part("tripod");
  const head: Vec = [0, LENS.camY - 0.85, -0.2];
  for (const d of [30, 150, 270]) {
    const a = (d * Math.PI) / 180;
    const foot: Vec = [Math.sin(a) * 1.45, deck, -0.2 + Math.cos(a) * 1.45];
    k.rod(tripod, foot, [Math.sin(a) * 0.18, head[1] - 0.2, -0.2 + Math.cos(a) * 0.18], 0.08, m.metal);
    tripod.add(k.box(0.2, 0.06, 0.2, m.deep, [foot[0], deck + 0.03, foot[2]]));
  }
  tripod.add(k.cyl(0.07, 0.07, head[1] - deck - 0.2, 8, m.metal, [0, (head[1] + deck - 0.2) / 2, -0.2]));
  tripod.add(k.cyl(0.24, 0.3, 0.2, 10, m.body, [head[0], head[1] - 0.15, head[2]]));
  tripod.add(k.box(0.5, 0.12, 0.5, m.violet, head));
  tripod.add(k.box(0.42, 0.2, 0.42, m.deep, [head[0], head[1] + 0.16, head[2]]));
  tripod.add(k.box(0.12, 0.12, 0.9, m.metal, [0.34, head[1] - 0.1, head[2] - 0.5]));

  const camera = k.part("camera", { y: LENS.camY });
  camera.add(k.box(1.8, 1.15, 0.95, m.body, [0, 0, -0.35]));
  camera.add(k.box(1.82, 0.05, 0.97, m.violet, [0, 0.6, -0.35]));
  camera.add(k.box(1.82, 0.05, 0.97, m.violet, [0, -0.6, -0.35]));
  camera.add(k.box(0.32, 1.0, 0.5, m.deep, [0.86, -0.02, 0.02]));
  camera.add(k.box(0.56, 0.32, 0.62, m.panel, [0, 0.76, -0.38]));
  camera.add(k.box(0.3, 0.16, 0.06, m.deep, [0, 0.78, -0.72]));
  camera.add(k.cyl(0.08, 0.08, 0.08, 10, m.crystal, [0.62, 0.66, -0.08]));
  camera.add(k.cyl(0.18, 0.18, 0.08, 14, m.metal, [-0.55, 0.66, -0.3]));
  camera.add(k.box(1.2, 0.7, 0.03, m.panel, [-0.1, 0, -0.84]));

  const mountRing = axial(0.17, camera);
  mountRing.add(k.cyl(0.62, 0.62, 0.12, 28, m.metal));
  const barrel = axial(0.67, camera);
  barrel.add(k.cyl(0.54, 0.56, 0.9, 28, m.body));
  const focusHolder = axial(0.58, camera);
  const focus = k.spinner("focus", new Group());
  focusHolder.add(focus);
  focus.add(k.cyl(0.58, 0.58, 0.3, 28, m.deep));
  for (let g = 0; g < 18; g++) {
    const a = (g / 18) * Math.PI * 2;
    const ridge = k.box(0.05, 0.28, 0.04, m.metal, [Math.sin(a) * 0.59, 0, Math.cos(a) * 0.59]);
    ridge.rotation.y = a;
    focus.add(ridge);
  }
  const zoom = axial(0.98, camera);
  zoom.add(k.cyl(0.57, 0.57, 0.16, 28, m.violet));
  camera.add(k.torus(0.6, 0.035, m.metal, [0, 0, 1.18], false));
  camera.add(k.torus(0.74, 0.035, m.violet, [0, 0, LENS.lensZ], false));
  for (let s = 0; s < 8; s++) {
    const a = ((s + 0.5) / 8) * Math.PI * 2;
    k.rod(camera, [Math.sin(a) * 0.6, Math.cos(a) * 0.6, 1.18], [Math.sin(a) * 0.74, Math.cos(a) * 0.74, LENS.lensZ], 0.035, m.metal);
  }
  const glass = axial(1.27, camera);
  glass.add(k.cyl(0.54, 0.54, 0.02, 28, m.glass, undefined, 40));
  const irisHolder = axial(1.14, camera);
  irisHolder.add(k.cyl(0.52, 0.52, 0.02, 28, m.deep));
  const iris = k.spinner("iris", new Group());
  const blades = new Group();
  blades.position.y = 0.02;
  irisHolder.add(iris);
  iris.add(blades);
  for (let b = 0; b < 6; b++) {
    const a = (b / 6) * Math.PI * 2;
    const blade = k.box(0.44, 0.015, 0.16, b % 2 ? m.metal : m.panel, [Math.sin(a) * 0.29, 0, Math.cos(a) * 0.29]);
    blade.rotation.y = a + 0.9;
    blades.add(blade);
  }
  blades.add(k.cyl(0.07, 0.07, 0.025, 12, m.crystal));
  k.anchor("lens", camera, [0, 0.95, 1.2]);

  const flash = k.part("flash");
  const [fx, fy, fz] = LENS.flash;
  const shoe = LENS.camY + 1.0;
  const headBase = fy - 0.59;
  flash.add(k.box(0.3, 0.08, 0.3, m.metal, [fx, shoe - 0.04, fz]));
  flash.add(k.box(0.12, headBase - shoe + 0.04, 0.12, m.metal, [fx, (shoe + headBase) / 2, fz]));
  flash.add(k.box(0.62, 0.34, 0.42, m.body, [fx, fy - 0.42, fz]));
  flash.add(k.box(0.54, 0.26, 0.03, m.panel, [fx, fy - 0.42, fz + 0.22]));
  flash.add(k.box(0.64, 0.04, 0.44, m.violet, [fx, fy - 0.24, fz]));
  const crystal = k.beacon(flash, LENS.flash, 0.17, 1.4, 8);
  k.anchor("flash", flash, [fx, fy + 0.45, fz]);

  const line = k.part("line");
  for (const x of [-2.1, 2.1]) {
    line.add(k.box(0.1, LENS.wireY + 0.1 - deck, 0.1, m.metal, [x, (LENS.wireY + 0.1 + deck) / 2, LENS.printZ]));
    line.add(k.box(0.26, 0.06, 0.26, m.deep, [x, deck + 0.03, LENS.printZ]));
    k.gem(line, [x, LENS.wireY + 0.28, LENS.printZ], 0.06, 1.3);
  }
  line.add(k.box(4.2, 0.018, 0.018, m.violet, [0, LENS.wireY, LENS.printZ]));
  const sways = LENS.prints.map((_, i) => print(k, line, i));
  k.anchor("prints", line, [0, LENS.wireY + 0.55, LENS.printZ]);

  k.units();

  const front: Vec = [0, LENS.camY, LENS.lensZ];

  k.formations["lens:orbit"] = ring(3.0, 2.9, 0.22);
  k.moving["lens:orbit"] = { frames: 6, reach: 0.4 };

  k.formations["lens:iris"] = (n, step) => {
    const t = frac(n / 27 + step * 0.9);
    const r = 0.15 + (1 - t) * 2.3;
    const a = n * 2.399963 + t * Math.PI * 3;
    const at: Vec = [Math.sin(a) * r, front[1] + Math.cos(a) * r * 0.8, front[2] + 0.2 + (1 - t) * 2.4];
    return unit(at, 0, deg(a), 0, 0.85 * Math.sqrt(Math.sin(Math.PI * t)));
  };
  k.moving["lens:iris"] = { frames: 32, reach: 1 };

  const [w, h] = [1.85, 1.2];
  const rect = path([
    [-w, front[1] - h, 2.0],
    [w, front[1] - h, 2.0],
    [w, front[1] + h, 2.0],
    [-w, front[1] + h, 2.0],
    [-w, front[1] - h, 2.0],
  ]);
  k.formations["lens:frame"] = (n, step) => unit(rect(frac(n / 27 + step * 0.25)), step * 180 + n * 12, 0, 0, 0.8);
  k.moving["lens:frame"] = { frames: 32, reach: 1 };

  k.formations["lens:develop"] = (n, step) => {
    const i = n % 3;
    const cell = Math.floor(n / 3);
    const c = cell % 3;
    const r = Math.floor(cell / 3);
    const at: Vec = [must(LENS.prints[i], "print position") + (c - 1) * 0.22, LENS.wireY - 0.41 + (1 - r) * 0.16, LENS.printZ + 0.16];
    return unit(at, 0, (step * 2 - (c + r) * 0.1 - i * 0.15) * 360, 0, 0.55);
  };
  k.moving["lens:develop"] = { frames: 24, reach: 1 };

  k.formations["lens:reel"] = (n, step) => {
    const a = (n / 27) * Math.PI * 2 + step * Math.PI * 1.4;
    const at: Vec = [Math.sin(a) * 2.45, LENS.camY - 0.95 + Math.sin(a * 3 + step * 6) * 0.12, -0.2 + Math.cos(a) * 1.75];
    return unit(at, 0, deg(a) + 90, 0, 0.8);
  };
  k.moving["lens:reel"] = { frames: 32, reach: 1 };

  k.formations["lens:flash"] = (n, step) => {
    const t = frac(noise(n, 5) + step * 1.1);
    const y = 1 - ((n + 0.5) / 27) * 2;
    const r = Math.sqrt(1 - y * y);
    const a = n * 2.399963 + step;
    const reach = 0.35 + t * 3.0;
    const at: Vec = [fx + Math.cos(a) * r * reach, fy + y * reach * 0.75, fz + 0.4 + Math.abs(Math.sin(a) * r) * reach];
    return unit(at, n * 29 + t * 220, n * 13 + t * 160, 0, 0.85 * Math.sqrt(Math.sin(Math.PI * t)));
  };
  k.moving["lens:flash"] = { frames: 32, reach: 1 };

  k.idle.push(
    () => animate(blades, { rotateY: [0, 50], duration: 2600, ease: "inOut(2)", loop: true, alternate: true }),
    () => animate(blades, { scale: [1, 0.82], duration: 2600, ease: "inOut(2)", loop: true, alternate: true }),
    () => sways.forEach((s, i) => animate(s, { rotateZ: [-3, 3], duration: 2800 + i * 400, delay: i * 300, ease: "inOut(2)", loop: true, alternate: true })),
    () => animate(crystal, { rotateY: 360, duration: 10000, ease: "linear", loop: true }),
  );

  return k.finish();
}
