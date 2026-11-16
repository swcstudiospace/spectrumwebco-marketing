import { animate } from "animejs";
import { Group, type Material, type Object3D } from "three";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { must } from "@/lib/must";
import { LANDING_BODY, LANDING_ORBIT, createKit, deg, frac, path, rad, tilt, unit, type Formation, type Kit, type Rig, type Vec } from "@/lib/rigs/kit";
import { WIRE } from "@/lib/rigs/states/wire";
import type { RigState } from "@/lib/rigs/types";

const APOTHEM = WIRE.drumRadius * Math.cos(Math.PI / 6);
const TILE_X = [-1.35, -0.81, -0.27, 0.27, 0.81, 1.35];
const S = WIRE.scale;

// Cubes live in world space while the tower is scaled and parked at engineX. The body figures centre on CX, left of the
// tower's axis, because every figure's centroid must stay off the +x side (lib/rigs/news-rigs.test.ts); 0.4 world units
// is under two cube widths, too little to read as off-centre around a tower this size.
const CX = 0.3;
const CZ = WIRE.towerZ * S;
const ROW_Y = WIRE.rows.map((r) => (WIRE.boardY + r) * S);
const BOARD_TOP = (WIRE.boardY + 1.1) * S;
const GALLERY_Y = WIRE.towerTop * S;
const UPLINK_Y = WIRE.uplinkY * S;

// A body hold samples the figure sixteen times over 0.96 of a step; every unit covers STRIDE world units per sample,
// under the one-unit wrap-jump cap, so each hold carries a cube about fourteen units along its path.
const KEYFRAME = LANDING_BODY.reach / LANDING_BODY.frames;
const STRIDE = 0.9;
const PER_STEP = STRIDE / KEYFRAME;
// Degrees a cube turns about its own axes per world unit it travels: under the 45-degree yaw cap at STRIDE.
const YAW_PER_UNIT = 26;
const FLIP_PER_UNIT = 70;

// A listing window's hold continues the window before it (lib/rigs/states/wire.ts), so its step starts `lap` holds on.
function heldStep(step: number, s: RigState): number {
  const extra = s.extra;
  const lap = typeof extra === "object" && extra !== null && "lap" in extra && typeof extra.lap === "number" ? extra.lap : 0;
  return step + lap * LANDING_BODY.reach;
}

/** A closed loop walked by arc length; `length` is its world length. */
type Track = { at: (t: number) => Vec; length: number };

/** Samples a closed loop (`at(0)` meets `at(1)`) into a Track. */
function loop(at: (t: number) => Vec, samples = 192): Track {
  const points = Array.from({ length: samples + 1 }, (_, i) => at(i / samples));
  let length = 0;
  for (let i = 1; i <= samples; i++) {
    const a = must(points[i - 1], "loop point");
    const b = must(points[i], "loop point");
    length += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  }
  const walk = path(points);
  return { at: (t: number) => walk(frac(t)), length };
}

/** Unit `slot` of `count` on `track`, carried `travel` world units along it. */
function onLoop(track: Track, slot: number, count: number, travel: number, flip = 0) {
  const at = track.at(slot / count + travel / track.length);
  return unit(at, slot * 37 + travel * flip, slot * 40 + travel * YAW_PER_UNIT, 0, 1);
}

// Each figure deals the cubes to its slots in its own order (`order` is coprime to the unit count), so on a chapter
// change every cube crosses the stage to a new place instead of sliding into its neighbour's.
function dealt(order: number, figure: Formation): Formation {
  return (n, step, s) => figure((n * order) % UNIT_COUNT, step, s);
}

function drum(k: Kit, parent: Object3D, row: number) {
  const { m } = k;
  const holder = new Group();
  holder.position.set(0, must(WIRE.rows[row], "wire row"), 0.02);
  holder.rotation.z = Math.PI / 2;
  parent.add(holder);
  const drive = k.spinner(`drum${row}`, new Group());
  const flip = new Group();
  holder.add(drive);
  drive.add(flip);
  flip.add(k.cyl(WIRE.drumRadius, WIRE.drumRadius, 3.3, 6, m.panel, undefined, 20));
  flip.add(k.cyl(0.06, 0.06, 3.62, 8, m.metal));
  for (const y of [-1.68, 1.68]) flip.add(k.cyl(WIRE.drumRadius + 0.02, WIRE.drumRadius + 0.02, 0.06, 6, m.violet, [0, y, 0], 20));
  const looks: Material[] = [m.violet, m.deep, m.body, m.crystal];
  for (let f = 0; f < 6; f++) {
    const a = ((f + 0.5) / 6) * Math.PI * 2;
    TILE_X.forEach((x, t) => {
      const lit = (t + f + row) % 5 === 0;
      const look = lit ? looks[3] : looks[(t * 2 + f + row) % 3];
      const tile = k.box(0.2, 0.46, 0.024, look, [Math.sin(a) * (APOTHEM + 0.012), -x, Math.cos(a) * (APOTHEM + 0.012)]);
      tile.rotation.y = a;
      flip.add(tile);
    });
  }
  return flip;
}

// The lattice's half width at height y: wide on the deck, narrowing to the gallery.
function towerHalf(y: number) {
  return 1.0 - 0.7 * ((y - WIRE.deck) / (WIRE.towerTop - WIRE.deck));
}

function towerCorners(y: number): Vec[] {
  const h = towerHalf(y);
  const z = WIRE.towerZ;
  return [
    [-h, y, z - h],
    [h, y, z - h],
    [h, y, z + h],
    [-h, y, z + h],
  ];
}

function lattice(k: Kit, parent: Object3D) {
  const { m } = k;
  const levels = [WIRE.deck, 1.7, 2.85, 3.95, 5.0, WIRE.towerTop];
  const rings = levels.map(towerCorners);
  const foot = must(rings[0], "tower foot");
  const head = must(rings[rings.length - 1], "tower head");
  foot.forEach((c, i) => {
    k.rod(parent, c, must(head[i], "tower head corner"), 0.13, m.body);
    parent.add(k.box(0.3, 0.12, 0.3, m.deep, [c[0], WIRE.deck + 0.06, c[2]]));
  });
  rings.forEach((ring, level) => {
    if (level === 0) return;
    const below = must(rings[level - 1], "tower ring");
    for (let i = 0; i < 4; i++) {
      const next = (i + 1) % 4;
      k.rod(parent, must(ring[i], "corner"), must(ring[next], "corner"), 0.07, level % 2 ? m.violet : m.metal);
      // Zig-zag bracing, alternating each bay, as on a guyed broadcast tower.
      const [from, to] = level % 2 ? [below[i], ring[next]] : [below[next], ring[i]];
      k.rod(parent, must(from, "brace"), must(to, "brace"), 0.045, m.metal);
    }
  });
}

export function buildWireRig(): Rig {
  // The engine scales the deck; the ping and click plane rest on its top in world space. The cubes idle livelier than the
  // landing's CUBE_IDLE, so the tower still crackles between scroll beats.
  const k = createKit({ floor: 4.0, surface: WIRE.deck * S, unitIdle: { spin: 70, tilt: 18, sway: 8, hover: 0.12 } });
  const { m } = k;
  const tz = WIRE.towerZ;

  const engine = k.part("engine", { scale: S, x: WIRE.engineX }, undefined, false);
  const base = k.part("base", {}, engine);
  const deck = k.plinth(base, 2.3, 8);

  const rail = k.part("rail", {}, engine);
  rail.add(k.torus(WIRE.railRadius, 0.035, m.violet, [0, WIRE.railY, 0]));
  rail.add(k.torus(WIRE.railRadius, 0.018, m.metal, [0, WIRE.railY - 0.08, 0]));
  for (let p = 0; p < 8; p++) {
    const a = ((p + 0.5) / 8) * Math.PI * 2;
    const at: Vec = [Math.sin(a) * WIRE.railRadius, 0, Math.cos(a) * WIRE.railRadius];
    rail.add(k.box(0.06, WIRE.railY - deck, 0.06, m.metal, [at[0], (WIRE.railY + deck) / 2, at[2]]));
  }
  // The three desk consoles under the board, SI, Tech and Web3, each with a lit screen. They stand on the rail part so
  // the base part's top stays the deck the ping rests on.
  [-1.15, 0, 1.15].forEach((x, i) => {
    rail.add(k.box(0.72, 0.34, 0.42, i === 1 ? m.violet : m.body, [x, deck + 0.17, 1.15]));
    const screen = k.box(0.58, 0.26, 0.03, m.crystal, [x, deck + 0.46, 1.02]);
    screen.rotation.x = -0.35;
    rail.add(screen);
  });
  k.anchor("ticker", rail, [0, WIRE.railY + 0.35, WIRE.railRadius]);

  const tower = k.part("tower", {}, engine);
  lattice(k, tower);
  // Microwave dishes on the lattice's flanks, above the board.
  for (const side of [-1, 1]) {
    const y = 4.75;
    const x = side * (towerHalf(y) + 0.1);
    const dish = k.cyl(0.34, 0.22, 0.12, 16, m.panel, [x, y, tz], 40);
    dish.rotation.z = Math.PI / 2;
    tower.add(dish, k.box(0.16, 0.06, 0.06, m.violet, [x + side * 0.12, y, tz]));
  }

  const board = k.part("board", { y: WIRE.boardY, z: WIRE.boardZ }, engine);
  board.add(k.box(3.96, 0.14, 0.62, m.body, [0, 1.0, 0]), k.box(3.96, 0.14, 0.62, m.body, [0, -1.0, 0]));
  for (const x of [-1.98, 1.98]) board.add(k.box(0.16, 2.14, 0.62, m.body, [x, 0, 0]));
  board.add(k.box(3.98, 0.04, 0.64, m.violet, [0, 1.09, 0]), k.box(3.98, 0.04, 0.64, m.violet, [0, -1.09, 0]));
  board.add(k.box(3.8, 1.9, 0.04, m.deep, [0, 0, -0.28]));
  for (const y of [-0.3, 0.3]) board.add(k.box(3.8, 0.03, 0.5, m.metal, [0, y, -0.02]));
  // Brackets from the board's back to the lattice's front face.
  for (const x of [-0.5, 0.5]) for (const y of [-0.72, 0.72]) board.add(k.box(0.14, 0.14, 0.24, m.deep, [x, y, -0.42]));
  const drums = WIRE.rows.map((_, row) => drum(k, board, row));
  WIRE.desks.forEach((desk, row) => {
    const tab = k.part(`tab-${desk}`, { x: -2.12, y: WIRE.rows[row] }, board, false);
    tab.add(k.box(0.12, 0.34, 0.5, row === 1 ? m.violet : m.panel));
    k.anchor(desk, board, [-1.45, must(WIRE.rows[row], "wire row") + 0.12, 0.3]);
  });
  k.gem(board, [0, 1.36, 0], 0.11, 1.5);
  k.anchor("board", board, [1.3, 1.45, 0.2]);

  const mast = k.part("mast", {}, engine);
  const top = WIRE.towerTop;
  const beaconY = WIRE.beacon[1];
  // The gallery that caps the lattice, railed, with three sector antenna panels round the mast foot.
  mast.add(k.cyl(0.95, 0.78, 0.14, 8, m.panel, [0, top + 0.07, tz]));
  mast.add(k.torus(0.97, 0.03, m.violet, [0, top + 0.15, tz]));
  mast.add(k.torus(0.93, 0.02, m.metal, [0, top + 0.46, tz]));
  for (let p = 0; p < 4; p++) {
    const a = ((p + 0.5) / 4) * Math.PI * 2;
    mast.add(k.box(0.04, 0.3, 0.04, m.metal, [Math.sin(a) * 0.93, top + 0.3, tz + Math.cos(a) * 0.93]));
  }
  mast.add(k.cyl(0.07, 0.14, beaconY - top, 8, m.metal, [0, (beaconY + top) / 2, tz]));
  for (let p = 0; p < 3; p++) {
    const a = ((p + 0.5) / 3) * Math.PI * 2;
    const panel = k.box(0.22, 0.62, 0.07, p === 0 ? m.violet : m.body, [Math.sin(a) * 0.34, top + 0.55, tz + Math.cos(a) * 0.34]);
    panel.rotation.y = a;
    mast.add(panel);
  }
  const uplinkHolder = new Group();
  uplinkHolder.position.set(0, WIRE.uplinkY, tz);
  mast.add(uplinkHolder);
  const uplink = k.spinner("uplink", new Group());
  const sweep = new Group();
  uplinkHolder.add(uplink);
  uplink.add(sweep);
  [0.62, 0.46, 0.3].forEach((r, i) => {
    sweep.add(k.torus(r, 0.022, i === 1 ? m.violet : m.metal, [0, i * 0.24 - 0.24, 0]));
    for (let s = 0; s < 4; s++) {
      const a = ((s + i * 0.5) / 4) * Math.PI * 2;
      sweep.add(k.box(0.08, 0.08, 0.08, i === 1 ? m.crystal : m.deep, [Math.sin(a) * r, i * 0.24 - 0.24, Math.cos(a) * r]));
    }
  });
  const crystal = k.beacon(mast, WIRE.beacon, 0.22, 1.5, 13);
  // Broadcast rings swell out of the beacon on the idle loop.
  k.ripple(mast, WIRE.beacon, 0.5, 3, 2600);
  k.rod(mast, [0, beaconY + 0.3, tz], [0, WIRE.spire, tz], 0.04, m.metal);
  const tip = k.gem(mast, [0, WIRE.spire + 0.06, tz], 0.07, 1.6);
  k.anchor("uplink", mast, [0, WIRE.spire + 0.3, tz]);

  k.units();

  // Hero: three broadcast rings at three heights, tilted against each other and turning against each other.
  const bands = [
    { r: 3.3, y: 1.55, tilt: 12, rate: 52, phase: 0 },
    { r: 2.65, y: 5.3, tilt: -15, rate: -62, phase: 13 },
    { r: 1.95, y: 8.25, tilt: 10, rate: 74, phase: 27 },
  ];
  k.formations["wire:orbit"] = (n, step) => {
    const band = must(bands[n % 3], "band");
    const a = rad((Math.floor(n / 3) / 9) * 360 + band.phase + band.rate * step);
    const p = tilt([Math.sin(a) * band.r, 0, Math.cos(a) * band.r], band.tilt);
    return unit([p[0], p[1] + band.y, p[2]], band.tilt, deg(a) + 90, 0, 1);
  };
  k.moving["wire:orbit"] = { ...LANDING_ORBIT };

  // Top story: three rows of flaps run round the board on rounded-square tracks at the drum heights, flipping as they
  // pass its face; the middle row runs the other way.
  const flapTrack = (y: number, dir: number) =>
    loop((t) => {
      const a = dir * t * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      return [CX + Math.sign(s) * Math.abs(s) ** 0.5 * 3.0, y + Math.sin(a * 3) * 0.1, CZ + 0.05 + Math.sign(c) * Math.abs(c) ** 0.5 * 2.4];
    });
  const flapTracks = ROW_Y.map((y, row) => flapTrack(y, row === 1 ? -1 : 1));
  k.formations["wire:flaps"] = dealt(17, (n, step) => {
    const row = n % 3;
    return onLoop(must(flapTracks[row], "flap track"), Math.floor(n / 3) + row / 3, 9, step * PER_STEP * 0.92, FLIP_PER_UNIT);
  });
  k.moving["wire:flaps"] = { ...LANDING_BODY };

  // Archive: two ticker bands crawl round the tower against each other, one under the board and one above it, with a
  // travelling crest; each listing window carries them on (heldStep).
  const tickerLow = loop((t) => {
    const a = t * Math.PI * 2;
    return [CX + Math.sin(a) * 3.1, WIRE.railY * S + Math.sin(a * 3) * 0.3, CZ + 0.2 + Math.cos(a) * 3.1];
  });
  const tickerHigh = loop((t) => {
    const a = -t * Math.PI * 2;
    return [CX + Math.sin(a) * 2.3, (BOARD_TOP + GALLERY_Y) / 2 + Math.sin(a * 4) * 0.32, CZ + Math.cos(a) * 2.3];
  });
  k.formations["wire:ticker"] = dealt(17, (n, step, s) => {
    const travel = heldStep(step, s) * PER_STEP;
    return n < 14 ? onLoop(tickerLow, n, 14, travel, FLIP_PER_UNIT) : onLoop(tickerHigh, n - 14, 13, travel, FLIP_PER_UNIT);
  });
  k.moving["wire:ticker"] = { ...LANDING_BODY };

  // No stories yet: packets climb a helix round the mast above the board, spray out of the uplink and fall back in a
  // wide umbrella, one fountain loop.
  const fountain = loop((t) => {
    const rise = 0.5;
    const spray = 0.8;
    let r: number;
    let y: number;
    if (t < rise) {
      const u = t / rise;
      r = 1.75 - u * 0.15;
      y = BOARD_TOP + 0.55 + u * (UPLINK_Y + 0.6 - BOARD_TOP - 0.55);
    } else if (t < spray) {
      const u = (t - rise) / (spray - rise);
      r = 1.6 + Math.sin((u * Math.PI) / 2) * 1.8;
      y = UPLINK_Y + 0.6 + Math.sin(u * Math.PI) * 0.45 - u * u * (UPLINK_Y + 0.6 - BOARD_TOP - 0.2);
    } else {
      const u = (t - spray) / (1 - spray);
      r = 3.4 - (1 - Math.cos(u * Math.PI)) * 0.825;
      y = BOARD_TOP + 0.2 + u * 0.35;
    }
    const a = t * Math.PI * 4;
    return [CX + Math.sin(a) * r, y, CZ + Math.cos(a) * r];
  });
  k.formations["wire:uplink"] = dealt(7, (n, step) => onLoop(fountain, n, UNIT_COUNT, step * PER_STEP));
  k.moving["wire:uplink"] = { ...LANDING_BODY };

  // The desks: three satellites, one per desk, each a spinning ring of nine, orbit the tower at the board's row heights.
  const DESK_ORBIT = 3.45;
  const DESK_RING = 0.42;
  k.formations["wire:desks"] = dealt(17, (n, step) => {
    const desk = n % 3;
    const i = Math.floor(n / 3);
    const orbit = (desk / 3) * Math.PI * 2 + step * Math.PI * 0.9;
    const spin = (i / 9) * Math.PI * 2 + step * Math.PI * 2.4;
    const cx = CX + Math.sin(orbit) * DESK_ORBIT;
    const cz = CZ + 0.35 + Math.cos(orbit) * DESK_ORBIT;
    const at: Vec = [cx + Math.cos(orbit) * Math.cos(spin) * DESK_RING, must(ROW_Y[desk], "desk row") + Math.sin(spin) * DESK_RING, cz - Math.sin(orbit) * Math.cos(spin) * DESK_RING];
    return unit(at, deg(spin), deg(orbit) + i * 40, 0, 1);
  });
  k.moving["wire:desks"] = { ...LANDING_BODY };

  // How we report: one relay saddle round the whole tower, low past the board's face and the tower's back and high
  // past its flanks, so the stories are walked round every side.
  const relay = loop((t) => {
    const a = t * Math.PI * 2;
    return [CX + Math.sin(a) * 3.2, WIRE.boardY * S + 0.4 - Math.cos(a * 2) * 2.1, CZ + 0.2 + Math.cos(a) * 3.2];
  });
  k.formations["wire:relay"] = (n, step) => onLoop(relay, n, UNIT_COUNT, step * PER_STEP, FLIP_PER_UNIT);
  k.moving["wire:relay"] = { ...LANDING_BODY };

  // Answered: a carrier double helix round the mast above the board; packets climb one strand and come down the other.
  const carrier = loop((t) => {
    const up = t < 0.5;
    const u = up ? t * 2 : (1 - t) * 2;
    const a = t * Math.PI * 4;
    const r = 1.7;
    return [CX + Math.sin(a) * r, BOARD_TOP + 0.45 + u * (UPLINK_Y + 0.35 - BOARD_TOP - 0.45), CZ + Math.cos(a) * r];
  });
  k.formations["wire:carrier"] = dealt(14, (n, step) => onLoop(carrier, n, UNIT_COUNT, step * PER_STEP));
  k.moving["wire:carrier"] = { ...LANDING_BODY };

  // Uplink: the cubes burst out of the uplink in a wide shell, each pulsing out and back on its own beat while the shell
  // turns. The beats pull the shell off centre, so every sampled step is re-centred on CX to keep it over the uplink.
  const burstY = (GALLERY_Y + UPLINK_Y) / 2 + 0.8;
  const shells = new Map<number, Vec[]>();
  const shell = (step: number) => {
    const hit = shells.get(step);
    if (hit) return hit;
    const raw = Array.from({ length: UNIT_COUNT }, (_, n): Vec => {
      const t = (n + 0.5) / UNIT_COUNT;
      const y = 1 - t * 2;
      const ring = Math.sqrt(1 - y * y);
      const a = n * 2.399963 + step * Math.PI * 0.8;
      const reach = 2.0 + 1.9 * (0.5 - 0.5 * Math.cos((step * 1.5 + frac(n * 0.618)) * Math.PI * 2));
      return [Math.cos(a) * ring * reach, y * reach * 0.6, Math.sin(a) * ring * reach];
    });
    const mx = raw.reduce((sum, p) => sum + p[0], 0) / UNIT_COUNT;
    const mz = raw.reduce((sum, p) => sum + p[2], 0) / UNIT_COUNT;
    const out = raw.map((p): Vec => [CX + p[0] - mx, burstY + p[1], CZ + p[2] - mz]);
    shells.set(step, out);
    return out;
  };
  k.formations["wire:burst"] = dealt(22, (n, step) => {
    const a = n * 2.399963 + step * Math.PI * 0.8;
    return unit(must(shell(step)[n], "burst unit"), n * 31 + step * 300, deg(a) + n * 7, 0, 1);
  });
  k.moving["wire:burst"] = { ...LANDING_BODY };

  const flips = (pause: number) =>
    Array.from({ length: 6 }, (_, i) => [
      { to: (i + 1) * 60, duration: 520, ease: "inOut(3)" },
      { to: (i + 1) * 60, duration: pause },
    ]).flat();

  k.idle.push(
    () => drums.forEach((d, row) => k.loop(animate(d, { rotateY: flips(1700 + row * 350), delay: row * 600, loop: true }))),
    () => k.loop(animate(sweep, { rotateY: 360, duration: 7000, ease: "linear", loop: true })),
    () => k.loop(animate(crystal, { rotateY: 360, duration: 10000, ease: "linear", loop: true })),
    () => k.loop(animate(tip, { rotateY: -360, duration: 4000, ease: "linear", loop: true })),
  );

  return k.finish();
}
