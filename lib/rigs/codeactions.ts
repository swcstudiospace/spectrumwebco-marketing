import { animate } from "animejs";
import { Group } from "three";
import { BODY_MOVE, createKit, deg, frac, ORBIT_MOVE, tilt, unit, type Rig, type Vec } from "@/lib/rigs/kit";
import { CODEACTIONS } from "@/lib/rigs/states/codeactions";

const TAU = Math.PI * 2;
const A = CODEACTIONS;

// A point `r` out from the shield axis at bearing `a` (radians from +z toward +x), at height `y`.
function radial(a: number, r: number, y: number): Vec {
  return [Math.sin(a) * r, y, A.coreZ + Math.cos(a) * r];
}

export function buildCodeActionsRig(): Rig {
  const k = createKit({ floor: 4.4 });
  const { m } = k;

  // The base: an octagonal plinth the engine stands on, its corners cut by construction so no deck
  // vertex swings wide when the camera walks round (the December gate rig's deck needed its corners
  // cut by hand for the same reason).
  const base = k.part("base");
  k.plinth(base, 2.7, 8, 0.34);

  // The shield core: a hexagonal plate standing at the centre on a pedestal, a violet inner plate and a
  // lit gem on its face, a ring turning round it on the state's spinner, and a beacon on a mast above.
  // Where the December gate rig hung a seal in a gate opening, this is a solid shield: the catalogue's
  // promise is that nothing passes unexamined, so the core is a wall, not a doorway.
  const core = k.part("core");
  core.add(k.box(1.3, A.deckTop, 1.3, m.panel, [0, A.deckTop / 2, A.coreZ]));
  const shield = k.cyl(1.05, 1.05, 0.22, 6, m.body, [0, A.shieldY, A.coreZ]);
  shield.rotation.x = Math.PI / 2;
  core.add(shield);
  const inner = k.cyl(0.8, 0.8, 0.1, 6, m.violet, [0, A.shieldY, A.coreZ + 0.14]);
  inner.rotation.x = Math.PI / 2;
  core.add(inner);
  k.gem(core, [0, A.shieldY, A.coreZ + 0.3], 0.2, 1.3);
  const ringMount = new Group();
  ringMount.position.set(0, A.shieldY, A.coreZ + 0.05);
  core.add(ringMount);
  k.spinner("ring", ringMount);
  const ringSpin = new Group();
  ringMount.add(ringSpin);
  ringSpin.add(k.torus(1.34, 0.045, m.metal, [0, 0, 0], false));
  ringSpin.add(k.torus(1.18, 0.025, m.crystal, [0, 0, 0], false));
  k.rod(core, [0, A.shieldY + 1.02, A.coreZ], [0, 4.02, A.coreZ], 0.05, m.metal);
  const beaconGem = k.beacon(core, [0, 4.18, A.coreZ], 0.26, 1.7, 8);
  k.ripple(core, [0, 4.18, A.coreZ], 0.3, 3, 2600);
  k.anchor("shield", core, [0, A.shieldY, A.coreZ + 1.35]);

  // The catalogue lattice: a framed wall of the catalogue's thirty-five actions behind the shield —
  // seven columns by five rows of small cubes, most of them panel-dark, the proven ones lit. It is the
  // inventory the engine works from, read left to right like a shelf of cartridges.
  const lattice = k.part("lattice");
  for (const x of [-1.95, 1.95]) lattice.add(k.box(0.14, 3.2, 0.14, m.metal, [x, A.deckTop + 1.6, A.latticeZ]));
  lattice.add(k.box(4.04, 0.14, 0.14, m.metal, [0, A.deckTop + 3.2, A.latticeZ]));
  lattice.add(k.box(4.04, 0.1, 0.1, m.violet, [0, A.deckTop + 3.3, A.latticeZ]));
  for (let c = 0; c < 7; c++) {
    for (let r = 0; r < 5; r++) {
      const i = c * 5 + r;
      const mat = i % 9 === 4 ? m.crystal : i % 5 === 4 ? m.violet : i % 6 === 5 ? m.deep : m.panel;
      lattice.add(k.box(0.3, 0.3, 0.3, mat, [(c - 3) * 0.55, 1.05 + r * 0.58, A.latticeZ]));
    }
  }
  k.anchor("catalogue", lattice, [0, A.deckTop + 3.62, A.latticeZ]);

  // The pipeline track: a lit strip on the floor in front of the plinth, running the four stations of
  // the pipeline — triage, review, detection, merge — each marked by a post and a lamp cube. Work rides
  // the strip from the left and is filed at the right; the strip is a conveyor at the engine's feet,
  // not a runway through a gate. The strip is kept shorter than the plinth is wide: its end corners are
  // the one vertex that swings into the chapter text and past the stage's bottom edge when the camera
  // walks round (codeactions-geometry.test.ts), so the ends stop inboard.
  const track = k.part("track");
  track.add(k.box(5.6, 0.1, 0.7, m.panel, [0, 0.05, A.trackZ]));
  track.add(k.box(5.6, 0.03, 0.12, m.violet, [0, 0.11, A.trackZ]));
  for (const x of [-2.78, 2.78]) track.add(k.box(0.14, 0.24, 0.5, m.body, [x, 0.12, A.trackZ]));
  const LAMP_MATS = [m.violet, m.crystal, m.deep, m.crystal];
  A.stationX.forEach((x, i) => {
    track.add(k.box(0.12, 0.76, 0.12, m.metal, [x, 0.48, A.trackZ + 0.28]));
    track.add(k.box(0.18, 0.18, 0.18, LAMP_MATS[i] ?? m.crystal, [x, 0.97, A.trackZ + 0.28]));
  });
  k.anchor("track", track, [0, 1.4, A.trackZ + 0.4]);

  k.units();

  // Hero: three rings round the shield — one at the deck, one at the shield's face, one over the crest —
  // the middle one running against the others, as the landing engine's swarm rings its machine. The
  // cubes yaw at half the orbit's rate so a landing-orbit keyframe never turns one past the wrap cap.
  k.formations["codeactions:orbit"] = (n, step) => {
    const g = n % 3;
    const j = Math.floor(n / 3);
    const a = (j / 9) * TAU + g * 0.6 + step * TAU * 0.75 * (g === 1 ? -1 : 1);
    const r = ([2.5, 2.5, 1.55] as const)[g] as number;
    const y = (([1.5, 3.1, 4.35] as const)[g] as number) + Math.sin(a * 2) * 0.16;
    return unit(radial(a, r, y), 30, deg(a) * 0.5, 12);
  };
  k.moving["codeactions:orbit"] = { ...ORBIT_MOVE };

  // The catalogue lighting up: a sheet of cubes in front of the lattice, three rows of nine, a wave of
  // lift travelling along the columns as the step runs — entry after entry switching on.
  k.formations["codeactions:wave"] = (n, step) => {
    const c = n % 9;
    const r = Math.floor(n / 9);
    const lift = 0.38 * Math.max(0, Math.sin(c * 0.7 - step * TAU));
    return unit([(c - 4) * 0.52, 1.05 + r * 0.8 + lift, A.latticeZ + 0.85], 0, step * 90, 0);
  };
  k.moving["codeactions:wave"] = { ...BODY_MOVE };

  // The pipeline: every cube on the track strip, spaced along its length and advancing with the step,
  // wrapping from the merge end back to the triage end — the conveyor never empties.
  k.formations["codeactions:pipeline"] = (n, step) => {
    const x = -2.6 + frac(n / 27 + step) * 5.2;
    return unit([x, A.trackY + 0.04 * Math.sin(step * TAU * 2 + n * 1.3), A.trackZ], 0, 0, 0);
  };
  k.moving["codeactions:pipeline"] = { ...BODY_MOVE };

  // The shield wall: two elliptical rings standing on the shield's face, turning against each other —
  // the review's guard held up in front of the core.
  k.formations["codeactions:shieldwall"] = (n, step) => {
    if (n < 12) {
      const a = (n / 12) * TAU + step * TAU * 0.5;
      return unit([Math.sin(a) * 1.8, A.shieldY + Math.cos(a) * 1.5, A.coreZ + 0.6], 0, deg(a) * 0.3, 0);
    }
    const j = n - 12;
    const a = (j / 15) * TAU - step * TAU * 0.5 + 0.2;
    return unit([Math.sin(a) * 2.42, A.shieldY + Math.cos(a) * 1.9, A.coreZ + 0.6], 0, deg(a) * 0.3, 0);
  };
  k.moving["codeactions:shieldwall"] = { ...BODY_MOVE };

  // Station columns: the work stacked over each pipeline station, each stack breathing as its pile is
  // re-weighed — four queues at four stages of the line.
  k.formations["codeactions:columns"] = (n, step) => {
    const col = n % 4;
    const level = Math.floor(n / 4);
    const x = (A.stationX[col] ?? 0) + (level % 2 ? 0.06 : -0.06);
    const y = A.trackY + level * 0.34 + 0.04 * Math.sin(step * TAU + col * 1.7);
    return unit([x, y, A.trackZ], 0, step * 90, 0);
  };
  k.moving["codeactions:columns"] = { ...BODY_MOVE };

  // The fan: the cubes spread in an arc over the shield, a hand of cards dealt face-out — every action
  // in the catalogue presented at once.
  k.formations["codeactions:fan"] = (n, step) => {
    const t = Math.PI * (n / 26) + 0.08 * Math.sin(step * TAU);
    return unit([Math.cos(t) * 2.9, 1.05 + Math.sin(t) * 2.3, A.coreZ + 0.5 * Math.sin(t)], (90 - deg(t)) * 0.35, step * 45, 0);
  };
  k.moving["codeactions:fan"] = { ...BODY_MOVE };

  // The faq hold: one tight tilted halo round the shield, small enough to keep clear of the wide faq column.
  k.formations["codeactions:halo"] = (n, step) => {
    const a = (n / 27) * TAU + step * TAU;
    const p = tilt([Math.sin(a) * 2.3, 0, Math.cos(a) * 2.3], 12);
    return unit([p[0], p[1] + A.shieldY + 0.25, p[2] + A.coreZ], 0, deg(a) + 90, 0);
  };
  k.moving["codeactions:halo"] = { ...BODY_MOVE };

  // Filed: the cubes docked in a neat three-by-nine grid on the plinth deck — the run's work put away.
  k.formations["codeactions:docked"] = (n, step) => {
    const c = n % 9;
    const r = Math.floor(n / 9);
    return unit([(c - 4) * 0.48, A.deckTop + 0.12, -0.7 + r * 0.85], 0, step * 90, 0);
  };
  k.moving["codeactions:docked"] = { ...BODY_MOVE };

  k.idle.push(
    () => k.loop(animate(beaconGem, { rotateY: 360, duration: 14000, ease: "linear", loop: true })),
    () => k.loop(animate(ringSpin, { rotateZ: -360, duration: 48000, ease: "linear", loop: true })),
  );

  return k.finish();
}
