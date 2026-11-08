import { animate } from "animejs";
import { CylinderGeometry, Group, Mesh, OctahedronGeometry } from "three";
import { createKit, frac, ring, unit, type Rig, type Vec } from "@/lib/rigs/kit";
import { must } from "@/lib/must";

const PLATE = 0.62;
const CITIES: [string, number, number][] = [
  ["perth", 115.86, -31.95],
  ["darwin", 130.84, -12.46],
  ["adelaide", 138.6, -34.93],
  ["melbourne", 144.96, -37.81],
  ["hobart", 147.33, -42.88],
  ["canberra", 149.13, -35.28],
  ["brisbane", 153.03, -27.47],
];
const place = (lon: number, lat: number): Vec => [(lon - 151.21) * 0.1 + 0.9, PLATE, -(lat + 33.87) * 0.115 + 0.35];
const SYD: Vec = place(151.21, -33.87);
const LAYER_Y = 2.5;
const BRAIN_Y = 4.7;

export function buildConstellationRig(): Rig {
  const k = createKit({ floor: 4.2 });
  const { m } = k;

  const base = k.part("base");
  k.plinth(base, 3.55, 32, 0.34);
  for (let n = -3; n <= 3; n++) {
    const span = Math.sqrt(Math.max(0, 3.2 * 3.2 - n * n * 0.81));
    base.add(k.box(span * 2, 0.012, 0.012, m.metal, [0, PLATE - 0.03, n * 0.9]));
    base.add(k.box(0.012, 0.012, span * 2, m.metal, [n * 0.9, PLATE - 0.03, 0]));
  }

  const map = k.part("map");
  CITIES.forEach(([name, lon, lat]) => {
    const p = place(lon, lat);
    map.add(k.cyl(0.08, 0.1, 0.24, 8, m.panel, [p[0], PLATE + 0.12, p[2]]));
    map.add(k.cyl(0.11, 0.11, 0.04, 8, m.violet, [p[0], PLATE + 0.25, p[2]]));
    k.gem(map, [p[0], PLATE + 0.4, p[2]], 0.07, 1.3);
    k.rod(map, [SYD[0], PLATE + 0.05, SYD[2]], [p[0], PLATE + 0.05, p[2]], 0.03, m.violet);
    k.anchor(name, map, [p[0], PLATE + 0.62, p[2]]);
  });
  k.ripple(map, [SYD[0], PLATE + 0.04, SYD[2]], 0.9, 3, 3000);

  const core = k.part("core");
  const at = (y: number): Vec => [SYD[0], y, SYD[2]];
  core.add(k.cyl(0.78, 0.9, 0.3, 6, m.panel, at(PLATE + 0.15)));
  core.add(k.cyl(0.74, 0.74, 0.18, 6, m.panel, at(3.4)));
  const shell = new Mesh(new CylinderGeometry(0.66, 0.66, 2.5, 6, 1, true), m.glass);
  shell.position.set(...at(2.05));
  core.add(shell);
  for (let n = 0; n < 6; n++) {
    const a = (n / 6) * Math.PI * 2;
    core.add(k.box(0.07, 2.5, 0.07, m.metal, [SYD[0] + Math.sin(a) * 0.68, 2.05, SYD[2] + Math.cos(a) * 0.68]));
  }
  core.add(k.cyl(0.5, 0.66, 0.24, 8, m.body, at(3.6)));
  core.add(k.cyl(0.14, 0.22, 0.42, 12, m.violet, at(3.93)));
  k.gem(core, at(4.3), 0.1, 1.6);
  const pin = k.beacon(core, at(2.05), 0.34, 1.9);
  k.anchor("sydney", core, at(4.6));

  const chain = k.part("chain", { x: SYD[0], y: LAYER_Y, z: SYD[2], scale: 0.0001 });
  const links = k.spinner("chain", new Group());
  chain.add(links);
  for (let n = 0; n < 10; n++) {
    const a = (n / 10) * Math.PI * 2;
    const block = new Group();
    block.position.set(Math.sin(a) * 1.9, 0, Math.cos(a) * 1.9);
    block.rotation.y = a;
    links.add(block);
    block.add(k.box(0.36, 0.28, 0.36, m.body));
    block.add(k.box(0.37, 0.06, 0.37, n % 3 ? m.violet : m.deep, [0, 0.06, 0]));
    const b = ((n + 0.5) / 10) * Math.PI * 2;
    const link = k.torus(0.13, 0.024, m.metal, [Math.sin(b) * 1.9, 0, Math.cos(b) * 1.9], false);
    link.rotation.y = b;
    links.add(link);
  }
  k.anchor("chain", links, [0, 0.45, 1.9]);

  const neural = k.part("neural", { x: SYD[0], y: BRAIN_Y, z: SYD[2], scale: 0.0001 });
  const brain = new Group();
  neural.add(brain);
  const layers = [3, 4, 3];
  const nodes: Vec[][] = layers.map((count, l) => Array.from({ length: count }, (_, i) => [(l - 1) * 0.7, (i - (count - 1) / 2) * 0.4, 0] as Vec));
  const nodeGeo = new OctahedronGeometry(0.1, 0);
  nodes.flat().forEach((p) => brain.add(k.solid(nodeGeo, m.violet, p, 1)));
  for (let l = 0; l < 2; l++) must(nodes[l], "neural layer").forEach((a) => must(nodes[l + 1], "next neural layer").forEach((b) => k.rod(brain, a, b, 0.014, m.metal)));
  k.anchor("neural", brain, [0, 0.95, 0]);

  const team = k.part("team", { scale: 0.0001 });
  for (let n = 0; n < 6; n++) {
    const a = (n / 6) * Math.PI * 2 + Math.PI / 6;
    const x = SYD[0] + Math.sin(a) * 1.35;
    const z = SYD[2] + Math.cos(a) * 1.35;
    team.add(k.cyl(0.13, 0.16, 0.44, 8, n % 2 ? m.panel : m.body, [x, PLATE + 0.22, z]));
    team.add(k.cyl(0.14, 0.14, 0.04, 8, m.violet, [x, PLATE + 0.46, z]));
    k.gem(team, [x, PLATE + 0.64, z], 0.08, 1.1);
  }
  k.anchor("team", team, [SYD[0] - 1.35, PLATE + 1.1, SYD[2]]);

  const carts = k.part("carts", { scale: 0.0001 });
  for (let q = 0; q < 4; q++) {
    const a = ((q * 90 + 45) * Math.PI) / 180;
    const holder = new Group();
    holder.position.set(Math.sin(a) * 2.75, PLATE + 0.22, Math.cos(a) * 2.75);
    holder.rotation.y = a;
    carts.add(holder);
    k.cartridge(holder, [0, 0, 0], q % 2 ? m.deep : m.violet);
    k.anchor(`bay-${q}`, holder, [0, 0.45, 0]);
  }

  k.units();

  k.formations["constellation:orbit"] = ring(3.9, 2.4);
  k.moving["constellation:orbit"] = { frames: 4, reach: 0.35 };
  k.formations["constellation:national"] = (n, step) => {
    const city = must(CITIES[n % 7], "city");
    const c = place(city[1], city[2]);
    const t = frac(Math.floor(n / 7) / 4 + step);
    const tri = 1 - Math.abs(2 * t - 1);
    return unit([SYD[0] + (c[0] - SYD[0]) * tri, PLATE + 0.3 + Math.sin(Math.PI * tri) * 1.1, SYD[2] + (c[2] - SYD[2]) * tri], 0, n * 30, 0, 0.62);
  };
  k.moving["constellation:national"] = { frames: 10, reach: 0.5 };
  k.formations["constellation:chain"] = (n, step) => {
    const a = (n / 27) * Math.PI * 2 + step * Math.PI;
    const r = 1.9 + (n % 3 === 0 ? 0.5 : n % 3 === 1 ? -0.5 : 0);
    return unit([SYD[0] + Math.sin(a) * r, LAYER_Y + (n % 3 === 2 ? 0.45 : -0.1), SYD[2] + Math.cos(a) * r], 0, (a * 180) / Math.PI, 0, 0.6);
  };
  k.moving["constellation:chain"] = { frames: 8, reach: 0.5 };
  k.formations["constellation:team"] = (n, step) => {
    const pod = n % 6;
    const j = Math.floor(n / 6);
    const a = (pod / 6) * Math.PI * 2 + Math.PI / 6 + step * 0.6;
    return unit([SYD[0] + Math.sin(a) * 1.35, PLATE + 0.95 + j * 0.3, SYD[2] + Math.cos(a) * 1.35], 0, (a * 180) / Math.PI, 0, 0.8);
  };
  k.moving["constellation:team"] = { frames: 6, reach: 0.5 };
  k.formations["constellation:halo"] = ring(3.3, 1.5, 0.1);
  k.moving["constellation:halo"] = { frames: 4, reach: 0.35 };
  k.formations["constellation:beam"] = (n, step) => {
    const t = frac(n / 27 + step);
    const a = t * Math.PI * 6 + n;
    return unit([SYD[0] + Math.sin(a) * 0.36, 4.5 + t * 3.6, SYD[2] + Math.cos(a) * 0.36], 0, (a * 180) / Math.PI, 0, 0.8);
  };
  k.moving["constellation:beam"] = { frames: 8, reach: 0.5 };

  k.idle.push(
    () => animate(pin, { rotateY: 360, duration: 12000, ease: "linear", loop: true }),
    () => animate(brain, { rotateY: 360, duration: 18000, ease: "linear", loop: true }),
  );

  return k.finish();
}
