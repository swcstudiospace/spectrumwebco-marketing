import { animate, stagger, steps } from "animejs";
import { Group, TorusGeometry, type Material, type Object3D } from "three";
import { must } from "@/lib/must";
import { LANDING_BODY, LANDING_ORBIT, createKit, deg, rad, tilt, unit, yaw, type Formation, type Rig } from "@/lib/rigs/kit";
import {
  CATALOGUE,
  CATALOGUE_BODY,
  CATALOGUE_CONTACT,
  CATALOGUE_ORBIT,
  slotAngle,
} from "@/lib/rigs/states/catalogue";

/** One study module per published study (lib/rigs/meta.ts reads this for the stage spec). */
export const CATALOGUE_MODULES = CATALOGUE.modules;

const TAU = Math.PI * 2;
// A study module stands on edge in its slot like a record: thin across the rack, deep along the radius.
const MODULE = { thick: 0.2, tall: 0.9, deep: 0.82 } as const;
const VAULT_R = 2.18;
const DIAL_Y = 0.78;
// The rack's arc runs half a slot past the outer modules at each end.
const RACK_SPAN = (CATALOGUE.modules - 1) * CATALOGUE.slotStep + CATALOGUE.slotStep;
// The arm's boom runs from its counterweight behind the post, over the reader, out past the rack.
const BOOM_BACK = -1.18;
const BOOM_FRONT = CATALOGUE.rackRadius + 0.38;
const POST_Z = -0.9;

// The archive jukebox: a low rotary vault on the landing plinth. An arc rack on the vault's lid holds the seven study modules
// on edge like records, each carrying the study-<n> anchor the page labels by product name. A picker arm on a turntable
// swings onto a study, its carriage draws the module out and lifts it onto the reader plate in the middle, and a glowing
// selector dial ticks round the vault wall. Rack, arm and reader ride one slow turn while the page is still. In contact the
// reader raises a beacon and the 27 cubes stream to it.
export function buildCatalogueRig(): Rig {
  const k = createKit({ floor: 4.4 });
  const { m } = k;
  const { deck, vaultTop, rackRadius, readerTop, boomY, slotStep } = CATALOGUE;

  // A flat arc of `span` degrees centred on the rack's 0° (the kit's torus is a full ring).
  const arc = (parent: Object3D, r: number, tube: number, y: number, span: number, material: Material) => {
    const g = new Group();
    g.rotation.y = rad(span / 2 - 90);
    const ring = k.solid(new TorusGeometry(r, tube, 6, 40, rad(span)), material, [0, y, 0], 40);
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
    parent.add(g);
    return g;
  };

  // The engine part carries the whole machine and the units part the cubes. Each scene poses both by the same offset, so
  // the machine clears the chapter text together with its cubes.
  const engine = k.part("engine", {}, undefined, false);
  k.plinth(k.part("plinth", {}, engine), 2.62, 12);

  // The vault: a low drum with a lit lid, and the selector dial running round its wall.
  const vault = k.part("vault", {}, engine);
  vault.add(k.cyl(VAULT_R - 0.06, VAULT_R, vaultTop - deck - 0.06, 24, m.body, [0, (deck + vaultTop - 0.06) / 2, 0], 40));
  vault.add(k.cyl(VAULT_R + 0.03, VAULT_R + 0.03, 0.04, 24, m.violet, [0, vaultTop - 0.06, 0], 40));
  vault.add(k.cyl(VAULT_R - 0.14, VAULT_R - 0.1, 0.06, 24, m.panel, [0, vaultTop - 0.03, 0], 40));
  vault.add(k.torus(VAULT_R + 0.02, 0.028, m.crystal, [0, DIAL_Y, 0]));
  for (let n = 0; n < CATALOGUE.modules; n++) {
    const pip = k.box(0.14, 0.16, 0.05, m.violet, yaw([0, DIAL_Y, VAULT_R + 0.03], (n * 360) / CATALOGUE.modules));
    pip.rotation.y = rad((n * 360) / CATALOGUE.modules);
    vault.add(pip);
  }
  // The dial's pointer: the hold spin turns the outer group, the idle tick steps the inner one round.
  const dial = k.spinner("dial", new Group());
  vault.add(dial);
  const tick = new Group();
  dial.add(tick);
  tick.add(k.box(0.09, 0.3, 0.1, m.crystal, [0, DIAL_Y, VAULT_R + 0.1]));
  k.gem(tick, [0, DIAL_Y + 0.3, VAULT_R + 0.1], 0.07, 1.3);

  // Rack, arm and reader ride one slow idle turn, so the picker stays on its study while the jukebox revolves.
  const turn = new Group();
  engine.add(turn);

  // The arc rack: a shelf on the lid, a back rail and a divider between neighbouring slots. Each module stands in its own
  // slot group and is a part of its own, so a scene can draw it out, lift it onto the reader and turn it to the boom.
  const rack = k.part("rack", {}, turn);
  arc(rack, rackRadius, 0.07, vaultTop + 0.04, RACK_SPAN, m.metal);
  arc(rack, rackRadius + MODULE.deep / 2 + 0.06, 0.04, vaultTop + MODULE.tall + 0.02, RACK_SPAN, m.violet);
  for (let n = 0; n <= CATALOGUE.modules; n++) {
    const a = slotAngle(n) - slotStep / 2;
    const divider = k.box(0.03, MODULE.tall * 0.62, MODULE.deep * 0.9, m.panel, yaw([0, vaultTop + 0.08 + MODULE.tall * 0.31, rackRadius], a));
    divider.rotation.y = rad(a);
    rack.add(divider);
  }
  const leds: Object3D[] = [];
  for (let n = 0; n < CATALOGUE.modules; n++) {
    const slot = new Group();
    slot.rotation.y = rad(slotAngle(n));
    rack.add(slot);
    const study = k.part(`module-${n}`, { y: vaultTop + 0.08, z: rackRadius }, slot, false);
    study.add(k.box(MODULE.thick, MODULE.tall, MODULE.deep, m.body, [0, MODULE.tall / 2, 0]));
    study.add(k.box(MODULE.thick + 0.01, 0.12, MODULE.deep + 0.01, m.violet, [0, MODULE.tall - 0.14, 0]));
    const led = new Group();
    led.position.set(0, MODULE.tall * 0.42, -MODULE.deep / 2 - 0.01);
    led.add(k.box(0.12, MODULE.tall * 0.5, 0.02, m.crystal));
    study.add(led);
    leds.push(led);
    k.anchor(`study-${n}`, study, [0, MODULE.tall + 0.42, 0]);
  }

  // The reader: a pedestal in the middle of the lid with a plate the selected module stands on. Its index ring spins on holds.
  const reader = k.part("reader", {}, turn);
  reader.add(k.cyl(0.3, 0.38, readerTop - vaultTop - 0.08, 12, m.panel, [0, (vaultTop + readerTop - 0.08) / 2, 0]));
  const plate = k.spinner("plate", new Group());
  reader.add(plate);
  plate.add(k.cyl(0.6, 0.64, 0.08, 16, m.body, [0, readerTop - 0.04, 0], 40));
  plate.add(k.torus(0.56, 0.022, m.crystal, [0, readerTop + 0.005, 0]));
  for (let n = 0; n < 4; n++) {
    const notch = k.box(0.08, 0.06, 0.16, m.violet, yaw([0, readerTop - 0.02, 0.62], n * 90 + 45));
    notch.rotation.y = rad(n * 90 + 45);
    plate.add(notch);
  }

  // The picker arm: a turntable round the reader, a post behind it and a boom out over the rack with a counterweight. The
  // carriage runs along the boom; its claw hovers over whatever module it holds.
  const arm = k.part("arm", {}, turn);
  arm.add(k.cyl(0.98, 1.02, 0.12, 24, m.metal, [0, vaultTop + 0.06, 0], 40));
  arm.add(k.box(0.24, boomY - vaultTop - 0.12, 0.24, m.body, [0, (vaultTop + 0.12 + boomY) / 2, POST_Z]));
  arm.add(k.box(0.34, 0.12, 0.34, m.violet, [0, vaultTop + 0.3, POST_Z]));
  arm.add(k.box(0.14, 0.14, BOOM_FRONT - BOOM_BACK, m.metal, [0, boomY, (BOOM_FRONT + BOOM_BACK) / 2]));
  arm.add(k.box(0.38, 0.3, 0.3, m.violet, [0, boomY, BOOM_BACK - 0.05]));
  const carriage = k.part("carriage", { z: rackRadius }, arm, false);
  carriage.add(k.box(0.3, 0.22, 0.36, m.panel, [0, boomY, 0]));
  const claw = new Group();
  carriage.add(claw);
  claw.add(k.box(0.06, 0.18, 0.06, m.metal, [0, boomY - 0.18, 0]));
  claw.add(k.box(0.4, 0.07, 0.4, m.body, [0, boomY - 0.28, 0]));
  claw.add(k.box(0.36, 0.05, 0.36, m.crystal, [0, boomY - 0.34, 0]));

  // The contact beacon rests folded inside the reader at no size; contact raises it above the boom. Its light is the rig's.
  const beacon = k.part("beacon", { y: readerTop + 0.4, scale: 0 }, engine, false);
  const crystal = k.beacon(beacon, [0, 0, 0], 0.3, 1.6, 9);
  beacon.add(k.torus(0.48, 0.025, m.violet, [0, -0.36, 0]));
  k.ripple(beacon, [0, -0.36, 0], 0.48, 3, 2600);

  k.units();

  // Hero: three tiers of nine counter-rotate round the vault, each tier riding a wave, on the landing orbit timing. The hero
  // hold plays on the clock (arc rigs, lib/motion/spine.ts heroSway), so every tier runs the same 3.6 units of arc through
  // it, the most its four keyframes carry with no cube jumping more than a unit between them. The tiers start three
  // quarters of a turn round, which leaves every cube at the hold's end heading on towards its place in the atom, so the
  // first window carries it on instead of back.
  const TIER_Y = [1.45, 2.55, 3.65];
  const TIER_R = [3.2, 2.95, 2.6];
  k.formations[CATALOGUE_ORBIT] = (n, step) => {
    const tier = Math.floor(n / 9);
    const dir = tier % 2 ? -1 : 1;
    const r = must(TIER_R[tier], "orbit tier radius");
    const a = TAU * ((n % 9) / 9 + tier / 27) + (dir * step * 3.6) / r + Math.PI * 1.5;
    const y = must(TIER_Y[tier], "orbit tier height") + Math.sin(a * 3 + step * Math.PI) * 0.22;
    return unit([Math.sin(a) * r, y, Math.cos(a) * r], 34, deg(a), 17, 1);
  };
  k.moving[CATALOGUE_ORBIT] = { ...LANDING_ORBIT };

  // Body formations play sixteen keyframes in a hold. Each moves its cubes under a unit a keyframe and turns them at most
  // about 20 degrees, and keeps them outside the rack, so the straight line the spine draws between keyframes never cuts
  // through a module. Every figure stays centred on the reader.
  //
  // Windows run atom, lattice, conveyor, helix, fan and round again, and each figure's phase picks up where the one before
  // it ends its hold, so a window change carries every cube on the way it was already moving instead of snapping it back
  // (scripts/rig-motion-probe.ts "rewind"). The lattice, conveyor and helix deal the cubes alike: each atom ring splits into
  // three arcs of three, every arc goes to the group just ahead of it (rings one and two a group further on than ring
  // zero), and its ring sets the cubes' row or place in that group.
  const group = (n: number) => (Math.floor((n % 9) / 3) + Math.min(1, Math.floor(n / 9))) % 3;
  const place = (n: number) => Math.floor(n / 9) * 3 + (n % 3);
  const body: Record<(typeof CATALOGUE_BODY)[number], Formation> = {
    // Three tilted rings of nine orbit the study on the reader like an atom, each turning its own way while the set precesses.
    "catalogue:atom": (n, step) => {
      const ring = Math.floor(n / 9);
      const dir = ring % 2 ? -1 : 1;
      const a = TAU * ((n % 9) / 9 + dir * step * 0.6) + ring * 0.35;
      const precess = ring * 60 + step * 90 + 15;
      const p = yaw(tilt([Math.sin(a) * 3.0, 0, Math.cos(a) * 3.0], (ring - 1) * 32), precess);
      return unit([p[0], p[1] + 2.7, p[2]], 0, deg(a) * dir + precess, 0, 1);
    },
    // The index lattice: three panels of nine cards, a third of a turn apart, circle the vault half a turn and breathe in and out.
    "catalogue:lattice": (n, step) => {
      const panel = group(n);
      const u = ((place(n) % 3) - 1) * 0.56;
      const v = (Math.floor(place(n) / 3) - 1) * 0.56;
      const phi = TAU * (panel / 3 + step * 0.5) + Math.PI * 0.9;
      const r = 2.7 + 0.2 * Math.sin(TAU * step + panel * 2.1);
      return unit([Math.sin(phi) * r + Math.cos(phi) * u, 2.55 + v, Math.cos(phi) * r - Math.sin(phi) * u], 0, deg(phi), 0, 1);
    },
    // Three columns of nine circle the vault half a turn while each runs a conveyor: up the outside, down past the rack.
    "catalogue:conveyor": (n, step) => {
      const column = group(n);
      const phi = TAU * (column / 3 + step * 0.5) + (Math.PI * 11) / 12;
      const p = TAU * (place(n) / 9 + step);
      const r = 2.62 + 0.4 * Math.cos(p);
      return unit([Math.sin(phi) * r, 2.45 + 1.15 * Math.sin(p), Math.cos(phi) * r], deg(p) * 0.5, deg(phi), 0, 1);
    },
    // Three strands of nine twist round the vault from the lid to over the boom, swelling and closing as they turn.
    "catalogue:helix": (n, step) => {
      const strand = group(n);
      const i = place(n);
      const a = TAU * (strand / 3 + step * 0.75) + i * 0.42 - Math.PI / 12;
      const pulse = TAU * step + i * 0.7;
      const r = 2.6 + 0.25 * Math.sin(pulse);
      return unit([Math.sin(a) * r, 1.3 + i * 0.32 + 0.2 * Math.cos(pulse + strand * 2.09), Math.cos(a) * r], deg(pulse) * 0.25, deg(a), 0, 1);
    },
    // Three fans of nine records, one per tier and a third of a turn apart, sweep round the rack together; each tier leans
    // its records its own way.
    "catalogue:fan": (n, step) => {
      const tier = Math.floor(n / 9);
      const i = (n % 9) - 4;
      const a = TAU * (tier / 3 + step * 0.6) + i * 0.3 + Math.PI;
      return unit([Math.sin(a) * 2.8, 1.6 + tier * 0.9 + Math.abs(i) * 0.06, Math.cos(a) * 2.8], 0, deg(a), i * (tier % 2 ? -8 : 8), 1);
    },
  };
  for (const [key, f] of Object.entries(body)) {
    k.formations[key] = f;
    k.moving[key] = { ...LANDING_BODY };
  }

  // Contact: three streams of nine run a closed fountain round the vault, up and in to the beacon over the boom, then out and
  // down past the dial, a third of a turn apart and slowly wheeling.
  k.formations[CATALOGUE_CONTACT] = (n, step) => {
    const stream = Math.floor(n / 9);
    const p = TAU * ((n % 9) / 9 + step);
    const phi = TAU * (stream / 3) + step * Math.PI * 0.6 + p * 0.25 + Math.PI * 0.58;
    const r = 2.35 + 1.0 * Math.cos(p) - 0.85 * Math.sin(p);
    return unit([Math.sin(phi) * r, 2.7 + 1.6 * Math.sin(p), Math.cos(phi) * r], 0, deg(phi), deg(p) * 0.3, 1);
  };
  k.moving[CATALOGUE_CONTACT] = { ...LANDING_BODY };

  k.idle.push(
    () => k.loop(animate(turn, { rotateY: 360, duration: 90000, ease: "linear", loop: true })),
    () => k.loop(animate(claw, { y: [-0.05, 0.05], duration: 1300, ease: "inOut(2)", loop: true, alternate: true })),
    () => k.loop(animate(tick, { rotateY: 360, duration: 14000, ease: steps(28), loop: true })),
    () => k.loop(animate(crystal, { rotateY: 360, duration: 10000, ease: "linear", loop: true })),
    () => k.loop(animate(leds.map((led) => led.scale), { y: [0.3, 1], duration: 900, ease: "inOut(2)", loop: true, alternate: true, delay: stagger(160) })),
  );

  const rig = k.finish();
  // The shadow and grid ride with the machine, so the plinth stays centred on its own floor.
  const machine = must(rig.parts.engine, "catalogue engine part");
  machine.add(rig.shadow, rig.grid);
  return rig;
}
