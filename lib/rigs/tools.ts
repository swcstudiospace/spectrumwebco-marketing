import { animate } from "animejs";
import { Group, TorusGeometry, type Object3D } from "three";
import { createKit, unit, type Rig } from "@/lib/rigs/kit";
import { BEACON, BENCH_W, DRONES, SLAB_COUNT, STATIONS, TOP } from "@/lib/rigs/tools-layout";
import { must } from "@/lib/must";

const BENCH = { ...STATIONS, beacon: BEACON };

const deg = (r: number) => (r * 180) / Math.PI;

export function buildToolsRig(): Rig {
  const k = createKit({ floor: 6.4 });
  const { m } = k;

  const bench = k.part("bench");
  const reach = BENCH_W / 2;
  for (const x of [-(reach - 0.5), reach - 0.5]) for (const z of [-0.95, 0.95]) bench.add(k.box(0.5, 0.16, 0.5, m.deep, [x, 0.08, z]));
  bench.add(k.box(BENCH_W, 0.26, 2.7, m.body, [0, 0.29, 0]));
  bench.add(k.box(BENCH_W + 0.04, 0.05, 2.74, m.violet, [0, 0.44, 0]));
  bench.add(k.box(BENCH_W - 0.4, 0.06, 2.3, m.panel, [0, 0.49, 0]));
  const spots = Object.values(STATIONS);
  for (let n = 1; n < spots.length; n++) bench.add(k.box(0.05, 0.02, 2.3, m.metal, [(must(spots[n - 1], "station")[0] + must(spots[n], "station")[0]) / 2, TOP + 0.02, 0]));

  const mast = k.part("mast");
  mast.add(k.box(0.22, 4.2, 0.22, m.body, [0, 2.6, -1.25]));
  mast.add(k.box(0.5, 0.18, 0.5, m.violet, [0, 0.58, -1.25]));
  mast.add(k.box(BENCH_W - 0.8, 0.12, 0.12, m.metal, [0, 3.35, -1.25]));
  for (const x of [-(reach - 0.4), reach - 0.4]) mast.add(k.box(0.12, 3.0, 0.12, m.metal, [x, 1.9, -1.25]));
  for (const s of spots) k.rod(mast, [s[0], 3.35, -1.25], [s[0], 2.9, s[2] - 0.2], 0.04, m.metal);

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
  const drones = k.part("drones", { x: sx, y: TOP + 1.5, z: sz });
  const orbit = k.spinner("swarm", new Group());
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
  k.anchor("drones", drones, [0.9, 0.4, 0]);

  const [bx, , bz] = BENCH.substrate;
  const slabs: Object3D[] = [];
  for (let n = 0; n < SLAB_COUNT; n++) {
    const slab = k.part(`slab${n}`);
    const w = 1.7 - n * 0.1;
    const g = new Group();
    g.position.set(bx, TOP + 0.2 + n * 0.42, bz);
    g.add(k.box(w, 0.18, w * 0.8, n % 2 ? m.panel : m.body));
    g.add(k.box(w + 0.02, 0.03, w * 0.8 + 0.02, n === SLAB_COUNT - 1 ? m.crystal : m.violet, [0, 0.105, 0]));
    slab.add(g);
    slabs.push(g);
  }
  const rails = k.part("rails");
  for (const x of [-0.7, 0.7]) rails.add(k.box(0.06, 2.1, 0.06, m.metal, [bx + x, TOP + 1.15, bz - 0.5]));
  rails.add(k.box(1.5, 0.05, 0.05, m.violet, [bx, TOP + 2.2, bz - 0.5]));
  k.anchor("substrate", rails, [bx, TOP + 2.9, bz]);

  const [rx, , rz] = BENCH.sandbox;
  const enclosure = k.part("sandboxPad");
  enclosure.add(k.cyl(0.95, 1.05, 0.14, 8, m.body, [rx, TOP + 0.07, rz]));
  enclosure.add(k.cyl(0.9, 0.9, 0.04, 8, m.violet, [rx, TOP + 0.16, rz]));
  const walls = k.cyl(0.68, 0.68, 0.62, 8, m.glass, [rx, TOP + 0.5, rz]);
  const lid = k.cyl(0.3, 0.68, 0.3, 8, m.glass, [rx, TOP + 0.96, rz]);
  walls.rotation.y = lid.rotation.y = Math.PI / 8;
  enclosure.add(walls, lid, k.cyl(0.14, 0.2, 0.22, 8, m.violet, [rx, TOP + 1.22, rz]));
  const seal = k.gem(enclosure, [rx, TOP + 1.5, rz], 0.14, 1.5);
  for (const s of [-1, 1]) enclosure.add(k.box(0.07, 0.5, 0.07, m.metal, [rx + s * 0.2, TOP + 0.41, rz + 0.63]));
  enclosure.add(k.box(0.47, 0.07, 0.08, m.violet, [rx, TOP + 0.69, rz + 0.63]));
  for (const x of [-0.1, 0, 0.1]) enclosure.add(k.box(0.02, 0.4, 0.02, m.violet, [rx + x, TOP + 0.38, rz + 0.64]));
  k.anchor("sandbox", enclosure, [rx, TOP + 2.0, rz]);
  const guardPart = k.part("guard", { x: rx, y: TOP + 0.98, z: rz });
  const guard = k.spinner("guard", new Group());
  guardPart.add(guard);
  guard.add(k.torus(0.98, 0.02, m.violet));
  for (let n = 0; n < 6; n++) {
    const a = (n / 6) * Math.PI * 2;
    const tooth = k.box(0.07, 0.1, 0.16, m.deep, [Math.sin(a) * 0.98, 0, Math.cos(a) * 0.98]);
    tooth.rotation.y = a;
    guard.add(tooth);
  }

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
  const archPart = k.part("arch", { x: ox, y: TOP + 1.45, z: oz });
  const turn = k.spinner("omega", new Group());
  archPart.add(turn);
  const loop = k.solid(new TorusGeometry(0.72, 0.09, 8, 44, Math.PI * 1.6), m.panel, undefined, 40);
  loop.rotation.z = -Math.PI * 0.3;
  turn.add(loop);
  for (const s of [-1, 1]) {
    turn.add(k.box(0.5, 0.14, 0.2, m.violet, [s * 0.74, -0.58, 0]));
    turn.add(k.box(0.14, 0.14, 0.2, m.metal, [s * 0.47, -0.58, 0]));
  }
  turn.add(k.cyl(0.07, 0.07, 0.36, 10, m.deep, [0, 0.72, 0]));
  k.anchor("harness", archPart, [0, 1.3, 0]);

  const [tx, , tz] = BENCH.think;
  const dais = k.part("thinkBase");
  dais.add(k.cyl(0.95, 1.05, 0.14, 8, m.body, [tx, TOP + 0.07, tz]));
  dais.add(k.cyl(0.9, 0.9, 0.04, 8, m.violet, [tx, TOP + 0.16, tz]));
  dais.add(k.cyl(0.14, 0.3, 0.9, 10, m.panel, [tx, TOP + 0.6, tz]));
  const lensPart = k.part("lens", { x: tx, y: TOP + 1.9, z: tz });
  const lens = k.gem(lensPart, [0, 0, 0], 0.5, 1.5);
  k.anchor("spec", lensPart, [0, 1.1, 0]);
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

  const [kx, , kz] = BENCH.toolkit;
  const kitPad = k.part("toolkitPad");
  kitPad.add(k.cyl(0.95, 1.05, 0.14, 8, m.body, [kx, TOP + 0.07, kz]));
  kitPad.add(k.cyl(0.9, 0.9, 0.04, 8, m.violet, [kx, TOP + 0.16, kz]));
  kitPad.add(k.cyl(0.12, 0.12, 1.1, 10, m.metal, [kx, TOP + 0.7, kz]));
  const kitRingPart = k.part("kitRing", { x: kx, y: TOP + 1.55, z: kz });
  const kitRing = k.spinner("toolkitRing", new Group());
  kitRingPart.add(kitRing);
  kitRing.add(k.torus(0.8, 0.02, m.violet));
  for (let n = 0; n < 6; n++) {
    const a = (n / 6) * Math.PI * 2;
    const node = k.box(0.16, 0.16, 0.16, n % 2 ? m.panel : m.body, [Math.sin(a) * 0.8, 0, Math.cos(a) * 0.8]);
    node.rotation.y = a;
    kitRing.add(node);
  }
  k.anchor("toolkit", kitRingPart, [0, 1.15, 0]);

  const [cx, , cz] = BENCH.core;
  const corePad = k.part("corePad");
  corePad.add(k.cyl(0.95, 1.05, 0.14, 8, m.body, [cx, TOP + 0.07, cz]));
  corePad.add(k.cyl(0.9, 0.9, 0.04, 8, m.violet, [cx, TOP + 0.16, cz]));
  corePad.add(k.cyl(0.55, 0.68, 0.55, 8, m.body, [cx, TOP + 0.45, cz]));
  corePad.add(k.cyl(0.57, 0.57, 0.04, 8, m.violet, [cx, TOP + 0.74, cz]));
  corePad.add(k.cyl(0.07, 0.07, 0.55, 8, m.metal, [cx, TOP + 1.0, cz]));
  for (let n = 0; n < 6; n++) {
    const a = (n / 6) * Math.PI * 2;
    const dock = k.box(0.22, 0.05, 0.22, m.panel, [cx + Math.sin(a) * 0.92, TOP + 0.2, cz + Math.cos(a) * 0.92]);
    dock.rotation.y = a;
    corePad.add(dock);
  }
  const coreRingPart = k.part("coreRingPart", { x: cx, y: TOP + 1.55, z: cz });
  const coreRing = k.spinner("coreRing", new Group());
  coreRingPart.add(coreRing);
  coreRing.add(k.torus(0.5, 0.02, m.violet));
  for (let n = 0; n < 6; n++) {
    const a = (n / 6) * Math.PI * 2;
    const node = k.box(0.15, 0.15, 0.15, n % 2 ? m.panel : m.body, [Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5]);
    node.rotation.y = a;
    coreRing.add(node);
  }
  k.anchor("core", coreRingPart, [0, 1.15, 0]);

  const [ax, , az] = BENCH.actions;
  const gatePad = k.part("gatePad");
  gatePad.add(k.cyl(0.95, 1.05, 0.14, 8, m.body, [ax, TOP + 0.07, az]));
  gatePad.add(k.cyl(0.9, 0.9, 0.04, 8, m.violet, [ax, TOP + 0.16, az]));
  for (const s of [-1, 1]) gatePad.add(k.box(0.14, 1.7, 0.14, m.body, [ax + s * 0.55, TOP + 0.85, az]));
  gatePad.add(k.box(1.5, 0.16, 0.2, m.violet, [ax, TOP + 1.78, az]));
  const sealPart = k.part("gateSealPart", { x: ax, y: TOP + 1.05, z: az });
  const gateSeal = k.spinner("gateSeal", new Group());
  sealPart.add(gateSeal);
  gateSeal.add(k.torus(0.42, 0.03, m.panel));
  k.anchor("gate", gatePad, [ax, TOP + 2.3, az]);

  k.units();

  k.formations["tools:bench"] = (n, step) => {
    const a = (n / 27) * Math.PI * 2 + step * Math.PI;
    return unit([Math.sin(a) * (reach + 0.4), TOP + 0.34 + Math.sin(a * 4) * 0.05, Math.cos(a) * 1.8], 0, deg(a), 0, 0.9);
  };
  k.moving["tools:bench"] = { frames: 24, reach: 1 };

  k.formations["tools:swarm"] = (n, step) => {
    const c = BENCH.swarm;
    const band = n % 3;
    const a = (Math.floor(n / 3) / 9) * Math.PI * 2 + band * 0.35 + step * Math.PI * 2 * (band === 1 ? -1 : 1);
    const r = 1.25 - band * 0.27;
    return unit([c[0] + Math.sin(a) * r, TOP + 1.92 + band * 0.18 + Math.sin(a * 3) * 0.04, c[2] + Math.cos(a) * r], 20, deg(a), 0, 0.82);
  };
  k.moving["tools:swarm"] = { frames: 24, reach: 1 };

  k.formations["tools:substrate"] = (n, step) => {
    const c = BENCH.substrate;
    const s = n / 27 + step * 0.4;
    const a = s * Math.PI * 6;
    const k2 = 1 + Math.sin(s * Math.PI * 2) * 0.07;
    return unit([c[0] + Math.sin(a) * 1.26 * k2, TOP + 0.4 + (0.5 - 0.5 * Math.cos(s * Math.PI * 2)) * 2.7, c[2] + Math.cos(a) * 1.12 * k2], 0, deg(a), 0, 0.85);
  };
  k.moving["tools:substrate"] = { frames: 32, reach: 1 };

  // Cubes ride the guard ring, fill the enclosure in two tiers, and wait two abreast at the gate.
  k.formations["tools:sandbox"] = (n, step) => {
    const c = BENCH.sandbox;
    if (n < 9) {
      const a = (n / 9) * Math.PI * 2 + step * Math.PI * 2;
      return unit([c[0] + Math.sin(a) * 0.98, TOP + 1.11, c[2] + Math.cos(a) * 0.98], 0, deg(a), 0, 0.7);
    }
    if (n < 21) {
      const i = n - 9;
      const tier = i % 2;
      const a = (Math.floor(i / 2) / 6) * Math.PI * 2 + tier * 0.5 + step * Math.PI * 2 * (tier ? -1 : 1);
      return unit([c[0] + Math.sin(a) * 0.3, TOP + 0.24 + tier * 0.24, c[2] + Math.cos(a) * 0.3], 0, deg(a), 0, 0.7);
    }
    const i = n - 21;
    return unit([c[0] + (i % 2 ? 0.12 : -0.12), TOP + 0.24 + Math.sin(step * Math.PI * 2 + i) * 0.03, c[2] + 0.95 + Math.floor(i / 2) * 0.17], 0, i * 41, 0, 0.7);
  };
  k.moving["tools:sandbox"] = { frames: 24, reach: 1 };

  k.formations["tools:omega"] = (n, step) => {
    const c = BENCH.omega;
    const inner = n >= 15;
    const r = inner ? 0.72 : 1.12;
    const a = ((inner ? n - 15 : n) / (inner ? 12 : 15)) * Math.PI * 2 + step * Math.PI * 2 * (inner ? -1 : 1);
    return unit([c[0] - 0.08 + Math.sin(a) * r, TOP + 1.6 + Math.cos(a) * r, c[2] + 1.3], deg(a), 0, 0, 0.85);
  };
  k.moving["tools:omega"] = { frames: 24, reach: 1 };

  const RINGS = [3, 6, 8, 10];
  k.formations["tools:graph"] = (n, step) => {
    const c = BENCH.think;
    const t = n < 3 ? 0 : n < 9 ? 1 : n < 17 ? 2 : 3;
    const a = ((n - must([0, 3, 9, 17][t], "ring start")) / must(RINGS[t], "ring size")) * Math.PI * 2 + t * 0.5 + step * Math.PI * 2 * (t % 2 ? -1 : 1);
    const r = 0.25 + t * 0.35;
    const y = TOP + 4.05 - t * 0.3 + Math.sin((step * 2 - t * 0.2) * Math.PI * 2) * 0.08;
    return unit([c[0] + Math.sin(a) * r, y, c[2] + Math.cos(a) * r], 0, deg(a), 0, 0.8);
  };
  k.moving["tools:graph"] = { frames: 24, reach: 1 };

  k.formations["tools:toolkit"] = (n, step) => {
    const c = BENCH.toolkit;
    const band = n % 3;
    const a = (Math.floor(n / 3) / 9) * Math.PI * 2 + band * 0.35 + step * Math.PI * 2 * (band === 1 ? -1 : 1);
    const r = 1.25 - band * 0.27;
    return unit([c[0] + Math.sin(a) * r, TOP + 1.7 + band * 0.18 + Math.sin(a * 3) * 0.04, c[2] + Math.cos(a) * r], 20, deg(a), 0, 0.82);
  };
  k.moving["tools:toolkit"] = { frames: 24, reach: 1 };

  // Cubes file down the runway toward the gate, three abreast in nine rows.
  k.formations["tools:actions"] = (n, step) => {
    const c = BENCH.actions;
    const lane = (n % 3) - 1;
    const row = Math.floor(n / 3);
    return unit([c[0] + lane * 0.3, TOP + 0.24 + Math.sin(step * Math.PI * 2 + n) * 0.03, c[2] + 1.35 - row * 0.34], 0, lane * 12, 0, 0.8);
  };
  k.moving["tools:actions"] = { frames: 24, reach: 1 };

  k.formations["tools:core"] = (n, step) => {
    const c = BENCH.core;
    const band = n % 3;
    const a = (Math.floor(n / 3) / 9) * Math.PI * 2 + band * 0.35 + step * Math.PI * 2 * (band === 1 ? -1 : 1);
    const r = 1.25 - band * 0.27;
    return unit([c[0] + Math.sin(a) * r, TOP + 1.5 + band * 0.18 + Math.sin(a * 3) * 0.04, c[2] + Math.cos(a) * r], 20, deg(a), 0, 0.82);
  };
  k.moving["tools:core"] = { frames: 24, reach: 1 };

  k.formations["tools:ring"] = (n, step) => {
    const a = (n / 27) * Math.PI * 2 + step * Math.PI;
    return unit([Math.sin(a) * (reach + 0.2), 1.1 + Math.sin(a * 3 + step * Math.PI * 4) * 0.3, Math.cos(a) * (reach + 0.2)], 34, deg(a), 17);
  };
  k.moving["tools:ring"] = { frames: 24, reach: 1 };

  k.idle.push(
    () => animate(orbit, { rotateY: 360, duration: 7000, ease: "linear", loop: true }),
    () => animate(turn, { rotateY: 360, duration: 14000, ease: "linear", loop: true }),
    () => animate(lens, { rotateY: 360, duration: 12000, ease: "linear", loop: true }),
    () => halos.forEach((h, n) => animate(h, { rotateY: n ? -360 : 360, duration: 9000 + n * 4000, ease: "linear", loop: true })),
    () => animate(crystal, { rotateY: 360, duration: 10000, ease: "linear", loop: true }),
    () => animate(slabs.map((s) => s.position), { x: (_: unknown, i = 0) => [bx - 0.04 * (i % 2 ? 1 : -1), bx + 0.04 * (i % 2 ? 1 : -1)], duration: 2600, ease: "inOut(2)", loop: true, alternate: true }),
    () => animate(seal, { rotateY: 360, duration: 9000, ease: "linear", loop: true }),
    () => animate(kitRing, { rotateY: 360, duration: 11000, ease: "linear", loop: true }),
    () => animate(gateSeal, { rotateY: 360, duration: 9000, ease: "linear", loop: true }),
    () => animate(coreRing, { rotateY: 360, duration: 13000, ease: "linear", loop: true }),
  );

  return k.finish();
}
