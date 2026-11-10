import { animate, stagger } from "animejs";
import { Color, Group } from "three";
import { CASESTUDY_BAYS, CASESTUDY_MAX_BEATS, CASESTUDY_MODULES, CASESTUDY_SCENES, bayKey } from "@/lib/case-study-stage";
import { ink } from "@/lib/engine/palette";
import { buildCartridge, buildChassis, buildCore, buildCrown, buildPiston, buildRotor } from "@/lib/engine/parts";
import { must } from "@/lib/must";
import { DEFAULT_MOTIF, FIXED_SCENES, beatMove, choreographyFor, fixedMove, turnBefore, type Move } from "@/lib/rigs/choreography";
import { createKit, type Rig, type UnitIdle } from "@/lib/rigs/kit";
import { CASESTUDY, casestudyFormation } from "@/lib/rigs/states/casestudy";
import type { RigVariant } from "@/lib/rigs/types";

// Landing cube idle, plus a little sway so a still page still reads as alive.
const CASESTUDY_IDLE: UnitIdle = { spin: 55, tilt: 14, sway: 8, hover: 0.1 };

const ROTOR_PERIOD = [16000, 12000, 9000];
const PUMP = 0.07;
const POLE_TOP = 3.1;
const ACCENT_MIX = 0.55;

// One rig per study: the landing engine's machine (chassis, core, three rotors, crown, four bays) with
// ten pylons that rise as the reader goes, in the study's accent, with the 27 cubes on the study's
// choreography. The accent tints the crystal, the violet trim and the cubes; the labels hang on the bays.
export function buildCasestudyRig(variant?: RigVariant): Rig {
  const k = createKit({ floor: 4.2, unitIdle: CASESTUDY_IDLE });
  const { m } = k;
  const tint = new Color(variant?.accent ?? ink.glow);
  const accent = k.glowMaterial(variant?.accent ?? ink.glow, 0.9);
  m.crystal.emissive.copy(tint);
  m.violet.color.copy(new Color(ink.violet).lerp(tint, ACCENT_MIX));
  m.violet.emissive.copy(tint);
  m.unit.color.copy(new Color(ink.violet).lerp(tint, ACCENT_MIX));
  m.unit.emissive.copy(tint);

  const chassis = k.part("chassis");
  chassis.add(buildChassis(m), k.torus(1.62, 0.025, accent, [0, CASESTUDY.deck + 0.02, 0]));

  const { core, crystal, coreLight } = buildCore(m);
  k.part("core").add(core);
  k.useLight(coreLight);

  const rotors = CASESTUDY.rotorY.map((y, i) => {
    const rotor = buildRotor(m, 0, i as 0 | 1 | 2);
    k.part(`rotor${i}`, { y }).add(rotor.mount);
    k.spinner(`rotor${i}`, rotor.spin);
    return rotor;
  });

  // A pylon is a landing-engine piston whose head slides on a stem; its part pose lifts the head and
  // the idle pump moves a child group, so the two never fight over one transform.
  const pylons = k.part("pylons");
  const pumps: Group[] = [];
  for (let j = 0; j < CASESTUDY_MODULES; j++) {
    const piston = buildPiston(m, ((j + 0.5) / CASESTUDY_MODULES) * Math.PI * 2, CASESTUDY.pylonRadius);
    pylons.add(piston.arm);
    const lift = k.part(`module${j}`, { y: CASESTUDY.headLow }, piston.slide);
    const pump = new Group();
    lift.add(pump);
    piston.head.position.y = 0;
    pump.add(piston.head, k.cyl(0.075, 0.075, 1.1, 10, m.body, [0, -0.7, 0]), k.cyl(0.13, 0.13, 0.1, 12, accent, [0, 0.5, 0]));
    pumps.push(pump);
  }

  const crown = buildCrown(m);
  k.part("crown").add(crown.crown);

  const leds = Array.from({ length: CASESTUDY_BAYS }, (_, i) => {
    const bay = buildCartridge(m);
    bay.body.position.set(0, 0.24, CASESTUDY.bayRadius);
    const mount = k.part(`bay${i}`, { rotateY: (i * 360) / CASESTUDY_BAYS });
    mount.add(bay.dock);
    k.rod(mount, [0, 0.45, CASESTUDY.bayRadius], [0, POLE_TOP, CASESTUDY.bayRadius], 0.05, m.metal);
    k.gem(mount, [0, POLE_TOP + 0.1, CASESTUDY.bayRadius], 0.12, 1.4);
    k.anchor(bayKey(i), mount, [0, POLE_TOP + 0.4, CASESTUDY.bayRadius]);
    return bay.led;
  });

  k.units();
  const choreography = choreographyFor(variant?.motif ?? DEFAULT_MOTIF, variant?.key ?? "");
  const register = (scene: string, move: Move) => {
    k.formations[casestudyFormation(scene)] = move;
    k.moving[casestudyFormation(scene)] = { frames: choreography.tempo.frames, reach: 1 };
  };
  register(CASESTUDY_SCENES.hero, beatMove(choreography, null));
  for (let n = 0; n < CASESTUDY_MAX_BEATS; n++) register(`s${n}`, beatMove(choreography, n));
  // The page renders `beats` numbered beats before its fixed scenes; they take the turn the last of those beats leaves.
  const beats = Math.min(variant?.beats ?? CASESTUDY_MAX_BEATS, CASESTUDY_MAX_BEATS);
  for (const [scene] of FIXED_SCENES) register(scene, fixedMove(choreography, scene, turnBefore(choreography, beats)));

  k.idle.push(
    () => k.loop(animate(crystal, { rotateY: 360, duration: 10000, ease: "linear", loop: true })),
    () => rotors.forEach((r, i) => k.loop(animate(r.boost, { rotateY: i % 2 ? -360 : 360, duration: must(ROTOR_PERIOD[i], "rotor period"), ease: "linear", loop: true }))),
    () => k.loop(animate(pumps, { y: [-PUMP, PUMP], duration: 950, ease: "inOut(2)", loop: true, alternate: true, delay: stagger(110) })),
    () => leds.forEach((led, i) => k.loop(animate(led.scale, { x: [0.25, 1], duration: 700 + i * 160, ease: "inOut(2)", loop: true, alternate: true }))),
  );

  return k.finish();
}
