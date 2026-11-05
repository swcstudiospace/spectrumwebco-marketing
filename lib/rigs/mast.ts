import { animate } from "animejs";
import { Group } from "three";
import { must } from "@/lib/must";
import { createKit, noise, path, ring, scatter, unit, yaw, type Rig, type Vec } from "@/lib/rigs/kit";

const FOOT = 0.8;
const NECK = 0.25;
const TOP = 4.4;
const BASE = 0.56;
const DISH_Y = [3.3, 2.55, 3.3, 2.55];
const CARTS: Vec[] = [
  [1.95, 0, 1.95],
  [-1.95, 0, 1.95],
];

const radiusAt = (y: number) => FOOT - ((FOOT - NECK) * (y - BASE)) / (TOP - BASE);

function dishAt(q: number, reach: number): Vec {
  const y = must(DISH_Y[q], "dish height");
  const p = yaw([radiusAt(y) + reach, 0, 0], 45 + q * 90);
  return [p[0], y, p[2]];
}

export function buildMastRig(): Rig {
  const k = createKit({ floor: 3.6 });
  const { m } = k;
  const g = m.ghostSolid;

  const base = k.part("base");
  k.plinth(base, 1.8, 8);

  const tower = k.part("tower");
  const corners: [number, number][] = [
    [1, 1],
    [1, -1],
    [-1, -1],
    [-1, 1],
  ];
  const at = (c: [number, number], y: number): Vec => [c[0] * radiusAt(y), y, c[1] * radiusAt(y)];
  corners.forEach((c) => k.rod(tower, at(c, BASE), at(c, TOP), 0.08, g));
  for (let y = 1.3; y < TOP; y += 0.75) {
    corners.forEach((c, n) => {
      const d = must(corners[(n + 1) % 4], "corner");
      k.rod(tower, at(c, y), at(d, y), 0.045, g);
      k.rod(tower, at(c, y), at(d, Math.min(y + 0.75, TOP)), 0.025, g);
    });
  }
  tower.add(k.cyl(0.46, 0.46, 0.1, 8, g, [0, TOP + 0.05, 0]));
  tower.add(k.cyl(0.14, 0.22, 0.4, 12, g, [0, TOP + 0.3, 0]));
  const crystal = k.beacon(tower, [0, TOP + 0.78, 0], 0.2, 1.7);
  k.ripple(tower, [0, TOP + 0.78, 0], 0.45, 3, 2600);

  const dishes = k.part("dishes");
  for (let q = 0; q < 4; q++) {
    const y = must(DISH_Y[q], "dish height");
    const holder = new Group();
    holder.rotation.y = ((45 + q * 90) * Math.PI) / 180;
    holder.position.y = y;
    dishes.add(holder);
    const r = radiusAt(y);
    holder.add(k.box(0.36, 0.08, 0.08, g, [r + 0.16, 0, 0]));
    const dish = k.cyl(0.48, 0.12, 0.2, 18, g, [r + 0.42, 0, 0]);
    dish.rotation.z = -Math.PI / 2;
    holder.add(dish);
    k.rod(holder, [r + 0.52, 0, 0], [r + 0.92, 0, 0], 0.03, g);
    k.gem(holder, [r + 0.96, 0, 0], 0.06, 1.2);
    k.anchor(`dish-${q}`, holder, [r + 0.5, 0.62, 0]);
  }

  const carts = k.part("carts");
  CARTS.forEach((c, n) => {
    carts.add(k.box(1.3, 0.12, 0.9, m.panel, [c[0], 0.06, c[2]]));
    const cart = k.cartridge(carts, [c[0], 0.36, c[2]], n ? m.deep : m.violet);
    cart.rotation.y = n ? Math.PI / 4 : -Math.PI / 4;
    k.rod(carts, [c[0] * 0.8, 0.14, c[2] * 0.8], [c[0] * 0.36, 0.5, c[2] * 0.36], 0.05, m.metal);
    k.anchor(`cart-${n}`, carts, [c[0], 0.8, c[2]]);
  });

  k.units();

  k.formations["mast:ring"] = ring(3.3, 2.5);
  k.moving["mast:ring"] = { frames: 4, reach: 0.35 };
  k.formations["mast:noise"] = scatter([0, 2.8, 0], [6.2, 4, 5.2], 3.1);
  k.formations["mast:pipeline"] = (n, step) => {
    const y = 0.9 + n * 0.135;
    const a = n * 0.72 + step * Math.PI * 2;
    const r = radiusAt(y) + 0.45;
    return unit([Math.sin(a) * r, y, Math.cos(a) * r], 0, (a * 180) / Math.PI, 0);
  };
  k.moving["mast:pipeline"] = { frames: 8, reach: 0.5 };
  k.formations["mast:beams"] = (n, step) => {
    const q = n % 4;
    const t0 = noise(n, 4) * 0.5;
    const t = t0 + step * 0.5;
    const d = dishAt(q, 0.9 + t * 3.4);
    const side = yaw([0, 0, (noise(n, 6) - 0.5) * 0.6], 45 + q * 90);
    return unit([d[0] + side[0], d[1] + (noise(n, 8) - 0.5) * 0.5 + t * 0.4, d[2] + side[2]], 20, 45 + q * 90, 10);
  };
  k.moving["mast:beams"] = { frames: 6, reach: 1 };
  const routes = CARTS.map((c) => path([[c[0], 0.75, c[2]], [c[0] * 0.36, 0.7, c[2] * 0.36], [0, 1.1, 0], [0, TOP - 0.3, 0]]));
  k.formations["mast:fromCarts"] = (n, step) => {
    const t = (n / 27) * 0.55 + step * 0.45;
    const p = must(routes[n % 2], "cart route")(t);
    return unit(p, 0, n * 20 + t * 180, 0, 0.8);
  };
  k.moving["mast:fromCarts"] = { frames: 8, reach: 1 };
  k.formations["mast:parked"] = (n) =>
    unit([((n % 3) - 1) * 0.35, BASE + 0.16 + Math.floor(n / 9) * 0.32, 1.3 + ((Math.floor(n / 3) % 3) - 1) * 0.35], 0, 0, 0);

  k.idle.push(() => animate(crystal, { rotateY: 360, duration: 14000, ease: "linear", loop: true }));

  return k.finish();
}
