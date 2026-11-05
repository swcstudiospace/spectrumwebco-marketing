import { animate } from "animejs";
import { Group, type Object3D } from "three";
import { must } from "@/lib/must";
import { createKit, noise, tilt, unit, yaw, type Rig, type Vec } from "@/lib/rigs/kit";
import type { RigState } from "@/lib/rigs/types";

export const AXLE = 2.45;
const RACKS: Vec[] = [
  [-2.25, 0, -1.2],
  [2.25, 0, -1.2],
];

type Aim = { az: number; el: number };

function aimOf(s: RigState): Aim {
  return { az: s.parts?.mount?.rotateY ?? 0, el: s.parts?.dish?.rotateX ?? 40 };
}

function along(aim: Aim, distance: number, side: Vec = [0, 0, 0]): Vec {
  const p = yaw(tilt([side[0], 1.65 + distance, side[2]], aim.el), aim.az);
  return [p[0], p[1] + AXLE, p[2]];
}

export function buildDishRig(): Rig {
  const k = createKit({ floor: 3.8 });
  const { m } = k;

  const base = k.part("base");
  const top = k.plinth(base, 1.9, 8);

  const mount = k.part("mount");
  mount.add(k.cyl(1.0, 1.1, 0.28, 16, m.body, [0, top + 0.14, 0]));
  mount.add(k.cyl(1.02, 1.02, 0.05, 16, m.violet, [0, top + 0.3, 0]));
  mount.add(k.box(0.22, AXLE - top - 0.1, 0.36, m.panel, [-1.02, (AXLE + top + 0.3) / 2, 0]));
  mount.add(k.box(0.22, AXLE - top - 0.1, 0.36, m.panel, [1.02, (AXLE + top + 0.3) / 2, 0]));
  const axle = k.cyl(0.08, 0.08, 2.3, 12, m.metal, [0, AXLE, 0]);
  axle.rotation.z = Math.PI / 2;
  mount.add(axle);

  const dish = k.part("dish", { y: AXLE, rotateX: 40 }, mount, false);
  dish.add(k.cyl(1.55, 0.42, 0.42, 32, m.body, [0, 0.26, 0]));
  dish.add(k.cyl(1.44, 1.44, 0.03, 32, m.panel, [0, 0.48, 0]));
  [0.55, 0.95, 1.35].forEach((r, n) => dish.add(k.torus(r, 0.018, n === 2 ? m.violet : m.metal, [0, 0.5, 0])));
  dish.add(k.box(0.5, 0.36, 0.5, m.deep, [0, -0.1, 0]));
  for (let s = 0; s < 3; s++) {
    const a = (s / 3) * Math.PI * 2;
    k.rod(dish, [Math.sin(a) * 1.3, 0.5, Math.cos(a) * 1.3], [0, 1.45, 0], 0.035, m.metal);
  }
  dish.add(k.cyl(0.08, 0.15, 0.3, 12, m.violet, [0, 1.42, 0]));
  const crystal = k.beacon(dish, [0, 1.68, 0], 0.16, 1.5, 6);
  k.anchor("dish", dish, [0, 2.1, 0]);

  const racks = k.part("racks");
  const leds: Object3D[] = [];
  RACKS.forEach((r, n) => {
    const g = new Group();
    g.position.set(...r);
    g.rotation.y = n ? -0.5 : 0.5;
    racks.add(g);
    g.add(k.box(0.78, 2.0, 0.62, m.body, [0, 1.0, 0]));
    g.add(k.box(0.8, 0.06, 0.64, m.violet, [0, 2.02, 0]));
    for (let s = 0; s < 7; s++) {
      g.add(k.box(0.66, 0.16, 0.02, m.panel, [0, 0.35 + s * 0.24, 0.32]));
      const led = k.gem(g, [0.24, 0.35 + s * 0.24, 0.34], 0.025, 1);
      leds.push(led);
    }
    k.anchor(n ? "archive" : "inbox", g, [0, 2.4, 0]);
  });

  k.units();

  k.formations["dish:incoming"] = (n, step, s) => {
    const aim = aimOf(s);
    const t = Math.min(1, noise(n, 3) * 0.6 + step * 0.5);
    const spread = (1 - t) * 1.2 + 0.1;
    const a = n * 2.4;
    return unit(along(aim, (1 - t) * 2.6 + 0.2, [Math.sin(a) * spread, 0, Math.cos(a) * spread]), n * 20, n * 30 + t * 120, 0, 0.8);
  };
  k.moving["dish:incoming"] = { frames: 8, reach: 1 };
  k.formations["dish:queue"] = (n) => {
    const r = must(RACKS[n % 2], "rack");
    const i = Math.floor(n / 2);
    const p = yaw([((i % 2) - 0.5) * 0.3, 0.44 + Math.floor(i / 2) * 0.24, 0.5], n % 2 ? -28.6 : 28.6);
    return unit([r[0] + p[0], p[1], r[2] + p[2]], 0, n % 2 ? -28.6 : 28.6, 0, 0.62);
  };
  k.formations["dish:beam"] = (n, step, s) => {
    const aim = aimOf(s);
    const t = noise(n, 5) * 0.5 + step * 0.5;
    const a = n * 2.4;
    const spread = 0.15 + t * 0.9;
    return unit(along(aim, 0.3 + t * 4.2, [Math.sin(a) * spread, 0, Math.cos(a) * spread]), 30, n * 40, 0, 0.8);
  };
  k.moving["dish:beam"] = { frames: 8, reach: 1 };

  k.idle.push(
    () => animate(crystal, { rotateY: 360, duration: 9000, ease: "linear", loop: true }),
    () => leds.forEach((l, n) => animate(l.scale, { x: [1, 0.2], y: [1, 0.2], z: [1, 0.2], duration: 500 + (n % 4) * 170, loop: true, alternate: true, ease: "inOut(2)" })),
  );

  return k.finish();
}
