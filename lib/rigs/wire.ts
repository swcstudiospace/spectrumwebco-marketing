import { animate } from "animejs";
import { CylinderGeometry, Group, Mesh, Vector3, type Material, type Object3D } from "three";
import { ink } from "@/lib/engine/palette";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { must } from "@/lib/must";
import { LANDING_BODY, LANDING_ORBIT, createKit, deg, frac, path, rad, tilt, unit, type Formation, type Kit, type Rig, type Vec } from "@/lib/rigs/kit";
import { BEAM_LENGTH, WIRE } from "@/lib/rigs/states/wire";
import type { RigState } from "@/lib/rigs/types";

const S = WIRE.scale;
// The platform's top in the engine's units: the plinth's deck plus the turntable plate.
const TOP = WIRE.deck + WIRE.plate;

// Cubes live in world space while the station is scaled and parked at engineX. Every figure is three-fold symmetric
// about the mast (MX, 0), so its centroid stays on the mast's axis.
const MX = WIRE.engineX;
const HEAD_Y = WIRE.head * S;
const DISH_R = WIRE.dishR * S;
const ANGLES = WIRE.dishAngle;

// A body hold samples the figure sixteen times over 0.96 of a step; every unit covers STRIDE world units per sample,
// under the one-unit wrap-jump cap, so each hold carries a cube about fourteen units along its path.
const KEYFRAME = LANDING_BODY.reach / LANDING_BODY.frames;
const STRIDE = 0.9;
const PER_STEP = STRIDE / KEYFRAME;
// Degrees a cube turns about its own axes per world unit it travels: under the 45-degree yaw cap at STRIDE.
const YAW_PER_UNIT = 26;
const FLIP_PER_UNIT = 70;

// The archive's carousel: three groups of nine ride round the station's axis, CAROUSEL_TURN degrees a step, and every
// listing window re-forms them into the next figure of ARCHIVE_FIGURES (lib/rigs/states/wire.ts). A window opens its
// figure on its own camera: one group straight behind the mast and one on either front flank, so each window starts
// mirror-symmetric on screen. The windows turn the camera 18 degrees apiece, so with the hold's 274-degree turn every
// cube runs 104 degrees on round the mast from one window to the next, the way its hold was going.
const CAROUSEL_TURN = 285;
const CAROUSEL_OPEN = 60;

/**
 * A carousel cell: `turn` degrees round from its group's centre, `out` from the axis, `up` high, `across` the tangent;
 * the cube tumbles `tumble` degrees about its own x axis and rolls `roll` about its z axis.
 */
type Cell = { turn: number; out: number; up: number; across: number; tumble: number; roll: number };

/**
 * The carousel's deal: cube `n` leaves a transit in the spine's departure order, rank (n * 7) % 27 (lib/motion/spine.ts),
 * and takes group rank % 3 and slot 8 - rank / 3, so the three groups fill and empty slot 8 first. Each figure puts its
 * higher slots further round, the way the carousel turns, so the leading cubes go first and the rest follow behind
 * them instead of passing through them.
 */
function carouselSeat(n: number): [group: number, slot: number] {
  const rank = (n * 7) % UNIT_COUNT;
  return [rank % 3, 8 - Math.floor(rank / 3)];
}

/** The station's axis in world space: the listing windows sway the engine with their camera turn. */
function axisOf(s: RigState): [number, number] {
  const engine = s.parts?.engine;
  return [engine?.x ?? MX, engine?.z ?? 0];
}

/** World position `r` out from the mast at `degrees` round it, `y` up. */
function round(r: number, y: number, degrees: number): Vec {
  const a = rad(degrees);
  return [MX + Math.sin(a) * r, y, Math.cos(a) * r];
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

/** Control point round the mast: [out, up, degrees]. */
type Round = [r: number, y: number, degrees: number];

/**
 * A smooth closed loop through `controls` round the mast (closed Catmull-Rom), turned `phase` degrees. The loop winds
 * `turn` degrees round the mast per lap (0 or 360), so the last control runs back into the first.
 */
function roundLoop(controls: Round[], phase: number, turn = 0): Track {
  const count = controls.length;
  const ctrl = (k: number): Round => {
    const wrap = Math.floor(k / count);
    const c = must(controls[k - wrap * count], "loop control");
    return [c[0], c[1], c[2] + wrap * turn];
  };
  const spline = (a: number, b: number, c: number, d: number, f: number) =>
    0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f);
  return loop((t) => {
    const u = frac(t) * count;
    const i = Math.floor(u);
    const f = u - i;
    const [p0, p1, p2, p3] = [ctrl(i - 1), ctrl(i), ctrl(i + 1), ctrl(i + 2)];
    const at = (axis: 0 | 1 | 2) => spline(p0[axis], p1[axis], p2[axis], p3[axis], f);
    return round(at(0), at(1), at(2) + phase);
  });
}

/** Unit `slot` of `count` on `track`, carried `travel` world units along it. */
function onLoop(track: Track, slot: number, count: number, travel: number, flip = FLIP_PER_UNIT) {
  const at = track.at(slot / count + travel / track.length);
  return unit(at, slot * 37 + travel * flip, slot * 40 + travel * YAW_PER_UNIT, 0, 1);
}

// Each figure deals the cubes to its slots in its own order (`order` is coprime to the unit count), so on a chapter
// change every cube crosses the stage to a new place instead of sliding into its neighbour's.
function dealt(order: number, figure: Formation): Formation {
  return (n, step, s) => figure((n * order) % UNIT_COUNT, step, s);
}

/** Engine-unit point `r` out from the mast at `degrees` round it. */
function seat(r: number, degrees: number): [number, number] {
  const a = rad(degrees);
  return [Math.sin(a) * r, Math.cos(a) * r];
}

/**
 * One tracking dish: a pedestal on the turntable, a yoke part that pans, and a dish part that tilts on the yoke's
 * trunnion. The dish carries its feed (lit by the state) and its beam (drawn along the boresight when locked). Idle
 * slew and nod groups sit between the posed parts so the scroll timeline and the idle loops never share a property.
 */
function dish(k: Kit, platform: Object3D, desk: number, beamMaterial: Material) {
  const { m } = k;
  const name = must(WIRE.desks[desk], "wire desk");
  const angle = must(ANGLES[desk], "dish angle");
  const [x, z] = seat(WIRE.dishR, angle);
  const pedestal = TOP + 0.62;
  platform.add(k.cyl(0.2, 0.3, 0.62, 8, m.body, [x, TOP + 0.31, z]));
  platform.add(k.cyl(0.31, 0.31, 0.06, 8, m.violet, [x, pedestal, z]));
  // The desk's label floats above its dish.
  k.anchor(name, platform, [x, pedestal + 1.75, z]);

  const yoke = k.part(`yoke-${name}`, { x, y: pedestal, z, rotateY: angle }, platform);
  const slew = new Group();
  yoke.add(slew);
  slew.add(k.cyl(0.32, 0.34, 0.1, 12, m.panel, [0, 0.05, 0]));
  slew.add(k.box(1.76, 0.1, 0.2, m.body, [0, 0.12, 0]));
  for (const side of [-1, 1]) {
    slew.add(k.box(0.09, 0.72, 0.18, m.metal, [side * 0.84, 0.46, 0]));
    const cap = k.cyl(0.1, 0.1, 0.08, 10, m.violet, [side * 0.84, 0.75, 0]);
    cap.rotation.z = Math.PI / 2;
    slew.add(cap);
  }

  const tiltPart = k.part(`dish-${name}`, { y: 0.75, rotateX: -14 }, slew, false);
  const nod = new Group();
  tiltPart.add(nod);
  const bowl = k.cyl(0.68, 0.18, 0.3, 16, m.panel, [0, 0, 0.05], 40);
  bowl.rotation.x = Math.PI / 2;
  const rim = k.torus(0.68, 0.03, desk === 1 ? m.violet : m.metal, [0, 0, 0.2], false);
  nod.add(bowl, rim, k.box(0.36, 0.22, 0.2, m.deep, [0, 0, -0.3]));
  for (let s = 0; s < 3; s++) {
    const a = ((s + 0.25) / 3) * Math.PI * 2;
    k.rod(nod, [Math.sin(a) * 0.6, Math.cos(a) * 0.6, 0.2], [0, 0, WIRE.feed - 0.05], 0.025, m.metal);
  }
  const feed = k.part(`feed-${name}`, { z: WIRE.feed, scale: 0.6 }, nod, false);
  k.gem(feed, [0, 0, 0], 0.1, 1.4);
  const beam = k.part(`beam-${name}`, { z: WIRE.feed, scale: 0.0001 }, nod, false);
  const ray = new Mesh(new CylinderGeometry(0.045, 0.045, BEAM_LENGTH, 6), beamMaterial);
  ray.rotation.x = Math.PI / 2;
  ray.position.z = BEAM_LENGTH / 2;
  beam.add(ray);
  return { slew, nod };
}

/** The uplink mast: a tripod round a column to the head, horns aimed at the three dishes, the crown and the beacon. */
function mast(k: Kit, platform: Object3D) {
  const { m } = k;
  const part = k.part("mast", {}, platform);
  part.add(k.cyl(0.55, 0.65, 0.24, 6, m.panel, [0, TOP + 0.12, 0]));
  const foot = TOP + 0.24;
  const top = WIRE.head - 0.3;
  for (const a of [0, 120, 240]) {
    const [fx, fz] = seat(0.48, a);
    const [tx, tz] = seat(0.14, a);
    k.rod(part, [fx, foot, fz], [tx, top, tz], 0.09, m.body);
  }
  part.add(k.cyl(0.08, 0.11, top - foot, 8, m.metal, [0, (top + foot) / 2, 0]));
  part.add(k.torus(0.36, 0.025, m.violet, [0, 1.75, 0]), k.torus(0.24, 0.02, m.metal, [0, 2.75, 0]));
  part.add(k.cyl(0.36, 0.3, 0.12, 8, m.panel, [0, top + 0.06, 0]));
  // Feed horns, each aimed down the beam at its dish.
  const up = new Vector3(0, 1, 0);
  ANGLES.forEach((angle) => {
    const [x, z] = seat(WIRE.dishR, angle);
    const dir = new Vector3(x, WIRE.trunnion - WIRE.head, z).normalize();
    const horn = k.cyl(0.15, 0.06, 0.3, 8, m.violet, [dir.x * 0.18, WIRE.head + dir.y * 0.18, dir.z * 0.18]);
    horn.quaternion.setFromUnitVectors(up, dir);
    part.add(horn);
  });
  // The crown turns with the scroll (the `uplink` spinner) and spins on its own between beats.
  const holder = new Group();
  holder.position.y = WIRE.head + 0.16;
  part.add(holder);
  const uplink = k.spinner("uplink", new Group());
  holder.add(uplink);
  const crown = new Group();
  uplink.add(crown);
  crown.add(k.torus(0.3, 0.022, m.metal));
  for (let p = 0; p < 4; p++) {
    const a = ((p + 0.5) / 4) * Math.PI * 2;
    const panel = k.box(0.15, 0.26, 0.05, p % 2 ? m.body : m.violet, [Math.sin(a) * 0.3, 0.06, Math.cos(a) * 0.3]);
    panel.rotation.y = a;
    crown.add(panel);
  }
  const beacon: Vec = [0, WIRE.beacon, 0];
  const crystal = k.beacon(part, beacon, 0.16, 1.5, 11);
  // Broadcast rings swell out of the beacon on the idle loop.
  k.ripple(part, beacon, 0.35, 3, 2600);
  k.anchor("uplink", part, [0, WIRE.beacon + 0.55, 0]);
  return { crown, crystal };
}

/** The radar scope: a pedestal, then a scope part (raised and tipped by the state) whose sweep turns on the idle loop. */
function radar(k: Kit, platform: Object3D, glow: Material) {
  const { m } = k;
  const [x, z] = seat(WIRE.fixtureR, WIRE.radarAngle);
  const part = k.part("radar", { x, z }, platform);
  part.add(k.cyl(0.1, 0.16, 0.75, 8, m.metal, [0, TOP + 0.375, 0]));
  part.add(k.cyl(0.2, 0.2, 0.06, 8, m.violet, [0, TOP + 0.75, 0]));
  const scope = k.part("scope", { y: TOP + 0.75 }, part, false);
  scope.add(k.cyl(0.62, 0.62, 0.05, 32, m.deep), k.torus(0.62, 0.025, m.violet, [0, 0.03, 0]));
  const sweep = new Group();
  scope.add(sweep);
  sweep.add(k.box(0.035, 0.035, 0.6, m.crystal, [0, 0.05, 0.3]));
  const wedge = new Mesh(new CylinderGeometry(0.6, 0.6, 0.012, 12, 1, false, 0, 0.8), glow);
  wedge.position.y = 0.04;
  sweep.add(wedge);
  k.gem(scope, [0, 0.12, 0], 0.07, 1.4);
  return sweep;
}

/** Two equipment racks, faced out between the SI and Web3 dishes, with status LEDs that blink on the idle loop. */
function racks(k: Kit, platform: Object3D) {
  const { m } = k;
  const [x, z] = seat(WIRE.fixtureR, WIRE.racksAngle);
  const part = k.part("racks", { x, z, rotateY: WIRE.racksAngle }, platform);
  const leds: Mesh[] = [];
  for (const side of [-1, 1]) {
    const cx = side * 0.3;
    part.add(k.box(0.5, 1.1, 0.42, m.body, [cx, TOP + 0.55, 0]));
    part.add(k.box(0.52, 0.05, 0.44, m.violet, [cx, TOP + 1.12, 0]));
    part.add(k.box(0.42, 0.96, 0.02, m.deep, [cx, TOP + 0.55, 0.22]));
    for (let r = 0; r < 4; r++) {
      const led = new Mesh(new CylinderGeometry(0.02, 0.02, 0.3, 4), m.crystal);
      led.rotation.z = Math.PI / 2;
      led.position.set(cx, TOP + 0.3 + r * 0.2, 0.24);
      part.add(led);
      leds.push(led);
    }
  }
  return leds;
}

/** The console at the front; its screen is the board and tilts with the state. */
function board(k: Kit, platform: Object3D) {
  const { m } = k;
  const [x, z] = seat(WIRE.fixtureR, WIRE.boardAngle);
  const part = k.part("board", { x, z, rotateY: WIRE.boardAngle }, platform);
  part.add(k.box(1.2, 0.46, 0.5, m.body, [0, TOP + 0.23, 0]));
  part.add(k.box(1.22, 0.04, 0.52, m.violet, [0, TOP + 0.48, 0]));
  const screen = k.part("screen", { y: TOP + 0.5, z: -0.12, rotateX: -24 }, part, false);
  screen.add(k.box(1.0, 0.56, 0.05, m.crystal, [0, 0.3, 0]));
  screen.add(k.box(1.06, 0.62, 0.03, m.deep, [0, 0.3, -0.04]));
  k.anchor("board", part, [0, TOP + 1.45, 0]);
}

/** The split-flap ticker round the plinth's edge: the `ticker` spinner turns with the scroll, the band crawls idle. */
function ticker(k: Kit, engine: Object3D) {
  const { m } = k;
  const part = k.part("ticker", {}, engine);
  const r = WIRE.tickerR;
  part.add(k.torus(r, 0.035, m.violet, [0, 0.15, 0]), k.torus(r, 0.025, m.metal, [0, 0.53, 0]));
  for (let c = 0; c < 6; c++) {
    const [x, z] = seat(r - 0.12, c * 60 + 30);
    part.add(k.box(0.14, 0.5, 0.14, m.deep, [x, 0.33, z]));
  }
  k.anchor("ticker", part, [0, 0.95, r]);
  const spin = k.spinner("ticker", new Group());
  part.add(spin);
  const crawl = new Group();
  spin.add(crawl);
  const looks: Material[] = [m.violet, m.deep, m.body, m.crystal];
  const flaps: Group[] = [];
  const tiles = 24;
  for (let t = 0; t < tiles; t++) {
    const a = (t / tiles) * Math.PI * 2;
    const holder = new Group();
    holder.position.set(Math.sin(a) * (r + 0.02), 0.34, Math.cos(a) * (r + 0.02));
    holder.rotation.y = a;
    crawl.add(holder);
    const lit = t % 5 === 0;
    const flap = new Group();
    holder.add(flap);
    flap.add(k.box(0.6, 0.3, 0.05, lit ? m.crystal : must(looks[t % 3], "tile look")));
    if (t % 4 === 1) flaps.push(flap);
  }
  return { crawl, flaps, tiles };
}

export function buildWireRig(): Rig {
  // The engine scales the plinth; the ping and click plane rest on its deck in world space. The cubes idle livelier
  // than the landing's CUBE_IDLE, so the station still crackles between scroll beats.
  const k = createKit({ floor: 4.2, surface: WIRE.deck * S, unitIdle: { spin: 70, tilt: 18, sway: 8, hover: 0.12 } });
  const { m } = k;
  const beamGlow = k.glowMaterial(ink.glow, 0.45);

  const engine = k.part("engine", { scale: S, x: WIRE.engineX }, undefined, false);
  const base = k.part("base", {}, engine);
  k.plinth(base, WIRE.radius, 6);

  const band = ticker(k, engine);

  // The turntable: everything on it turns a third of a turn per listing window (the `platform` spinner).
  const table = k.part("platform", {}, engine);
  const platform = k.spinner("platform", new Group());
  table.add(platform);
  const tableR = WIRE.radius - 0.6;
  platform.add(k.cyl(tableR, tableR, WIRE.plate, 40, m.panel, [0, WIRE.deck + WIRE.plate / 2, 0], 40));
  platform.add(k.torus(tableR, 0.03, m.violet, [0, TOP, 0]));
  // Cable trays from the mast foot to each dish's pedestal: the packet lanes at deck level.
  for (const angle of ANGLES) {
    const [x, z] = seat((WIRE.dishR + 0.55) / 2, angle);
    const tray = k.box(0.12, 0.05, WIRE.dishR - 0.85, m.metal, [x, TOP + 0.025, z]);
    tray.rotation.y = rad(angle);
    platform.add(tray);
  }

  const dishes = WIRE.desks.map((_, d) => dish(k, platform, d, beamGlow));
  const uplink = mast(k, platform);
  const sweep = radar(k, platform, beamGlow);
  const leds = racks(k, platform);
  board(k, platform);

  k.units();

  // Hero: three satellite orbits at three heights round the station, tilted against each other and turning against
  // each other, centred on the rig.
  const orbits = [
    { r: 3.3, y: 1.3, tilt: 8, rate: 50, phase: 0 },
    { r: 2.75, y: 3.75, tilt: -16, rate: -60, phase: 13 },
    { r: 1.85, y: 6.0, tilt: 12, rate: 72, phase: 27 },
  ];
  k.formations["wire:orbit"] = (n, step) => {
    const orbit = must(orbits[n % 3], "orbit");
    const a = rad((Math.floor(n / 3) / 9) * 360 + orbit.phase + orbit.rate * step);
    const p = tilt([Math.sin(a) * orbit.r, 0, Math.cos(a) * orbit.r], orbit.tilt);
    return unit([p[0], p[1] + orbit.y, p[2]], orbit.tilt, deg(a) + 90, 0, 1);
  };
  k.moving["wire:orbit"] = { ...LANDING_ORBIT };

  // Top story: packets stream up over each dish's feed along its beam, past the uplink head, arc out over the station
  // and drop back round the outside of the dish, nine to a lane; the lane keeps clear of the bowl, the feed and the head.
  // A carousel group (carouselSeat) takes a lane whole: the lane of the dish just behind where the archive opens that
  // group, so the groups run on round the mast into the archive.
  const lane: Round[] = [
    [1.55, 3.8, 0],
    [1.0, 4.4, 0],
    [0.72, HEAD_Y + 0.1, 0],
    [1.0, 5.85, 0],
    [2.0, 6.1, 0],
    [3.0, 5.6, 0],
    [3.5, 4.6, 0],
    [3.35, 3.65, 0],
    [2.45, 3.45, 0],
  ];
  const lanes = ANGLES.map((angle) => roundLoop(lane, angle));
  k.formations["wire:packets"] = (n, step) => {
    const [group, slot] = carouselSeat(n);
    // Two places on round the lane, the top story ends with most packets heading the way the archive takes them.
    return onLoop(must(lanes[(group + 1) % 3], "packet lane"), (slot + 2) % 9, 9, step * PER_STEP);
  };
  k.moving["wire:packets"] = { ...LANDING_BODY };

  // Archive: the stories ride the carousel in three groups of nine, and each listing window re-forms them into the next
  // of three figures. Every figure seats the cubes alike (carouselSeat), so a cube keeps its group and its place in it
  // from figure to figure and the groups morph into each other on their way round.
  const carousel = (cell: (slot: number, step: number) => Cell): Formation => (n, step, s) => {
    const [ax, az] = axisOf(s);
    const [group, slot] = carouselSeat(n);
    const c = cell(slot, step);
    const theta = s.cam.rot + CAROUSEL_OPEN + group * 120 + step * CAROUSEL_TURN + c.turn;
    const a = rad(theta);
    const at: Vec = [ax + Math.sin(a) * c.out + Math.cos(a) * c.across, c.up, az + Math.cos(a) * c.out - Math.sin(a) * c.across];
    return unit(at, slot * 11 + c.tumble, theta, c.roll, 1);
  };

  // Stacks: three grids of nine, columns by slot, that flip over like split-flap cards as they go round. Each grid
  // fills from the bottom row and, flipped, empties from the top, so no cube drops or climbs through its column.
  const CELL = 0.44;
  k.formations["wire:stacks"] = carousel((slot, step) => {
    const across = (Math.floor(slot / 3) - 1) * CELL;
    const v = (1 - (slot % 3)) * CELL;
    const flip = (step / LANDING_BODY.reach) * Math.PI;
    return { turn: 0, out: 2.65 + v * Math.sin(flip), up: 4.05 + v * Math.cos(flip), across, tumble: deg(flip), roll: 0 };
  });
  k.moving["wire:stacks"] = { ...LANDING_BODY };

  // Tiers: the groups open into three rings of nine stepped in up the mast, the middle ring set half a place round
  // like brickwork, each ring rippling up and down. The leading cubes take the bottom ring, so the rest land over them.
  k.formations["wire:tiers"] = carousel((slot, step) => {
    const row = 2 - (slot % 3);
    const ripple = Math.sin((step * 2 + row / 3) * Math.PI * 2) * 0.16;
    return { turn: (Math.floor(slot / 3) - 1) * 40 - (row - 1) * 20, out: 2.95 - row * 0.32, up: 3.2 + row * 0.95 + ripple, across: 0, tumble: 0, roll: 0 };
  });
  k.moving["wire:tiers"] = { ...LANDING_BODY };

  // Crown: each group arcs into an arch of nine, so the three make a crown round the uplink that flexes as it turns.
  k.formations["wire:crown"] = carousel((slot, step) => {
    const off = slot - 4;
    const lift = 1 - Math.abs(off) / 4;
    return { turn: off * 13, out: 2.8, up: 3.35 + lift * (1.3 + Math.sin(step * Math.PI * 2) * 0.3), across: 0, tumble: 0, roll: off * 10 };
  });
  k.moving["wire:crown"] = { ...LANDING_BODY };

  // No stories yet: packets climb round the mast to the uplink, spray out of it and fall back in a wide umbrella; three
  // fountains interleaved a third of a turn apart.
  const fountain: Round[] = [
    [0.95, 1.1, 0],
    [0.82, 2.1, 70],
    [0.68, 3.25, 140],
    [0.55, HEAD_Y + 0.3, 200],
    [1.3, 5.8, 235],
    [2.6, 5.9, 265],
    [3.35, 4.25, 295],
    [3.55, 2.65, 320],
    [3.05, 1.35, 340],
    [2.0, 1.15, 352],
  ];
  const fountains = ANGLES.map((angle) => roundLoop(fountain, angle, 360));
  k.formations["wire:uplink"] = dealt(7, (n, step) => onLoop(must(fountains[n % 3], "fountain"), Math.floor(n / 3), 9, step * PER_STEP));
  k.moving["wire:uplink"] = { ...LANDING_BODY };

  // The desks: a ring of nine stands over each dish, facing the mast, and wheels round on its own axis. A carousel
  // group takes a ring whole (carouselSeat) and fills it from the bottom up, so no cube drops through one already in.
  // Group g takes the next dish round from where a one-window archive leaves it, so the groups run on to their desks.
  const RING = 0.62;
  const RING_FILL = [5, 4, 6, 3, 7, 2, 8, 1, 0];
  k.formations["wire:desks"] = (n, step) => {
    const [group, slot] = carouselSeat(n);
    const angle = must(ANGLES[(group + 1) % 3], "desk angle");
    const travel = step * PER_STEP * 0.94;
    const spin = must(RING_FILL[slot], "ring place") * (Math.PI * 2) / 9 - Math.PI / 2 + travel / RING;
    const a = rad(angle);
    const centre = round(DISH_R + 0.4, 4.5, angle);
    const across = Math.cos(spin) * RING;
    const at: Vec = [centre[0] + Math.cos(a) * across, centre[1] + Math.sin(spin) * RING, centre[2] - Math.sin(a) * across];
    return unit(at, slot * 37 + travel * FLIP_PER_UNIT, slot * 40 + travel * YAW_PER_UNIT, 0, 1);
  };
  k.moving["wire:desks"] = { ...LANDING_BODY };

  // How we report: one relay trefoil round the station, out and high over each dish and in and low past the mast
  // between them, so every story is walked past all three desks.
  const relay = loop((t) => {
    const a = t * 360;
    const c = Math.cos(rad(a * 3));
    return round(2.3 - 0.9 * c, 3.75 - 0.9 * c + Math.sin(rad(a * 6)) * 0.2, a);
  }, 288);
  k.formations["wire:relay"] = (n, step) => onLoop(relay, n, UNIT_COUNT, step * PER_STEP);
  k.moving["wire:relay"] = { ...LANDING_BODY };

  // Answered: three swept-back radar arms of nine wheel round the mast over the dishes, rising to their tips. The relay
  // before it ends with cube n at n / 27 of the way round its loop, so each arm takes a run of nine neighbours from the
  // stretch of the loop just behind it and every cube runs on round the mast into its arm.
  const SWEEP = 210;
  k.formations["wire:sweep"] = (n, step) => {
    const q = (n + 11) % UNIT_COUNT;
    const arm = Math.floor(q / 9);
    const slot = q % 9;
    const theta = must(ANGLES[arm], "arm angle") + step * SWEEP - slot * 12;
    const r = 0.8 + slot * 0.24;
    return unit(round(r, 3.0 + slot * 0.13 + Math.sin(rad(step * 360 + slot * 40)) * 0.12, theta), slot * 30 + step * 400, theta, 0, 1);
  };
  k.moving["wire:sweep"] = { ...LANDING_BODY };

  // Uplink: three broadcast fans of nine fan out of the uplink head, each cube pulsing out along its own ray and back
  // while the fans turn round the mast. Each fan takes a whole sweep arm's nine, the fan a little further round, so the
  // cubes run on round the mast out of the sweep.
  const FAN_TURN = 60;
  k.formations["wire:burst"] = (n, step) => {
    const q = (n + 1) % UNIT_COUNT;
    const fan = Math.floor(q / 9);
    const slot = 8 - (q % 9);
    const spread = ((slot % 3) - 1) * 20;
    const lift = rad(-12 + Math.floor(slot / 3) * 20);
    const theta = must(ANGLES[fan], "fan angle") + step * FAN_TURN + spread;
    const reach = 1.25 + 2.0 * (0.5 - 0.5 * Math.cos((step * 1.2 + slot / 9) * Math.PI * 2));
    const at = round(0.3 + Math.cos(lift) * reach, HEAD_Y + Math.sin(lift) * reach, theta);
    return unit(at, slot * 31 + step * 300, theta + slot * 7, 0, 1);
  };
  k.moving["wire:burst"] = { ...LANDING_BODY };

  // Idle: the ticker band steps a tile at a time and some flaps flip, the dishes slew and nod on staggered timings,
  // the radar sweeps, the crown and beacon turn and the rack LEDs blink.
  const step = 360 / band.tiles;
  const crawl = Array.from({ length: band.tiles }, (_, i) => [
    { to: -(i + 1) * step, duration: 420, ease: "inOut(3)" },
    { to: -(i + 1) * step, duration: 900 },
  ]).flat();
  const flip = (pause: number) =>
    [180, 360].flatMap((to) => [
      { to, duration: 460, ease: "inOut(3)" },
      { to, duration: pause },
    ]);

  k.idle.push(
    () => k.loop(animate(band.crawl, { rotateY: crawl, loop: true })),
    () => band.flaps.forEach((f, i) => k.loop(animate(f, { rotateX: flip(2300 + i * 410), delay: i * 520, loop: true }))),
    () => dishes.forEach((d, i) => k.loop(animate(d.slew, { rotateY: [-7, 7], duration: 3200 + i * 900, delay: i * 700, ease: "inOut(2)", loop: true, alternate: true }))),
    () => dishes.forEach((d, i) => k.loop(animate(d.nod, { rotateX: [-4, 4], duration: 2300 + i * 650, delay: i * 400, ease: "inOut(2)", loop: true, alternate: true }))),
    () => k.loop(animate(sweep, { rotateY: -360, duration: 4200, ease: "linear", loop: true })),
    () => k.loop(animate(uplink.crown, { rotateY: 360, duration: 6000, ease: "linear", loop: true })),
    () => k.loop(animate(uplink.crystal, { rotateY: 360, duration: 10000, ease: "linear", loop: true })),
    () => leds.forEach((l, i) => k.loop(animate(l.scale, { y: [1, 0.25], duration: 380 + (i % 4) * 190, ease: "inOut(2)", loop: true, alternate: true }))),
  );

  return k.finish();
}
