import { animate } from "animejs";
import { BoxGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, Mesh, OctahedronGeometry, Shape, type Object3D } from "three";
import { createKit, deg, noise, rad, ring, unit, type Kit, type Rig, type Vec } from "@/lib/rigs/kit";
import { CONSOLE } from "@/lib/rigs/states/console";
import { must } from "@/lib/must";

const BASE = CONSOLE.base;
const DESK = CONSOLE.desk;
const O = CONSOLE.seat;
const MAST = CONSOLE.mast;
const HOLO = CONSOLE.holoY;

function deskSector(r0: number, r1: number, a0: number, a1: number, height: number) {
  const s = new Shape();
  s.absarc(0, 0, r1, rad(a0), rad(a1), false);
  s.absarc(0, 0, r0, rad(a1), rad(a0), true);
  const g = new ExtrudeGeometry(s, { depth: height, bevelEnabled: false, curveSegments: 10 });
  g.rotateX(-Math.PI / 2);
  return g;
}

function around(a: number, r: number, y: number): Vec {
  return [O[0] + Math.cos(rad(a)) * r, y, O[2] - Math.sin(rad(a)) * r];
}

function screenFace(k: Kit, tilt: Object3D, name: string, w: number, h: number) {
  const { m } = k;
  tilt.add(k.box(w, h, 0.08, m.body));
  tilt.add(k.box(w - 0.1, h - 0.1, 0.02, m.deep, [0, 0, 0.045]));
  tilt.add(k.box(w + 0.02, 0.06, 0.1, m.violet, [0, h / 2, 0]));
  const z = 0.062;
  if (name === "screenC") {
    tilt.add(k.box(w - 0.3, 0.05, 0.01, m.metal, [-0.12, h / 2 - 0.14, z]));
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        const x = (c - 1) * 0.44;
        const y = 0.12 - r * 0.33;
        tilt.add(k.box(0.38, 0.26, 0.012, m.panel, [x, y, z]));
        tilt.add(k.box(0.38, 0.05, 0.016, (r + c) % 2 ? m.violet : m.metal, [x, y + 0.105, z + 0.002]));
        tilt.add(k.box(0.22, 0.025, 0.016, m.metal, [x - 0.06, y - 0.03, z + 0.002]));
      }
    }
  }
  if (name === "screenL") {
    for (let r = 0; r < 5; r++) {
      const y = 0.24 - r * 0.12;
      tilt.add(k.box(0.07, 0.07, 0.012, r % 2 ? m.metal : m.violet, [-0.44, y, z]));
      tilt.add(k.box(0.5 - (r % 3) * 0.08, 0.035, 0.012, m.panel, [-0.1 - (r % 3) * 0.04, y, z]));
      if (r !== 2) {
        tilt.add(k.box(0.06, 0.06, 0.014, m.violet, [0.42, y - 0.01, z]));
        tilt.add(k.torus(0.022, 0.008, m.metal, [0.42, y + 0.03, z], false));
      }
    }
  }
  if (name === "screenR") {
    tilt.add(k.box(0.4, 0.27, 0.012, m.panel, [-0.28, 0.1, z]));
    k.rod(tilt, [-0.46, 0.21, z + 0.01], [-0.28, 0.07, z + 0.01], 0.022, m.violet);
    k.rod(tilt, [-0.1, 0.21, z + 0.01], [-0.28, 0.07, z + 0.01], 0.022, m.violet);
    tilt.add(k.box(0.3, 0.13, 0.014, m.panel, [0.28, 0.1, z]));
    for (let r = 0; r < 3; r++) tilt.add(k.box(0.9 - r * 0.18, 0.03, 0.012, m.metal, [-0.08 - r * 0.09, -0.12 - r * 0.08, z]));
  }
}

export function buildConsoleRig(): Rig {
  const k = createKit({ floor: 3.5 });
  const { m } = k;

  const base = k.part("base");
  k.plinth(base, 2.5, 8);

  const desk = k.part("desk");
  const top = k.solid(deskSector(1.35, 2.18, 24, 156, 0.09), m.body, [O[0], DESK - 0.09, O[2]], 24);
  desk.add(top);
  desk.add(k.solid(deskSector(1.31, 1.36, 24, 156, 0.12), m.violet, [O[0], DESK - 0.1, O[2]], 24));
  desk.add(k.solid(deskSector(2.06, 2.14, 24, 156, DESK - BASE - 0.09), m.panel, [O[0], BASE, O[2]], 24));
  const drawerSectors: [number, number][] = [
    [24, 46],
    [134, 156],
  ];
  for (const [a0, a1] of drawerSectors) {
    desk.add(k.solid(deskSector(1.4, 2.06, a0, a1, DESK - BASE - 0.09), m.body, [O[0], BASE, O[2]], 24));
    const mid = (a0 + a1) / 2;
    for (let d = 0; d < 3; d++) {
      const p = around(mid, 1.37, BASE + 0.18 + d * 0.27);
      const drawer = k.box(0.5, 0.2, 0.03, d === 0 ? m.violet : m.panel, p);
      drawer.rotation.y = rad(mid - 90);
      desk.add(drawer);
    }
  }
  const kb = new Group();
  kb.position.set(O[0], DESK + 0.02, O[2] - 1.6);
  kb.rotation.x = rad(6);
  desk.add(kb);
  kb.add(k.box(1.18, 0.05, 0.44, m.panel));
  kb.add(k.box(1.2, 0.02, 0.05, m.violet, [0, 0.02, 0.2]));
  const cap = new BoxGeometry(0.072, 0.03, 0.07);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 12; c++) {
      if (r === 3 && c > 3 && c < 8) continue;
      kb.add(k.solid(cap, (r * 12 + c) % 17 === 5 ? m.violet : m.body, [-0.5 + c * 0.091, 0.04, -0.15 + r * 0.088], 24));
    }
  }
  kb.add(k.box(0.36, 0.03, 0.07, m.body, [0.0, 0.04, 0.114]));
  const pad = around(64, 1.62, DESK + 0.02);
  desk.add(k.box(0.3, 0.02, 0.24, m.panel, pad));

  const dockAt = around(145, 1.72, DESK);
  const dock = new Group();
  dock.position.set(...dockAt);
  dock.rotation.y = rad(145 - 90);
  desk.add(dock);
  dock.add(k.box(0.44, 0.12, 0.3, m.panel, [0, 0.06, 0]));
  dock.add(k.box(0.3, 0.03, 0.06, m.deep, [0, 0.13, 0]));
  k.gem(dock, [0.16, 0.18, 0.1], 0.03, 1);
  const badge = k.part("badge", {}, dock, false);
  badge.add(k.box(0.26, 0.36, 0.04, m.body, [0, 0.3, 0]));
  badge.add(k.box(0.27, 0.07, 0.05, m.violet, [0, 0.43, 0]));
  badge.add(k.box(0.1, 0.1, 0.05, m.metal, [0, 0.27, 0.005]));
  k.anchor("session", dock, [0, 0.95, 0]);

  const screenTilts: Record<string, Object3D> = {};
  CONSOLE.screens.forEach(({ name, a, w, h }) => {
    const p = around(a, CONSOLE.radius, CONSOLE.screenY);
    const screen = k.part(name, { x: p[0], y: p[1], z: p[2], rotateY: a - 90 });
    k.rod(screen, [0, -h / 2, -0.08], [0, DESK - CONSOLE.screenY, -0.08], 0.07, m.metal);
    screen.add(k.box(0.3, 0.03, 0.2, m.panel, [0, DESK - CONSOLE.screenY + 0.015, -0.08]));
    const tilt = new Group();
    tilt.rotation.x = rad(-8);
    screen.add(tilt);
    screenFace(k, tilt, name, w, h);
    screenTilts[name] = tilt;
  });
  k.anchor("guides", must(screenTilts.screenC, "screenC tilt"), [0, 0.72, 0]);
  k.anchor("newsletter", must(screenTilts.screenR, "screenR tilt"), [0, 0.64, 0]);
  const knob = k.part("knob", { x: 0.2, y: 0.1, z: 0.08 }, screenTilts.screenR, false);
  knob.add(k.cyl(0.05, 0.05, 0.04, 16, m.metal).rotateX(Math.PI / 2));
  const optin = k.part("optin", { x: 0.28, y: 0.1, z: 0.07, scale: 0.0001 }, screenTilts.screenR, false);
  optin.add(new Mesh(new BoxGeometry(0.28, 0.1, 0.01), m.crystal));

  const mast = k.part("mast");
  mast.add(k.cyl(0.3, 0.36, 0.14, 12, m.body, [MAST[0], BASE + 0.07, MAST[2]]));
  k.rod(mast, [MAST[0], BASE + 0.1, MAST[2]], [MAST[0], HOLO - 0.3, MAST[2]], 0.09, m.metal);
  mast.add(k.cyl(0.3, 0.16, 0.14, 16, m.body, [MAST[0], HOLO - 0.26, MAST[2]]));
  mast.add(k.torus(0.3, 0.025, m.violet, [MAST[0], HOLO - 0.19, MAST[2]]));
  const crystal = k.beacon(mast, [MAST[0], HOLO - 0.08, MAST[2]], 0.08, 1.4, 7);
  const holo = k.part("holo", { x: MAST[0], y: HOLO, z: MAST[2] });
  const coneMat = k.glowMaterial(undefined, 0.1);
  coneMat.side = DoubleSide;
  const cone = new Mesh(new CylinderGeometry(0.9, 0.22, 1.7, 24, 1, true), coneMat);
  cone.position.y = 0.7;
  holo.add(cone);
  const tree = new Group();
  holo.add(tree);
  const node = new OctahedronGeometry(0.09, 0);
  const small = new OctahedronGeometry(0.07, 0);
  k.rod(tree, [0, 0, 0], [0, 1.45, 0], 0.05, m.violet);
  [0.05, 0.4, 0.75, 1.1, 1.45].forEach((y) => tree.add(k.solid(node, m.crystal, [0, y, 0], 1)));
  const branches = [
    { yaw: 0, y0: 0.05, y1: 0.75, r: 0.58, open: false },
    { yaw: 125, y0: 0.4, y1: 1.1, r: 0.5, open: false },
    { yaw: 240, y0: 0.75, y1: 1.45, r: 0.44, open: true },
  ];
  branches.forEach(({ yaw, y0, y1, r, open }) => {
    const out = (y: number): Vec => [Math.sin(rad(yaw)) * r, y, Math.cos(rad(yaw)) * r];
    const b = out(y0 + 0.2);
    const c = out(y1 - 0.2);
    k.rod(tree, [0, y0, 0], b, 0.032, m.metal);
    k.rod(tree, b, open ? out(y1 + 0.1) : c, 0.032, m.metal);
    if (!open) k.rod(tree, c, [0, y1, 0], 0.032, m.metal);
    [b, out((y0 + y1) / 2), open ? out(y1 + 0.1) : c].forEach((p) => tree.add(k.solid(small, m.violet, p, 1)));
  });
  tree.add(k.torus(0.62, 0.012, m.violet, [0, -0.05, 0]));
  k.anchor("studio", holo, [0, 1.85, 0]);
  k.anchor("repos", holo, [0, 1.85, 0]);
  k.anchor("console", holo, [0, 1.85, 0]);

  const chair = k.part("chair", { x: 0.3, z: 1.5, rotateY: -15 });
  for (let l = 0; l < 5; l++) {
    const a = (l / 5) * Math.PI * 2;
    k.rod(chair, [0, BASE + 0.12, 0], [Math.sin(a) * 0.34, BASE + 0.05, Math.cos(a) * 0.34], 0.04, m.metal);
  }
  chair.add(k.cyl(0.045, 0.045, 0.46, 8, m.metal, [0, BASE + 0.35, 0]));
  chair.add(k.box(0.56, 0.1, 0.52, m.panel, [0, BASE + 0.62, 0]));
  chair.add(k.box(0.5, 0.04, 0.46, m.violet, [0, BASE + 0.69, 0]));
  chair.add(k.box(0.52, 0.6, 0.08, m.body, [0, BASE + 1.02, 0.27]));
  chair.add(k.box(0.54, 0.06, 0.1, m.violet, [0, BASE + 1.3, 0.27]));
  for (const x of [-0.3, 0.3]) chair.add(k.box(0.05, 0.05, 0.36, m.metal, [x, BASE + 0.86, 0.02]));

  k.units();

  k.formations["console:orbit"] = ring(3.3, 1.05, 0.14);
  k.moving["console:orbit"] = { frames: 6, reach: 0.4 };
  const centre = around(90, CONSOLE.radius, CONSOLE.screenY);
  k.formations["console:grid"] = (n, step) => {
    const col = n % 9;
    const row = Math.floor(n / 9);
    const pop = Math.max(0, Math.sin(step * Math.PI * 2 - col * 0.6 + row * 1.1));
    const y = (1 - row) * 0.27;
    const lift = 0.2 + pop * 0.32;
    return unit([centre[0] + (col - 4) * 0.165, centre[1] + y * Math.cos(rad(8)), centre[2] + lift - y * Math.sin(rad(8))], -8, 0, 0, 0.5);
  };
  k.moving["console:grid"] = { frames: 8, reach: 1 };
  k.formations["console:tree"] = (n, step) => {
    const a = n * 0.9 + step * Math.PI * 2;
    const r = 1.05 + (n % 3) * 0.14;
    return unit([MAST[0] + Math.sin(a) * r, HOLO + 0.1 + (n / 27) * 2.2, MAST[2] + Math.cos(a) * r], 0, deg(a), 0, 0.55);
  };
  k.moving["console:tree"] = { frames: 8, reach: 0.5 };
  const from = around(48, CONSOLE.radius - 0.1, CONSOLE.screenY + 0.1);
  k.formations["console:send"] = (n, step) => {
    const t = Math.min(1, noise(n, 5) * 0.55 + step * 0.45);
    const lane = ((n % 5) - 2) * 0.35;
    return unit(
      [from[0] + t * 2.5 + lane * 0.3, from[1] + Math.sin(t * Math.PI) * 0.9 + t * 0.9 + lane * 0.5, from[2] - t * 1.5 + lane * 0.3],
      -10,
      40,
      0,
      0.62,
    );
  };
  k.moving["console:send"] = { frames: 8, reach: 1 };
  k.formations["console:standby"] = (n, step) => {
    const a = (n / 27) * Math.PI * 2 + step * 0.8;
    const r = 3.05 + (n % 2) * 0.2;
    return unit([Math.sin(a) * r, 0.32 + (n % 3) * 0.05, Math.cos(a) * r], 0, deg(a), 0, 0.7);
  };
  k.moving["console:standby"] = { frames: 6, reach: 1 };

  k.idle.push(
    () => animate(tree, { rotateY: 360, duration: 14000, ease: "linear", loop: true }),
    () => animate(crystal, { rotateY: -360, duration: 7000, ease: "linear", loop: true }),
    () => animate(cone.scale, { x: [0.94, 1.06], z: [0.94, 1.06], duration: 1400, ease: "inOut(2)", loop: true, alternate: true }),
  );

  return k.finish();
}
