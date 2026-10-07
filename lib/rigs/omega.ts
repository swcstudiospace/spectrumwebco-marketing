import { animate } from "animejs";
import { CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Group, Mesh, Shape, TorusGeometry, Vector3 } from "three";
import { ink } from "@/lib/engine/palette";
import { createKit, deg, frac, noise, path, rad, tilt, unit, type Kit, type Rig, type UnitIdle, type Vec } from "@/lib/rigs/kit";
import { OMEGA } from "@/lib/rigs/states/omega";
import type { RigState } from "@/lib/rigs/types";

const DECK = OMEGA.deck;
const AZ = OMEGA.archZ;
const EX = OMEGA.engineX;
const PED = DECK + 0.34;
const R = 1.75;
const HALF = 0.19;
const DEPTH = 0.21;
const RE = 0.38;
const END = rad(-54);
const FOOT_Y = PED + HALF;
const HC = FOOT_Y + RE - (R + RE) * Math.sin(END);
const ELBOW_X = (R + RE) * Math.cos(END);
const SPIN_Y = 1.72;
const LANE = 0.36;
const CHIP: UnitIdle = { spin: 0, tilt: 5, sway: 0, hover: 0.04 };

function outline(reach: number): Vec[] {
  const pts: Vec[] = [];
  const elbow = (phi: number, side: number): Vec => [side * (ELBOW_X + RE * Math.cos(rad(phi))), FOOT_Y + RE + RE * Math.sin(rad(phi)), 0];
  for (let i = 0; i <= 4; i++) pts.push([-reach + ((reach - ELBOW_X) * i) / 4, FOOT_Y, 0]);
  for (let i = 1; i <= 10; i++) pts.push(elbow(270 - 14.4 * i, -1));
  for (let i = 1; i < 48; i++) {
    const a = rad(234 - 6 * i);
    pts.push([R * Math.cos(a), HC + R * Math.sin(a), 0]);
  }
  for (let i = 0; i <= 10; i++) pts.push(elbow(126 + 14.4 * i, 1));
  for (let i = 1; i <= 4; i++) pts.push([ELBOW_X + ((reach - ELBOW_X) * i) / 4, FOOT_Y, 0]);
  return pts;
}

function rect(x0: number, x1: number, y0: number, y1: number) {
  const s = new Shape();
  s.moveTo(x0, y0);
  s.lineTo(x1, y0);
  s.lineTo(x1, y1);
  s.lineTo(x0, y1);
  s.lineTo(x0, y0);
  return s;
}

function slab(w: number, d: number, r: number, h: number) {
  const s = new Shape();
  const x = -w / 2;
  const y = -d / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r);
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d);
  s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return new ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2);
}

function foot(side: number) {
  const s = new Shape();
  s.moveTo(side * 0.5, DECK);
  s.lineTo(side * 3.42, DECK);
  s.lineTo(side * 3.24, PED);
  s.lineTo(side * 1.02, PED);
  s.quadraticCurveTo(side * 0.94, DECK + 0.03, side * 0.5, DECK);
  const g = new ExtrudeGeometry(s, { depth: 1.3, bevelEnabled: false, curveSegments: 6 });
  g.translate(0, 0, -0.65);
  return g;
}

function engine(k: Kit, name: "runtime" | "harness", side: number) {
  const { m } = k;
  const e = k.part(name, { x: side * EX, z: AZ });
  e.add(k.cyl(0.66, 0.72, 0.16, 16, m.panel, [0, PED + 0.08, 0]));
  e.add(k.cyl(0.5, 0.5, 1.5, 16, m.body, [0, PED + 0.91, 0]));
  for (const y of [1.18, 2.26]) e.add(k.cyl(0.52, 0.52, 0.05, 16, m.violet, [0, y, 0]));
  e.add(k.cyl(0.34, 0.5, 0.2, 16, m.panel, [0, PED + 1.76, 0]));
  e.add(k.cyl(0.36, 0.36, 0.04, 16, m.violet, [0, PED + 1.88, 0]));
  const holder = new Group();
  holder.position.y = SPIN_Y;
  e.add(holder);
  const spin = k.spinner(name, new Group());
  holder.add(spin);
  if (name === "runtime") {
    spin.add(k.torus(0.82, 0.04, m.metal));
    for (let n = 0; n < 10; n++) {
      const pivot = new Group();
      pivot.rotation.y = (n / 10) * Math.PI * 2;
      const vane = k.box(0.3, 0.04, 0.16, n % 2 ? m.deep : m.violet, [0.66, 0, 0]);
      vane.rotation.x = 0.55;
      pivot.add(vane);
      spin.add(pivot);
    }
  } else {
    for (const y of [-0.5, 0.5]) spin.add(k.torus(0.74, 0.03, m.metal, [0, y, 0]));
    for (let n = 0; n < 6; n++) {
      const a = (n / 6) * Math.PI * 2;
      const strap = k.box(0.08, 1.04, 0.1, m.panel, [Math.sin(a) * 0.74, 0, Math.cos(a) * 0.74]);
      strap.rotation.y = a;
      spin.add(strap);
      if (n % 2 === 0) {
        const buckle = k.box(0.18, 0.16, 0.14, m.violet, [Math.sin(a) * 0.77, 0, Math.cos(a) * 0.77]);
        buckle.rotation.y = a;
        spin.add(buckle);
      }
    }
  }
  const top = PED + 1.9;
  const crest = new Group();
  crest.position.y = top;
  e.add(crest);
  if (name === "runtime") {
    const wings = [-1, 1].map((s) => {
      const w = new Group();
      w.position.x = s * 0.1;
      crest.add(w);
      const blade = k.box(0.46, 0.04, 0.18, m.violet, [s * 0.24, 0.02, 0]);
      w.add(blade);
      w.add(k.box(0.3, 0.035, 0.14, m.panel, [s * 0.2, 0.1, 0]));
      w.rotation.z = s * 0.42;
      return w;
    });
    k.gem(crest, [0, 0.2, 0], 0.1, 1.5);
    k.idle.push(() => wings.forEach((w, n) => animate(w, { rotateZ: n ? [24, 34] : [-24, -34], duration: 2600, ease: "inOut(2)", loop: true, alternate: true })));
  } else {
    crest.add(k.box(0.62, 0.08, 0.12, m.violet, [0, 0.42, 0]));
    crest.add(k.box(0.08, 0.36, 0.1, m.violet, [-0.16, 0.2, 0]));
    const leg = k.box(0.08, 0.36, 0.1, m.violet, [0.17, 0.2, 0]);
    leg.rotation.z = 0.16;
    crest.add(leg);
  }
  const scanMat = k.glowMaterial(ink.neon, 0);
  const scan = new Mesh(new TorusGeometry(0.54, 0.012, 6, 40), scanMat);
  scan.rotation.x = Math.PI / 2;
  e.add(scan);
  k.idle.push(() => {
    animate(scan, { y: [PED + 0.25, PED + 1.62], duration: 2800 + side * 300, ease: "inOut(1.5)", loop: true });
    animate(scanMat, { opacity: [0.75, 0], duration: 2800 + side * 300, ease: "in(2)", loop: true });
  });
  k.anchor(name, e, [0, top + 0.95, 0]);
}

export function buildOmegaRig(): Rig {
  const k = createKit({ floor: 4.4, unitGeometry: new CylinderGeometry(0.17, 0.17, 0.07, 6).rotateX(Math.PI / 2), unitIdle: CHIP });
  const { m } = k;

  const desk = k.part("desk");
  desk.add(k.solid(slab(7.0, 5.0, 0.8, 0.3), m.body, [0, 0, 0.35]));
  desk.add(k.solid(slab(7.06, 5.06, 0.82, 0.04), m.violet, [0, 0.3, 0.35]));
  desk.add(k.solid(slab(6.8, 4.8, 0.7, 0.12), m.panel, [0, 0.34, 0.35]));
  desk.add(k.box(1.3, 0.02, 1.3, m.deep, [0, DECK + 0.01, AZ]));
  for (const z of [-1.8, -1.95]) desk.add(k.box(5.6, 0.025, 0.05, m.metal, [0, DECK + 0.012, z]));
  k.ripple(desk, [0, DECK + 0.03, AZ], 0.42, 3, 2800);

  const arch = k.part("arch", { z: AZ });
  for (const side of [-1, 1]) {
    arch.add(k.solid(foot(side), m.body));
    arch.add(k.box(2.1, 0.045, 0.02, m.violet, [side * 2.17, PED - 0.07, 0.66]));
    arch.add(k.box(2.0, 0.025, 0.7, m.deep, [side * 2.15, PED + 0.012, 0]));
  }
  const curve = new CatmullRomCurve3(outline(2.45).map((p) => new Vector3(p[0], p[1], p[2])));
  arch.add(k.solid(new ExtrudeGeometry(rect(-DEPTH, DEPTH, -HALF, HALF), { steps: 240, bevelEnabled: false, extrudePath: curve }), m.body, undefined, 30));
  const rails = new ExtrudeGeometry([rect(-DEPTH - 0.025, -DEPTH + 0.004, -0.05, 0.05), rect(DEPTH - 0.004, DEPTH + 0.025, -0.05, 0.05)], {
    steps: 240,
    bevelEnabled: false,
    extrudePath: curve,
  });
  arch.add(new Mesh(rails, m.violet));
  [90, 54, 126, 18, 162, -18, 198].forEach((d, n) => {
    const a = rad(d);
    const clamp = n === 0 ? k.box(0.36, 0.56, 0.58, m.violet) : k.box(0.2, 0.5, 0.52, n % 2 ? m.panel : m.deep);
    clamp.position.set(R * Math.cos(a), HC + R * Math.sin(a), 0);
    clamp.rotation.z = a - Math.PI / 2;
    arch.add(clamp);
  });
  arch.add(k.cyl(0.14, 0.22, 0.12, 8, m.panel, [0, HC + R + 0.34, 0]));
  const crystal = k.beacon(arch, [0, HC + R + 0.7, 0], 0.2, 1.6, 9);
  const iris = new Group();
  iris.position.set(0, HC, 0);
  iris.rotation.x = Math.PI / 2;
  arch.add(iris);
  const aperture = k.spinner("aperture", new Group());
  iris.add(aperture);
  aperture.add(k.torus(1.24, 0.028, m.metal), k.torus(0.96, 0.014, m.violet));
  for (let t = 0; t < 6; t++) {
    const a = (t / 6) * Math.PI * 2;
    const tick = k.box(0.07, 0.05, 0.26, t % 2 ? m.metal : m.violet, [Math.sin(a) * 1.1, 0, Math.cos(a) * 1.1]);
    tick.rotation.y = a;
    aperture.add(tick);
  }
  k.anchor("arch", arch, [0, HC + R + 1.2, 0]);

  engine(k, "runtime", -1);
  engine(k, "harness", 1);

  const bays = k.part("bays");
  const stripes = [m.violet, m.metal, m.deep];
  OMEGA.bayX.forEach((x) => {
    bays.add(k.box(1.26, 0.08, 0.9, m.deep, [x, DECK + 0.04, OMEGA.bayZ]));
    for (const s of [-1, 1]) bays.add(k.box(0.08, 0.3, 0.9, m.panel, [x + s * 0.6, DECK + 0.15, OMEGA.bayZ]));
    bays.add(k.box(1.26, 0.46, 0.16, m.body, [x, DECK + 0.23, OMEGA.bayZ - 0.53]));
    bays.add(k.box(0.9, 0.05, 0.02, m.violet, [x, DECK + 0.36, OMEGA.bayZ - 0.44]));
    k.rod(bays, [x, DECK + 0.05, OMEGA.bayZ - 0.61], [x * 0.92, DECK + 0.05, x ? AZ + 0.64 : AZ + 0.4], 0.06, m.metal);
  });
  OMEGA.carts.forEach((name, i) => {
    const cart = k.part(name, { x: OMEGA.bayX[i], y: OMEGA.cartY, z: OMEGA.bayZ });
    k.cartridge(cart, [0, 0, 0], stripes[i]);
    k.anchor(name, cart, [0, 1.02, 0]);
  });

  const con = k.part("console", { z: OMEGA.consoleZ });
  con.add(k.box(1.3, 0.32, 0.42, m.body, [0, DECK + 0.16, 0]));
  con.add(k.box(1.32, 0.04, 0.44, m.violet, [0, DECK + 0.28, 0]));
  const keys = new Group();
  keys.position.set(0, DECK + 0.4, 0);
  keys.rotation.x = 0.22;
  con.add(keys);
  keys.add(k.box(1.5, 0.06, 0.6, m.panel));
  for (let r = 0; r < 3; r++) keys.add(k.box(1.2 - r * 0.14, 0.02, 0.09, m.deep, [-r * 0.07, 0.04, -0.17 + r * 0.15]));
  keys.add(k.box(0.26, 0.02, 0.09, m.violet, [0.5, 0.04, 0.13]));

  const seat = k.part("seat", { z: OMEGA.seatZ });
  seat.add(k.cyl(0.36, 0.42, 0.06, 16, m.deep, [0, DECK + 0.03, 0]));
  seat.add(k.cyl(0.07, 0.07, 0.42, 10, m.metal, [0, DECK + 0.27, 0]));
  seat.add(k.box(0.8, 0.12, 0.7, m.body, [0, DECK + 0.54, 0]));
  seat.add(k.box(0.7, 0.05, 0.6, m.violet, [0, DECK + 0.62, -0.02]));
  for (const s of [-1, 1]) seat.add(k.box(0.08, 0.06, 0.56, m.panel, [s * 0.44, DECK + 0.84, -0.04]));
  const back = new Group();
  back.position.set(0, DECK + 0.6, 0.33);
  back.rotation.x = 0.16;
  seat.add(back);
  back.add(k.box(0.8, 0.86, 0.1, m.body, [0, 0.45, 0]));
  back.add(k.box(0.5, 0.06, 0.02, m.violet, [0, 0.66, 0.06]));
  k.anchor("seat", seat, [0, DECK + 1.75, 0.35]);

  k.units();

  const glyph = path(outline(1.95));
  const lane = path(outline(EX));
  const onArch = (t: number, dz: number, s: RigState): Vec => {
    const p = glyph(t);
    return [p[0], p[1] + (s.parts?.arch?.y ?? 0), AZ + dz];
  };
  const cartAt = (i: number, s: RigState): Vec => {
    const pose = s.parts?.[OMEGA.carts[i]];
    return [pose?.x ?? OMEGA.bayX[i], pose?.y ?? OMEGA.cartY, pose?.z ?? OMEGA.bayZ];
  };
  const stack = (n: number, s: RigState): Vec => {
    const c = cartAt(Math.floor(n / 9), s);
    return [c[0], c[1] + 0.25 + (n % 9) * 0.08, c[2]];
  };

  k.formations["omega:halo"] = (n, step) => {
    const a = (n / 27) * Math.PI * 2 + step * Math.PI;
    const p = tilt([Math.sin(a) * 3.25, Math.sin(a * 3) * 0.12, Math.cos(a) * 2.85], 10);
    return unit([p[0], 3.55 + p[1], AZ + p[2]], 0, deg(a), 0);
  };
  k.moving["omega:halo"] = { frames: 10, reach: 1 };

  k.formations["omega:glyph"] = (n, step, s) => {
    const t = (n + 0.5) / 27;
    const wave = Math.max(0, 1 - Math.abs(frac(t - step + 0.5) - 0.5) * 7);
    return unit(onArch(t, 0.34 + wave * 0.32, s), 0, wave * 40, 0);
  };
  k.moving["omega:glyph"] = { frames: 8, reach: 1 };

  k.formations["omega:conduit"] = (n, step) => {
    const u = frac(Math.floor(n / 3) / 9 + (n % 3) * 0.012 + step * 0.5);
    const front = u < 0.5;
    const p = lane(front ? u * 2 : 2 - u * 2);
    return unit([p[0], p[1], AZ + (front ? LANE : -LANE)], 0, 0, 0);
  };
  k.moving["omega:conduit"] = { frames: 16, reach: 1 };

  k.formations["omega:load"] = (n, step, s) => {
    const j = n % 9;
    const to = stack(n, s);
    const t = Math.min(1, Math.max(0, (step * 0.62 + 0.4 - j * 0.07) / 0.24));
    const e = t * t * (3 - 2 * t);
    const lift = (1 - e) * (0.95 + noise(n, 3) * 0.12);
    return unit([to[0], to[1] + lift, to[2] - (1 - e) * 0.18], -90 + (1 - e) * 90, (1 - e) * (noise(n, 5) - 0.5) * 40, 0);
  };
  k.moving["omega:load"] = { frames: 10, reach: 1 };

  const loop = new CatmullRomCurve3(
    [
      [0, 1.22, OMEGA.consoleZ - 0.05],
      [0, 2.15, 1.0],
      [0, HC, AZ],
      [0, HC + 0.2, -1.85],
      [0, 2.25, -2.45],
      [0, 1.25, -1.85],
      [0, 1.08, AZ],
      [0, 1.24, 0.7],
    ].map((p) => new Vector3(p[0], p[1], p[2])),
    true,
  );
  const run = path(loop.getSpacedPoints(72).map((p) => [p.x, p.y, p.z] as Vec));
  k.formations["omega:task"] = (n, step) => {
    const p = run(frac(n / 27 + step * 0.5));
    return unit([p[0] + (n % 2 ? 0.13 : -0.13), p[1], p[2]], 0, 90, 0);
  };
  k.moving["omega:task"] = { frames: 14, reach: 1 };

  k.formations["omega:build"] = (n, step, s) => {
    const t = (n + 0.5) / 27;
    const p = onArch(t, 0.34, s);
    if (n < 19) return unit(p, 0, 0, 0);
    const d = ((n - 18) / 8) * (1 - step * 0.4);
    return unit([p[0] + d * 0.35, p[1] + d * (0.8 + noise(n, 2) * 0.5), p[2] + d * 1.1], d * (noise(n, 4) - 0.5) * 120, d * 70, 0, 1 - d * 0.15);
  };
  k.moving["omega:build"] = { frames: 6, reach: 1 };

  k.formations["omega:hud"] = (n, step) => {
    const panel = Math.floor(n / 9);
    const a = rad((panel - 1) * 50);
    const col = (n % 3) - 1;
    const row = Math.floor((n % 9) / 3) - 1;
    const c: Vec = [Math.sin(a) * 1.58, 2.3 + Math.sin(step * Math.PI * 2 + panel * 2) * 0.05, OMEGA.seatZ - Math.cos(a) * 1.58];
    return unit([c[0] + Math.cos(a) * col * 0.31, c[1] + row * 0.31, c[2] + Math.sin(a) * col * 0.31], -6, -deg(a), 0, 0.8);
  };
  k.moving["omega:hud"] = { frames: 6, reach: 1 };

  k.formations["omega:dock"] = (n, step, s) => {
    const p = stack(n, s);
    return unit([p[0], p[1] + Math.sin(step * Math.PI) * (n % 9) * 0.012, p[2]], -90, 0, 0);
  };
  k.moving["omega:dock"] = { frames: 4, reach: 1 };

  k.formations["omega:stream"] = (n, step) => {
    const u = (Math.floor(n / 3) / 9) * 0.82 + step * 0.18;
    const a = ((n % 3) / 3) * Math.PI * 2 + u * 4.4;
    const r = 0.32 + u * 1.3;
    return unit([Math.sin(a) * r, HC + u * 0.5 + Math.cos(a) * r, AZ - 0.35 + u * 3.3], 0, 0, 0);
  };
  k.moving["omega:stream"] = { frames: 12, reach: 1 };

  k.idle.push(() => animate(crystal, { rotateY: 360, duration: 9000, ease: "linear", loop: true }));

  return k.finish();
}
