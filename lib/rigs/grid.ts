import { animate } from "animejs";
import { CylinderGeometry, Group, Mesh, TorusGeometry } from "three";
import { ink } from "@/lib/engine/palette";
import { createKit, deg, frac, helix, noise, rad, ring, scatter, unit, yaw, type Rig, type Vec } from "@/lib/rigs/kit";
import { GRID } from "@/lib/rigs/states/grid";
import type { RigState } from "@/lib/rigs/types";
import { must } from "@/lib/must";

const DECK = GRID.deck;
const TOP = GRID.towerTop;
const BAYS = GRID.bayA.length;
const RAMP_X = [-0.84, -0.28, 0.28, 0.84];
const RAMP_AT: Vec = [-1.85, 0.34, 2.75];
const RAMP_YAW = -32;
const RAMP_H = [3, 5, 8, 11];

const ease = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};

function bend(a: Vec, b: Vec, c: Vec, t: number): Vec {
  const u = 1 - t;
  return [a[0] * u * u + 2 * b[0] * u * t + c[0] * t * t, a[1] * u * u + 2 * b[1] * u * t + c[1] * t * t, a[2] * u * u + 2 * b[2] * u * t + c[2] * t * t];
}

function bayAt(i: number, s?: RigState): Vec {
  const a = rad(must(GRID.bayA[i], "grid bay angle"));
  const pose = s?.parts?.[`bay${i}`];
  return [Math.sin(a) * GRID.bayR, DECK + (pose?.y ?? GRID.bayY), Math.cos(a) * GRID.bayR];
}

export function buildGridRig(): Rig {
  const k = createKit({ floor: 4.6 });
  const { m } = k;

  const plinth = k.part("plinth");
  k.plinth(plinth, 2.2, 6, 0.34);
  for (let i = 0; i < BAYS; i++) {
    const a = rad(must(GRID.bayA[i], "grid bay angle"));
    const inner: Vec = [Math.sin(a) * 1.75, DECK + 0.01, Math.cos(a) * 1.75];
    const outer: Vec = [Math.sin(a) * (GRID.bayR - 0.6), DECK + 0.01, Math.cos(a) * (GRID.bayR - 0.6)];
    k.rod(plinth, inner, outer, 0.05, i % 2 ? m.metal : m.violet);
  }

  const tower = k.part("tower");
  tower.add(k.cyl(0.78, 0.9, 0.24, 6, m.panel, [0, DECK + 0.12, 0]));
  const sleeve = new Mesh(new CylinderGeometry(0.58, 0.58, TOP - DECK - 0.9, 6, 1, true), m.glass);
  sleeve.position.y = DECK + 0.24 + (TOP - DECK - 0.9) / 2;
  tower.add(sleeve);
  for (let n = 0; n < 6; n++) {
    const a = (n / 6) * Math.PI * 2;
    tower.add(k.box(0.07, TOP - DECK - 0.9, 0.07, m.metal, [Math.sin(a) * 0.6, sleeve.position.y, Math.cos(a) * 0.6]));
  }
  [1.4, 2.3, 3.2].forEach((y) => tower.add(k.cyl(0.66, 0.66, 0.1, 6, m.deep, [0, y, 0])));
  tower.add(k.cyl(0.5, 0.68, 0.3, 6, m.body, [0, TOP - 0.55, 0]));
  tower.add(k.cyl(0.16, 0.24, 0.42, 10, m.violet, [0, TOP - 0.2, 0]));
  const crystal = k.beacon(tower, [0, 2.3, 0], 0.3, 2.0, 8);
  k.gem(tower, [0, TOP + 0.28, 0], 0.12, 1.5);

  const orbit = k.spinner("orbit", new Group());
  orbit.position.y = 2.3;
  tower.add(orbit);
  orbit.add(k.torus(1.22, 0.035, m.metal), k.torus(0.98, 0.016, m.violet));
  for (let t = 0; t < 6; t++) {
    const a = (t / 6) * Math.PI * 2;
    const fin = k.box(0.08, 0.06, 0.3, t % 2 ? m.violet : m.panel, [Math.sin(a) * 1.1, 0, Math.cos(a) * 1.1]);
    fin.rotation.y = a;
    orbit.add(fin);
  }

  const scan = k.spinner("scan", new Group());
  scan.position.y = 1.0;
  tower.add(scan);
  const dish = k.box(0.5, 0.05, 0.24, m.violet, [0.92, 0, 0]);
  k.rod(scan, [0.62, 0, 0], [0.92, 0, 0], 0.05, m.metal);
  scan.add(dish);
  const scanMat = k.glowMaterial(ink.neon, 0);
  const sweep = new Mesh(new TorusGeometry(0.62, 0.012, 6, 40), scanMat);
  sweep.rotation.x = Math.PI / 2;
  tower.add(sweep);
  k.idle.push(() => {
    animate(sweep, { y: [DECK + 0.3, TOP - 0.7], duration: 2600, ease: "inOut(1.5)", loop: true });
    animate(scanMat, { opacity: [0.8, 0], duration: 2600, ease: "in(2)", loop: true });
  });
  k.anchor("tower", tower, [0, TOP + 0.95, 0]);
  k.ripple(tower, [0, DECK + 0.03, 0], 0.5, 3, 3000);

  for (let i = 0; i < BAYS; i++) {
    const a = rad(must(GRID.bayA[i], "grid bay angle"));
    const bay = k.part(`bay${i}`, { x: Math.sin(a) * GRID.bayR, y: GRID.bayY, z: Math.cos(a) * GRID.bayR, rotateY: GRID.bayA[i] });
    bay.add(k.cyl(0.62, 0.7, 0.12, 6, m.body, [0, DECK + 0.06, 0]));
    bay.add(k.cyl(0.64, 0.64, 0.03, 6, i % 2 ? m.violet : m.deep, [0, DECK + 0.13, 0]));
    bay.add(k.cyl(0.46, 0.5, 0.06, 6, m.panel, [0, DECK + 0.17, 0]));
    const dome = new Mesh(new CylinderGeometry(0.44, 0.5, 0.9, 6, 1, true), m.glass);
    dome.position.y = DECK + 0.65;
    bay.add(dome);
    for (let n = 0; n < 3; n++) {
      const b = (n / 3) * Math.PI * 2 + Math.PI / 6;
      bay.add(k.box(0.05, 0.9, 0.05, m.metal, [Math.sin(b) * 0.47, DECK + 0.65, Math.cos(b) * 0.47]));
    }
    bay.add(k.cyl(0.46, 0.46, 0.05, 6, m.deep, [0, DECK + 1.12, 0]));
    const led = new Mesh(new CylinderGeometry(0.07, 0.07, 0.04, 8), m.crystal);
    led.position.set(0, DECK + 1.16, 0.3);
    bay.add(led);
    k.anchor(`bay-${i}`, bay, [0, DECK + 1.75, 0]);
  }

  const ramp = k.part("ramp", { x: RAMP_AT[0], y: RAMP_AT[1], z: RAMP_AT[2], rotateY: RAMP_YAW });
  ramp.add(k.cyl(1.35, 1.5, 0.3, 6, m.body, [0, -0.19, 0]));
  ramp.add(k.cyl(1.36, 1.36, 0.04, 6, m.violet, [0, -0.02, 0]));
  ramp.add(k.cyl(1.2, 1.2, 0.06, 6, m.panel, [0, 0.03, 0]));
  RAMP_X.forEach((x, i) => ramp.add(k.box(0.42, 0.04, 0.42, i % 2 ? m.deep : m.violet, [x, 0.08, 0])));
  k.anchor("ramp", ramp, [0, 3.1, 0]);

  k.units();

  k.formations["grid:halo"] = ring(3.5, 2.5);
  k.moving["grid:halo"] = { frames: 4, reach: 0.35 };

  k.formations["grid:orbit"] = helix([0, 0.9, 0], 1.75, 0.1);
  k.moving["grid:orbit"] = { frames: 24, reach: 1 };

  k.formations["grid:pile"] = (n, step) => {
    const col = (n % 3) - 1;
    const row = (Math.floor(n / 3) % 3) - 1;
    const tier = Math.floor(n / 9);
    const jitter = (noise(n, 7) - 0.5) * 0.08;
    return unit([col * 0.3 + jitter, TOP + 0.55 + tier * 0.3 + Math.sin(step * Math.PI * 2 + n) * 0.03, row * 0.3 - jitter], 0, n * 9, (noise(n, 9) - 0.5) * 12, 0.9);
  };
  k.moving["grid:pile"] = { frames: 12, reach: 0.6 };

  k.formations["grid:lanes"] = (n, step) => {
    const lane = n % 4;
    const bay = must([0, 2, 3, 5][lane], "grid lane bay");
    const t = frac(Math.floor(n / 4) / 7 + step * (lane % 2 ? 1 : -1));
    const angle = must(GRID.bayA[bay], "grid bay angle");
    const a = rad(angle);
    const r = 0.9 + t * (GRID.bayR - 1.4);
    return unit([Math.sin(a) * r, DECK + 0.3 + Math.sin(t * Math.PI) * 0.4, Math.cos(a) * r], 0, angle + t * 360, 0, 0.9);
  };
  k.moving["grid:lanes"] = { frames: 32, reach: 1 };

  k.formations["grid:spawn"] = (n, step, s) => {
    const bay = n % BAYS;
    const slot = Math.floor(n / BAYS);
    const to = bayAt(bay, s);
    const from: Vec = [(noise(n, 2) - 0.5) * 0.4, TOP + 0.5 + slot * 0.12, (noise(n, 3) - 0.5) * 0.4];
    const e = ease(frac(step * 1.4 - n / 27) / 0.55);
    const mid: Vec = [to[0] * 0.55, TOP + 0.9 + slot * 0.15, to[2] * 0.55];
    const ring = (slot / 5) * Math.PI * 2 + bay * 0.7;
    const spread = slot === 4 ? 0 : 0.22;
    const land: Vec = [to[0] + Math.sin(ring) * spread, to[1] + 0.5 + slot * 0.1, to[2] + Math.cos(ring) * spread];
    return unit(bend(from, mid, land, e), (1 - e) * 200, e * 360, 0, 0.9);
  };
  k.moving["grid:spawn"] = { frames: 48, reach: 1 };

  k.formations["grid:cells"] = (n, step, s) => {
    const bay = n % BAYS;
    const slot = Math.floor(n / BAYS);
    const c = bayAt(bay, s);
    const a = (slot / 5) * Math.PI * 2 + step * Math.PI * 2 * (bay % 2 ? -1 : 1);
    const r = slot === 4 ? 0 : 0.22;
    return unit([c[0] + Math.sin(a) * r, c[1] + 0.5 + slot * 0.1, c[2] + Math.cos(a) * r], 0, deg(a), 0, 0.78);
  };
  k.moving["grid:cells"] = { frames: 24, reach: 1 };

  k.formations["grid:ramp"] = (n, step) => {
    let col = 0;
    let idx = n;
    while (col < RAMP_H.length - 1 && idx >= must(RAMP_H[col], "ramp height")) {
      idx -= must(RAMP_H[col], "ramp height");
      col++;
    }
    const built = ease(1.15 + step * 1.3 - col * 0.25 - idx * 0.03);
    const p = yaw([must(RAMP_X[col], "ramp x"), 0.2 + idx * 0.22 + (1 - built) * 2.2, 0], RAMP_YAW);
    return unit([RAMP_AT[0] + p[0], RAMP_AT[1] + p[1], RAMP_AT[2] + p[2]], 0, RAMP_YAW + col * 30 + (1 - built) * 180, 0, 0.78);
  };
  k.moving["grid:ramp"] = { frames: 40, reach: 1 };

  k.formations["grid:beacon"] = (n, step) => {
    const a = (n / 27) * Math.PI * 2 + step * Math.PI * 2;
    const r = 1.35 + Math.sin(a * 3 + step * Math.PI * 4) * 0.12;
    return unit([Math.sin(a) * r, TOP - 0.3 + Math.cos(a * 2) * 0.35, Math.cos(a) * r], 20, deg(a), 0, 0.9);
  };
  k.moving["grid:beacon"] = { frames: 24, reach: 1 };

  k.formations["grid:scatter"] = scatter([0, 2.4, 0], [5, 2.5, 5], 3);

  k.idle.push(() => animate(crystal, { rotateY: 360, duration: 12000, ease: "linear", loop: true }));

  return k.finish();
}
