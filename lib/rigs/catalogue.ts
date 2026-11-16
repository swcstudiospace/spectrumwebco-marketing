import { animate, stagger } from "animejs";
import { Group } from "three";
import { must } from "@/lib/must";
import { LANDING_BODY, LANDING_ORBIT, createKit, deg, rad, tilt, unit, yaw, type Formation, type Rig, type Vec } from "@/lib/rigs/kit";
import {
  CATALOGUE,
  CATALOGUE_BODY,
  CATALOGUE_CONTACT,
  CATALOGUE_ORBIT,
  moduleAngle,
  moduleHeight,
} from "@/lib/rigs/states/catalogue";

/** One study module per published study (lib/rigs/meta.ts reads this for the stage spec). */
export const CATALOGUE_MODULES = CATALOGUE.modules;

const TAU = Math.PI * 2;
const CORE_R = 0.55;
const SHELL: Vec = [0.92, 0.5, 0.62];
const DIAL_R = 2.15;
const HALO_R = 1.05;
const DRAWER_OUT = 0.2;

// The archive tower: a tall core on the landing plinth, with the seven study modules climbing it on a spiral index (one
// turn for seven studies), a dial ring on the deck and a crown with a beacon and a halo. Each module is a case file whose
// drawer slides in and out while the page is still, and carries the study-<n> anchor the page labels by product name.
// The 27 cubes orbit, weave, braid and stack round the tower, a different figure in every window of the listing.
export function buildCatalogueRig(): Rig {
  const k = createKit({ floor: 4.2 });
  const { m } = k;
  const { deck, towerTop, moduleRadius } = CATALOGUE;

  // The engine part carries the whole machine and the units part the cubes. Each scene poses both by the same offset, so
  // the machine clears the chapter text together with its cubes.
  const engine = k.part("engine", {}, undefined, false);
  k.plinth(k.part("plinth", {}, engine), 2.2, 8);

  const tower = k.part("tower", {}, engine);
  const height = towerTop - deck;
  tower.add(k.cyl(0.95, 1.05, 0.32, 8, m.body, [0, deck + 0.16, 0]));
  tower.add(k.cyl(0.98, 0.98, 0.05, 8, m.violet, [0, deck + 0.33, 0]));
  tower.add(k.cyl(CORE_R, CORE_R + 0.1, height, 8, m.panel, [0, deck + height / 2, 0]));
  // Four lit seams run up the core, so the tower reads as a lit spine from any side.
  for (let f = 0; f < 4; f++) {
    const seam = k.box(0.05, height - 0.5, 0.03, m.crystal, yaw([0, deck + height / 2, CORE_R + 0.05], f * 90 + 22.5));
    seam.rotation.y = rad(f * 90 + 22.5);
    tower.add(seam);
  }
  for (let n = 0; n < CATALOGUE.modules; n++) tower.add(k.cyl(CORE_R + 0.08, CORE_R + 0.08, 0.05, 8, m.violet, [0, moduleHeight(n) + SHELL[1] / 2, 0]));

  // The dial: a ring of index tabs on the deck that steps round on each hold.
  const dial = k.spinner("rail", new Group());
  tower.add(dial);
  dial.add(k.torus(DIAL_R, 0.035, m.metal, [0, deck + 0.22, 0]));
  for (let t = 0; t < 14; t++) {
    const tab = k.box(0.08, 0.16, 0.05, t % 2 ? m.violet : m.body, yaw([0, deck + 0.3, DIAL_R], (t * 360) / 14));
    tab.rotation.y = rad((t * 360) / 14);
    dial.add(tab);
  }

  // The index: the study modules on their arms, joined edge to edge by a spiral rail. The states turn it as a whole.
  const carousel = k.part("carousel", {}, engine);
  const drawers: Group[] = [];
  const leds: Group[] = [];
  for (let n = 0; n < CATALOGUE.modules; n++) {
    const pad = new Group();
    pad.position.y = moduleHeight(n);
    pad.rotation.y = rad(moduleAngle(n));
    carousel.add(pad);
    pad.add(k.box(0.12, 0.1, moduleRadius - SHELL[2] / 2 - CORE_R + 0.05, m.metal, [0, SHELL[1] / 2, (CORE_R + moduleRadius - SHELL[2] / 2) / 2]));
    pad.add(k.box(SHELL[0], SHELL[1], SHELL[2], m.body, [0, SHELL[1] / 2, moduleRadius]));
    pad.add(k.box(SHELL[0] + 0.02, 0.06, SHELL[2] + 0.02, m.violet, [0, SHELL[1] - 0.04, moduleRadius]));
    const drawer = new Group();
    drawer.position.z = moduleRadius + SHELL[2] / 2;
    drawer.add(k.box(SHELL[0] - 0.12, SHELL[1] - 0.16, 0.1, m.panel, [0, SHELL[1] / 2 - 0.03, 0.02]));
    drawer.add(k.box(0.32, 0.05, 0.06, m.metal, [0, SHELL[1] / 2 + 0.02, 0.1]));
    const led = new Group();
    led.position.set(0.3, SHELL[1] / 2 - 0.14, 0.08);
    led.add(k.box(0.12, 0.04, 0.02, m.crystal));
    drawer.add(led);
    pad.add(drawer);
    drawers.push(drawer);
    leds.push(led);
    k.gem(pad, [0, SHELL[1] + 0.26, moduleRadius], 0.12, 1.4);
    k.anchor(`study-${n}`, pad, [0, SHELL[1] + 0.7, moduleRadius]);
  }
  const railAt = (n: number): Vec => yaw([0, moduleHeight(n) + 0.04, moduleRadius + SHELL[2] / 2], moduleAngle(n));
  for (let n = 0; n + 1 < CATALOGUE.modules; n++) k.rod(carousel, railAt(n), railAt(n + 1), 0.05, m.metal);

  // The crown caps the tower with a beacon and a halo of fins that turns on each hold.
  const crown = k.part("crown", {}, engine);
  crown.add(k.cyl(0.62, CORE_R + 0.18, 0.34, 8, m.body, [0, towerTop + 0.17, 0]));
  crown.add(k.cyl(0.66, 0.66, 0.05, 8, m.violet, [0, towerTop + 0.34, 0]));
  const beacon = k.beacon(crown, [0, towerTop + 0.86, 0], 0.3, 1.6, 9);
  const halo = k.spinner("halo", new Group());
  crown.add(halo);
  halo.add(k.torus(HALO_R, 0.03, m.violet, [0, towerTop + 0.56, 0]));
  for (let f = 0; f < 8; f++) {
    const fin = k.box(0.05, 0.3, 0.22, m.metal, yaw([0, towerTop + 0.56, HALO_R], f * 45));
    fin.rotation.y = rad(f * 45);
    halo.add(fin);
  }

  k.units();

  // Hero: three tiers of nine counter-rotate round the tower, each tier riding a wave, on the landing orbit timing. A
  // keyframe turns a tier about a sixth of a radian, so no cube jumps more than a unit between keyframes.
  const TIER_Y = [1.5, 3.05, 4.6];
  const TIER_R = [3.05, 2.75, 2.45];
  k.formations[CATALOGUE_ORBIT] = (n, step) => {
    const tier = Math.floor(n / 9);
    const dir = tier % 2 ? -1 : 1;
    const a = TAU * ((n % 9) / 9 + tier / 27) + dir * step * 1.1;
    const y = must(TIER_Y[tier], "orbit tier height") + Math.sin(a * 3 + step * Math.PI) * 0.24;
    const r = must(TIER_R[tier], "orbit tier radius");
    return unit([Math.sin(a) * r, y, Math.cos(a) * r], 34, deg(a), 17, 1);
  };
  k.moving[CATALOGUE_ORBIT] = { ...LANDING_ORBIT };

  // Body formations play sixteen keyframes in a hold. Each turns its cubes at most about 0.4 radians a keyframe, so the
  // straight line the spine draws between keyframes never cuts through the tower, and every figure stays centred on it.
  const body: Record<(typeof CATALOGUE_BODY)[number], Formation> = {
    // Three lanes run two thirds of the way round the tower in a hold, swinging in to skim each module's face and out
    // between modules, rising up one side of the spiral and down the other.
    "catalogue:weave": (n, step, s) => {
      const lane = n % 3;
      const a = TAU * (Math.floor(n / 3) / 9 + lane / 27 + step * 0.65);
      // The index turn the state gives the carousel: the lanes skim the modules wherever the index has turned them.
      const rel = a - rad(s.parts?.carousel?.rotateY ?? 0);
      const r = 2.6 - 0.35 * Math.cos(CATALOGUE.modules * rel);
      const y = 3.05 + (lane - 1) * 0.6 + 1.45 * Math.sin(rel - 0.6);
      return unit([Math.sin(a) * r, y, Math.cos(a) * r], 20 + lane * 10, deg(a), 0, 1);
    },
    // Three strands of nine twist round the tower from deck to crown, swelling and closing as they turn.
    "catalogue:braid": (n, step) => {
      // Strands are dealt a third of a turn on from the other figures' groups, so the cubes cross the tower to reach them.
      const strand = (Math.floor(n / 9) + 1) % 3;
      const i = n % 9;
      const a = TAU * (strand / 3 + step * 0.75) + i * 0.4 + Math.PI * 1.5;
      const pulse = TAU * step + i * 0.7;
      const r = 2.4 + 0.45 * Math.sin(pulse);
      return unit([Math.sin(a) * r, 1.05 + i * 0.52 + 0.3 * Math.cos(pulse + strand * 2.09), Math.cos(a) * r], deg(pulse) * 0.25, deg(a), 0, 1);
    },
    // Three columns of cards circle the tower half a turn while each column runs a conveyor: up the outside, down the inside.
    "catalogue:shuffle": (n, step) => {
      const column = Math.floor(n / 9);
      const phi = TAU * (column / 3 + step * 0.5) + Math.PI * 1.17;
      const p = TAU * ((n % 9) / 9 + step);
      const r = 2.6 + 0.4 * Math.cos(p);
      return unit([Math.sin(phi) * r, 3.05 + 1.75 * Math.sin(p), Math.cos(phi) * r], deg(p) * 0.5, deg(phi), 0, 1);
    },
    // A funnel: every cube spirals most of a turn while it climbs toward the crown or drops toward the deck, wide at the
    // deck and tight under the crown.
    "catalogue:vortex": (n, step) => {
      const p = TAU * ((n + 9) / 27 + step * 0.5);
      const y = 3.05 + 1.95 * Math.sin(p);
      const r = 3.5 - 1.35 * ((y - 1.1) / 3.9);
      const a = TAU * ((n * 5) / 27 + step * 0.7) + Math.PI * 0.17;
      return unit([Math.sin(a) * r, y, Math.cos(a) * r], 0, deg(a), deg(p) * 0.3, 1);
    },
    // An armillary of index cards: three tilted rings of nine, each turning its own way while the set precesses.
    "catalogue:fan": (n, step) => {
      const ringNo = Math.floor(n / 9);
      const dir = ringNo % 2 ? -1 : 1;
      const a = TAU * ((n % 9) / 9 + dir * step * 0.6) + Math.PI / 6;
      const precess = ringNo * 60 + step * 90 + 180;
      const p = yaw(tilt([Math.sin(a) * 2.9, 0, Math.cos(a) * 2.9], (ringNo - 1) * 34), precess);
      return unit([p[0], p[1] + 3.3, p[2]], 0, deg(a) * dir + precess, 0, 1);
    },
  };
  for (const [key, f] of Object.entries(body)) {
    k.formations[key] = f;
    k.moving[key] = { ...LANDING_BODY };
  }

  // Contact: the cubes close into three trays of nine that circle the tower half a turn, a third of a turn apart, each
  // spinning and climbing to the crown and back a third of a cycle after the one before.
  k.formations[CATALOGUE_CONTACT] = (n, step) => {
    const tray = Math.floor(n / 9);
    const a = TAU * (tray / 3 + step * 0.5) + Math.PI * 0.58;
    const spin = TAU * step * (tray % 2 ? -1 : 1);
    const lx = ((n % 3) - 1) * 0.42;
    const lz = ((Math.floor(n / 3) % 3) - 1) * 0.42;
    const cy = 3.05 + 1.5 * Math.sin(TAU * (step + tray / 3));
    return unit(
      [Math.sin(a) * 2.6 + lx * Math.cos(spin) + lz * Math.sin(spin), cy, Math.cos(a) * 2.6 - lx * Math.sin(spin) + lz * Math.cos(spin)],
      0,
      deg(spin),
      0,
      1,
    );
  };
  k.moving[CATALOGUE_CONTACT] = { ...LANDING_BODY };

  k.idle.push(
    () => k.loop(animate(beacon, { rotateY: 360, duration: 10000, ease: "linear", loop: true })),
    () => k.loop(animate(drawers, { z: moduleRadius + SHELL[2] / 2 + DRAWER_OUT, duration: 1100, ease: "inOut(2)", loop: true, alternate: true, delay: stagger(180) })),
    () => leds.forEach((led, i) => k.loop(animate(led.scale, { x: [0.25, 1], duration: 700 + i * 140, ease: "inOut(2)", loop: true, alternate: true }))),
  );

  const rig = k.finish();
  // The shadow and grid ride with the machine, so the plinth stays centred on its own floor.
  const machine = must(rig.parts.engine, "catalogue engine part");
  machine.add(rig.shadow, rig.grid);
  return rig;
}
