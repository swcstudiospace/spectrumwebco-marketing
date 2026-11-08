import { animate } from "animejs";
import { Group, LineBasicMaterial, SphereGeometry, TorusGeometry, type Material, type Object3D } from "three";
import { ink } from "@/lib/engine/palette";
import { must } from "@/lib/must";
import { createKit, deg, noise, tilt, unit, yaw, type Kit, type Rig, type Vec } from "@/lib/rigs/kit";
import { CIPHER } from "@/lib/rigs/states/cipher";

const TOP = 0.56;
const RING_R = 0.96;
const DOME_R = 2.2;
const DOME_Y = 0.5;
const DOME_S = 2.3;

const GLYPHS: [number, number, number, number][][] = [
  [[0, 0, 0.05, 0.2]],
  [[0, 0, 0.2, 0.05]],
  [
    [-0.06, 0, 0.045, 0.18],
    [0.06, 0, 0.045, 0.18],
  ],
  [
    [0, 0.06, 0.18, 0.04],
    [0, -0.06, 0.18, 0.04],
  ],
  [
    [0, 0, 0.045, 0.2],
    [0, 0, 0.18, 0.045],
  ],
  [
    [-0.05, 0, 0.045, 0.2],
    [0.03, -0.078, 0.13, 0.045],
  ],
  [
    [0, 0.07, 0.16, 0.045],
    [0, -0.03, 0.045, 0.16],
  ],
];

function dialRing(k: Kit, parent: Object3D, index: number) {
  const { m } = k;
  parent.add(k.cyl(RING_R, RING_R, CIPHER.height - 0.02, 36, m.body));
  parent.add(k.torus(RING_R + 0.005, 0.022, m.metal, [0, CIPHER.height / 2 - 0.02, 0]));
  parent.add(k.torus(RING_R + 0.005, 0.022, m.metal, [0, -CIPHER.height / 2 + 0.02, 0]));
  for (let g = 0; g < 12; g++) {
    const a = (g / 12) * Math.PI * 2;
    const slot = new Group();
    slot.rotation.y = a;
    parent.add(slot);
    const code = g === 0;
    slot.add(k.box(0.3, 0.3, 0.07, code ? m.violet : m.panel, [0, 0, RING_R + 0.02]));
    const pattern = must(GLYPHS[Math.floor(noise(index * 12 + g, 21) * GLYPHS.length)], "glyph");
    const markMat: Material = code ? m.crystal : m.deep;
    pattern.forEach(([x, y, w, h]) => slot.add(k.box(w, h, 0.02, markMat, [x, y, RING_R + 0.065])));
    const rib = new Group();
    rib.rotation.y = Math.PI / 12;
    slot.add(rib);
    rib.add(k.box(0.035, CIPHER.height - 0.06, 0.09, m.metal, [0, 0, RING_R + 0.01]));
  }
}

function keyShape(k: Kit, parent: Object3D) {
  const { m } = k;
  parent.add(k.box(0.08, 0.12, 1.28, m.metal, [0, 0, -0.5]));
  parent.add(k.box(0.14, 0.22, 0.1, m.violet, [0, 0, 0.16]));
  parent.add(k.box(0.07, 0.26, 0.1, m.body, [0, -0.17, -1.04]));
  parent.add(k.box(0.07, 0.18, 0.08, m.body, [0, -0.13, -0.86]));
  parent.add(k.box(0.07, 0.3, 0.06, m.deep, [0, -0.19, -0.72]));
  const bow = k.solid(new TorusGeometry(0.3, 0.075, 8, 32), m.body, [0, 0, 0.52], 40);
  bow.rotation.y = Math.PI / 2;
  parent.add(bow);
  parent.add(k.torus(0.3, 0.03, m.violet, [0.05, 0, 0.52], false).rotateY(Math.PI / 2));
  k.gem(parent, [0, 0, 0.52], 0.11, 1.2);
}

export function buildCipherRig(): Rig {
  const k = createKit({ floor: 3.8 });
  const { m } = k;

  const base = k.part("base");
  k.plinth(base, 2.0, 8);

  const housing = k.part("housing");
  housing.add(k.cyl(1.3, 1.38, 0.6, 36, m.body, [0, TOP + 0.3, 0]));
  housing.add(k.torus(1.32, 0.035, m.violet, [0, TOP + 0.56, 0]));
  housing.add(k.box(0.46, 0.4, 0.05, m.panel, [0, 0.86, 1.35]));
  housing.add(k.cyl(0.07, 0.07, 0.03, 12, m.deep, [0, 0.92, 1.39]).rotateX(Math.PI / 2));
  housing.add(k.box(0.05, 0.14, 0.03, m.deep, [0, 0.83, 1.39]));
  for (let b = 0; b < 10; b++) {
    const a = ((b + 0.5) / 10) * Math.PI * 2;
    if (Math.abs(Math.sin(a / 2)) < 0.2) continue;
    const bolt = k.cyl(0.05, 0.05, 0.05, 8, m.metal, [Math.sin(a) * 1.35, 0.86, Math.cos(a) * 1.35]);
    bolt.rotation.set(Math.PI / 2, a, 0, "YXZ");
    housing.add(bolt);
  }
  for (let i = 0; i <= CIPHER.rings; i++) housing.add(k.cyl(0.9, 0.9, 0.08, 36, m.deep, [0, CIPHER.start + 0.04 + i * CIPHER.pitch, 0]));
  housing.add(k.cyl(1.02, 1.08, 0.22, 36, m.body, [0, CIPHER.capY, 0]));
  housing.add(k.torus(1.05, 0.03, m.violet, [0, CIPHER.capY + 0.11, 0]));
  housing.add(k.cyl(0.86, 0.9, 0.06, 36, m.panel, [0, CIPHER.capY + 0.14, 0]));
  for (const x of [-0.55, 0.55]) housing.add(k.cyl(0.2, 0.2, 0.03, 16, m.deep, [x, CIPHER.capY + 0.18, 0]));
  housing.add(k.cyl(0.12, 0.2, 0.14, 8, m.violet, [0, CIPHER.capY + 0.24, 0]));
  const crystal = k.beacon(housing, [0, CIPHER.capY + 0.55, 0], 0.15, 1.4, 7);
  const railTop = CIPHER.start + CIPHER.rings * CIPHER.pitch + 0.08;
  for (const x of [-0.22, 0.22]) {
    housing.add(k.box(0.05, railTop - CIPHER.start, 0.05, m.metal, [x, (railTop + CIPHER.start) / 2, 1.2]));
    for (let i = 0; i < CIPHER.rings; i++) {
      const arrow = k.cyl(0.06, 0.06, 0.04, 3, m.violet, [x * 0.82, CIPHER.ringY(i), 1.2]);
      arrow.rotation.set(Math.PI / 2, 0, x < 0 ? Math.PI / 2 : -Math.PI / 2);
      housing.add(arrow);
    }
  }
  housing.add(k.box(0.05, 0.05, 0.3, m.metal, [-0.22, railTop, 1.07]), k.box(0.05, 0.05, 0.3, m.metal, [0.22, railTop, 1.07]));
  k.anchor("rings", housing, [-1.05, 2.9, 0.4]);

  for (let i = 0; i < CIPHER.rings; i++) dialRing(k, k.part(`ring${i}`, { y: CIPHER.ringY(i) }), i);

  const shackle = k.part("shackle", { x: -0.55, y: CIPHER.shackleY });
  shackle.add(k.cyl(0.13, 0.13, 1.85, 16, m.metal, [0, -0.075, 0]));
  shackle.add(k.cyl(0.13, 0.13, 0.85, 16, m.metal, [1.1, 0.425, 0]));
  shackle.add(k.solid(new TorusGeometry(0.55, 0.13, 10, 24, Math.PI), m.metal, [0.55, 0.85, 0], 40));
  for (const x of [0, 1.1]) shackle.add(k.cyl(0.155, 0.155, 0.08, 16, m.violet, [x, 0.18, 0]));
  shackle.add(k.cyl(0.135, 0.135, 0.06, 16, m.deep, [1.1, 0.04, 0]));
  k.anchor("shackle", shackle, [0.55, 1.75, 0]);

  const key = k.part("key", { x: 2.6, y: 2.75, z: 0.35, rotateX: -90, rotateY: 20 });
  const rock = new Group();
  key.add(rock);
  keyShape(k, rock);
  k.anchor("key", key, [0, 0.2, 0.9]);

  const lines = new LineBasicMaterial({ color: ink.neon, transparent: true, opacity: 0.42 });
  const shield = k.part("shield", { scale: 0.0001 });
  const dome = new Group();
  shield.add(dome);
  const shell = k.solid(new SphereGeometry(DOME_R, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), m.glass, [0, DOME_Y, 0], 1, lines);
  shell.scale.y = DOME_S;
  dome.add(shell);
  dome.add(k.torus(DOME_R, 0.04, m.violet, [0, DOME_Y + 0.02, 0]));
  dome.add(k.cyl(0.14, 0.2, 0.12, 8, m.violet, [0, DOME_Y + DOME_R * DOME_S, 0]));
  k.anchor("shield", shield, [1.3, 3.9, 1.0]);

  k.units();

  k.formations["cipher:orbit"] = (n, step) => {
    const band = n % 2;
    const i = Math.floor(n / 2);
    const count = band ? 13 : 14;
    const a = (i / count) * Math.PI * 2 + step * Math.PI * (band ? -1 : 1);
    const p = yaw(tilt([Math.sin(a) * 3.15, 0, Math.cos(a) * 3.15], band ? 16 : -16), band ? 35 : -35);
    return unit([p[0], p[1] + 2.6, p[2]], 20, deg(a), 0, 0.8);
  };
  k.moving["cipher:orbit"] = { frames: 8, reach: 0.5 };
  k.formations["cipher:cipher"] = (n, step) => {
    const r = n % CIPHER.rings;
    const i = Math.floor(n / CIPHER.rings);
    const count = r === 3 ? 6 : 7;
    const a = (i / count) * Math.PI * 2 + r * 0.4 + step * Math.PI * (r % 2 ? 1 : -1);
    return unit([Math.sin(a) * 1.55, CIPHER.ringY(r), Math.cos(a) * 1.55], 0, deg(a), 0, 0.62);
  };
  k.moving["cipher:cipher"] = { frames: 8, reach: 0.5 };
  k.formations["cipher:stream"] = (n, step) => {
    const t = Math.min(1, noise(n, 5) * 0.55 + step * 0.45);
    const a = n * 2.4 + t * 5;
    const r = 0.25 + (1 - t) * 2.3;
    return unit([Math.sin(a) * r, CIPHER.capY + 0.5 + (1 - t) * 1.9, Math.cos(a) * r], t * 90, deg(a), 0, 0.45 + (1 - t) * 0.4);
  };
  k.moving["cipher:stream"] = { frames: 8, reach: 1 };
  const rows: [number, number][] = [
    [16, 12],
    [44, 9],
    [70, 6],
  ];
  k.formations["cipher:shield"] = (n, step) => {
    let row = 0;
    let i = n;
    let band = must(rows[row], "shield row");
    while (row < rows.length - 1 && i >= band[1]) {
      i -= band[1];
      row++;
      band = must(rows[row], "shield row");
    }
    const [el, count] = band;
    const az = (i / count) * Math.PI * 2 + row * 0.3 + step * Math.PI * (row % 2 ? -0.5 : 0.5);
    const e = (el * Math.PI) / 180;
    const r = DOME_R * 1.05 * Math.cos(e);
    const at: Vec = [Math.sin(az) * r, DOME_Y + DOME_R * DOME_S * 1.02 * Math.sin(e), Math.cos(az) * r];
    return unit(at, 0, deg(az), 0, 0.62);
  };
  k.moving["cipher:shield"] = { frames: 6, reach: 0.4 };
  k.formations["cipher:release"] = (n, step) => {
    const a = n * 0.62 + step * Math.PI * 2;
    const r = 0.45 + n * 0.05;
    return unit([Math.sin(a) * r, CIPHER.shackleY + 0.7 + n * 0.075, Math.cos(a) * r], 0, deg(a), 0, 0.7);
  };
  k.moving["cipher:release"] = { frames: 8, reach: 0.5 };

  k.idle.push(
    () => animate(crystal, { rotateY: 360, duration: 9000, ease: "linear", loop: true }),
    () => animate(rock, { rotateZ: [-14, 14], duration: 3200, ease: "inOut(2)", loop: true, alternate: true }),
    () => animate(dome, { rotateY: 360, duration: 48000, ease: "linear", loop: true }),
  );

  const rig = k.finish();
  rig.extraMaterials.push(lines);
  return rig;
}
