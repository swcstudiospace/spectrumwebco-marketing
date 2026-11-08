import { animate } from "animejs";
import { CylinderGeometry, Group } from "three";
import { createKit, frac, path, ring, scatter, unit, type Rig, type Vec } from "@/lib/rigs/kit";

const HOPPER_X = -2.35;
const BELT_Y = 1.18;
const TRAY: Vec = [2.6, 1.42, 0];
const SEAT: Vec = [2.55, 1.56, -1.45];
const BIN: Vec = [0.75, 0.62, 1.05];
const PICKS = [3, 8, 14, 19, 25];

function hopperSlot(n: number): Vec {
  const layer = Math.floor(n / 7);
  const a = ((n % 7) / 7) * Math.PI * 2 + layer * 0.45;
  const r = 0.26 + layer * 0.17;
  return [HOPPER_X + Math.sin(a) * r, 2.55 + layer * 0.26, Math.cos(a) * r];
}

function traySlot(i: number): Vec {
  return [TRAY[0] + (i - 2) * 0.21, TRAY[1], TRAY[2]];
}

function binSlot(r: number): Vec {
  const layer = Math.floor(r / 9);
  const c = r % 9;
  return [BIN[0] + ((c % 3) - 1) * 0.3, BIN[1] + layer * 0.26, BIN[2] + (Math.floor(c / 3) - 1) * 0.3];
}

export function buildSorterRig(): Rig {
  const k = createKit({ floor: 4.2 });
  const { m } = k;

  const frame = k.part("frame");
  frame.add(k.box(6.3, 0.28, 2.9, m.body, [0, 0.14, 0.1]));
  frame.add(k.box(6.34, 0.05, 2.94, m.violet, [0, 0.3, 0.1]));
  frame.add(k.box(5.9, 0.1, 2.5, m.panel, [0, 0.37, 0.1]));

  const hopper = k.part("hopper");
  const hopperCorners: [number, number][] = [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]];
  for (const [x, z] of hopperCorners) {
    hopper.add(k.box(0.08, 1.95, 0.08, m.metal, [HOPPER_X + x, 1.4, z]));
  }
  hopper.add(k.solid(new CylinderGeometry(1.08, 0.3, 1.25, 8, 1, true), m.glass, [HOPPER_X, 2.95, 0]));
  hopper.add(k.torus(1.08, 0.05, m.metal, [HOPPER_X, 3.58, 0]));
  hopper.add(k.cyl(0.36, 0.32, 0.55, 8, m.panel, [HOPPER_X, 2.05, 0]));
  hopper.add(k.box(0.42, 0.1, 0.42, m.violet, [HOPPER_X, 1.72, 0]));
  k.anchor("hopper", hopper, [HOPPER_X, 3.75, 0]);

  const belt = k.part("belt");
  belt.add(k.box(4.7, 0.08, 0.64, m.deep, [-0.2, 1.02, 0]));
  belt.add(k.box(4.8, 0.14, 0.06, m.metal, [-0.2, 1.06, 0.36]), k.box(4.8, 0.14, 0.06, m.metal, [-0.2, 1.06, -0.36]));
  for (const x of [-2.2, -0.2, 1.8]) {
    belt.add(k.box(0.1, 0.56, 0.1, m.panel, [x, 0.7, 0.3]), k.box(0.1, 0.56, 0.1, m.panel, [x, 0.7, -0.3]));
  }
  const rollers: Group[] = [];
  for (let n = 0; n < 10; n++) {
    const g = new Group();
    g.position.set(-2.45 + n * 0.5, 0.92, 0);
    const r = k.cyl(0.07, 0.07, 0.7, 10, m.metal);
    r.rotation.x = Math.PI / 2;
    g.add(r);
    belt.add(g);
    rollers.push(g);
  }

  const scanner = k.part("scanner");
  scanner.add(k.box(0.14, 1.95, 0.14, m.body, [-0.1, 1.38, 0.55]), k.box(0.14, 1.95, 0.14, m.body, [-0.1, 1.38, -0.55]));
  scanner.add(k.box(0.26, 0.24, 1.34, m.panel, [-0.1, 2.4, 0]));
  scanner.add(k.box(0.28, 0.06, 1.36, m.violet, [-0.1, 2.26, 0]));
  const bar = k.box(0.05, 0.05, 0.98, m.crystal, [-0.1, 1.3, 0]);
  scanner.add(bar);
  k.beacon(scanner, [-0.1, 2.85, 0], 0.18, 1.6);
  k.anchor("scanner", scanner, [-0.1, 3.1, 0]);

  const tray = k.part("tray");
  tray.add(k.cyl(0.12, 0.16, 0.86, 8, m.metal, [TRAY[0], 0.82, 0]));
  tray.add(k.box(1.18, 0.08, 0.5, m.panel, [TRAY[0], 1.26, 0]));
  tray.add(k.box(1.2, 0.12, 0.04, m.violet, [TRAY[0], 1.32, 0.25]), k.box(1.2, 0.12, 0.04, m.violet, [TRAY[0], 1.32, -0.25]));
  k.anchor("shortlist", tray, [TRAY[0], 1.8, 0]);

  const bin = k.part("bin");
  bin.add(k.box(0.95, 0.06, 0.95, m.panel, [BIN[0], 0.45, BIN[2]]));
  bin.add(k.box(0.95, 0.5, 0.04, m.glass, [BIN[0], 0.7, BIN[2] + 0.47]), k.box(0.04, 0.5, 0.95, m.glass, [BIN[0] + 0.47, 0.7, BIN[2]]));
  bin.add(k.box(0.04, 0.5, 0.95, m.glass, [BIN[0] - 0.47, 0.7, BIN[2]]));

  const seat = k.part("seat", { x: SEAT[0], z: SEAT[2], scale: 0.0001 });
  seat.add(k.cyl(0.36, 0.46, 0.96, 8, m.body, [0, 0.9, 0]));
  seat.add(k.cyl(0.42, 0.42, 0.08, 8, m.violet, [0, 1.4, 0]));
  seat.add(k.torus(0.34, 0.02, m.crystal, [0, 1.95, 0]));
  k.anchor("seat", seat, [0, 2.2, 0]);

  const cards = k.part("cards", { y: 3.35, z: -1.2, rotateX: -8, scale: 0.0001 });
  for (let c = 0; c < 3; c++) {
    const x = (c - 1) * 1.25;
    cards.add(k.box(1.05, 1.3, 0.05, m.panel, [x, 0, 0]));
    cards.add(k.box(1.05, 0.16, 0.06, c === 1 ? m.violet : m.deep, [x, 0.57, 0.01]));
  }
  k.anchor("scorecard", cards, [0, 0.9, 0]);

  k.units();

  k.formations["sorter:hopper"] = (n) => unit(hopperSlot(n), n * 17, n * 29, 0, 0.85);
  k.formations["sorter:noise"] = scatter([-0.6, 3.2, 0.2], [6.6, 3.4, 5], 2.3);
  k.formations["sorter:cards"] = (n) => {
    const c = Math.floor(n / 9);
    const i = n % 9;
    const x = (c - 1) * 1.25 + ((i % 3) - 1) * 0.27;
    const y = 3.35 + 0.2 - Math.floor(i / 3) * 0.3;
    return unit([x, y - 0.12, -1.2 + 0.16], -8, 0, 0, 0.8);
  };
  k.formations["sorter:intake"] = (n, step) => {
    const t0 = (n / 27) * 0.7;
    const t = t0 + step * (1 - t0) * 0.9;
    const a = t * Math.PI * 3 + n * 0.9;
    const r = 0.35 + (1 - t) * 3.4;
    return unit([HOPPER_X + 0.4 + Math.sin(a) * r, 3.7 + (1 - t) * 1.2 - t * 0.5, Math.cos(a) * r * 0.8], n * 20 + t * 180, n * 30, 0);
  };
  k.moving["sorter:intake"] = { frames: 8, reach: 1 };

  const accepted = path([[HOPPER_X, 1.35, 0], [-0.1, BELT_Y, 0], [1.9, BELT_Y, 0], [TRAY[0] - 0.55, TRAY[1] + 0.1, 0]]);
  const rejected = path([[HOPPER_X, 1.35, 0], [-0.25, BELT_Y, 0], [0.35, BELT_Y, 0.55], [BIN[0], 1.3, BIN[2]]]);
  const endOf = (n: number) => {
    const pick = PICKS.indexOf(n);
    return pick >= 0 ? traySlot(pick) : binSlot(n - PICKS.filter((p) => p < n).length);
  };
  k.formations["sorter:belt"] = (n, step) => {
    const t = step * 1.9 - (n / 27) * 0.9;
    if (t <= 0) return unit(hopperSlot(n), n * 17, n * 29, 0, 0.85);
    const pick = PICKS.includes(n);
    if (t >= 1) return unit(endOf(n), 0, 0, 0, 0.85);
    const p = (pick ? accepted : rejected)(Math.min(t / 0.85, 1));
    const e = endOf(n);
    const w = Math.max(0, (t - 0.85) / 0.15);
    return unit([p[0] + (e[0] - p[0]) * w, p[1] + (e[1] - p[1]) * w, p[2] + (e[2] - p[2]) * w], 0, t * 90, 0, 0.85);
  };
  k.moving["sorter:belt"] = { frames: 10, reach: 1 };
  k.formations["sorter:shortlist"] = (n) => unit(endOf(n), 0, 0, 0, 0.85);
  k.formations["sorter:placed"] = (n) => {
    const pick = PICKS.indexOf(n);
    if (pick === 2) return unit([SEAT[0], SEAT[1], SEAT[2]], 0, 45, 0, 1.5);
    if (pick >= 0) return unit(traySlot(pick > 2 ? pick - 1 : pick), 0, 0, 0, 0.85);
    return unit(endOf(n), 0, 0, 0, 0.85);
  };
  const loop = path([[-2.0, BELT_Y, 0], [1.85, BELT_Y, 0], [2.1, 0.95, 0], [1.85, 0.7, 0], [-2.0, 0.7, 0], [-2.25, 0.95, 0], [-2.0, BELT_Y, 0]]);
  k.formations["sorter:retainer"] = (n, step) => {
    const p = loop(frac(n / 27 + step));
    return unit(p, 0, 0, 0, 0.85);
  };
  k.moving["sorter:retainer"] = { frames: 10, reach: 0.5 };
  k.formations["sorter:ring"] = ring(3.7, 2.1);
  k.moving["sorter:ring"] = { frames: 4, reach: 0.35 };

  k.idle.push(
    () => rollers.forEach((r) => animate(r, { rotateZ: -360, duration: 1400, ease: "linear", loop: true })),
    () => animate(bar, { y: [1.3, 2.1], duration: 1300, ease: "inOut(2)", loop: true, alternate: true }),
  );

  return k.finish();
}
