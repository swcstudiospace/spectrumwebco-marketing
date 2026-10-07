import { animate } from "animejs";
import { Group, TorusGeometry, type Object3D } from "three";
import { createKit, noise, ring, unit, type Rig, type Vec } from "@/lib/rigs/kit";
import { BEACON, DRONES, SLAB_NAMES, STATIONS, TOP } from "@/lib/rigs/tools-layout";

const BENCH = { ...STATIONS, beacon: BEACON };

const deg = (r: number) => (r * 180) / Math.PI;

export function buildToolsRig(): Rig {
  const k = createKit({ floor: 5.4 });
  const { m } = k;

  const bench = k.part("bench");
  for (const x of [-4.2, 4.2]) for (const z of [-0.95, 0.95]) bench.add(k.box(0.5, 0.16, 0.5, m.deep, [x, 0.08, z]));
  bench.add(k.box(9.4, 0.26, 2.7, m.body, [0, 0.29, 0]));
  bench.add(k.box(9.44, 0.05, 2.74, m.violet, [0, 0.44, 0]));
  bench.add(k.box(9.0, 0.06, 2.3, m.panel, [0, 0.49, 0]));
  for (const x of [-2.2, 0, 2.2]) bench.add(k.box(0.05, 0.02, 2.3, m.metal, [x, TOP + 0.02, 0]));

  const mast = k.part("mast");
  mast.add(k.box(0.22, 4.2, 0.22, m.body, [0, 2.6, -1.25]));
  mast.add(k.box(0.5, 0.18, 0.5, m.violet, [0, 0.58, -1.25]));
  mast.add(k.box(5.6, 0.12, 0.12, m.metal, [0, 3.35, -1.25]));
  for (const x of [-2.8, 2.8]) mast.add(k.box(0.12, 3.0, 0.12, m.metal, [x, 1.9, -1.25]));
  for (const s of [BENCH.swarm, BENCH.substrate, BENCH.omega, BENCH.think]) k.rod(mast, [s[0], 3.35, -1.25], [s[0], 2.9, s[2] - 0.2], 0.04, m.metal);

  const beacon = k.part("beacon");
  const crystal = k.beacon(beacon, BENCH.beacon, 0.34, 1.7, 9);
  k.ripple(beacon, [BENCH.beacon[0], 3.62, BENCH.beacon[2]], 0.5, 3, 2800);
  k.anchor("beacon", beacon, [0, 5.15, BENCH.beacon[2]]);

  const [sx, , sz] = BENCH.swarm;
  const pad = k.part("swarmPad");
  pad.add(k.cyl(0.95, 1.05, 0.14, 8, m.body, [sx, TOP + 0.07, sz]));
  pad.add(k.cyl(0.9, 0.9, 0.04, 8, m.violet, [sx, TOP + 0.16, sz]));
  pad.add(k.cyl(0.12, 0.12, 1.3, 10, m.metal, [sx, TOP + 0.8, sz]));
  pad.add(k.box(0.5, 0.36, 0.5, m.panel, [sx, TOP + 1.5, sz]));
  pad.add(k.box(0.52, 0.06, 0.52, m.violet, [sx, TOP + 1.5, sz]));
  k.anchor("orchestrator", pad, [sx, TOP + 2.35, sz]);
  const drones = k.part("drones");
  const orbit = k.spinner("swarm", new Group());
  orbit.position.set(sx, TOP + 1.5, sz);
  drones.add(orbit);
  const tiers = [
    { r: 0.82, y: 0.12, count: DRONES / 2 },
    { r: 1.08, y: -0.16, count: DRONES / 2 },
  ];
  tiers.forEach((t, row) => {
    orbit.add(k.torus(t.r, 0.012, row ? m.metal : m.violet, [0, t.y, 0]));
    for (let n = 0; n < t.count; n++) {
      const a = ((n + row * 0.5) / t.count) * Math.PI * 2;
      const d = k.box(0.17, 0.08, 0.17, (n + row) % 3 === 0 ? m.violet : m.body, [Math.sin(a) * t.r, t.y, Math.cos(a) * t.r]);
      d.rotation.y = a;
      orbit.add(d);
    }
  });
  k.anchor("drones", drones, [sx + 0.9, TOP + 1.9, sz]);

  const [bx, , bz] = BENCH.substrate;
  const slabs: Object3D[] = [];
  SLAB_NAMES.forEach((name, n) => {
    const slab = k.part(`slab${n}`);
    const w = 1.7 - n * 0.1;
    const y = TOP + 0.2 + n * 0.42;
    const g = new Group();
    g.position.set(bx, y, bz);
    g.add(k.box(w, 0.18, w * 0.8, n % 2 ? m.panel : m.body));
    g.add(k.box(w + 0.02, 0.03, w * 0.8 + 0.02, n === SLAB_NAMES.length - 1 ? m.crystal : m.violet, [0, 0.105, 0]));
    slab.add(g);
    slabs.push(g);
    k.anchor(name, slab, [bx + w / 2 + 0.2, y, bz + 0.3]);
  });
  const rails = k.part("rails");
  for (const x of [-0.7, 0.7]) rails.add(k.box(0.06, 2.1, 0.06, m.metal, [bx + x, TOP + 1.15, bz - 0.5]));
  rails.add(k.box(1.5, 0.05, 0.05, m.violet, [bx, TOP + 2.2, bz - 0.5]));
  k.anchor("substrate", rails, [bx, TOP + 2.9, bz]);

  const [ox, , oz] = BENCH.omega;
  const stand = k.part("omegaStand");
  stand.add(k.cyl(0.95, 1.05, 0.14, 8, m.body, [ox, TOP + 0.07, oz]));
  stand.add(k.cyl(0.9, 0.9, 0.04, 8, m.violet, [ox, TOP + 0.16, oz]));
  stand.add(k.cyl(0.08, 0.08, 0.9, 10, m.metal, [ox, TOP + 0.6, oz]));
  for (let n = 0; n < 3; n++) {
    const a = -0.9 + n * 0.9;
    const tray = k.box(0.34, 0.06, 0.24, n === 1 ? m.violet : m.panel, [ox + Math.sin(a) * 0.62, TOP + 0.2, oz + 0.55 + Math.cos(a) * 0.05]);
    tray.rotation.y = a * 0.4;
    stand.add(tray);
  }
  k.anchor("desk", stand, [ox + 1.05, TOP + 0.4, oz + 0.4]);
  const archPart = k.part("arch");
  const turn = k.spinner("omega", new Group());
  turn.position.set(ox, TOP + 1.45, oz);
  archPart.add(turn);
  const loop = k.solid(new TorusGeometry(0.72, 0.09, 8, 44, Math.PI * 1.6), m.panel, undefined, 40);
  loop.rotation.z = -Math.PI * 0.3;
  turn.add(loop);
  for (const s of [-1, 1]) {
    turn.add(k.box(0.5, 0.14, 0.2, m.violet, [s * 0.74, -0.58, 0]));
    turn.add(k.box(0.14, 0.14, 0.2, m.metal, [s * 0.47, -0.58, 0]));
  }
  turn.add(k.cyl(0.07, 0.07, 0.36, 10, m.deep, [0, 0.72, 0]));
  k.anchor("harness", archPart, [ox, TOP + 2.75, oz]);

  const [tx, , tz] = BENCH.think;
  const dais = k.part("thinkBase");
  dais.add(k.cyl(0.95, 1.05, 0.14, 8, m.body, [tx, TOP + 0.07, tz]));
  dais.add(k.cyl(0.9, 0.9, 0.04, 8, m.violet, [tx, TOP + 0.16, tz]));
  dais.add(k.cyl(0.14, 0.3, 0.9, 10, m.panel, [tx, TOP + 0.6, tz]));
  const lensPart = k.part("lens");
  const lens = k.gem(lensPart, [tx, TOP + 1.9, tz], 0.5, 1.5);
  k.anchor("spec", lensPart, [tx, TOP + 3.0, tz]);
  const haloPart = k.part("halos");
  const halos: Object3D[] = [];
  for (let n = 0; n < 2; n++) {
    const h = k.spinner(`think${n}`, new Group());
    h.position.set(tx, TOP + 1.9, tz);
    h.rotation.x = n ? 0.9 : -0.5;
    h.add(k.torus(0.95 + n * 0.28, 0.016, n ? m.metal : m.violet, undefined, false));
    haloPart.add(h);
    halos.push(h);
  }
  k.anchor("graph", haloPart, [tx + 1.3, TOP + 1.9, tz]);

  k.units();

  const at = (v: Vec): Vec => [v[0], v[1], v[2]];
  k.formations["tools:ring"] = ring(4.9, 1.1, 0.3);
  k.formations["tools:swarm"] = (n, step) => {
    const c = at(BENCH.swarm);
    const a = (n / 27) * Math.PI * 2 * 3 + step * 2.4;
    const band = n % 3;
    const r = 0.9 + band * 0.32;
    return unit([c[0] + Math.sin(a) * r, TOP + 1.5 + (band - 1) * 0.42 + Math.sin(a * 2) * 0.1, c[2] + Math.cos(a) * r], 20, deg(a), 0, 0.82);
  };
  k.moving["tools:swarm"] = { frames: 8, reach: 1 };
  k.formations["tools:fan"] = (n, step) => {
    const c = at(BENCH.swarm);
    const lane = n % 9;
    const row = Math.floor(n / 9);
    const t = Math.min(1, lane / 8 + step * 0.4);
    return unit([c[0] + 0.6 + t * 6.3, TOP + 0.5 + row * 0.5 + Math.sin(t * Math.PI) * 0.7, c[2] - 0.6 + lane * 0.1 - row * 0.2], 0, t * 120, 0, 0.8);
  };
  k.moving["tools:fan"] = { frames: 10, reach: 1 };
  k.formations["tools:gate"] = (n, step) => {
    const c = at(BENCH.omega);
    const lane = n % 9;
    const row = Math.floor(n / 9);
    const pass = row === 1 && lane < 4;
    return unit([c[0] - 2.4 + lane * 0.6 + (pass ? step * 1.2 : 0), TOP + 0.6 + row * 0.55, c[2] + 0.9], 0, 0, 0, pass ? 1 : 0.8);
  };
  k.moving["tools:gate"] = { frames: 6, reach: 1 };
  k.formations["tools:substrate"] = (n, step) => {
    const c = at(BENCH.substrate);
    const layer = Math.floor(n / 9);
    const i = n % 9;
    return unit([c[0] + ((i % 3) - 1) * 0.5 + Math.sin(step * 6 + layer) * 0.04, TOP + 2.35 + layer * 0.42 + step * 0.1, c[2] + (Math.floor(i / 3) - 1) * 0.5], 0, layer * 12, 0, 0.9);
  };
  k.moving["tools:substrate"] = { frames: 6, reach: 0.6 };
  k.formations["tools:memory"] = (n, step) => {
    const c = at(BENCH.substrate);
    const col = n % 9;
    const row = Math.floor(n / 9);
    const a = (col / 9) * Math.PI * 2 + step * 0.9;
    return unit([c[0] + Math.sin(a) * 1.5, TOP + 0.55 + row * 0.85 + Math.sin(a * 2) * 0.1, c[2] + Math.cos(a) * 1.1], 0, deg(a), 0, 0.85);
  };
  k.moving["tools:memory"] = { frames: 8, reach: 0.7 };
  k.formations["tools:omega"] = (n, step) => {
    const c = at(BENCH.omega);
    const t = (n / 26) * 1.6 * Math.PI;
    const a = -Math.PI * 0.3 + t + step * 0.4;
    return unit([c[0] + Math.cos(a) * 1.15, TOP + 1.45 + Math.sin(a) * 1.15, c[2] + 0.3], 0, 0, deg(a), 0.9);
  };
  k.moving["tools:omega"] = { frames: 10, reach: 1 };
  k.formations["tools:think"] = (n, step) => {
    const c = at(BENCH.think);
    const wave = Math.floor(n / 9);
    const i = n % 9;
    const a = (i / 9) * Math.PI * 2 + wave * 0.7 + step * 1.2;
    const r = 0.9 + wave * 0.55;
    return unit([c[0] + Math.sin(a) * r, TOP + 1.9 + (wave - 1) * 0.5 + Math.cos(a * 2) * 0.12, c[2] + Math.cos(a) * r], 30 * wave, deg(a), 0, 0.85 - wave * 0.08);
  };
  k.moving["tools:think"] = { frames: 8, reach: 1 };
  k.formations["tools:graph"] = (n, step) => {
    const c = at(BENCH.think);
    const wave = n < 1 ? 0 : n < 4 ? 1 : n < 10 ? 2 : 3;
    const first = [0, 1, 4, 10][wave];
    const width = [1, 3, 6, 17][wave];
    const i = n - first;
    const x = (i - (width - 1) / 2) * (1.9 / Math.max(width - 1, 1));
    return unit([c[0] + x * 1.2 + Math.sin(step * 5 + n) * 0.03, TOP + 3.4 - wave * 0.62, c[2] + (wave % 2 ? 0.25 : -0.1)], 0, 0, 0, 0.75);
  };
  k.moving["tools:graph"] = { frames: 8, reach: 1 };
  k.formations["tools:bench"] = (n, step) => {
    const x = -3.9 + ((n % 9) / 8) * 7.8;
    const row = Math.floor(n / 9);
    return unit([x + Math.sin(step * 6 + n) * 0.05, TOP + 0.3, -0.9 + row * 0.9 + noise(n, 3) * 0.1], 0, noise(n, 5) * 80, 0, 0.9);
  };
  k.formations["tools:beacon"] = (n, step) => {
    const a = (n / 27) * Math.PI * 2 * 2 + step * 3;
    const r = 0.8 + (n % 3) * 0.35;
    return unit([BENCH.beacon[0] + Math.sin(a) * r, BENCH.beacon[1] + (Math.floor(n / 9) - 1) * 0.5, BENCH.beacon[2] + Math.cos(a) * r], 40, deg(a), 0, 0.8);
  };
  k.moving["tools:beacon"] = { frames: 8, reach: 1 };

  k.idle.push(
    () => animate(orbit, { rotateY: 360, duration: 7000, ease: "linear", loop: true }),
    () => animate(turn, { rotateY: 360, duration: 14000, ease: "linear", loop: true }),
    () => animate(lens, { rotateY: 360, duration: 12000, ease: "linear", loop: true }),
    () => halos.forEach((h, n) => animate(h, { rotateY: n ? -360 : 360, duration: 9000 + n * 4000, ease: "linear", loop: true })),
    () => animate(crystal, { rotateY: 360, duration: 10000, ease: "linear", loop: true }),
    () => animate(slabs.map((s) => s.position), { x: (_: unknown, i = 0) => [bx - 0.04 * (i % 2 ? 1 : -1), bx + 0.04 * (i % 2 ? 1 : -1)], duration: 2600, ease: "inOut(2)", loop: true, alternate: true }),
  );

  return k.finish();
}
