import { animate } from "animejs";
import { BoxGeometry, BufferGeometry, CylinderGeometry, Group, TorusGeometry, type Material } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { must } from "@/lib/must";
import { BODY_MOVE, createKit, deg, frac, noise, ORBIT_MOVE, path, rad, unit, type Kit, type Rig, type Vec } from "@/lib/rigs/kit";
import { LIBRARY, lampPose, sheetTop, type Shape } from "@/lib/rigs/states/library";
import type { RigState } from "@/lib/rigs/types";

const TAU = Math.PI * 2;
const LAST = UNIT_COUNT - 1;
const { deck: DECK, frameTop: FRAME_TOP, banks: BANKS, basket: BASKET, platen: PLATEN, slot: SLOT, sheet: SHEET, spools: SPOOLS } = LIBRARY;

// The type bars: nine bars on the basket's front arc. At rest each leans out over the keys; a strike swings it up and in
// until its slug meets the platen at the printing point, `strike` above the basket's centre.
const BAR_ANGLES = Array.from({ length: 9 }, (_, i) => -60 + i * 15);
const BAR_LENGTH = Math.hypot(BASKET.r, LIBRARY.strike);
const BAR_REST = 70;
const BAR_STRIKE = -deg(Math.atan2(BASKET.r, LIBRARY.strike));

// One keystroke every STRIKE ms: the ripple runs across the fan once a stroke, and the carriage creeps a step per stroke
// for six strokes before the lever throws it back and the platen feeds a line.
const STRIKE = 1400;
const LINE = 6;
const CREEP = 0.2;

// Hold timing of the formations only the library uses. A hold plays 96% of a turn, like the landing engine's bodies, so a
// hold ends somewhere new; twenty-four samples keep every unit within a world unit of its last keyframe.
const SWEEP = { frames: 24, reach: 0.96 } as const;

// Laps per unit of hold step for the formations that circulate: a hold carries every cube about as far as the landing
// engine's bodies carry theirs. The latest post plays half a step in eight keyframes (BODY_MOVE), so its type runs
// slower, no further between keyframes than the gap between two characters.
const TYPE_LAPS = 1.5;
const RIFFLE_LAPS = 1.2;
const INDEX_LAPS = 0.7;
const MAIL_LAPS = 1.15;
// How much faster a belt's return run goes than the rest of it.
const RETURN = 2.5;

// A point `s` turns round a flat belt: a straight run `run` long, a half turn of radius `r`, the run back and the other
// half turn. Returns [along, across]: the first run goes from +run/2 to -run/2 at across 0, the return run comes back at
// across 2r, `fast` times as quick as the rest of the belt (a carriage return), so most cubes ride the first run.
function belt(s: number, run: number, r: number, fast: number): [number, number] {
  const turn = Math.PI * r;
  let d = frac(s) * (run + 2 * turn + run / fast);
  if (d < run) return [run / 2 - d, 0];
  d -= run;
  if (d < turn) return [-run / 2 - Math.sin(d / r) * r, r - Math.cos(d / r) * r];
  d -= turn;
  if (d < run / fast) return [-run / 2 + d * fast, 2 * r];
  d -= run / fast;
  return [run / 2 + Math.sin(d / r) * r, r + Math.cos(d / r) * r];
}

// One draw call per material for a list of repeated pieces (key caps, stems, ridges), with the edge lines merged too.
function merged(k: Kit, list: BufferGeometry[], material: Material) {
  const geo = mergeGeometries(list);
  list.forEach((g) => g.dispose());
  return k.solid(geo, material, undefined, 30);
}

// A cylinder lying along x, the axis the platen, its knobs and the rails share.
function across(k: Kit, r: number, length: number, seg: number, material: Material, at: Vec) {
  return k.solid(new CylinderGeometry(r, r, length, seg).rotateZ(Math.PI / 2), material, at);
}

// The keyboard: four stepped banks, each a part of its own so the lit bank can rise. The front bank carries the space bar
// between two shift keys; the three behind carry the character keys, staggered row by row like a real keyboard.
function keyBanks(k: Kit) {
  const { m } = k;
  BANKS.forEach((b, i) => {
    const bank = k.part(`bank${i}`);
    bank.add(k.box(3.3, b.top - FRAME_TOP, 0.32, m.panel, [0, (FRAME_TOP + b.top) / 2, b.z]));
    const caps: BufferGeometry[] = [];
    const stems: BufferGeometry[] = [];
    const count = i === 3 ? 9 : 10;
    const keys = i === 0 ? [-1.26, -0.95, 0.95, 1.26] : Array.from({ length: count }, (_, c) => (c - (count - 1) / 2) * 0.31 + i * 0.07 - 0.1);
    for (const x of keys) {
      stems.push(new CylinderGeometry(0.03, 0.03, 0.13, 6).translate(x, b.top + 0.065, b.z));
      caps.push(new CylinderGeometry(0.12, 0.125, 0.06, 16).translate(x, b.top + 0.15, b.z));
    }
    if (i === 0) {
      for (const x of [-0.5, 0.5]) stems.push(new CylinderGeometry(0.03, 0.03, 0.13, 6).translate(x, b.top + 0.065, b.z));
      caps.push(new BoxGeometry(1.5, 0.06, 0.14).translate(0, b.top + 0.15, b.z));
    }
    bank.add(merged(k, stems, m.metal), merged(k, caps, m.body));
  });
  // The lamp bar glows along the front edge of whichever bank the state lights.
  const lamp = k.part("lamp", lampPose(1));
  lamp.add(k.box(3.3, 0.035, 0.04, m.crystal));
}

// The type-bar basket: a half-round segment in front of the platen, its pivot rim, the nine bars and the crystal under
// the printing point. Returns the bars' tilt groups for the strike ripple and the crystal for its idle turn.
function basket(k: Kit) {
  const { m } = k;
  const part = k.part("basket");
  part.add(k.solid(new CylinderGeometry(BASKET.r + 0.06, BASKET.r - 0.2, 0.5, 20, 1, true, -Math.PI / 2, Math.PI), m.deep, [0, BASKET.y - 0.25, BASKET.z]));
  part.add(k.solid(new TorusGeometry(BASKET.r, 0.035, 6, 24, Math.PI).rotateX(Math.PI / 2), m.violet, [0, BASKET.y, BASKET.z], 40));
  const bar = mergeGeometries([
    new BoxGeometry(0.045, BAR_LENGTH, 0.035).translate(0, BAR_LENGTH / 2, 0),
    new BoxGeometry(0.1, 0.08, 0.06).translate(0, BAR_LENGTH - 0.02, 0),
  ]);
  const bars = BAR_ANGLES.map((angle) => {
    const a = rad(angle);
    const swing = new Group();
    swing.position.set(Math.sin(a) * BASKET.r, BASKET.y, BASKET.z + Math.cos(a) * BASKET.r);
    swing.rotation.y = a;
    const tilt = new Group();
    tilt.rotation.x = rad(BAR_REST);
    tilt.add(k.solid(bar, m.metal, undefined, 30));
    swing.add(tilt);
    part.add(swing);
    return tilt;
  });
  const crystal = k.beacon(part, [0, BASKET.y + 0.02, BASKET.z], 0.15, 1.4, 9);
  return { bars, crystal };
}

// The ribbon spools stand on the cheeks either side of the basket. Each is a spinner the holds drive holding an idle group
// the endless loop turns, so the two rotations never fight over one property. The ribbon runs from both up to the guide
// over the printing point.
function spools(k: Kit) {
  const { m } = k;
  const part = k.part("spools");
  const reels = [-1, 1].map((side) => {
    const spin = k.spinner(side < 0 ? "spoolL" : "spoolR", new Group());
    spin.position.set(side * SPOOLS.x, SPOOLS.y, SPOOLS.z);
    const idle = new Group();
    spin.add(idle);
    part.add(spin);
    idle.add(k.cyl(0.32, 0.32, 0.05, 20, m.metal, [0, 0.025, 0]));
    idle.add(k.cyl(0.24, 0.24, 0.16, 20, m.deep, [0, 0.13, 0]));
    idle.add(k.cyl(0.32, 0.32, 0.04, 20, m.violet, [0, 0.23, 0]));
    idle.add(k.cyl(0.05, 0.05, 0.36, 8, m.metal, [0, 0.2, 0]));
    const spokes = [0, 60, 120].map((a) => new BoxGeometry(0.56, 0.03, 0.05).rotateY(rad(a)).translate(0, 0.265, 0));
    idle.add(merged(k, spokes, m.metal));
    return idle;
  });
  const guide: Vec = [0, PLATEN.y + 0.12, BASKET.z - 0.02];
  for (const side of [-1, 1]) k.rod(part, [side * (SPOOLS.x - 0.22), SPOOLS.y + 0.14, SPOOLS.z], guide, 0.035, m.deep);
  part.add(k.box(0.3, 0.06, 0.03, m.metal, [guide[0], guide[1] + 0.05, guide[2]]));
  return reels;
}

// The carriage: body, end plates, the platen roll with its knobs, the paper table and bail, the sheet (its own part, so
// the states feed it out) and the return lever (its own part, so the states throw it). It all rides a creep group the
// idle loop steps along the rail, inside the part the states slide.
function carriage(k: Kit) {
  const { m } = k;
  const part = k.part("carriage");
  const creep = new Group();
  creep.position.x = CREEP;
  part.add(creep);
  creep.add(k.box(3.5, 0.22, 0.7, m.body, [0, 1.62, -1.0]));
  creep.add(k.box(3.54, 0.04, 0.74, m.violet, [0, 1.74, -1.0]));
  for (const side of [-1, 1]) creep.add(k.box(0.08, 0.7, 0.72, m.panel, [side * 1.78, 2.02, -0.97]));

  // The roll turns a line on every carriage return. The knobs have six ridges, so a feed of sixty degrees looks the same
  // as none and the loop can restart without a jump.
  const roll = new Group();
  roll.position.set(0, PLATEN.y, PLATEN.z);
  creep.add(roll);
  roll.add(across(k, PLATEN.r, PLATEN.half * 2, 24, m.deep, [0, 0, 0]));
  const ridges: BufferGeometry[] = [];
  for (const side of [-1, 1]) {
    roll.add(across(k, PLATEN.r + 0.02, 0.05, 24, m.violet, [side * (PLATEN.half - 0.02), 0, 0]));
    roll.add(across(k, 0.2, 0.16, 18, m.body, [side * 1.9, 0, 0]));
    for (let r = 0; r < 3; r++) ridges.push(new BoxGeometry(0.17, 0.42, 0.04).rotateX(rad(r * 60)).translate(side * 1.9, 0, 0));
  }
  roll.add(merged(k, ridges, m.violet));

  // Paper table and bail lean back with the sheet, from the slot where it leaves the platen.
  const table = new Group();
  table.position.set(0, SLOT.y, SLOT.z);
  table.rotation.x = -rad(LIBRARY.lean);
  creep.add(table);
  table.add(k.box(2.9, 1.1, 0.04, m.panel, [0, 0.6, -0.06]));
  table.add(k.box(2.94, 0.05, 0.07, m.violet, [0, 1.15, -0.06]));
  table.add(across(k, 0.025, 2.8, 8, m.metal, [0, 0.3, 0.07]));
  for (const x of [-0.6, 0.6]) table.add(across(k, 0.05, 0.14, 10, m.violet, [x, 0.3, 0.07]));
  for (const side of [-1, 1]) k.rod(table, [side * 1.4, 0.3, 0.07], [side * 1.74, -0.3, 0.06], 0.035, m.metal);
  k.anchor("stacks", table, [0, 1.55, 0]);

  // The sheet runs down through the platen into the housing, so feeding it out only ever reveals more page. Typed lines
  // cover its upper half; each feed brings more of them into view.
  const paper = k.part("paper", {}, creep, false);
  const leaf = new Group();
  leaf.position.set(0, SLOT.y, SLOT.z);
  leaf.rotation.x = -rad(LIBRARY.lean);
  paper.add(leaf);
  leaf.add(k.box(SHEET.w, SHEET.h, 0.02, m.body, [0, LIBRARY.shown - SHEET.h / 2, 0]));
  const lines: BufferGeometry[] = [];
  for (let l = 0; l < 13; l++) {
    const w = l % 5 === 4 ? 0.5 + noise(l, 3) * 0.4 : 1.45 + noise(l, 5) * 0.35;
    lines.push(new BoxGeometry(w, 0.035, 0.006).translate(-0.92 + w / 2, LIBRARY.shown - 0.32 - l * 0.16, 0.014));
  }
  leaf.add(merged(k, lines, m.deep));
  leaf.add(k.box(0.9, 0.06, 0.008, m.violet, [-0.47, LIBRARY.shown - 0.14, 0.015]));
  k.anchor("latest", leaf, [0, LIBRARY.shown + 0.35, 0]);

  // The return lever pivots on the left end plate and reaches forward over the keys.
  const lever = k.part("lever", { x: -1.84, y: 2.3, z: -0.75 }, creep, false);
  const throwArm = new Group();
  lever.add(throwArm);
  throwArm.add(k.cyl(0.07, 0.07, 0.1, 10, m.violet));
  k.rod(throwArm, [0, 0, 0], [-0.28, 0.42, 0.3], 0.05, m.metal);
  k.rod(throwArm, [-0.28, 0.42, 0.3], [-0.3, 0.46, 0.85], 0.05, m.metal);
  throwArm.add(k.box(0.12, 0.05, 0.32, m.violet, [-0.3, 0.47, 1.0]));

  return { creep, roll, throwArm };
}

export function buildLibraryRig(): Rig {
  const k = createKit({ floor: 4.4 });
  const { m } = k;

  const base = k.part("base");
  k.plinth(base, 2.8, 8);

  // Chassis: the frame on the deck, the raised housing the rails sit on, and a cheek either side of the basket.
  const chassis = k.part("chassis");
  chassis.add(k.box(3.6, FRAME_TOP - DECK, 2.9, m.body, [0, (DECK + FRAME_TOP) / 2, -0.05]));
  chassis.add(k.box(3.64, 0.05, 2.94, m.violet, [0, FRAME_TOP - 0.06, -0.05]));
  chassis.add(k.box(3.6, 0.5, 0.9, m.panel, [0, FRAME_TOP + 0.25, -1.05]));
  for (const side of [-1, 1]) {
    chassis.add(k.box(0.85, 0.6, 0.65, m.panel, [side * 1.375, FRAME_TOP + 0.3, -0.275]));
    chassis.add(k.box(0.3, 0.1, 0.66, m.violet, [side * 1.95, 1.47, -1.04]));
  }
  for (const z of [-0.78, -1.3]) chassis.add(across(k, 0.035, 4.2, 10, m.metal, [0, 1.52, z]));
  k.anchor("catalog", chassis, [1.35, 2.15, 1.3]);

  keyBanks(k);
  const { bars, crystal } = basket(k);
  const reels = spools(k);
  const { creep, roll, throwArm } = carriage(k);

  k.units();
  formations(k);

  // The carriage steps one letter per stroke for a line, then the lever throws it home and the platen feeds a line.
  const hold = STRIKE - 260;
  const steps = Array.from({ length: LINE }, (_, s) => [
    { to: CREEP - (s * 2 * CREEP) / LINE, duration: hold },
    { to: CREEP - ((s + 1) * 2 * CREEP) / LINE, duration: 260, ease: "inOut(3)" },
  ]).flat();
  const stroke = STRIKE * LINE;
  k.idle.push(
    () => reels.forEach((reel) => k.loop(animate(reel, { rotateY: -360, duration: 7000, ease: "linear", loop: true }))),
    () =>
      bars.forEach((bar, i) =>
        k.loop(
          animate(bar, {
            rotateX: [
              { to: BAR_STRIKE, duration: 140, ease: "in(2)" },
              { to: BAR_REST, duration: 320, ease: "out(3)" },
            ],
            delay: i * 80,
            loopDelay: STRIKE - 460,
            loop: true,
          }),
        ),
      ),
    () =>
      k.loop(
        animate(creep, {
          x: [...steps, { to: -CREEP, duration: 500 }, { to: CREEP, duration: STRIKE - 500, ease: "inOut(3)" }],
          loop: true,
        }),
      ),
    () =>
      k.loop(
        animate(throwArm, {
          rotateY: [
            { to: 0, duration: stroke },
            { to: -28, duration: 450, ease: "out(3)" },
            { to: 0, duration: STRIKE - 450, ease: "inOut(3)" },
          ],
          loop: true,
        }),
      ),
    () =>
      k.loop(
        animate(roll, {
          rotateX: [
            { to: 0, duration: stroke },
            { to: 60, duration: 450, ease: "inOut(3)" },
            { to: 60, duration: STRIKE - 450 },
          ],
          loop: true,
        }),
      ),
    () => k.loop(animate(crystal, { rotateY: 360, duration: 10000, ease: "linear", loop: true })),
  );

  return k.finish();
}

// Every formation reads as part of the typing: keys flying to the page, lines of type, the finished manuscript, the topic
// index fanned over the keys, and mail leaving the page. All cubes look alike, so which slot a cube takes changes no
// picture; LIBRARY.order picks it (and LIBRARY.turn the phase) so a cube's slots in neighbouring formations lie far apart,
// and each beat throws the cubes across the machine the way the landing engine's chapters throw them across its tiers.
function formations(k: Kit) {
  const slot = (n: number, shape: Shape) => {
    const [a, b] = LIBRARY.order[shape];
    return (a * n + b) % UNIT_COUNT;
  };
  const lean = rad(LIBRARY.lean);

  // Hero: keys fly off the front of the keyboard, over the basket into the page, back down behind the carriage and round
  // one side to the keys again, then round the other side: a closed figure, so a cube never jumps.
  const centre: Vec[] = [
    [0, 2.15, 1.7],
    [0, 3.15, 1.15],
    [0, 3.9, 0.15],
    [0, 4.05, -0.9],
    [0, 3.6, -2.25],
  ];
  const lobe = (side: number): Vec[] => [
    [side * 2.0, 2.45, -2.45],
    [side * 3.2, 1.65, -0.95],
    [side * 3.2, 1.3, 0.85],
    [side * 1.95, 1.5, 2.3],
  ];
  const flight = path([...centre, ...lobe(1), ...centre, ...lobe(-1), must(centre[0], "flight start")]);
  k.formations["library:orbit"] = (u, step) => {
    const n = slot(u, "orbit");
    return unit(flight(frac(n / UNIT_COUNT + LIBRARY.turn.orbit / 360 + step)), 34, n * 40 + step * 180, 17, 1);
  };
  k.moving["library:orbit"] = { ...ORBIT_MOVE };

  // Latest: three lines of type standing off the page. Each line is a ribbon of type running round a flat belt: the run
  // nearest the camera creeps left as the carriage carries a typed line, the far run flies back right like a carriage
  // return, so the type ripples along every line through the hold while the paper feeds the lines up and the carriage
  // creeps left. The lines follow wherever the state puts the sheet.
  k.formations["library:feature"] = (u, step, s: RigState) => {
    const n = slot(u, "feature");
    const [tx, ty, tz] = sheetTop(s.parts);
    const line = Math.floor(n / 9);
    const [along, across] = belt((n % 9) / 9 + line / 27 + step * TYPE_LAPS + LIBRARY.turn.feature / 360, 3.0, 0.3, RETURN);
    const down = 0.32 + line * 0.5 - step * 0.6;
    const out = 0.9 + line * 0.12 - across;
    return unit(
      [tx + along - step * 0.62, ty - down * Math.cos(lean) + out * Math.sin(lean), tz + down * Math.sin(lean) + out * Math.cos(lean)],
      -LIBRARY.lean,
      along * 40,
      0,
      1,
    );
  };
  k.moving["library:feature"] = { ...BODY_MOVE };

  // Archive: the finished manuscript riffled like a flip book, nine pages of three cubes standing round the binding behind
  // the machine, the whole book turning over and over through the hold.
  k.formations["library:manuscript"] = (u, step) => {
    const n = slot(u, "manuscript");
    const page = Math.floor(n / 3);
    const r = 0.7 + (n % 3) * 0.45;
    const a = (page / 9 + step * RIFFLE_LAPS + LIBRARY.turn.manuscript / 360) * TAU;
    const h = rad(LIBRARY.binding);
    const [px, py, pz] = LIBRARY.book;
    const flat = Math.cos(a) * r;
    return unit([px + Math.cos(h) * flat, py + Math.sin(a) * r, pz - Math.sin(h) * flat], deg(a), LIBRARY.binding, 0, 1);
  };
  k.moving["library:manuscript"] = { ...SWEEP };

  // Topics: the index fanned like a hand of cards from the lit bank, three arcs of cards. Each arc is a belt: the cards
  // deal slowly along the front of the fan toward the camera's right, tuck round its end and fly back behind it.
  const arcs = [
    { r: 1.4, count: 7, from: 0 },
    { r: 2.1, count: 9, from: 7 },
    { r: 2.8, count: 11, from: 16 },
  ];
  const FAN = rad(78);
  k.formations["library:index"] = (u, step, s: RigState) => {
    const n = slot(u, "index");
    const ring = n < 7 ? 0 : n < 16 ? 1 : 2;
    const arc = must(arcs[ring], "index arc");
    const lamp = s.parts?.lamp ?? lampPose(2);
    const py = (lamp.y ?? 0) + 0.25;
    const pz = (lamp.z ?? 0) + 0.2 - ring * 0.28;
    const [along, across] = belt((n - arc.from) / arc.count - step * INDEX_LAPS + LIBRARY.turn.index / 360, 2 * FAN * arc.r, 0.15, RETURN);
    const a = along / arc.r;
    return unit([Math.sin(a) * arc.r, py + Math.cos(a) * arc.r, pz - across], 0, ring * 30 + deg(a) * 0.5, -deg(a), 1);
  };
  k.moving["library:index"] = { ...SWEEP };

  // Follow: three lanes of mail leave the top of the page, side by side square to their heading, on high arcs out to the
  // camera's right and come back low, each a closed loop the cubes ride round through the hold. The lanes splay apart, so
  // no lane crosses another.
  k.formations["library:mail"] = (u, step, s: RigState) => {
    const n = slot(u, "mail");
    const lane = n % 3;
    const [tx, ty, tz] = sheetTop(s.parts);
    const middle = rad(LIBRARY.mail);
    const side = (lane - 1) * 0.7;
    const head = rad(LIBRARY.mail + (lane - 1) * 24);
    const reach = 3.5 - lane * 0.2;
    const a = (Math.floor(n / 3) / 9 + lane / 27 + step * MAIL_LAPS) * TAU + rad(LIBRARY.turn.mail);
    const along = (1 - Math.cos(a)) / 2;
    const lift = Math.sin(a) * (Math.sin(a) > 0 ? 1 : 0.5);
    return unit(
      [
        tx + Math.cos(middle) * side + Math.sin(head) * reach * along,
        ty + 0.3 - 1.1 * along + lift,
        tz + 0.25 - Math.sin(middle) * side + Math.cos(head) * reach * along,
      ],
      0,
      deg(head) + 90 * along,
      0,
      1,
    );
  };
  k.moving["library:mail"] = { ...SWEEP };

  // Listing windows: the ribbon coiled round the machine, a double helix narrowing from the deck to above the carriage.
  k.formations["library:spiral"] = (u, step) => {
    const n = slot(u, "spiral");
    const y = 0.95 + (n / LAST) * 3.3;
    const r = 3.25 - (y - 0.95) * 0.28;
    const a = (n / LAST) * TAU * 1.6 + (n % 2) * Math.PI + step * TAU + rad(LIBRARY.turn.spiral);
    return unit([Math.sin(a) * r, y + Math.sin(step * TAU * 2 + n) * 0.12, Math.cos(a) * r], 0, deg(a), 0, 1);
  };
  k.moving["library:spiral"] = { ...BODY_MOVE };

  // Listing windows: keys hovering over the front three banks, pressed in a wave that runs along each row while the rows
  // scroll a key to the left.
  k.formations["library:keys"] = (u, step) => {
    const n = slot(u, "keys");
    const row = Math.floor(n / 9);
    const col = n % 9;
    const b = must(BANKS[row], "key bank");
    const press = (1 - Math.cos((step * 1.5 - col / 9 - row * 0.15) * TAU)) / 2;
    return unit([(col - 4) * 0.34 + row * 0.07 - step * 0.34, b.top + 0.95 + press * 0.45, b.z], 0, LIBRARY.turn.keys + col * 8 + step * 90, 0, 1);
  };
  k.moving["library:keys"] = { ...SWEEP };

  // Listing windows: the ribbon's figure eight round the two spools, crossing over itself above the printing point.
  k.formations["library:reel"] = (u, step) => {
    const n = slot(u, "reel");
    const t = (n / UNIT_COUNT + step) * TAU + rad(LIBRARY.turn.reel);
    const d = 1 + Math.sin(t) ** 2;
    return unit([(2.1 * Math.cos(t)) / d, 3.05 + Math.sin(t) * 0.35, -0.15 + (1.5 * Math.sin(t) * Math.cos(t)) / d], 0, deg(t), 0, 1);
  };
  k.moving["library:reel"] = { ...SWEEP };

  // Listing windows: three pages of nine fanning off the top of the sheet, swinging like a hand of cards.
  k.formations["library:sheets"] = (u, step, s: RigState) => {
    const n = slot(u, "sheets");
    const page = Math.floor(n / 9);
    const cell = n % 9;
    const [tx, ty, tz] = sheetTop(s.parts);
    const fan = (page - 1) * 0.62 + Math.sin((step * 1.5 + page / 3) * TAU + rad(LIBRARY.turn.sheets)) * 0.35;
    const cx = ((cell % 3) - 1) * 0.32;
    const cy = (Math.floor(cell / 3) - 1) * 0.32;
    const c = Math.cos(fan);
    const sn = Math.sin(fan);
    return unit([tx + sn * 1.7 + cx * c + cy * sn, ty - 1.1 + c * 1.7 - cx * sn + cy * c, tz + 0.45 + page * 0.1], 0, 0, -deg(fan), 1);
  };
  k.moving["library:sheets"] = { ...SWEEP };
}
