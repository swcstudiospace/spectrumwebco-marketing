import { animate, stagger } from "animejs";
import { BoxGeometry, ConeGeometry, DoubleSide, Group, Mesh, type Object3D } from "three";
import { BODY_MOVE, createKit, deg, LANDING_BODY, ORBIT_MOVE, unit, yaw, tilt, type Kit, type Rig, type Vec } from "@/lib/rigs/kit";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { BOOK } from "@/lib/rigs/states/book";
import type { RigState } from "@/lib/rigs/types";

// Plinth deck top, where the column and the lamp post stand.
const BASE = 0.56;
// The lamp post rises behind the book, clear of its raised back edge, and arcs over to a shade above the pages.
const POST_Z = -1.72;
const POST_TOP = 6.75;
const HEAD: Vec = [0, 6.15, -0.32];
// Radius of the spiral of floating leaves; outside the post, and level with the book only above or below its band.
const LEAF_R = 2.45;
const TAU = Math.PI * 2;
// The tiers, cascade, gears and halo count their cubes from the far end, so in the beat cycles (BOOK_BODIES) each cube
// leaves the bottom of one formation for the top of the next, or the reverse, rather than keeping its height.
const LAST = UNIT_COUNT - 1;

function bookPoint(local: Vec): Vec {
  const p = tilt([local[0] * BOOK.scale, local[1] * BOOK.scale, local[2] * BOOK.scale], BOOK.tilt);
  return [p[0], p[1] + BOOK.y, p[2]];
}

// A point in the camera's frame of state `s`: `lateral` to the screen's right, `depth` toward the viewer. Formations
// that use it follow every beat view's turn, so they keep to the side of the stage away from the chapter text.
function facing(s: RigState, lateral: number, y: number, depth: number): Vec {
  return yaw([lateral, y, depth], s.cam.rot);
}

// Smoothstep: a stream leaves the pages slowly and settles slowly at its far end.
const ease = (t: number) => t * t * (3 - 2 * t);

function gear(k: Kit, parent: Object3D, at: Vec, radius: number, teeth: number, name: string) {
  const holder = new Group();
  holder.position.set(...at);
  holder.rotation.x = Math.PI / 2;
  parent.add(holder);
  const drive = k.spinner(name, new Group());
  const idle = new Group();
  holder.add(drive);
  drive.add(idle);
  idle.add(k.torus(radius, 0.06, k.m.metal));
  idle.add(k.torus(radius * 0.55, 0.035, k.m.crystal));
  idle.add(k.cyl(radius * 0.26, radius * 0.26, 0.16, 12, k.m.violet));
  const tooth = new BoxGeometry(0.13, 0.1, 0.13);
  for (let t = 0; t < teeth; t++) {
    const a = (t / teeth) * TAU;
    const g = k.solid(tooth, k.m.metal, [Math.sin(a) * (radius + 0.09), 0, Math.cos(a) * (radius + 0.09)]);
    g.rotation.y = a;
    idle.add(g);
  }
  for (let s = 0; s < 4; s++) {
    const spoke = k.box(0.06, 0.05, radius * 1.9, k.m.metal);
    spoke.rotation.y = (s / 4) * Math.PI;
    idle.add(spoke);
  }
  return idle;
}

function textLines(k: Kit, parent: Object3D, x: number, y: number, count: number, width = 1.1) {
  for (let l = 0; l < count; l++) {
    const w = l % 4 === 3 ? width * 0.6 : width;
    parent.add(k.box(w, 0.004, 0.045, k.m.panel, [x - (width - w) / 2, y, -0.86 + l * 0.2]));
  }
}

export function buildBookRig(): Rig {
  const k = createKit({ floor: 3.9 });
  const { m } = k;

  const base = k.part("base");
  k.plinth(base, 2.5, 8);
  base.add(k.torus(1.95, 0.025, m.crystal, [0, BASE + 0.01, 0]));
  k.ripple(base, [0, BASE + 0.02, 0], 0.9, 3, 3200);

  // The column: a fluted drum, a tapering shaft with lit collars, and a capital the book cradle sits on.
  const lectern = k.part("lectern");
  lectern.add(k.cyl(0.82, 0.92, 0.42, 8, m.panel, [0, BASE + 0.21, 0]));
  lectern.add(k.cyl(0.62, 0.7, 0.16, 8, m.violet, [0, BASE + 0.5, 0]));
  const shaftBottom = BASE + 0.58;
  const shaftTop = BOOK.y - 0.5;
  lectern.add(k.cyl(0.36, 0.5, shaftTop - shaftBottom, 8, m.body, [0, (shaftTop + shaftBottom) / 2, 0]));
  for (let f = 0; f < 8; f++) {
    const a = (f / 8) * TAU + Math.PI / 8;
    k.rod(lectern, [Math.sin(a) * 0.5, shaftBottom + 0.1, Math.cos(a) * 0.5], [Math.sin(a) * 0.37, shaftTop - 0.05, Math.cos(a) * 0.37], 0.05, m.metal);
  }
  for (const y of [1.55, 2.3]) lectern.add(k.torus(0.5 - (y - shaftBottom) * 0.05, 0.035, m.crystal, [0, y, 0]));
  lectern.add(k.cyl(0.72, 0.4, 0.34, 8, m.panel, [0, shaftTop + 0.17, 0]));
  lectern.add(k.cyl(0.8, 0.8, 0.08, 8, m.violet, [0, shaftTop + 0.38, 0]));
  // Gear housing on the column's face: an axle plate the two drive gears turn on.
  lectern.add(k.box(1.9, 1.3, 0.12, m.deep, [0.1, 2.05, 0.46]));
  const gearA = gear(k, lectern, [-0.5, 1.95, 0.62], 0.6, 14, "gearA");
  const gearB = gear(k, lectern, [0.62, 2.35, 0.62], 0.4, 10, "gearB");
  k.anchor("gears", lectern, [0.1, 2.9, 0.7]);

  const book = k.part("book", { y: BOOK.y, rotateX: BOOK.tilt, scale: BOOK.scale });
  book.add(k.box(3.9, 0.1, 2.8, m.panel, [0, -0.1, 0]));
  book.add(k.box(1.84, 0.05, 2.5, m.violet, [-0.94, -0.03, 0]), k.box(1.84, 0.05, 2.5, m.violet, [0.94, -0.03, 0]));
  const spine = k.cyl(0.12, 0.12, 2.5, 14, m.deep, [0, -0.02, 0]);
  spine.rotation.x = Math.PI / 2;
  book.add(spine);
  book.add(k.box(1.7, 0.14, 2.32, m.body, [-0.88, 0.06, 0]), k.box(1.7, 0.18, 2.32, m.body, [0.88, 0.08, 0]));
  // Lit page edges: the rim the reading lamp catches.
  book.add(k.box(0.03, 0.15, 2.32, m.crystal, [-1.74, 0.06, 0]), k.box(0.03, 0.19, 2.32, m.crystal, [1.74, 0.08, 0]));
  textLines(k, book, -0.9, 0.132, 9);
  textLines(k, book, 0.9, 0.172, 9);
  for (let i = 0; i < BOOK.pages; i++) {
    const page = k.part(`page${i}`, { y: BOOK.restY(i) }, book, false);
    page.add(k.box(1.64, 0.008, 2.26, m.body, [0.84, 0, 0]));
    page.add(k.box(0.12, 0.014, 0.22, i % 2 ? m.deep : m.violet, [1.68, 0, -0.92 + i * 0.26]));
    textLines(k, page, 0.9, 0.006, 8, 1.05);
    textLines(k, page, 0.9, -0.006, 8, 1.05);
  }
  // The ribbon marker hangs over the front edge toward the reader.
  book.add(k.box(0.09, 0.008, 1.0, m.violet, [0.32, 0.24, 1.0]));
  k.rod(book, [0.32, 0.22, 1.5], [0.32, -0.55, 1.62], 0.07, m.violet);
  k.gem(book, [0.32, -0.66, 1.64], 0.06, 1.3);
  k.ripple(book, [0.9, 0.26, 0], 0.32, 2, 2600);
  k.anchor("book", book, [0, 0.7, -1.3]);
  for (let s = 0; s < BOOK.sections; s++) k.anchor(`sec-${s}`, book, [0.95, 0.42, -0.95]);

  // The reading lamp: a tall post behind the book, a swan neck over the top and a shade whose beam falls on the pages.
  const lamp = k.part("lamp");
  lamp.add(k.cyl(0.28, 0.34, 0.16, 8, m.panel, [0, BASE + 0.08, POST_Z]));
  k.rod(lamp, [0, BASE, POST_Z], [0, POST_TOP, POST_Z], 0.12, m.metal);
  for (const y of [2.2, 3.9, 5.6]) lamp.add(k.torus(0.13, 0.03, m.crystal, [0, y, POST_Z]));
  const neck: Vec[] = [
    [0, POST_TOP, POST_Z],
    [0, POST_TOP + 0.3, POST_Z + 0.5],
    [0, POST_TOP + 0.28, POST_Z + 1.05],
    [0, HEAD[1] + 0.42, HEAD[2]],
  ];
  for (let n = 1; n < neck.length; n++) k.rod(lamp, neck[n - 1] as Vec, neck[n] as Vec, 0.1, m.metal);
  k.gem(lamp, [0, POST_TOP + 0.5, POST_Z + 0.5], 0.1, 1.5);
  lamp.add(k.cyl(0.16, 0.56, 0.44, 16, m.violet, [HEAD[0], HEAD[1] + 0.2, HEAD[2]]));
  lamp.add(k.torus(0.57, 0.035, m.crystal, [HEAD[0], HEAD[1] - 0.02, HEAD[2]]));
  const crystal = k.beacon(lamp, [HEAD[0], HEAD[1] - 0.05, HEAD[2]], 0.17, 1.4, 9);
  k.anchor("lamp", lamp, [0, POST_TOP + 0.8, -0.9]);

  // The lamp's light cone, its own part so each chapter can widen or narrow the pool on the pages.
  const beamPart = k.part("beam", { x: HEAD[0], y: HEAD[1] - 0.1, z: HEAD[2] }, lamp, false);
  const beamMat = k.glowMaterial(undefined, 0.1);
  beamMat.side = DoubleSide;
  const beamGeo = new ConeGeometry(1.35, 2.2, 32, 1, true);
  beamGeo.translate(0, -1.1, 0);
  beamPart.add(new Mesh(beamGeo, beamMat));

  // Loose leaves rising in a spiral round the column, the pages the engine has read. They skip the book's band so the
  // idle turn never runs them through its corners.
  const leaves = k.part("leaves");
  const leafSpin = new Group();
  leaves.add(leafSpin);
  const bobs: Group[] = [];
  [1.35, 1.85, 2.35, 4.75, 5.35, 5.95, 6.5].forEach((y, n) => {
    const a = n * 0.95;
    const leaf = new Group();
    leaf.position.set(Math.sin(a) * LEAF_R, y, Math.cos(a) * LEAF_R);
    leaf.rotation.set(0.25, a, 0.35 - n * 0.1);
    const bob = new Group();
    bob.add(k.box(0.62, 0.016, 0.42, m.body), k.box(0.5, 0.004, 0.03, m.violet, [0, 0.012, -0.1]), k.box(0.5, 0.004, 0.03, m.violet, [0, 0.012, 0.04]));
    leaf.add(bob);
    leafSpin.add(leaf);
    bobs.push(bob);
  });

  k.units();

  // Hero: three rings at the plinth, the book and the lamp, the middle one running against the others.
  k.formations["book:orbit"] = (n, step) => {
    const g = n % 3;
    const j = Math.floor(n / 3);
    const a = (j / 9) * TAU + g * 0.6 + step * TAU * 0.75 * (g === 1 ? -1 : 1);
    const r = [3.1, 3.4, 1.8][g] as number;
    const y = ([1.3, 4.0, 6.05][g] as number) + Math.sin(a * 2) * 0.18;
    return unit([Math.sin(a) * r, y, Math.cos(a) * r], 30, deg(a), 12);
  };
  k.moving["book:orbit"] = { ...ORBIT_MOVE };

  // Letters lift off the open pages, swirl up past the lamp and fly out high to the reader's right. Every cube is
  // somewhere on that path, and a hold carries each one half of the way, so the stream never wraps back to the pages
  // mid-hold.
  k.formations["book:rise"] = (n, step, s) => {
    const side = n % 2 ? 1 : -1;
    const col = Math.floor(n / 2) % 3;
    const row = Math.floor(n / 6) % 5;
    const from = bookPoint([side * (0.4 + col * 0.48), 0.32, -0.8 + row * 0.4]);
    const via: Vec = [HEAD[0], HEAD[1] + 0.9, HEAD[2]];
    const to = facing(s, 3.1, 6.9, 1.3);
    const t = ((n * 13) % 27) / 54 + step;
    const e = ease(t);
    const u = 1 - e;
    const r = Math.sin(Math.PI * t) * 1.2;
    const a = n * 2.4 + t * TAU * 1.2;
    const at = (i: 0 | 1 | 2) => u * u * from[i] + 2 * u * e * via[i] + e * e * to[i];
    return unit([at(0) + Math.sin(a) * r, at(1), at(2) + Math.cos(a) * r], t * 220, deg(a), t * 90);
  };
  k.moving["book:rise"] = { ...BODY_MOVE };

  // A helix winding up the lamp post from the plinth to the neck, climbing as it turns.
  k.formations["book:spiral"] = (n, step) => {
    const a = n * 0.7 + step * TAU * 1.5;
    const r = 1.4 + Math.sin(n * 0.45) * 0.16;
    const y = 0.95 + n * 0.19 + step * 2.2;
    // Flattened front to back round an axis just behind the post, so the turns never reach the book's back edge.
    return unit([Math.sin(a) * r, y, POST_Z - 0.35 + Math.cos(a) * r * 0.3], 20, deg(a), 0);
  };
  k.moving["book:spiral"] = { ...BODY_MOVE };

  // Orbits at three heights: wide round the gears, wide round the book, tight round the lamp's crown.
  k.formations["book:tiers"] = (i, step) => {
    const n = LAST - i;
    const g = Math.floor(n / 9);
    const j = n % 9;
    const dir = g % 2 ? -1 : 1;
    const a = (j / 9) * TAU + g * 1.1 + step * TAU * dir;
    const r = [3.3, 3.45, 1.4][g] as number;
    const y = [1.0, 4.6, 7.05][g] as number;
    return unit([Math.sin(a) * r, y + Math.cos(a * 3) * 0.12, Math.cos(a) * r], 0, deg(a) + 90, 0);
  };
  // A loop formation: the hold plays almost a whole turn, as the landing engine's body formations do.
  k.moving["book:tiers"] = { ...LANDING_BODY };

  // A cascade pouring from the lamp down the back of the engine and out over the plinth.
  k.formations["book:cascade"] = (i, step, s) => {
    const n = LAST - i;
    const t = ((n * 11) % 27) / 54 + step;
    const a = n * 2.4 + t * TAU * 1.4;
    const r = 0.55 + t * t * 2.75;
    const c = facing(s, 0.2, 0, -1.1 * t);
    return unit([c[0] + Math.sin(a) * r, HEAD[1] - 0.4 - t * 5.0, c[2] + Math.cos(a) * r], t * 300, deg(a), t * 120);
  };
  k.moving["book:cascade"] = { ...BODY_MOVE };

  // A page of letters as tall as the engine, hinged in front of the book and turning over from right to left
  // through the hold, its top rows trailing like a curling sheet.
  k.formations["book:letters"] = (n, step, s) => {
    const col = n % 3;
    const row = Math.floor(n / 3);
    const turn = Math.PI * (0.06 + step * 1.72) - row * 0.045;
    const d = 0.95 + col * 0.95;
    const p = facing(s, 0.7 + Math.cos(turn) * d, 1.0 + row * 0.6 + step * 1.2, 1.8 + Math.sin(turn) * d);
    return unit(p, 0, s.cam.rot + 90 - deg(turn), 0);
  };
  k.moving["book:letters"] = { ...BODY_MOVE };

  // Two rings of cubes meshing like the drive gears, set beside the column facing the reader and counter-rotating.
  k.formations["book:gears"] = (i, step, s) => {
    const n = LAST - i;
    const big = n < 15;
    const j = big ? n : n - 15;
    const teeth = big ? 15 : 12;
    const a = (j / teeth) * TAU + step * TAU * (big ? 1 : -1.25) + (big ? 0 : Math.PI / teeth);
    const r = big ? 1.4 : 1.05;
    const c: Vec = big ? [1.5, 2.2, 1.8] : [3.0, 4.4, 1.4];
    return unit(facing(s, c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2]), 0, s.cam.rot, deg(a));
  };
  k.moving["book:gears"] = { ...LANDING_BODY };

  // The intro's fan: leaves standing up from the spine and turning over the open book from right to left.
  k.formations["book:fan"] = (n, step) => {
    const leaf = n % 9;
    const j = Math.floor(n / 9);
    const phi = Math.PI * (0.05 + 0.3 * (leaf / 8)) + step * Math.PI * 1.2;
    const r = 0.95 + j * 0.62;
    const z = ((leaf % 3) - 1) * 0.62;
    return unit(bookPoint([Math.cos(phi) * r, 0.3 + Math.sin(phi) * r, z]), 0, 0, deg(phi) - 90);
  };
  k.moving["book:fan"] = { ...BODY_MOVE };

  // A crown of cubes circling high over the lamp, the reading light's halo, in two counter-turning bands.
  k.formations["book:halo"] = (i, step) => {
    const n = LAST - i;
    const band = n % 2;
    const j = Math.floor(n / 2);
    const a = (j / 14) * TAU + step * TAU * (band ? -1.1 : 1.1);
    const r = band ? 2.3 : 1.6;
    return unit([Math.sin(a) * r, (band ? 6.45 : 7.15) + Math.sin(a * 3) * 0.16, POST_Z * 0.45 + Math.cos(a) * r], 35, deg(a), 15);
  };
  k.moving["book:halo"] = { ...LANDING_BODY };

  // Letters spilled onto the plinth, racing round it in three lanes and hopping as they go, outside the lamp post.
  k.formations["book:spill"] = (n, step) => {
    const lane = n % 3;
    const slot = Math.floor(n / 3);
    const a = (slot / 9) * TAU + lane * 0.21 + step * TAU * (lane === 1 ? -1 : 1);
    const r = 2.75 + lane * 0.35;
    const hop = Math.abs(Math.sin(step * TAU * 2 + slot * 1.3)) * 0.35;
    return unit([Math.sin(a) * r, 0.82 + lane * 0.05 + hop, Math.cos(a) * r], hop * 60, deg(a) + 90, 0);
  };
  k.moving["book:spill"] = { ...LANDING_BODY };

  k.idle.push(
    () => k.loop(animate(gearA, { rotateY: 360, duration: 9000, ease: "linear", loop: true })),
    () => k.loop(animate(gearB, { rotateY: -540, duration: 9000, ease: "linear", loop: true })),
    () => k.loop(animate(crystal, { rotateY: 360, duration: 10000, ease: "linear", loop: true })),
    () => k.loop(animate(leafSpin, { rotateY: 360, duration: 48000, ease: "linear", loop: true })),
    () => k.loop(animate(bobs, { y: [0, 0.16], duration: 2200, ease: "inOut(2)", loop: true, alternate: true, delay: stagger(260) })),
  );

  return k.finish();
}
