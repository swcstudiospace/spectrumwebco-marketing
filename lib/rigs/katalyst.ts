import { animate } from "animejs";
import { Group, Mesh, OctahedronGeometry } from "three";
import { createKit, LANDING_BODY, LANDING_ORBIT, rad, unit, type Rig } from "@/lib/rigs/kit";

// Katalyst emerald — the framework's own brand accent (its pages run charcoal + emerald). The kit's
// palette is the site's violet family, so the emerald enters only as lit markers: the core's glow
// and the gems on the exit shelf, the way the actions rig's markers carry their own colours.
const EMERALD = "#34d399";
// The plinth's top surface: k.plinth with height 0.34 returns 0.34 + 0.22.
const DECK = 0.56;
const POOL_A = { r: 1.5, y: DECK + 1.15 };
const POOL_B = { r: 1.32, y: DECK + 1.95 };
const CROWN_Y = DECK + 2.98;
const HALO_Y = DECK + 3.3;
const SHELF_STEPS: { h: number; z: number }[] = [
  { h: 0.22, z: -1.38 },
  { h: 0.52, z: -1.63 },
  { h: 0.82, z: -1.88 },
];

export function buildKatalystRig(): Rig {
  const k = createKit({ floor: 4.4 });
  const { m } = k;

  // The plinth and the intake the queue feeds through.
  const base = k.part("base");
  k.plinth(base, 2.35, 8, 0.34);
  for (let i = 0; i < 12; i++) {
    const a = rad(-135 + i * (270 / 11));
    base.add(k.box(0.1, 0.05, 0.1, m.panel, [Math.sin(a) * 1.62, DECK + 0.025, Math.cos(a) * 1.62]));
  }
  const intake = new Mesh(new OctahedronGeometry(0.09, 0), k.glowMaterial(EMERALD, 0.9));
  base.add(k.box(0.12, 0.76, 0.12, m.body, [-0.55, DECK + 0.38, 2.2]), k.box(0.12, 0.76, 0.12, m.body, [0.55, DECK + 0.38, 2.2]));
  base.add(k.box(1.34, 0.13, 0.16, m.panel, [0, DECK + 0.82, 2.2]));
  intake.position.set(0, DECK + 1.0, 2.2);
  base.add(intake);
  k.anchor("queue", base, [0, DECK + 1.3, 2.2]);

  // The reactor: two body tiers around a glass core tier, a neck, and the crown the beacon rides.
  const tower = k.part("tower");
  tower.add(k.cyl(0.94, 1.06, 0.55, 8, m.body, [0, DECK + 0.275, 0]));
  tower.add(k.cyl(1.0, 1.0, 0.07, 8, m.violet, [0, DECK + 0.585, 0]));
  tower.add(k.cyl(0.8, 0.88, 0.66, 24, m.crystal, [0, DECK + 0.95, 0], 30));
  const coreGlow = new Mesh(new OctahedronGeometry(0.3, 0), k.glowMaterial(EMERALD, 0.55));
  coreGlow.scale.set(1, 1.5, 1);
  coreGlow.position.set(0, DECK + 0.95, 0);
  tower.add(coreGlow);
  tower.add(k.cyl(0.62, 0.72, 0.66, 8, m.body, [0, DECK + 1.61, 0]));
  tower.add(k.cyl(0.46, 0.56, 0.48, 8, m.panel, [0, DECK + 2.18, 0]));
  tower.add(k.cyl(0.58, 0.5, 0.22, 8, m.body, [0, DECK + 2.53, 0]));
  for (const [sx, sz] of [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ] as const)
    k.rod(tower, [sx * 0.4, DECK + 2.62, sz * 0.4], [sx * 0.65, CROWN_Y, sz * 0.65], 0.05, m.metal);
  tower.add(k.cyl(0.05, 0.07, 0.44, 8, m.metal, [0, DECK + 3.1, 0]));
  const crystal = k.beacon(tower, [0, DECK + 3.38, 0], 0.2, 1.7);
  k.anchor("core", tower, [0, DECK + 3.95, 0]);
  k.anchor("pools", tower, [1.66, DECK + 1.55, 0]);

  // The thread-pool rings: two spinners turning against each other around the core.
  const poolRing = (pool: { r: number; y: number }, nodes: number) => {
    const g = new Group();
    g.position.y = pool.y;
    g.add(k.torus(pool.r, 0.045, m.metal, [0, 0, 0]));
    for (let i = 0; i < nodes; i++) {
      const a = (i / nodes) * Math.PI * 2;
      g.add(k.box(0.13, 0.1, 0.13, i % 2 ? m.panel : m.violet, [Math.sin(a) * pool.r, 0, Math.cos(a) * pool.r]));
    }
    tower.add(g);
    return g;
  };
  k.spinner("poolA", poolRing(POOL_A, 6));
  k.spinner("poolB", poolRing(POOL_B, 6));
  const crown = new Group();
  crown.position.y = CROWN_Y;
  crown.add(k.torus(0.92, 0.05, m.metal, [0, 0, 0]));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    crown.add(k.box(0.14, 0.12, 0.14, i % 2 ? m.violet : m.panel, [Math.sin(a) * 0.92, 0, Math.cos(a) * 0.92]));
  }
  tower.add(crown);
  k.spinner("core", crown);

  // The exit shelf at the back: three steps where finished work racks up, its edge lit emerald.
  const shelf = k.part("shelf");
  for (const { h, z } of SHELF_STEPS) shelf.add(k.box(2.6, h, 0.24, m.body, [0, DECK + h / 2, z]));
  shelf.add(k.box(2.6, 0.04, 0.04, m.violet, [0, DECK + 0.24, -1.24]));
  for (let i = 0; i < 6; i++) {
    const gem = new Mesh(new OctahedronGeometry(0.07, 0), k.glowMaterial(EMERALD, 0.9));
    gem.position.set(-1.25 + i * 0.5, DECK + 0.95, -1.88);
    shelf.add(gem);
  }
  k.anchor("shelf", shelf, [0, DECK + 1.3, -1.8]);

  // The halo the cubes rise to, folded away until its chapter.
  const halo = k.part("halo", { scale: 0.0001 });
  halo.add(k.torus(1.85, 0.04, m.metal, [0, HALO_Y, 0]));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    halo.add(k.box(0.11, 0.09, 0.11, i % 2 ? m.panel : m.violet, [Math.sin(a) * 1.85, HALO_Y, Math.cos(a) * 1.85]));
  }
  k.anchor("halo", halo, [0, HALO_Y + 0.35, 0]);

  k.units();

  k.formations["katalyst:orbit"] = (n, step) => {
    const ringA = n < 14;
    const count = ringA ? 14 : 13;
    const i = ringA ? n : n - 14;
    const pool = ringA ? POOL_A : POOL_B;
    const a = (i / count) * Math.PI * 2 + step * Math.PI * 2;
    return unit([Math.sin(a) * pool.r, pool.y + Math.sin(i * 1.7) * 0.05, Math.cos(a) * pool.r], 34, n * 23 + step * 90, 17);
  };
  k.moving["katalyst:orbit"] = LANDING_ORBIT;

  k.formations["katalyst:cycle"] = (n, step) => {
    const p = n / 27 + step;
    const a = p * Math.PI * 2;
    return unit([Math.sin(a) * 1.48, DECK + 1.55 + Math.sin(a) * 0.62, Math.cos(a) * 1.48], 0, p * 360, 0);
  };
  k.moving["katalyst:cycle"] = LANDING_BODY;

  k.formations["katalyst:queue"] = (n, step) => {
    const angle = -135 + (n / 26) * 270 + step * 35;
    const a = rad(angle);
    return unit([Math.sin(a) * 1.62, DECK + 0.12, Math.cos(a) * 1.62], 0, angle, 0);
  };
  k.moving["katalyst:queue"] = LANDING_BODY;

  k.formations["katalyst:lanes"] = (n, step) => {
    if (n < 9) {
      const a = (n / 9) * Math.PI * 2 + step * Math.PI;
      return unit([Math.sin(a) * POOL_A.r, POOL_A.y, Math.cos(a) * POOL_A.r], 34, n * 40 + step * 45, 17);
    }
    if (n < 18) {
      const i = n - 9;
      const a = (i / 9) * Math.PI * 2 - step * Math.PI;
      return unit([Math.sin(a) * POOL_B.r, POOL_B.y, Math.cos(a) * POOL_B.r], 34, i * 40 - step * 45, 17);
    }
    const angle = -120 + (n - 18) * 30;
    const a = rad(angle);
    return unit([Math.sin(a) * 1.62, DECK + 0.12, Math.cos(a) * 1.62], 0, angle, 0);
  };
  k.moving["katalyst:lanes"] = LANDING_BODY;

  k.formations["katalyst:lit"] = (n, step) => {
    const row = Math.floor(n / 9);
    const i = n % 9;
    const s = SHELF_STEPS[row] ?? SHELF_STEPS[0];
    return unit([(i - 4) * 0.29, DECK + s.h + 0.12 + Math.sin(step * Math.PI * 2 + i * 0.6) * 0.02, s.z], 0, ((i % 3) - 1) * 12 + step * 60, 0);
  };
  k.moving["katalyst:lit"] = LANDING_BODY;

  k.formations["katalyst:dock"] = (n, step) => {
    const row = Math.floor(n / 9);
    const i = n % 9;
    return unit([(i - 4) * 0.42, DECK + 0.12 + Math.sin(step * Math.PI * 2 + n * 0.6) * 0.03, [2.02, 1.64, 1.26][row] ?? 1.26], 0, step * 90, 0);
  };
  k.moving["katalyst:dock"] = LANDING_BODY;

  k.formations["katalyst:crown"] = (n, step) => {
    if (n < 18) {
      const a = (n / 18) * Math.PI * 2 + step * Math.PI * 2;
      return unit([Math.sin(a) * 1.85, HALO_Y, Math.cos(a) * 1.85], 34, n * 23 + step * 90, 17);
    }
    const i = n - 18;
    const a = (i / 9) * Math.PI * 2 - step * Math.PI * 2;
    return unit([Math.sin(a) * 0.92, CROWN_Y, Math.cos(a) * 0.92], 34, i * 40 - step * 90, 17);
  };
  k.moving["katalyst:crown"] = LANDING_BODY;

  k.idle.push(
    () => animate(crystal, { rotateY: 360, duration: 12000, ease: "linear", loop: true }),
    () => animate(coreGlow, { rotateY: -360, duration: 16000, ease: "linear", loop: true }),
  );

  return k.finish();
}
