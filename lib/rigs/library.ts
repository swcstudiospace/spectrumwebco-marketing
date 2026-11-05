import { animate } from "animejs";
import { BoxGeometry, BufferGeometry, CylinderGeometry, Euler, Group, Matrix4, Mesh, Quaternion, Vector3, type Material } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { must } from "@/lib/must";
import { BODY_MOVE, createKit, noise, ORBIT_MOVE, rad, ring, unit, yaw, type Rig, type Vec } from "@/lib/rigs/kit";
import type { RigState } from "@/lib/rigs/types";

const BASE = 0.56;
const TOP = 4.0;
const CORE_R = 1.22;
const APOTHEM = CORE_R * Math.cos(Math.PI / 8);
const FACE_W = 2 * CORE_R * Math.sin(Math.PI / 8);
const SHELVES = [0.78, 1.42, 2.06, 2.7, 3.34];
const CATALOG: Vec = [2.38, 0, 1.66];
const RAIL_R = 1.64;
const RAIL_Y = 3.92;

function placed(geo: BufferGeometry, at: Vec, yawDeg: number, roll = 0) {
  const q = new Quaternion().setFromEuler(new Euler(0, rad(yawDeg), roll));
  return geo.applyMatrix4(new Matrix4().compose(new Vector3(...at), q, new Vector3(1, 1, 1)));
}

function faceAngle(f: number) {
  return 22.5 + f * 45;
}

function onFace(f: number, x: number, y: number, z: number): Vec {
  return yaw([x, y, z], faceAngle(f));
}

export function buildLibraryRig(): Rig {
  const k = createKit({ floor: 3.9 });
  const { m } = k;

  const base = k.part("base");
  k.plinth(base, 2.3, 8);

  const stacks = k.part("stacks");
  const turn = k.spinner("stacks", new Group());
  const revolve = new Group();
  stacks.add(turn);
  turn.add(revolve);

  const core = k.cyl(CORE_R - 0.02, CORE_R - 0.02, TOP - BASE, 8, m.panel, [0, (TOP + BASE) / 2, 0]);
  revolve.add(core);
  revolve.add(k.cyl(CORE_R + 0.26, CORE_R + 0.3, 0.2, 8, m.body, [0, BASE + 0.1, 0]));

  const boards: BufferGeometry[] = [];
  const uprights: BufferGeometry[] = [];
  const books: BufferGeometry[][] = [[], [], [], []];
  let seed = 0;
  for (let f = 0; f < 8; f++) {
    uprights.push(placed(new BoxGeometry(0.07, TOP - BASE, 0.4), yaw([0, (TOP + BASE) / 2, CORE_R + 0.14], f * 45), f * 45));
    for (const y of SHELVES) {
      boards.push(placed(new BoxGeometry(FACE_W - 0.04, 0.05, 0.36), onFace(f, 0, y, APOTHEM + 0.18), faceAngle(f)));
      let x = -FACE_W / 2 + 0.06;
      while (true) {
        seed++;
        const w = 0.055 + noise(seed, 3) * 0.06;
        if (x + w > FACE_W / 2 - 0.05) break;
        const h = 0.34 + noise(seed, 5) * 0.2;
        const d = 0.22 + noise(seed, 7) * 0.08;
        const lean = noise(seed, 9) > 0.88 ? -0.22 : 0;
        const tone = seed % 9 === 0 ? 0 : seed % 5 === 0 ? 1 : noise(seed, 11) > 0.5 ? 2 : 3;
        must(books[tone], "book tone").push(placed(new BoxGeometry(w, h, d), onFace(f, x + w / 2, y + 0.025 + h / 2, APOTHEM + 0.02 + d / 2), faceAngle(f), lean));
        x += w + (lean ? 0.05 : 0.008);
      }
    }
  }
  const merged = (list: BufferGeometry[], material: Material) => {
    const geo = mergeGeometries(list);
    list.forEach((g) => g.dispose());
    return k.solid(geo, material, undefined, 30);
  };
  revolve.add(merged(boards, m.body), merged(uprights, m.metal));
  const tones = [m.violet, m.deep, m.panel, m.body];
  books.forEach((list, t) => revolve.add(merged(list, must(tones[t], "tone material"))));

  revolve.add(k.cyl(CORE_R + 0.24, CORE_R + 0.14, 0.22, 8, m.body, [0, TOP + 0.11, 0]));
  revolve.add(k.cyl(CORE_R + 0.26, CORE_R + 0.26, 0.05, 8, m.violet, [0, TOP + 0.02, 0]));
  revolve.add(k.cyl(0.52, CORE_R + 0.06, 0.55, 8, m.body, [0, TOP + 0.5, 0]));
  const lantern = new Mesh(new CylinderGeometry(0.42, 0.42, 0.72, 8, 1, true), m.glass);
  lantern.position.y = TOP + 1.13;
  revolve.add(lantern);
  for (let n = 0; n < 8; n++) {
    const a = (n / 8) * Math.PI * 2;
    revolve.add(k.box(0.05, 0.72, 0.05, m.metal, [Math.sin(a) * 0.43, TOP + 1.13, Math.cos(a) * 0.43]));
  }
  revolve.add(k.cyl(0.18, 0.52, 0.22, 8, m.panel, [0, TOP + 1.6, 0]));
  k.gem(revolve, [0, TOP + 1.86, 0], 0.08, 1.6);
  const crystal = k.beacon(revolve, [0, TOP + 1.13, 0], 0.22, 1.6);
  revolve.add(k.torus(RAIL_R, 0.03, m.metal, [0, RAIL_Y, 0]));
  for (let n = 0; n < 8; n++) {
    const a = ((n + 0.5) / 8) * Math.PI * 2;
    k.rod(revolve, [Math.sin(a) * (CORE_R + 0.2), RAIL_Y + 0.12, Math.cos(a) * (CORE_R + 0.2)], [Math.sin(a) * RAIL_R, RAIL_Y, Math.cos(a) * RAIL_R], 0.03, m.metal);
  }
  k.anchor("stacks", stacks, [0, TOP + 2.2, 0]);

  const ladder = k.part("ladder");
  const foot = 2.08;
  for (const side of [-0.2, 0.2]) {
    k.rod(ladder, [side, BASE + 0.04, foot], [side, RAIL_Y + 0.05, RAIL_R + 0.04], 0.05, m.body);
    ladder.add(k.cyl(0.06, 0.06, 0.05, 10, m.deep, [side, BASE + 0.06, foot]).rotateZ(Math.PI / 2));
  }
  for (let r = 1; r <= 9; r++) {
    const t = r / 10;
    const y = BASE + 0.04 + (RAIL_Y - BASE) * t;
    const z = foot + (RAIL_R + 0.04 - foot) * t;
    ladder.add(k.box(0.44, 0.035, 0.05, m.metal, [0, y, z]));
  }
  ladder.add(k.box(0.5, 0.08, 0.08, m.violet, [0, RAIL_Y + 0.06, RAIL_R + 0.06]));

  const catalog = k.part("catalog", { x: CATALOG[0], z: CATALOG[2], rotateY: 55 });
  catalog.add(k.box(1.0, 1.05, 0.56, m.body, [0, 0.525, 0]));
  catalog.add(k.box(1.06, 0.05, 0.62, m.violet, [0, 1.07, 0]));
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      catalog.add(k.box(0.28, 0.2, 0.03, m.panel, [-0.32 + c * 0.32, 0.17 + r * 0.24, 0.29]));
      catalog.add(k.box(0.08, 0.025, 0.03, m.deep, [-0.32 + c * 0.32, 0.2 + r * 0.24, 0.315]));
    }
  }
  k.gem(catalog, [0, 1.24, 0], 0.07, 1.3);
  k.anchor("catalog", catalog, [0, 1.5, 0]);

  const feature = k.part("feature", { y: 2.4, scale: 0.0001 });
  feature.add(k.cyl(0.05, 0.05, 1.08, 10, m.deep));
  for (const side of [-1, 1]) {
    const half = new Group();
    half.rotation.y = rad(-side * 28);
    feature.add(half);
    half.add(k.box(0.8, 1.08, 0.035, m.violet, [side * 0.4, 0, 0]));
    half.add(k.box(0.72, 0.98, 0.07, m.body, [side * 0.38, 0, 0.05]));
    for (let l = 0; l < 6; l++) half.add(k.box(0.48, 0.028, 0.006, m.panel, [side * 0.4, 0.32 - l * 0.13, 0.088]));
  }
  k.gem(feature, [0.1, 0.66, 0.06], 0.05, 1.2);
  k.anchor("latest", feature, [0, 0.95, 0]);

  k.units();

  k.formations["library:orbit"] = ring(3.25, 2.45);
  k.moving["library:orbit"] = { ...ORBIT_MOVE };
  k.formations["library:feature"] = (n, step, s: RigState) => {
    const c = ((s.extra ?? {}) as { feature?: Vec }).feature ?? [0, 2.5, 2.4];
    const a = (n / 27) * Math.PI * 2 + step * Math.PI * 2;
    const r = 1.05 + (n % 3) * 0.14;
    return unit([c[0] + Math.sin(a) * r, c[1] + Math.sin(a * 2 + n) * 0.28, c[2] + Math.cos(a) * r], 0, (a * 180) / Math.PI, 0, 0.72);
  };
  k.moving["library:feature"] = { ...BODY_MOVE };
  k.formations["library:spiral"] = (n, step) => {
    const a = n * 0.75 + step * Math.PI * 2;
    return unit([Math.sin(a) * 2.0, 0.9 + n * 0.13, Math.cos(a) * 2.0], 0, (a * 180) / Math.PI, 0, 0.8);
  };
  k.moving["library:spiral"] = { ...BODY_MOVE };
  const from: Vec = [CATALOG[0], 1.35, CATALOG[2]];
  k.formations["library:index"] = (n, step) => {
    const t = Math.min(1, (n / 27) * 0.6 + step * 0.55);
    const to = yaw([0, must(SHELVES[n % 5], "shelf height") + 0.34, APOTHEM + 0.55], faceAngle(n % 3) + 10);
    const lift = Math.sin(t * Math.PI) * 0.9;
    return unit([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t + lift, from[2] + (to[2] - from[2]) * t], 0, t * 200, 0, 0.72);
  };
  k.moving["library:index"] = { frames: 8, reach: 1 };

  k.idle.push(
    () => animate(revolve, { rotateY: 360, duration: 60000, ease: "linear", loop: true }),
    () => animate(crystal, { rotateY: 360, duration: 12000, ease: "linear", loop: true }),
  );

  return k.finish();
}
