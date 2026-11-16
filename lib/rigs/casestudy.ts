import { animate, stagger } from "animejs";
import { Color, CylinderGeometry, Group, Mesh, PointLight } from "three";
import { CASESTUDY_BAYS, CASESTUDY_MAX_BEATS, CASESTUDY_MODULES, CASESTUDY_SCENES, bayKey } from "@/lib/case-study-stage";
import { ink } from "@/lib/engine/palette";
import { UNIT_COUNT, buildCartridge, buildChassis, buildCrown, buildPiston, buildRotor } from "@/lib/engine/parts";
import { must } from "@/lib/must";
import {
  DEFAULT_MOTIF,
  FIELD_FLOOR,
  FIELD_RADIUS,
  FIXED_SCENES,
  PRESETS,
  beatMove,
  beatPreset,
  choreographyFor,
  fixedMove,
  transit,
  turnBefore,
  type Move,
  type PresetName,
} from "@/lib/rigs/choreography";
import { createKit, rad, type Rig, type UnitIdle } from "@/lib/rigs/kit";
import { CASESTUDY, casestudyFormation } from "@/lib/rigs/states/casestudy";
import type { RigVariant } from "@/lib/rigs/types";

// The landing cube idle with more sway and bob, so a still page still reads as alive.
const CASESTUDY_IDLE: UnitIdle = { spin: 60, tilt: 16, sway: 14, hover: 0.13 };

const ROTOR_PERIOD = [14000, 10000, 7500];
const PUMP = 0.07;
const ACCENT_MIX = 0.55;
// Tower shell: a hexagonal glass column on six struts, banded where the rotors ride.
const TOWER = { radius: 0.82, strut: 0.86, foot: 0.91, bands: [2.5, 4.2] } as const;
// The crown's plate bottom in buildCrown's own frame; the crown is lifted so that plate sits on the tower.
const CROWN_SEAT = 3.76;
// The core crystal hangs high in the tower like a beacon, so the low glass chamber stays clear for the converge rings.
const CRYSTAL = { y: 4.35, size: 0.5, stretch: 2.4 } as const;
// A glowing track on the floor just outside the bays: round, so the engine reads as wide from every side.
const TRACK = 3.15;

// The choreography's presets fill a field 0.9 to 5.7 high round a 5.3 tall engine. This engine is taller, so the rig
// stretches every preset to its height: the cubes keep the study's motif, at the scale of the tower.
const FIELD_BASE = 0.85;
const FIELD_GAIN = 1.32;
// Every beat turns its whole formation half a turn further round the tower, in the study's direction.
const BEAT_YAW = 180;
// Where in a hold the formation starts handing over to the next beat: turning to its heading and trading slots.
const HANDOVER = 0.3;
// The handover's midpoint, where the side a cube swings round the tower on is read.
const HANDOVER_MID = (1 + HANDOVER) / 2;
// How far out a cube may swing: a little inside the choreography's field, so a cube bowing round the tower towards the
// camera never reaches further into the chapter text than the widest preset does.
const REACH = FIELD_RADIUS * 0.95;

type Point = { x: number; y: number; z: number };

// How far a hold has handed over to the next beat: nothing until HANDOVER, then a smoothstep to all of it at the end.
function handover(t: number): number {
  const x = Math.min(1, Math.max(0, (t - HANDOVER) / (1 - HANDOVER)));
  return x * x * (3 - 2 * x);
}

// A preset-space point on the tower: stretched to its height and turned to a heading (degrees).
function onTower(p: Point, heading: number): Point {
  const c = Math.cos(rad(heading));
  const s = Math.sin(rad(heading));
  return { x: p.x * c + p.z * s, y: FIELD_BASE + (p.y - FIELD_FLOOR) * FIELD_GAIN, z: -p.x * s + p.z * c };
}

// Hands the next formation's slots out so every cube flies as far as it can between two chapters: pairs of a cube's
// rest and a free slot are taken longest first, then any two cubes trade slots while that lengthens their flights.
// `from` is where each cube rests, `to` where each slot rests.
function farthest(from: Point[], to: Point[]): number[] {
  const span = (n: number, m: number) => {
    const a = must(from[n], "rest");
    const b = must(to[m], "slot rest");
    return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  };
  const pairs: [distance: number, cube: number, slot: number][] = [];
  from.forEach((_, n) => to.forEach((_, m) => pairs.push([span(n, m), n, m])));
  pairs.sort((p, q) => q[0] - p[0]);
  const slots = new Array<number>(from.length).fill(-1);
  const taken = new Set<number>();
  for (const [, n, m] of pairs) {
    if (slots[n] !== -1 || taken.has(m)) continue;
    slots[n] = m;
    taken.add(m);
  }
  for (let traded = true; traded; ) {
    traded = false;
    for (let a = 0; a < slots.length; a++) {
      for (let b = a + 1; b < slots.length; b++) {
        const sa = must(slots[a], "slot");
        const sb = must(slots[b], "slot");
        if (span(a, sb) + span(b, sa) <= span(a, sa) + span(b, sb) + 1e-9) continue;
        slots[a] = sb;
        slots[b] = sa;
        traded = true;
      }
    }
  }
  return slots;
}

// One hold on the tower. `path` is the choreography's transit from this scene's preset to the next one's, played for a
// slot; `own` is the choreography's move for the cube itself. `from` and `to` are each cube's slot at the start and the
// end of the hold, `headings` the field's turn at either end, and `shift` slides the field across the floor.
type Hold = { path: Move; own: Move; from: number[]; to: number[]; headings: readonly [number, number]; shift?: readonly [number, number] };

// Each cube follows its slot's path and, as the hold ends, hands over to its next slot's path, bowing out round the
// tower on the way instead of cutting through it; the field turns to the next heading meanwhile. The cube keeps its own
// turn and roll from `own`, so the yaw a beat leaves is the yaw the next one starts from. Units come out at full size:
// the presets' smaller cubes read as specks against an engine this tall.
function towerHold({ path, own, from, to, headings: [h0, h1], shift = [0, 0] }: Hold): Move {
  // The side each cube bows to: whichever way its chord's normal points away from the tower at mid-handover.
  const side = from.map((slot, n) => {
    const p = path(slot, HANDOVER_MID);
    const q = path(must(to[n], "next slot"), HANDOVER_MID);
    return (q.z - p.z) * (p.x + q.x) - (q.x - p.x) * (p.z + q.z) < 0 ? -1 : 1;
  });
  return (n, t) => {
    const w = handover(t);
    const p = path(must(from[n], "slot"), t);
    const q = path(must(to[n], "next slot"), t);
    const o = own(n, t);
    const bow = 0.5 * Math.sin(Math.PI * w) * must(side[n], "side");
    let x = p.x + (q.x - p.x) * w + (q.z - p.z) * bow;
    let z = p.z + (q.z - p.z) * w - (q.x - p.x) * bow;
    const reach = Math.hypot(x, z);
    if (reach > REACH) {
      x *= REACH / reach;
      z *= REACH / reach;
    }
    const turn = h0 + (h1 - h0) * w;
    const at = onTower({ x, y: p.y + (q.y - p.y) * w, z }, turn);
    return { x: at.x + shift[0], y: at.y, z: at.z + shift[1], rotateX: p.rotateX + (q.rotateX - p.rotateX) * w, rotateY: o.rotateY + turn, rotateZ: o.rotateZ, scale: 1 };
  };
}

// One rig per study: the landing engine's chassis under a tall core tower, three stacked counter-rotating rotors that
// ride up and down it, ten pylons on telescoping masts that rise as the reader goes, a crown on top and four label bays,
// in the study's accent, with the 27 cubes on the study's choreography. The accent tints the crystal, the core light,
// the violet trim, the glow bands and the cubes; the labels hang on the bays.
export function buildCasestudyRig(variant?: RigVariant): Rig {
  const k = createKit({ floor: 4.2, unitIdle: CASESTUDY_IDLE });
  const { m } = k;
  const tint = new Color(variant?.accent ?? ink.glow);
  const accent = k.glowMaterial(variant?.accent ?? ink.glow, 0.9);
  const halo = k.glowMaterial(variant?.accent ?? ink.glow, 0.45);
  m.crystal.emissive.copy(tint);
  m.violet.color.copy(new Color(ink.violet).lerp(tint, ACCENT_MIX));
  m.violet.emissive.copy(tint);
  m.unit.color.copy(new Color(ink.violet).lerp(tint, ACCENT_MIX));
  m.unit.emissive.copy(tint);

  const chassis = k.part("chassis");
  chassis.add(buildChassis(m), k.torus(1.62, 0.025, accent, [0, CASESTUDY.deck + 0.02, 0]), k.torus(TRACK, 0.03, halo, [0, 0.03, 0]));

  // The tower: a foot collar on the deck, a glass column on six struts with two glowing bands, a cap under the crown,
  // and the core crystal with its light high inside.
  const core = k.part("core");
  const span = CASESTUDY.towerTop - CASESTUDY.deck;
  const mid = (CASESTUDY.towerTop + CASESTUDY.deck) / 2;
  const shell = new Mesh(new CylinderGeometry(TOWER.radius, TOWER.radius, span, 6, 1, true), m.glass);
  shell.position.y = mid;
  core.add(shell, k.cyl(1.0, 1.1, 0.3, 6, m.panel, [0, CASESTUDY.deck + 0.15, 0]), k.cyl(TOWER.foot, TOWER.foot, 0.2, 6, m.panel, [0, CASESTUDY.towerTop - 0.1, 0]));
  for (let n = 0; n < 6; n++) {
    const angle = (n / 6) * Math.PI * 2;
    core.add(k.box(0.08, span, 0.08, m.metal, [Math.sin(angle) * TOWER.strut, mid, Math.cos(angle) * TOWER.strut]));
  }
  for (const y of TOWER.bands) core.add(k.cyl(TOWER.foot, TOWER.foot, 0.12, 6, m.panel, [0, y, 0]), k.torus(TOWER.foot + 0.03, 0.022, accent, [0, y, 0]));
  const crystal = k.gem(core, [0, CRYSTAL.y, 0], CRYSTAL.size, CRYSTAL.stretch);
  const coreLight = new PointLight(new Color(ink.glow).lerp(tint, ACCENT_MIX), 8, 10, 1.6);
  coreLight.position.y = CRYSTAL.y;
  core.add(coreLight);
  k.useLight(coreLight);

  // Each rotor's carriage rides on the one below (see the stacks in lib/rigs/states/casestudy.ts); its rock is a leaf of
  // the carriage, so one rotor's lean never tips the rotors above it. Only the lowest carriage drops in on the intro,
  // carrying the rest, so the stack never falls twice.
  let carriage = k.root;
  const rotors = CASESTUDY.rotorBase.map((y, i) => {
    const rotor = buildRotor(m, 0, i as 0 | 1 | 2);
    const seat = k.part(`rotor${i}`, { y }, carriage, i === 0);
    k.part(`rock${i}`, {}, seat, false).add(rotor.mount);
    k.spinner(`rotor${i}`, rotor.spin);
    carriage = seat;
    return rotor;
  });

  // A pylon is a landing-engine piston on a telescoping mast: the sleeve slides out of the housing and the head slides
  // out of the sleeve. Their part poses lift them and the idle pump moves a child group, so the two never fight over one
  // transform.
  const pylons = k.part("pylons");
  const pumps: Group[] = [];
  for (let j = 0; j < CASESTUDY_MODULES; j++) {
    const piston = buildPiston(m, ((j + 0.5) / CASESTUDY_MODULES) * Math.PI * 2, CASESTUDY.pylonRadius);
    pylons.add(piston.arm);
    k.part(`sleeve${j}`, { y: CASESTUDY.sleeveLow }, piston.slide).add(k.cyl(0.13, 0.13, 1.9, 10, m.metal), k.torus(0.15, 0.02, accent, [0, 0.92, 0]));
    const lift = k.part(`module${j}`, { y: CASESTUDY.headLow }, piston.slide);
    const pump = new Group();
    lift.add(pump);
    piston.head.position.y = 0;
    pump.add(piston.head, k.cyl(0.075, 0.075, 1.35, 10, m.body, [0, -0.825, 0]), k.cyl(0.13, 0.13, 0.1, 12, accent, [0, 0.5, 0]));
    pumps.push(pump);
  }

  // The crown sits on the tower top, so its open lift and finale scale grow from its base, not from the floor.
  const crownSeat = new Group();
  crownSeat.position.y = CASESTUDY.towerTop;
  k.root.add(crownSeat);
  const crown = buildCrown(m);
  crown.crown.position.y = -CROWN_SEAT;
  const ring = k.torus(1.5, 0.03, halo, [0, 0.12, 0]);
  k.part("crown", {}, crownSeat).add(crown.crown, ring);

  const leds = Array.from({ length: CASESTUDY_BAYS }, (_, i) => {
    const bay = buildCartridge(m);
    bay.body.position.set(0, 0.24, CASESTUDY.bayRadius);
    const mount = k.part(`bay${i}`, { rotateY: (i * 360) / CASESTUDY_BAYS });
    mount.add(bay.dock);
    k.rod(mount, [0, 0.45, CASESTUDY.bayRadius], [0, CASESTUDY.poleTop, CASESTUDY.bayRadius], 0.05, m.metal);
    k.gem(mount, [0, CASESTUDY.poleTop + 0.1, CASESTUDY.bayRadius], 0.12, 1.4);
    k.anchor(bayKey(i), mount, [0, CASESTUDY.poleTop + 0.4, CASESTUDY.bayRadius]);
    return bay.led;
  });

  k.units();
  const c = choreographyFor(variant?.motif ?? DEFAULT_MOTIF, variant?.key ?? "");
  const register = (scene: string, move: Move) => {
    k.formations[casestudyFormation(scene)] = move;
    k.moving[casestudyFormation(scene)] = { frames: c.tempo.frames, reach: 1 };
  };
  // Scenes are numbered in page order: the hero is -1, the beats 0 up, and the fixed scenes run on after the last beat.
  const heading = (b: number) => c.direction * b * BEAT_YAW;
  const presetOf = (b: number) => beatPreset(c, b < 0 ? null : b);
  const rests = (preset: PresetName, b: number) => Array.from({ length: UNIT_COUNT }, (_, m) => onTower(PRESETS[preset](m, 0), heading(b)));
  // The slots scene b + 1 hands out to cubes resting in `slots` of scene b's preset.
  const handOut = (slots: number[], from: PresetName, to: PresetName, b: number) => {
    const here = rests(from, b);
    return farthest(slots.map((m) => must(here[m], "rest")), rests(to, b + 1));
  };
  // Each cube's slot through the beats, from the hero's own order: `slots[b + 1]` is beat b's, one past the last beat too.
  const slots: number[][] = [Array.from({ length: UNIT_COUNT }, (_, n) => n)];
  for (let b = -1; b < CASESTUDY_MAX_BEATS; b++) slots.push(handOut(must(slots[b + 1], "slots"), presetOf(b), presetOf(b + 1), b));
  const beatHold = (b: number, shift?: readonly [number, number]) =>
    towerHold({
      path: transit(presetOf(b), presetOf(b + 1), c),
      own: beatMove(c, b < 0 ? null : b),
      from: must(slots[b + 1], "slots"),
      to: must(slots[b + 2], "next slots"),
      headings: [heading(b), heading(b + 1)],
      shift,
    });
  register(CASESTUDY_SCENES.hero, beatHold(-1, CASESTUDY.heroShift));
  for (let n = 0; n < CASESTUDY_MAX_BEATS; n++) register(`s${n}`, beatHold(n));
  // The page renders `beats` numbered beats before its fixed scenes; they run on from the turn, heading and slots the last
  // of those beats leaves, chained to one another, and the last scene holds.
  const beats = Math.min(variant?.beats ?? CASESTUDY_MAX_BEATS, CASESTUDY_MAX_BEATS);
  let held = must(slots[beats + 1], "slots after the last beat");
  FIXED_SCENES.forEach(([scene, preset], i) => {
    const last = i === FIXED_SCENES.length - 1;
    const next = must(FIXED_SCENES[last ? i : i + 1], "next fixed scene")[1];
    const b = beats + i;
    const to = last ? held : handOut(held, preset, next, b);
    const own = fixedMove(c, scene, turnBefore(c, beats));
    register(scene, towerHold({ path: transit(preset, next, c), own, from: held, to, headings: [heading(b), heading(last ? b : b + 1)] }));
    held = to;
  });

  k.idle.push(
    () => k.loop(animate(crystal, { rotateY: 360, duration: 9000, ease: "linear", loop: true })),
    () => rotors.forEach((r, i) => k.loop(animate(r.boost, { rotateY: i % 2 ? -360 : 360, duration: must(ROTOR_PERIOD[i], "rotor period"), ease: "linear", loop: true }))),
    () => k.loop(animate(pumps, { y: [-PUMP, PUMP], duration: 950, ease: "inOut(2)", loop: true, alternate: true, delay: stagger(110) })),
    () => k.loop(animate(ring.scale, { x: [1, 1.14], y: [1, 1.14], duration: 2600, ease: "inOut(2)", loop: true, alternate: true })),
    () => leds.forEach((led, i) => k.loop(animate(led.scale, { x: [0.25, 1], duration: 700 + i * 160, ease: "inOut(2)", loop: true, alternate: true }))),
  );

  return k.finish();
}
