import { animate } from "animejs";
import { BoxGeometry, BufferGeometry, CylinderGeometry, Euler, Group, Matrix4, Mesh, Quaternion, Vector3, type Material, type Object3D } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { must } from "@/lib/must";
import { BODY_MOVE, createKit, deg, frac, noise, ORBIT_MOVE, path, rad, tilt, unit, yaw, type Kit, type Rig, type Vec } from "@/lib/rigs/kit";
import { LIBRARY, type Shape } from "@/lib/rigs/states/library";
import type { RigState } from "@/lib/rigs/types";

const TAU = Math.PI * 2;
const BASE = 0.56;
const LAST = UNIT_COUNT - 1;

// Two revolving drums of shelves stacked like the landing engine's rotor tiers, under a glass reading lantern and a spire.
// The lower drum is wider and slower; the upper one turns the other way, so the stack reads as a mechanism, not a cylinder.
const DRUMS = [
  { r: 1.42, y0: BASE, y1: 2.42, shelves: [0.7, 1.28, 1.86] },
  { r: 1.0, y0: 2.66, y1: 4.06, shelves: [2.8, 3.42] },
] as const;
const LANTERN = { r: 0.55, y0: 4.24, y1: 5.0 };
const BEACON_Y = 4.62;
const SPIRE = { y0: 5.3, y1: 6.12 };
const CARD_RING = { r: 2.9, y: 1.78, cards: 18 };
const HALO = { r: 1.35, y: BEACON_Y, tilt: 13 };
const GALLERY = { r: 1.78, y: 2.98 };

// Hold timing of the formations only the library uses. A hold plays 96% of a turn, like the landing engine's bodies, so
// a hold ends somewhere new; twenty-four samples keep every unit within a world unit of its last keyframe on the widest
// ring.
const SWEEP = { frames: 24, reach: 0.96 } as const;

function placed(geo: BufferGeometry, at: Vec, yawDeg: number, roll = 0) {
  const q = new Quaternion().setFromEuler(new Euler(0, rad(yawDeg), roll));
  return geo.applyMatrix4(new Matrix4().compose(new Vector3(...at), q, new Vector3(1, 1, 1)));
}

// One draw call per material for a list of repeated pieces (books, boards, cards), with the edge lines merged too.
function merged(k: Kit, list: BufferGeometry[], material: Material) {
  const geo = mergeGeometries(list);
  list.forEach((g) => g.dispose());
  return k.solid(geo, material, undefined, 30);
}

// A spinner the holds drive (rotateY accumulates through the page) holding an idle group the endless loop turns, so the
// two rotations never fight over one property.
function drive(k: Kit, parent: Object3D, name: string) {
  const spin = k.spinner(name, new Group());
  const idle = new Group();
  parent.add(spin);
  spin.add(idle);
  return idle;
}

// An octagonal bookcase drum: core, uprights, shelf boards and books of four tones, merged per material.
function drum(k: Kit, parent: Object3D, d: (typeof DRUMS)[number], seedFrom: number) {
  const { m } = k;
  const apothem = d.r * Math.cos(Math.PI / 8);
  const faceW = 2 * d.r * Math.sin(Math.PI / 8);
  const h = d.y1 - d.y0;
  parent.add(k.cyl(d.r - 0.02, d.r - 0.02, h, 8, m.panel, [0, (d.y0 + d.y1) / 2, 0]));
  const boards: BufferGeometry[] = [];
  const uprights: BufferGeometry[] = [];
  const books: BufferGeometry[][] = [[], [], [], []];
  let seed = seedFrom;
  for (let f = 0; f < 8; f++) {
    const face = 22.5 + f * 45;
    uprights.push(placed(new BoxGeometry(0.07, h, 0.4), yaw([0, (d.y0 + d.y1) / 2, d.r + 0.14], f * 45), f * 45));
    for (const y of d.shelves) {
      boards.push(placed(new BoxGeometry(faceW - 0.04, 0.05, 0.36), yaw([0, y, apothem + 0.18], face), face));
      let x = -faceW / 2 + 0.06;
      while (true) {
        seed++;
        const w = 0.055 + noise(seed, 3) * 0.06;
        if (x + w > faceW / 2 - 0.05) break;
        const bh = 0.3 + noise(seed, 5) * 0.18;
        const depth = 0.22 + noise(seed, 7) * 0.08;
        const lean = noise(seed, 9) > 0.88 ? -0.22 : 0;
        const tone = seed % 9 === 0 ? 0 : seed % 5 === 0 ? 1 : noise(seed, 11) > 0.5 ? 2 : 3;
        must(books[tone], "book tone").push(placed(new BoxGeometry(w, bh, depth), yaw([x + w / 2, y + 0.025 + bh / 2, apothem + 0.02 + depth / 2], face), face, lean));
        x += w + (lean ? 0.05 : 0.008);
      }
    }
  }
  parent.add(merged(k, boards, m.body), merged(k, uprights, m.metal));
  const tones = [m.violet, m.deep, m.panel, m.body];
  books.forEach((list, t) => parent.add(merged(k, list, must(tones[t], "tone material"))));
  // Cornice and trim close the drum, so each tier reads as its own ring like the landing engine's rotors.
  const cornice = k.cyl(d.r + 0.24, d.r + 0.3, 0.16, 8, m.body, [0, d.y1 + 0.08, 0]);
  const trim = k.cyl(d.r + 0.31, d.r + 0.31, 0.04, 8, m.violet, [0, d.y1 + 0.18, 0]);
  const foot = k.cyl(d.r + 0.22, d.r + 0.26, 0.12, 8, m.deep, [0, d.y0 + 0.06, 0]);
  parent.add(cornice, trim, foot);
  return seed;
}

export function buildLibraryRig(): Rig {
  const k = createKit({ floor: 4.2 });
  const { m } = k;

  const base = k.part("base");
  k.plinth(base, 2.45, 8);

  const stacks = k.part("stacks");
  const lower = drive(k, stacks, "stacks");
  const upper = drive(k, stacks, "upper");
  const seed = drum(k, lower, must(DRUMS[0], "lower drum"), 0);
  drum(k, upper, must(DRUMS[1], "upper drum"), seed);

  // The reading lantern: the beacon light sits inside the glass, so it rims both drums from above.
  const lantern = k.part("lantern");
  lantern.add(k.cyl(LANTERN.r + 0.08, LANTERN.r + 0.24, 0.18, 8, m.body, [0, LANTERN.y0 - 0.09, 0]));
  const glass = new Mesh(new CylinderGeometry(LANTERN.r, LANTERN.r, LANTERN.y1 - LANTERN.y0, 8, 1, true), m.glass);
  glass.position.y = (LANTERN.y0 + LANTERN.y1) / 2;
  lantern.add(glass);
  const struts: BufferGeometry[] = [];
  for (let n = 0; n < 8; n++) {
    const a = (n / 8) * TAU;
    struts.push(placed(new BoxGeometry(0.05, LANTERN.y1 - LANTERN.y0, 0.05), [Math.sin(a) * (LANTERN.r + 0.01), (LANTERN.y0 + LANTERN.y1) / 2, Math.cos(a) * (LANTERN.r + 0.01)], deg(a)));
  }
  lantern.add(merged(k, struts, m.metal));
  lantern.add(k.cyl(LANTERN.r + 0.06, LANTERN.r + 0.06, 0.06, 8, m.violet, [0, LANTERN.y1 + 0.03, 0]));
  lantern.add(k.cyl(0.2, LANTERN.r + 0.2, SPIRE.y0 - LANTERN.y1 - 0.06, 8, m.panel, [0, (LANTERN.y1 + 0.06 + SPIRE.y0) / 2, 0]));
  lantern.add(k.cyl(0.015, 0.15, SPIRE.y1 - SPIRE.y0, 8, m.violet, [0, (SPIRE.y0 + SPIRE.y1) / 2, 0]));
  lantern.add(k.torus(0.2, 0.025, m.metal, [0, SPIRE.y0 + 0.28, 0]));
  const tip = k.gem(lantern, [0, SPIRE.y1 + 0.12, 0], 0.09, 1.8);
  const crystal = k.beacon(lantern, [0, BEACON_Y, 0], 0.22, 1.7, 9);
  k.anchor("stacks", lantern, [0, SPIRE.y1 + 0.5, 0]);

  // A tilted halo of bookmarks turns around the lantern: the high depth layer, against the upper drum's turn.
  const haloTilt = new Group();
  haloTilt.position.y = HALO.y;
  haloTilt.rotation.x = rad(HALO.tilt);
  k.part("halo").add(haloTilt);
  const halo = drive(k, haloTilt, "halo");
  halo.add(k.torus(HALO.r, 0.022, m.violet));
  const marks: BufferGeometry[] = [];
  for (let n = 0; n < 8; n++) {
    const a = (n / 8) * TAU;
    marks.push(placed(new BoxGeometry(0.07, 0.3, 0.04), [Math.sin(a) * HALO.r, -0.1, Math.cos(a) * HALO.r], deg(a)));
  }
  halo.add(merged(k, marks, m.deep));

  // The gallery: a balcony rail around the upper drum, where the rolling ladder hooks on.
  const gallery = k.part("gallery");
  gallery.add(k.cyl(GALLERY.r, GALLERY.r - 0.06, 0.06, 8, m.body, [0, GALLERY.y - 0.36, 0]).rotateY(Math.PI / 8));
  gallery.add(k.torus(GALLERY.r, 0.025, m.metal, [0, GALLERY.y, 0]));
  const posts: BufferGeometry[] = [];
  for (let n = 0; n < 8; n++) {
    const a = ((n + 0.5) / 8) * TAU;
    posts.push(placed(new BoxGeometry(0.035, 0.36, 0.035), [Math.sin(a) * GALLERY.r, GALLERY.y - 0.18, Math.cos(a) * GALLERY.r], deg(a)));
  }
  gallery.add(merged(k, posts, m.metal));

  // The card ring: index cards circling the plinth at drum height, the foreground depth layer the camera looks through.
  const ringPart = k.part("ring");
  const cardRing = drive(k, ringPart, "ring");
  cardRing.add(k.torus(CARD_RING.r, 0.024, m.metal, [0, CARD_RING.y, 0]));
  const cards: BufferGeometry[] = [];
  const tabs: BufferGeometry[] = [];
  for (let n = 0; n < CARD_RING.cards; n++) {
    const a = (n / CARD_RING.cards) * TAU;
    cards.push(placed(new BoxGeometry(0.34, 0.24, 0.025), [Math.sin(a) * CARD_RING.r, CARD_RING.y - 0.16, Math.cos(a) * CARD_RING.r], deg(a)));
    tabs.push(placed(new BoxGeometry(0.1, 0.05, 0.03), [Math.sin(a) * CARD_RING.r, CARD_RING.y - 0.02, Math.cos(a) * CARD_RING.r], deg(a)));
  }
  cardRing.add(merged(k, cards, m.body), merged(k, tabs, m.violet));

  const ladder = k.part("ladder");
  const foot = 2.22;
  const top = GALLERY.y + 0.02;
  for (const side of [-0.2, 0.2]) {
    k.rod(ladder, [side, BASE + 0.04, foot], [side, top, GALLERY.r + 0.04], 0.05, m.body);
    ladder.add(k.cyl(0.06, 0.06, 0.05, 10, m.deep, [side, BASE + 0.06, foot]).rotateZ(Math.PI / 2));
  }
  const rungs: BufferGeometry[] = [];
  for (let r = 1; r <= 7; r++) {
    const t = r / 8;
    rungs.push(new BoxGeometry(0.44, 0.035, 0.05).translate(0, BASE + 0.04 + (top - BASE) * t, foot + (GALLERY.r + 0.04 - foot) * t));
  }
  ladder.add(merged(k, rungs, m.metal));
  ladder.add(k.box(0.5, 0.08, 0.08, m.violet, [0, top + 0.06, GALLERY.r + 0.06]));

  const [cx, , cz] = LIBRARY.catalog;
  const catalog = k.part("catalog", { x: cx, z: cz, rotateY: LIBRARY.catalogAngle });
  catalog.add(k.box(1.0, 1.05, 0.56, m.body, [0, 0.525, 0]));
  catalog.add(k.box(1.06, 0.05, 0.62, m.violet, [0, 1.07, 0]));
  const drawers: BufferGeometry[] = [];
  const pulls: BufferGeometry[] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      drawers.push(new BoxGeometry(0.28, 0.2, 0.03).translate(-0.32 + c * 0.32, 0.17 + r * 0.24, 0.29));
      pulls.push(new BoxGeometry(0.08, 0.025, 0.03).translate(-0.32 + c * 0.32, 0.2 + r * 0.24, 0.315));
    }
  }
  catalog.add(merged(k, drawers, m.panel), merged(k, pulls, m.deep));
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
    const lines: BufferGeometry[] = [];
    for (let l = 0; l < 6; l++) lines.push(new BoxGeometry(0.48, 0.028, 0.006).translate(side * 0.4, 0.32 - l * 0.13, 0.088));
    half.add(merged(k, lines, m.panel));
  }
  k.gem(feature, [0.1, 0.66, 0.06], 0.05, 1.2);
  k.anchor("latest", feature, [0, 0.95, 0]);

  k.units();
  formations(k);

  k.idle.push(
    () => k.loop(animate(lower, { rotateY: 360, duration: 64000, ease: "linear", loop: true })),
    () => k.loop(animate(upper, { rotateY: -360, duration: 46000, ease: "linear", loop: true })),
    () => k.loop(animate(halo, { rotateY: 360, duration: 18000, ease: "linear", loop: true })),
    () => k.loop(animate(cardRing, { rotateY: -360, duration: 90000, ease: "linear", loop: true })),
    () => k.loop(animate(crystal, { rotateY: 360, duration: 12000, ease: "linear", loop: true })),
    () => k.loop(animate(tip, { rotateY: -360, duration: 8000, ease: "linear", loop: true })),
  );

  return k.finish();
}

// Every formation spans the whole height of the stack. All cubes look alike, so which slot of a formation a cube takes
// changes no picture; LIBRARY.order picks it (and LIBRARY.turn the formation's heading) so a cube's slots in neighbouring
// formations lie far apart, and each beat throws the cubes up, down and across the stack the way the landing engine's
// chapters throw them across its tiers.
function formations(k: Kit) {
  const slot = (n: number, shape: Shape) => {
    const [a, b] = LIBRARY.order[shape];
    return (a * n + b) % UNIT_COUNT;
  };

  // Hero: two counter-rotating rings, a wide one at the card ring and a tight one at the lantern.
  k.formations["library:orbit"] = (u, step) => {
    const n = slot(u, "orbit");
    const low = n < 15;
    const i = low ? n : n - 15;
    const a = (i / (low ? 15 : 12)) * TAU + (low ? 1 : -1) * step * TAU * 0.75 + (low ? 0 : 0.26) + rad(LIBRARY.turn.orbit);
    const r = low ? 3.4 : 2.2;
    const y = low ? 0.95 + Math.sin(a * 3) * 0.24 : 5.7 + Math.sin(a * 2) * 0.2;
    return unit([Math.sin(a) * r, y, Math.cos(a) * r], low ? 34 : -34, deg(a), 17, 1);
  };
  k.moving["library:orbit"] = { ...ORBIT_MOVE };

  // Latest: a tall loop of cubes turning around the open feature book like pages, in three depth layers. The loop centres
  // on wherever the state places the book.
  k.formations["library:feature"] = (u, step, s: RigState) => {
    const n = slot(u, "feature");
    const pose = s.parts?.feature;
    const c: Vec = pose ? [pose.x ?? 0, pose.y ?? 0, pose.z ?? 0] : LIBRARY.feature(0);
    const face = Math.atan2(c[0], c[2]);
    const a = (n / UNIT_COUNT) * TAU + step * TAU * 1.5 + rad(LIBRARY.turn.feature);
    const r = 1.9;
    const depth = ((n % 3) - 1) * 0.42;
    const side = Math.sin(a) * r;
    return unit(
      [c[0] + Math.cos(face) * side + Math.sin(face) * depth, c[1] + Math.cos(a) * r * 1.05, c[2] - Math.sin(face) * side + Math.cos(face) * depth],
      deg(a),
      deg(face),
      0,
      1,
    );
  };
  k.moving["library:feature"] = { ...BODY_MOVE };

  // Archive: a double helix wound from the plinth to the spire, narrowing with the tiers.
  k.formations["library:spiral"] = (u, step) => {
    const n = slot(u, "spiral");
    const y = 0.6 + (n / LAST) * 5.7;
    const r = 3.4 - y * 0.3;
    const a = (n / LAST) * TAU * 1.6 + (n % 2) * Math.PI + step * TAU + rad(LIBRARY.turn.spiral);
    return unit([Math.sin(a) * r, y + Math.sin(step * TAU * 2 + n) * 0.12, Math.cos(a) * r], 0, deg(a), 0, 1);
  };
  k.moving["library:spiral"] = { ...BODY_MOVE };

  // Listing windows: three twisted columns standing round the stack, each swaying as it turns.
  k.formations["library:columns"] = (u, step) => {
    const n = slot(u, "columns");
    const row = Math.floor(n / 3);
    const y = 6.4 - row * 0.74;
    const a = ((n % 3) / 3) * TAU + y * 0.35 + step * TAU + rad(LIBRARY.turn.columns);
    const r = 3.6 + Math.sin(step * TAU * 2 + row * 0.7) * 0.25;
    return unit([Math.sin(a) * r, y, Math.cos(a) * r], 0, deg(a) + row * 20, 0, 1);
  };
  k.moving["library:columns"] = { ...SWEEP };

  // Listing windows: three stacked rings, one per tier, turning against their neighbours.
  const tiers = [
    { from: 0, count: 11, y: 0.7, r: 3.9, dir: 1 },
    { from: 11, count: 9, y: 3.5, r: 3.0, dir: -1 },
    { from: 20, count: 7, y: 6.3, r: 2.0, dir: 1 },
  ];
  k.formations["library:rings"] = (u, step) => {
    const n = slot(u, "rings");
    const t = must(n < 11 ? tiers[0] : n < 20 ? tiers[1] : tiers[2], "ring tier");
    const a = ((n - t.from) / t.count) * TAU + t.dir * step * TAU + rad(LIBRARY.turn.rings);
    return unit([Math.sin(a) * t.r, t.y + Math.sin(a * 2 + step * TAU * 2) * 0.15, Math.cos(a) * t.r], 34 * t.dir, deg(a), 17, 1);
  };
  k.moving["library:rings"] = { ...SWEEP };

  // Listing windows: a cone of cubes streaming round the spire, its tip above the gem.
  k.formations["library:stream"] = (u, step) => {
    const n = slot(u, "stream");
    const y = 6.9 - (n / LAST) * 5.3;
    const r = 0.9 + (6.9 - y) * 0.54;
    const a = (n / LAST) * TAU * 2.5 + step * TAU + rad(LIBRARY.turn.stream);
    return unit([Math.sin(a) * r, y, Math.cos(a) * r], 20, deg(a), 0, 1);
  };
  k.moving["library:stream"] = { ...SWEEP };

  // Topics: index cards cycle through the library on one closed loop: up out of the card catalogue, over the spire, down
  // the far side and back to the drawers low round the side away from the copy. Each cube rides a full lap per hold.
  const lap = path(
    (
      [
        [0, 2.95, 1.35],
        [0, 2.3, 3.0],
        [0, 1.6, 5.0],
        [0, 1.1, 6.3],
        [0, 0, 6.75],
        [180, 1.1, 6.3],
        [180, 1.6, 5.0],
        [180, 2.4, 3.0],
        [180, 3.0, 1.2],
        [135, 3.1, 1.0],
        [90, 3.2, 0.9],
        [45, 3.05, 1.1],
        [0, 2.95, 1.35],
      ] as const
    ).map(([angle, r, y]) => yaw([0, y, r], LIBRARY.catalogAngle + angle)),
  );
  k.formations["library:index"] = (u, step) => {
    const n = slot(u, "index");
    return unit(lap(frac(n / UNIT_COUNT + LIBRARY.turn.index / 360 + step)), step * 360, LIBRARY.catalogAngle + n * 40 + step * 360, 0, 1);
  };
  k.moving["library:index"] = { ...SWEEP };

  // Follow: an armillary of three tilted rings round the lantern, each turning against the next.
  k.formations["library:crown"] = (u, step) => {
    const n = slot(u, "crown");
    const band = n % 3;
    const a = (Math.floor(n / 3) / 9) * TAU + (band % 2 ? -1 : 1) * step * TAU + band * 0.4;
    const p = yaw(tilt([Math.sin(a) * 2.5, 0, Math.cos(a) * 2.5], [0, 62, -62][band] ?? 0), band * 60 + LIBRARY.turn.crown);
    return unit([p[0], p[1] + BEACON_Y + 0.1, p[2]], 0, deg(a), band * 30, 1);
  };
  k.moving["library:crown"] = { ...SWEEP };
}
