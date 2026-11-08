import { animate } from "animejs";
import { ExtrudeGeometry, Path, Shape, type Material, type Object3D } from "three";
import { must } from "@/lib/must";
import { CAR_IDLE, createKit, deg, noise, unit, type Kit, type Rig, type Vec } from "@/lib/rigs/kit";

const A = 3.3;
const B = 2.3;
const HALF = 0.46;
const DECK = 0.3;
const TRACK = DECK + 0.07;
const PIT: Vec = [1.05, DECK, 0.72];
const LIFT: Vec = [1.35, DECK, -0.72];
const TOWER: Vec = [-1.5, DECK, -0.62];
const PODIUM: Vec = [-0.62, DECK, 0.9];
const PUMPS = [0.45, 1.05, 1.65];
const CAR = 0.85;

function ellipse(a: number, b: number, hole?: [number, number]) {
  const s = new Shape();
  s.absellipse(0, 0, a, b, 0, Math.PI * 2, false, 0);
  if (hole) {
    const h = new Path();
    h.absellipse(0, 0, hole[0], hole[1], 0, Math.PI * 2, true, 0);
    s.holes.push(h);
  }
  return s;
}

function slab(k: Kit, shape: Shape, depth: number, material: Material, y: number) {
  const geo = new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 72 });
  geo.rotateX(-Math.PI / 2);
  return k.solid(geo, material, [0, y, 0], 30);
}

function onTrack(t: number, offset = 0): Vec {
  const x = A * Math.sin(t);
  const z = B * Math.cos(t);
  const nx = Math.sin(t) / A;
  const nz = Math.cos(t) / B;
  const l = Math.hypot(nx, nz);
  return [x + (nx / l) * offset, TRACK + 0.07, z + (nz / l) * offset];
}

function heading(t: number) {
  const phi = Math.atan2(B * Math.sin(t), A * Math.cos(t));
  return deg(phi + Math.PI * 2 * Math.round((t - phi) / (Math.PI * 2)));
}

function carGeometry() {
  const s = new Shape();
  const pts: [number, number][] = [
    [-0.25, 0],
    [0.26, 0],
    [0.26, 0.035],
    [0.1, 0.07],
    [0.03, 0.13],
    [-0.08, 0.13],
    [-0.13, 0.08],
    [-0.19, 0.08],
    [-0.2, 0.17],
    [-0.26, 0.17],
    [-0.26, 0.02],
  ];
  const [x0, y0] = must(pts[0], "car outline start");
  s.moveTo(x0, y0);
  pts.slice(1).forEach(([x, y]) => s.lineTo(x, y));
  const geo = new ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false });
  geo.translate(0, -0.07, -0.1);
  return geo;
}

function gridSlot(n: number): { at: Vec; heading: number } {
  const row = Math.floor(n / 2);
  const side = n % 2 ? 0.2 : -0.2;
  const t = -0.16 - row * 0.19 - (n % 2) * 0.09;
  return { at: onTrack(t, side), heading: heading(t) };
}

export function buildCircuitRig(): Rig {
  const k = createKit({ floor: 4.6, unitGeometry: carGeometry(), unitIdle: CAR_IDLE });
  const { m } = k;

  const base = k.part("base");
  base.add(slab(k, ellipse(A + 1.05, B + 1.05), DECK - 0.06, m.body, 0));
  base.add(slab(k, ellipse(A + 1.08, B + 1.08, [A + 0.98, B + 0.98]), 0.05, m.violet, DECK - 0.1));
  base.add(slab(k, ellipse(A - HALF, B - HALF), 0.04, m.body, DECK - 0.06));

  const track = k.part("track");
  track.add(slab(k, ellipse(A + HALF, B + HALF, [A - HALF, B - HALF]), 0.07, m.panel, DECK - 0.02));
  for (const edge of [HALF + 0.05, -HALF - 0.05]) {
    const runs: [number, number][] = [
      [0.9, 2.25],
      [4.05, 5.4],
    ];
    for (const [from, to] of runs) {
      for (let i = 0; i < 12; i++) {
        const t = from + ((to - from) * i) / 11;
        const p = onTrack(t, edge);
        const kerb = k.box(0.2, 0.05, 0.09, i % 2 ? m.body : m.violet, [p[0], TRACK + 0.01, p[2]]);
        kerb.rotation.y = (heading(t) * Math.PI) / 180;
        track.add(kerb);
      }
    }
  }
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 8; c++) {
      const p = onTrack(0, -HALF + 0.06 + c * 0.115);
      track.add(k.box(0.08, 0.02, 0.1, (r + c) % 2 ? m.body : m.deep, [p[0] + (r - 0.5) * 0.09, TRACK + 0.005, p[2]]));
    }
  }

  const gantry = k.part("gantry");
  const g0 = onTrack(0.08, -HALF - 0.18);
  const g1 = onTrack(0.08, HALF + 0.18);
  gantry.add(k.box(0.1, 1.5, 0.1, m.body, [g0[0], TRACK + 0.75, g0[2]]), k.box(0.1, 1.5, 0.1, m.body, [g1[0], TRACK + 0.75, g1[2]]));
  gantry.add(k.box(0.16, 0.24, g1[2] - g0[2] + 0.2, m.panel, [g0[0], TRACK + 1.5, (g0[2] + g1[2]) / 2]));
  for (let l = 0; l < 5; l++) gantry.add(k.box(0.04, 0.1, 0.1, m.crystal, [g0[0] - 0.09, TRACK + 1.5, g0[2] + 0.2 + l * 0.2]));
  k.anchor("start", gantry, [g0[0], TRACK + 1.8, (g0[2] + g1[2]) / 2]);

  const tower = k.part("tower");
  tower.add(k.box(0.62, 3.3, 0.5, m.body, [TOWER[0], DECK + 1.65, TOWER[2]]));
  tower.add(k.box(0.66, 0.08, 0.54, m.violet, [TOWER[0], DECK + 3.3, TOWER[2]]));
  for (let i = 0; i < 10; i++) {
    const len = 0.54 - i * 0.03;
    tower.add(k.box(len, 0.2, 0.04, i === 0 ? m.violet : i < 3 ? m.deep : m.panel, [TOWER[0] - (0.54 - len) / 2, DECK + 3.0 - i * 0.28, TOWER[2] + 0.26]));
  }
  tower.add(k.cyl(0.12, 0.2, 0.36, 8, m.metal, [TOWER[0], DECK + 3.52, TOWER[2]]));
  const crystal = k.beacon(tower, [TOWER[0], DECK + 3.98, TOWER[2]], 0.18, 1.7);
  k.anchor("tower", tower, [TOWER[0], DECK + 4.3, TOWER[2]]);

  const stand = k.part("stand");
  const back = -(B + 1.3);
  for (let j = 0; j < 4; j++) {
    stand.add(k.box(4.6, 0.22 + j * 0.24, 0.4, j % 2 ? m.panel : m.body, [0, (0.22 + j * 0.24) / 2, back - j * 0.4]));
  }
  for (const x of [-2.2, 0, 2.2]) stand.add(k.box(0.07, 2.0, 0.07, m.metal, [x, 1.0, back - 1.45]));
  stand.add(k.box(4.8, 0.05, 1.9, m.panel, [0, 2.02, back - 0.75]));
  stand.add(k.box(4.82, 0.04, 0.06, m.violet, [0, 2.0, back + 0.2]));
  k.anchor("stand", stand, [0, 2.4, back - 0.7]);

  const pit = k.part("pit");
  pit.add(k.box(1.9, 0.5, 0.46, m.body, [PIT[0], DECK + 0.25, PIT[2] - 0.2]));
  pit.add(k.box(1.94, 0.05, 0.6, m.violet, [PIT[0], DECK + 0.52, PIT[2] - 0.14]));
  PUMPS.forEach((x) => {
    pit.add(k.box(0.14, 0.4, 0.14, m.panel, [x, DECK + 0.2, PIT[2] + 0.22]));
    k.gem(pit, [x, DECK + 0.5, PIT[2] + 0.22], 0.05, 1.2);
  });
  k.anchor("pit", pit, [PIT[0], DECK + 1.0, PIT[2]]);

  const lift = k.part("lift", { scale: 0.0001 });
  lift.add(k.cyl(0.6, 0.66, 0.1, 24, m.panel, [LIFT[0], DECK + 0.45, LIFT[2]]));
  k.rod(lift, [LIFT[0] - 0.4, DECK, LIFT[2]], [LIFT[0] + 0.4, DECK + 0.4, LIFT[2]], 0.05, m.metal);
  k.rod(lift, [LIFT[0] + 0.4, DECK, LIFT[2]], [LIFT[0] - 0.4, DECK + 0.4, LIFT[2]], 0.05, m.metal);
  const rings: Object3D[] = [];
  for (let r = 0; r < 3; r++) {
    const ring = k.torus(0.72, 0.012, m.crystal, [LIFT[0], DECK + 0.8 + r * 0.32, LIFT[2]]);
    lift.add(ring);
    rings.push(ring);
  }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const h = 0.15 + noise(i, 3) * 0.5;
    lift.add(k.box(0.08, h, 0.08, i % 3 ? m.violet : m.deep, [LIFT[0] + Math.sin(a) * 0.95, DECK + h / 2, LIFT[2] + Math.cos(a) * 0.95]));
  }
  k.anchor("garage", lift, [LIFT[0], DECK + 1.9, LIFT[2]]);

  const podium = k.part("podium", { scale: 0.0001 });
  const steps: [number, number, Material][] = [
    [0, 0.5, m.violet],
    [-0.52, 0.34, m.body],
    [0.52, 0.24, m.panel],
  ];
  steps.forEach(([x, h, mat]) => podium.add(k.box(0.5, h, 0.42, mat, [PODIUM[0] + x, DECK + h / 2, PODIUM[2]])));
  k.anchor("podium", podium, [PODIUM[0], DECK + 1.2, PODIUM[2]]);

  k.units();

  k.formations["circuit:grid"] = (n) => {
    const s = gridSlot(n);
    return unit(s.at, 0, s.heading, 0, CAR);
  };
  k.formations["circuit:racing"] = (n, step) => {
    const speed = 0.55 + noise(n, 11) * 0.3;
    const t = (n / 27) * Math.PI * 2 + noise(n, 5) * 0.2 + step * Math.PI * 2 * speed;
    const lane = (noise(n, 7) - 0.5) * 0.52;
    return unit(onTrack(t, lane), 0, heading(t), 0, CAR);
  };
  k.moving["circuit:racing"] = { frames: 16, reach: 1 };
  k.formations["circuit:pit"] = (n) => {
    if (n < 3) return unit([must(PUMPS[n], "pump lane"), DECK + 0.07, PIT[2] + 0.55], 0, 0, 0, CAR);
    if (n < 8) return unit([-0.95 + (n - 3) * 0.55, DECK + 0.07, 1.42], 0, 0, 0, CAR);
    const s = gridSlot(n - 8);
    return unit(s.at, 0, s.heading, 0, CAR);
  };
  k.formations["circuit:garage"] = (n, step) => {
    if (n === 0) return unit([LIFT[0], DECK + 0.72, LIFT[2]], 0, 20 + step * 180, 0, 2.3);
    const s = gridSlot(n - 1);
    return unit(s.at, 0, s.heading, 0, CAR);
  };
  k.moving["circuit:garage"] = { frames: 6, reach: 1 };
  k.formations["circuit:podium"] = (n) => {
    if (n < 3) {
      const [x, h] = must(steps[n], "podium step");
      return unit([PODIUM[0] + x, DECK + h + 0.08, PODIUM[2]], 0, 90, 0, 1.2);
    }
    const s = gridSlot(n - 3);
    return unit(s.at, 0, s.heading, 0, CAR);
  };

  k.idle.push(
    () => rings.forEach((r, n) => animate(r, { y: [DECK + 0.6 + n * 0.32, DECK + 1.0 + n * 0.32], duration: 1400, ease: "inOut(2)", loop: true, alternate: true })),
    () => animate(crystal, { rotateY: 360, duration: 12000, ease: "linear", loop: true }),
  );

  return k.finish();
}
