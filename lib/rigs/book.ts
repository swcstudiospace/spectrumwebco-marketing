import { animate } from "animejs";
import { BoxGeometry, Group, Mesh, TorusGeometry, type Material, type Object3D } from "three";
import { BODY_MOVE, createKit, deg, LANDING_BODY, ORBIT_MOVE, unit, yaw, type Kit, type Rig, type Vec } from "@/lib/rigs/kit";
import { must } from "@/lib/must";
import { BOOK, FOLDED, type Popup } from "@/lib/rigs/states/book";

const TAU = Math.PI * 2;
// The book's frame: the spine runs along z at x = 0, the right-hand pages lie toward +x. Each cover board reaches
// COVER_W out from the spine, and the page blocks rise to BLOCK_TOP.
const COVER_W = 2.8;
const COVER_D = 3.4;
const COVER_H = 0.14;
const BLOCK_W = 2.6;
const BLOCK_D = 3.1;
const BLOCK_TOP = 0.42;
const PAGE_W = 2.5;
const PAGE_D = 3.0;
// Pop-ups stand on the spread just over the leaf stacks; the ribbon lies between them and the top leaves.
const POP_BASE = 0.478;
const RIBBON_Y = 0.468;
const RIBBON_L = 3.22;
// How far (radians) the top leaf of each stack lifts its free edge as it breathes.
const LIFT = 0.07;
// World heights: the open spread, a cube resting on it, and the crest the tallest pop-up reaches.
const SPREAD = BOOK.stand + POP_BASE;
const REST = SPREAD + 0.14;
const CREST = SPREAD + 2.75;
// How each formation is dealt to the cubes and set round the spine: cube `i` takes slot `slots[i]`, and the whole
// formation turns `turn` degrees about the spine. A transit carries every cube along its own arc (lib/motion/arc.ts
// arcPoints, keyed by the cube) from where its last hold left it, so the tables were searched over the page's scene
// sequence (scripts/rig-motion-probe.ts book): in flight cubes keep at least a cube clear of each other, and on any beat
// no more than one cube in six heads back against the way its hold was carrying it. Rise and settle sit on the pages,
// so they never turn.
const BOOK_ORDER: Record<string, { turn: number; slots: readonly number[] }> = {
  "book:orbit": { turn: 195, slots: [2, 11, 22, 23, 24, 25, 26, 0, 1, 20, 3, 4, 5, 6, 7, 8, 9, 10, 21, 12, 13, 14, 15, 16, 17, 18, 19] },
  "book:fan": { turn: 135, slots: [4, 18, 1, 7, 22, 11, 10, 16, 20, 8, 3, 0, 13, 17, 2, 15, 6, 21, 5, 14, 9, 12, 26, 25, 19, 24, 23] },
  "book:spiral": { turn: 0, slots: [16, 14, 22, 18, 5, 6, 3, 7, 15, 4, 23, 26, 21, 12, 13, 9, 25, 2, 1, 11, 20, 10, 0, 24, 19, 17, 8] },
  "book:arch": { turn: 0, slots: [22, 17, 18, 5, 15, 12, 16, 13, 21, 19, 20, 3, 0, 24, 25, 14, 23, 8, 2, 9, 26, 4, 6, 7, 1, 10, 11] },
  "book:wheel": { turn: 300, slots: [0, 19, 18, 7, 8, 14, 21, 9, 15, 2, 16, 3, 13, 10, 11, 12, 20, 23, 25, 22, 26, 1, 6, 17, 4, 24, 5] },
  "book:letters": { turn: 60, slots: [25, 23, 15, 19, 2, 18, 9, 20, 12, 14, 13, 5, 1, 6, 7, 17, 4, 16, 26, 10, 0, 24, 22, 3, 8, 11, 21] },
  "book:rise": { turn: 0, slots: [18, 15, 17, 22, 4, 3, 8, 21, 10, 5, 20, 13, 0, 12, 14, 26, 11, 25, 7, 2, 19, 23, 16, 24, 9, 6, 1] },
  "book:tower": { turn: 0, slots: [16, 20, 14, 9, 18, 26, 5, 23, 6, 22, 1, 19, 10, 2, 25, 7, 8, 21, 0, 4, 24, 17, 3, 15, 12, 13, 11] },
  "book:skyline": { turn: 0, slots: [23, 5, 22, 26, 2, 15, 1, 14, 0, 13, 16, 12, 25, 11, 24, 10, 4, 9, 3, 8, 21, 7, 20, 6, 19, 17, 18] },
  "book:settle": { turn: 0, slots: [0, 5, 19, 7, 8, 9, 10, 11, 12, 13, 14, 24, 15, 17, 18, 6, 20, 21, 22, 23, 16, 25, 4, 26, 1, 2, 3] },
  "book:bound": { turn: 0, slots: [6, 15, 1, 25, 22, 16, 3, 14, 4, 23, 0, 8, 21, 5, 20, 11, 17, 7, 12, 2, 18, 19, 13, 9, 24, 10, 26] },
};

// A point `r` out from the spine's vertical axis at bearing `a` (radians from +z toward +x), at height `y`. The cube
// diagrams are laid out round that axis so they fill the stage from any side the camera walks to.
function radial(a: number, r: number, y: number): Vec {
  return [Math.sin(a) * r, y, Math.cos(a) * r];
}

// Smoothstep: a stream leaves the pages slowly and settles slowly at its far end.
const ease = (t: number) => t * t * (3 - 2 * t);

/** A pop-up part hinged at the gutter on top of the spread; states raise one and fold the rest flat. */
function popup(k: Kit, book: Object3D, name: Popup) {
  return k.part(name, { y: POP_BASE, ...FOLDED }, book, false);
}

export function buildBookRig(): Rig {
  const k = createKit({ floor: 3.9 });
  const { m } = k;

  // The reading stand: a low slab with a lit trim, narrower than the open book so the covers overhang it.
  const base = k.part("base");
  base.add(k.box(5.0, 0.26, 2.9, m.body, [0, 0.13, 0]));
  base.add(k.box(5.1, 0.05, 3.0, m.violet, [0, 0.285, 0]));
  base.add(k.box(4.7, 0.11, 2.6, m.panel, [0, BOOK.stand - 0.055, 0]));
  for (const x of [-2.2, 2.2]) base.add(k.box(0.5, 0.06, 0.12, m.crystal, [x, 0.14, 1.46]));

  const book = k.part("book", { y: BOOK.stand });
  // Thick cover boards either side of a rounded spine, with metal corner caps.
  for (const side of [-1, 1]) {
    book.add(k.box(COVER_W, COVER_H, COVER_D, m.violet, [side * (0.1 + COVER_W / 2), COVER_H / 2, 0]));
    for (const z of [-1, 1]) book.add(k.box(0.26, COVER_H + 0.02, 0.26, m.metal, [side * (COVER_W - 0.03), COVER_H / 2, z * (COVER_D / 2 - 0.12)]));
    // The page blocks, with lit fore edges.
    book.add(k.box(BLOCK_W, BLOCK_TOP - COVER_H, BLOCK_D, m.body, [side * (0.14 + BLOCK_W / 2), (BLOCK_TOP + COVER_H) / 2, 0]));
    book.add(k.box(0.03, BLOCK_TOP - COVER_H - 0.04, BLOCK_D - 0.04, m.crystal, [side * (0.15 + BLOCK_W), (BLOCK_TOP + COVER_H) / 2, 0]));
  }
  const spine = k.cyl(0.17, 0.17, COVER_D, 12, m.deep, [0, 0.11, 0]);
  spine.rotation.x = Math.PI / 2;
  book.add(spine);
  book.add(k.box(0.3, BLOCK_TOP - 0.2, BLOCK_D, m.panel, [0, (BLOCK_TOP + 0.16) / 2, 0]));
  // The spine gem: a lit crystal over the head of the spine, the light the spread reads by.
  k.rod(book, [0, 0.2, -COVER_D / 2], [0, 0.56, -COVER_D / 2 - 0.12], 0.06, m.metal);
  const gem = k.beacon(book, [0, 0.74, -COVER_D / 2 - 0.14], 0.15, 1.5, 9);
  k.anchor("book", book, [0, 1.1, -COVER_D / 2 - 0.1]);
  for (let s = 0; s < BOOK.sections; s++) k.anchor(`sec-${s}`, book, [0.6, 3.3, -0.4]);

  // Leaves hinged at the spine. Each one's lift group breathes about the same hinge when it tops its stack.
  const lineGeo = new BoxGeometry(1.7, 0.004, 0.06);
  const headGeo = new BoxGeometry(1.0, 0.004, 0.12);
  const mounts: Object3D[] = [];
  const lifts: Group[] = [];
  for (let i = 0; i < BOOK.pages; i++) {
    const page = k.part(`page${i}`, { y: BOOK.restY(i) }, book, false);
    const lift = new Group();
    page.add(lift);
    lift.add(k.box(PAGE_W, 0.008, PAGE_D, m.body, [0.08 + PAGE_W / 2, 0, 0]));
    lift.add(k.box(0.12, 0.014, 0.22, i % 2 ? m.deep : m.violet, [0.08 + PAGE_W, 0, -1.0 + i * 0.28]));
    for (const face of [1, -1]) {
      const head = new Mesh(headGeo, m.violet);
      head.position.set(0.95, face * 0.006, -1.1);
      lift.add(head);
      for (let l = 0; l < 4; l++) {
        const line = new Mesh(lineGeo, m.deep);
        line.position.set(1.3, face * 0.006, -0.7 + l * 0.36);
        lift.add(line);
      }
    }
    mounts.push(must(page.parent ?? undefined, "page mount"));
    lifts.push(lift);
  }

  // The ribbon bookmark: hinged at the head of the spine, laid across the spread to the front edge and hanging over it.
  const ribbon = k.part("ribbon", { y: RIBBON_Y, z: -1.5 }, book, false);
  ribbon.add(k.box(0.13, 0.01, RIBBON_L, m.violet, [0, 0, RIBBON_L / 2]));
  const tail = new Group();
  tail.position.set(0, 0, RIBBON_L);
  ribbon.add(tail);
  tail.add(k.box(0.13, 0.5, 0.01, m.violet, [0, -0.25, 0]));
  k.gem(tail, [0, -0.58, 0], 0.06, 1.3);

  // The pop-ups stand at the gutter, each about as tall as the hero's wheel, with their broad face toward local +z:
  // every state turns all six to its camera (`spread` in lib/rigs/states/book.ts), so the standing one faces the reader.

  // Pop-up 1: a keep of folded card towers, a tall central tower between two shorter ones, joined by a gated wall.
  const tower = popup(k, book, "popTower");
  tower.add(k.box(0.7, 1.6, 0.7, m.body, [0, 0.8, 0]), k.box(0.72, 0.08, 0.72, m.deep, [0, 1.3, 0]));
  tower.add(k.box(0.52, 0.8, 0.52, m.panel, [0, 2.0, 0]));
  const roof = k.cyl(0, 0.42, 0.55, 4, m.violet, [0, 2.67, 0]);
  roof.rotation.y = Math.PI / 4;
  tower.add(roof);
  tower.add(k.box(0.3, 0.08, 0.02, m.crystal, [0, 1.05, 0.36]), k.box(0.24, 0.08, 0.02, m.crystal, [0, 2.05, 0.27]));
  for (const x of [-0.72, 0.72]) {
    tower.add(k.box(0.42, 1.2, 0.42, m.body, [x, 0.6, 0]));
    const cap = k.cyl(0, 0.3, 0.4, 4, m.violet, [x, 1.4, 0]);
    cap.rotation.y = Math.PI / 4;
    tower.add(cap);
  }
  tower.add(k.box(1.4, 0.7, 0.2, m.panel, [0, 0.35, 0.18]), k.box(0.36, 0.5, 0.04, m.deep, [0, 0.25, 0.3]));
  const towerGem = k.gem(tower, [0, 2.95, 0], 0.11, 1.6);

  // Pop-up 2: a triumphal gate, two piers carrying an attic and a cornice, a lit arch ring on each face and a crest.
  const arch = popup(k, book, "popArch");
  for (const x of [-0.68, 0.68]) arch.add(k.box(0.45, 1.8, 0.5, m.body, [x, 0.9, 0]));
  arch.add(k.box(1.81, 0.42, 0.55, m.panel, [0, 2.0, 0]), k.box(2.0, 0.1, 0.65, m.violet, [0, 2.26, 0]));
  arch.add(k.box(0.5, 0.3, 0.4, m.violet, [0, 2.46, 0]));
  for (const z of [-0.27, 0.27]) arch.add(k.solid(new TorusGeometry(0.46, 0.08, 6, 18, Math.PI), m.crystal, [0, 1.15, z]));
  arch.add(k.box(0.5, 0.06, 0.5, m.violet, [0, 0.03, 0]));
  k.gem(arch, [0, 2.8, 0], 0.12, 1.4);

  // Pop-up 3: a skyline of card buildings, a row of seven with lit window bands and a moon behind.
  const skyline = popup(k, book, "popSkyline");
  [1.4, 2.2, 1.7, 2.8, 2.0, 2.25, 1.2].forEach((h, n) => {
    const x = -0.81 + n * 0.27;
    skyline.add(k.box(0.25, h, n % 2 ? 0.42 : 0.52, [m.body, m.panel, m.violet][n % 3], [x, h / 2, 0]));
    skyline.add(k.box(0.26, 0.06, 0.02, m.crystal, [x, h * 0.72, n % 2 ? 0.22 : 0.27]));
  });
  k.gem(skyline, [-0.55, 2.6, -0.3], 0.14, 1);

  // Pop-up 4: a cable bridge, a deck between two pylons with fanned cables to its ends and its middle.
  const bridge = popup(k, book, "popBridge");
  bridge.add(k.box(1.9, 0.1, 0.5, m.panel, [0, 0.9, 0]));
  for (const x of [-0.92, 0.92]) bridge.add(k.box(0.14, 0.9, 0.42, m.body, [x, 0.45, 0]));
  for (const x of [-0.42, 0.42]) {
    for (const z of [-0.2, 0.2]) {
      bridge.add(k.box(0.14, 2.5, 0.14, m.metal, [x, 1.25, z]));
      k.rod(bridge, [x, 2.4, z], [x * 2.25, 0.95, z], 0.03, m.crystal);
      k.rod(bridge, [x, 2.4, z], [0, 0.95, z], 0.03, m.crystal);
    }
    bridge.add(k.box(0.18, 0.12, 0.56, m.violet, [x, 2.15, 0]), k.box(0.18, 0.12, 0.56, m.violet, [x, 1.4, 0]));
    k.gem(bridge, [x, 2.65, 0], 0.08, 1.4);
  }

  // Pop-up 5: a wheel on an A-frame, its axle running toward the viewer so the wheel shows its face.
  const wheel = popup(k, book, "popWheel");
  const HUB = 1.55;
  for (const x of [-0.55, 0.55]) for (const z of [-0.32, 0.32]) k.rod(wheel, [x, 0, z], [0, HUB, z * 0.5], 0.06, m.metal);
  k.rod(wheel, [0, HUB, -0.3], [0, HUB, 0.3], 0.07, m.metal);
  wheel.add(k.box(1.3, 0.12, 0.8, m.panel, [0, 0.06, 0]));
  const axle = new Group();
  axle.position.y = HUB;
  axle.rotation.x = Math.PI / 2;
  wheel.add(axle);
  const drive = k.spinner("wheel", new Group());
  axle.add(drive);
  const rim = new Group();
  drive.add(rim);
  rim.add(k.torus(0.95, 0.05, m.violet), k.torus(0.6, 0.03, m.crystal), k.cyl(0.16, 0.16, 0.3, 10, m.panel));
  for (let s = 0; s < 8; s++) {
    const a = (s / 8) * TAU;
    k.rod(rim, [0, 0, 0], [Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95], 0.035, m.metal);
    rim.add(k.box(0.18, 0.26, 0.18, s % 2 ? m.deep : m.body, [Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95]));
  }

  // Pop-up 6: a tunnel-book theatre, a curtained proscenium and two framed flats in front of a backdrop with a lit sun.
  const stage = popup(k, book, "popStage");
  const flats: [z: number, w: number, h: number, mat: Material][] = [
    [0.45, 0.85, 2.2, m.violet],
    [0.1, 0.68, 1.9, m.panel],
    [-0.22, 0.52, 1.6, m.body],
  ];
  for (const [z, w, h, mat] of flats) {
    for (const x of [-w, w]) stage.add(k.box(0.18, h, 0.08, mat, [x, h / 2, z]));
    stage.add(k.box(w * 2 + 0.18, 0.18, 0.08, mat, [0, h, z]));
  }
  for (const x of [-0.62, 0.62]) stage.add(k.box(0.3, 2.1, 0.04, m.deep, [x, 1.1, 0.4]));
  stage.add(k.box(0.5, 0.45, 0.1, m.violet, [0, 2.5, 0.3]));
  stage.add(k.box(1.4, 0.12, 0.9, m.panel, [0, 0.06, 0]), k.box(1.5, 2.25, 0.05, m.deep, [0, 1.125, -0.4]));
  const sun = k.gem(stage, [0.25, 1.6, -0.3], 0.18, 1);
  k.gem(stage, [0, 2.82, 0.3], 0.1, 1.4);

  k.units();

  // Hero: three rings round the book's rim, the spread and the pop-up's crest, the middle one running against the others.
  k.formations["book:orbit"] = (n, step) => {
    const g = n % 3;
    const j = Math.floor(n / 3);
    const a = (j / 9) * TAU + g * 0.6 + step * TAU * 0.75 * (g === 1 ? -1 : 1);
    const r = [3.3, 3.4, 1.9][g] as number;
    const y = ([1.3, 3.6, CREST + 1.3][g] as number) + Math.sin(a * 2) * 0.16;
    return unit(radial(a, r, y), 30, deg(a), 12);
  };
  k.moving["book:orbit"] = { ...ORBIT_MOVE };

  // Letters lift off both pages, swirl up past the pop-up on their own side and fan out into a crown above the book,
  // the whole stream winding round the spine as it climbs. Every cube is somewhere on that path, and a hold carries each
  // one half of the way, so the stream never wraps back to the pages mid-hold.
  k.formations["book:rise"] = (n, step) => {
    const side = n % 2 ? 1 : -1;
    const j = Math.floor(n / 2);
    const col = j % 3;
    const row = Math.floor(j / 3) % 5;
    const from: Vec = [side * (1.2 + col * 0.5), REST, -1.1 + row * 0.55];
    // Each column climbs its own lane, so the stream stays three lanes wide past the pop-up.
    const via: Vec = [side * (2.0 + col * 0.5), CREST + 0.4, from[2] * 0.5];
    const to = radial((side > 0 ? 0 : Math.PI) + Math.PI * (0.12 + 0.76 * (j / 13)), 3.05, CREST + 1.3);
    // Each side's cubes start evenly spaced along the stream, neighbours on the stream five letters apart on the page (two
    // columns over and a row or two down), and the two sides sit half a slot out of phase.
    const t = ((j * 3) % 14) / 28 + (side > 0 ? 1 / 56 : 0) + step;
    const e = ease(t);
    const u = 1 - e;
    const r = Math.sin(Math.PI * t) * 0.35;
    const a = n * 2.4 + t * TAU * 1.2;
    const at = (i: 0 | 1 | 2) => u * u * from[i] + 2 * u * e * via[i] + e * e * to[i];
    const wind = e * Math.PI * 1.3;
    const p: Vec = [at(0) + side * Math.abs(Math.sin(a)) * r, at(1), at(2) + Math.cos(a) * r];
    return unit(yaw(p, deg(wind)), t * 220, deg(a + wind), t * 90);
  };
  k.moving["book:rise"] = { ...BODY_MOVE };

  // A helix winding up round the standing pop-up, climbing as it turns.
  k.formations["book:spiral"] = (n, step) => {
    const a = n * 0.7 + step * TAU * 1.5;
    const y = REST + 0.15 + n * 0.13 + step * 1.2;
    return unit(radial(a, 3.0 + Math.sin(n * 0.45) * 0.15, y), 20, deg(a), 0);
  };
  k.moving["book:spiral"] = { ...BODY_MOVE };

  // Card towers built of cubes off the book's four corners, two cubes a floor and three floors high, their floors
  // springing up and down in turn as pop-ups do when the page moves; three cubes ride the crest above the pop-up.
  k.formations["book:tower"] = (n, step) => {
    if (n >= 24) {
      const a = ((n - 24) / 3) * TAU - step * TAU * 1.5;
      return unit(radial(a, 0.7, CREST + 1.5), 0, deg(a), 45);
    }
    const post = n % 4;
    const floor = Math.floor(n / 8);
    const pair = Math.floor(n / 4) % 2;
    const a = Math.PI / 4 + (post / 4) * TAU + step * TAU * 0.25;
    const lift = 0.55 + 0.4 * (0.5 + 0.5 * Math.sin(step * TAU * 2 + post * (Math.PI / 2) - floor * 0.6));
    const side = (pair - 0.5) * 0.44;
    const at = radial(a, 3.05, REST + 0.2 + floor * lift);
    return unit([at[0] + Math.cos(a) * side, at[1], at[2] - Math.sin(a) * side], 0, deg(a), 0);
  };
  k.moving["book:tower"] = { ...LANDING_BODY };

  // A skyline of cube columns round the book, each column rising and falling like a building popping up, the whole
  // street turning slowly about the spread.
  k.formations["book:skyline"] = (n, step) => {
    const col = n % 9;
    const j = Math.floor(n / 9);
    const wave = 0.5 + 0.5 * Math.sin(step * TAU * 2 + col * 0.85);
    const storey = 0.55 + 0.9 * wave * (1 + (col % 3) * 0.25);
    const a = (col / 9) * TAU + step * TAU * 0.5;
    return unit(radial(a, 3.1, REST + 0.1 + j * storey), 0, deg(a), 0);
  };
  k.moving["book:skyline"] = { ...LANDING_BODY };

  // Type settling into the page: cubes leave a ring high over the book in turn, drift down on their own side of the
  // pop-up onto four lines on each page, and set along their lines once they land.
  k.formations["book:settle"] = (n, step) => {
    const side = n % 2 ? 1 : -1;
    const j = Math.floor(n / 2);
    const row = j % 4;
    const col = Math.floor(j / 4);
    const e = ease(Math.min(1, Math.max(0, step * 4 - j * 0.06)));
    const set = side * 0.2 * e * (0.5 + 0.5 * Math.sin(step * TAU * 2 + row * 0.9));
    const slot: Vec = [side * (1.15 + col * 0.42) + set, REST, -1.15 + row * 0.76];
    const high = radial((side > 0 ? 0 : Math.PI) + Math.PI * (0.12 + 0.76 * (j / 13)) + e * 0.25, 3.0, CREST + 1.2);
    const lerp = (i: 0 | 1 | 2) => high[i] + (slot[i] - high[i]) * e;
    return unit([lerp(0), lerp(1), lerp(2)], 0, (1 - e) * 180, 0);
  };
  k.moving["book:settle"] = { ...BODY_MOVE };

  // Three arches of cubes vaulting the spread like a pop-up dome, wheeling round the spine; each cube pulses along and
  // out from its arch.
  k.formations["book:arch"] = (n, step) => {
    const bow = n % 3;
    const j = Math.floor(n / 3);
    const yawA = (bow / 3) * Math.PI + step * TAU * 0.55;
    // The bows meet over the spine, so each one's cubes sit a third of a slot along from the next bow's: no two share the
    // apex.
    const b = Math.PI * (0.12 + 0.76 * ((j + (bow - 1) / 3) / 8)) + 0.1 * Math.sin(step * TAU * 2 + j * 0.6);
    const r = 3.1 + 0.15 * Math.sin(step * TAU + j * 0.5 + bow);
    return unit(radial(yawA, Math.cos(b) * r, SPREAD + 0.1 + Math.sin(b) * r * 1.25), 0, deg(yawA), deg(b) - 90);
  };
  k.moving["book:arch"] = { ...LANDING_BODY };

  // A wheel of cubes lying over the spread like the pop-up wheel tipped on its side: eighteen on a wide rim and nine on
  // a small one over the crest, both turning while their tilt walks round the book.
  k.formations["book:wheel"] = (n, step) => {
    const outer = n < 18;
    const j = outer ? n : n - 18;
    const a = (j / (outer ? 18 : 9)) * TAU + step * TAU * (outer ? 1 : -1.5);
    const r = outer ? 3.1 : 1.5;
    const tip = Math.sin(a - step * TAU * 0.5) * r * 0.38;
    return unit(radial(a, r, (outer ? SPREAD + 2.0 : CREST + 1.0) + tip), 0, deg(a), 20);
  };
  k.moving["book:wheel"] = { ...LANDING_BODY };

  // A page of letters hinged above the pop-up along the spine, turning over from right to left through the hold while
  // its lines scroll along the hinge and the hinge swings round the book, its far rows trailing like a curling sheet.
  k.formations["book:letters"] = (n, step) => {
    const col = n % 3;
    const row = Math.floor(n / 3);
    const turn = Math.PI * (0.08 + step * 1.68) - row * 0.045 * Math.sin(step * TAU);
    const d = 0.8 + col * 0.6;
    const hinge = step * TAU * 1.2;
    const along = (row - 4) * 0.51 + (step - 0.25) * 2.4;
    const out = Math.cos(turn) * d;
    return unit([out * Math.cos(hinge) + along * Math.sin(hinge), CREST - 0.2 + Math.sin(turn) * d, along * Math.cos(hinge) - out * Math.sin(hinge)], 0, deg(hinge), deg(turn));
  };
  k.moving["book:letters"] = { ...BODY_MOVE };

  // The intro's fan: three fans of leaves standing round the spine, turning about it while their rays open out over the
  // pages and sweep across from one side to the other.
  k.formations["book:fan"] = (n, step) => {
    const fan = n % 3;
    const ray = Math.floor(n / 3) % 3;
    const j = Math.floor(n / 9);
    const yawF = (fan / 3) * Math.PI + step * TAU * 1.2;
    // Each fan leans its middle ray a little off the spine, so the three middle rays never share a centre.
    const sweep = (step - 0.25) * 2.4;
    const phi = Math.PI * (0.5 + (ray - 1) * (0.16 + step * 0.3)) + (fan - 1) * 0.18 + sweep;
    const r = 2.3 + j * 0.55;
    return unit(radial(yawF, Math.cos(phi) * r, SPREAD + 0.85 + Math.sin(phi) * r), 0, deg(yawF), deg(phi) - 90);
  };
  k.moving["book:fan"] = { ...BODY_MOVE };

  // The end: the read book bound shut, nine cubes long and three deep, turning over the spread on its spine.
  k.formations["book:bound"] = (n, step) => {
    const col = n % 9;
    const layer = Math.floor(n / 9);
    const a = step * TAU;
    const y = CREST + 0.6 + layer * 0.5 + 0.12 * Math.sin(step * TAU * 3 + col * 0.7);
    return unit(radial(a, (col - 4) * 0.75, y), 0, deg(a), 0);
  };
  k.moving["book:bound"] = { ...LANDING_BODY };

  for (const [name, { turn, slots }] of Object.entries(BOOK_ORDER)) {
    const place = must(k.formations[name], `${name} formation`);
    k.formations[name] = (i, step, s) => {
      const u = place(must(slots[i], `${name} slot`), step, s);
      if (!turn) return u;
      const [x, , z] = yaw([u.x, u.y, u.z], turn);
      return { ...u, x, z, rotateY: (u.rotateY ?? 0) + turn };
    };
  }

  // Only the top leaf of each stack breathes: the right stack's top lifts its fore edge, the left stack's top lifts the
  // other way, so neither ever dips into the page block. Which leaf tops a stack follows the turned pages.
  const breath = { v: 0 };
  const breathe = () => {
    let right = -1;
    let left = -1;
    for (let i = 0; i < mounts.length; i++) {
      must(lifts[i], "page lift").rotation.z = 0;
      if (must(mounts[i], "page mount").rotation.z < Math.PI / 2) {
        if (right < 0) right = i;
      } else left = i;
    }
    if (right >= 0) must(lifts[right], "right leaf").rotation.z = breath.v * LIFT;
    if (left >= 0) must(lifts[left], "left leaf").rotation.z = -breath.v * LIFT;
  };

  k.idle.push(
    () => k.loop(animate(breath, { v: [0, 1], duration: 2600, ease: "inOut(2)", loop: true, alternate: true, onUpdate: breathe })),
    () => k.loop(animate(rim, { rotateY: 360, duration: 12000, ease: "linear", loop: true })),
    () => k.loop(animate(tail, { rotateX: [-10, 14], duration: 1900, ease: "inOut(2)", loop: true, alternate: true })),
    () => k.loop(animate([gem, towerGem, sun], { rotateY: 360, duration: 10000, ease: "linear", loop: true })),
  );

  return k.finish();
}
