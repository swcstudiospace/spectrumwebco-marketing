import { animate } from "animejs";
import { Group } from "three";
import { createKit, deg, frac, LANDING_BODY, LANDING_ORBIT, lattice, tilt, unit, type Rig, type Vec } from "@/lib/rigs/kit";
import { ACTIONS } from "@/lib/rigs/states/actions";

const TAU = Math.PI * 2;
const A = ACTIONS;

// A point `r` out from the stage axis at bearing `a` (radians from +z toward +x), at height `y`. The cube
// formations are laid out round that axis so they fill the stage from any side the camera walks to.
function radial(a: number, r: number, y: number): Vec {
  return [Math.sin(a) * r, y, Math.cos(a) * r];
}

export function buildActionsRig(): Rig {
  const k = createKit({ floor: 4.4 });
  const { m } = k;

  // The runway: a long deck with a lit centre strip running through the gate, metal rails and end stops.
  // Work queues at its front, passes the gate and is filed behind it. The deck's ends step in narrower
  // than its middle: a full-width corner is the one vertex that swings into the chapter text when the
  // camera walks round (actions-geometry.test.ts, machine text overlap), so the corners are cut away.
  const base = k.part("base");
  base.add(k.box(3.4, A.deck, 6.2, m.body, [0, A.deck / 2, 0]));
  for (const z of [-3.31, 3.31]) base.add(k.box(2.6, A.deck, 0.42, m.body, [0, A.deck / 2, z]));
  base.add(k.box(1.36, 0.05, 7.0, m.violet, [0, A.deck + 0.025, 0]));
  for (const x of [-1.58, 1.58]) base.add(k.box(0.1, 0.12, 6.2, m.metal, [x, A.deck + 0.06, 0]));
  for (const z of [-3.42, 3.42]) base.add(k.box(1.5, 0.3, 0.16, m.panel, [0, A.deck + 0.15, z]));
  for (const x of [-1.58, 1.58]) for (const z of [-2.95, 2.95]) base.add(k.box(0.16, 0.2, 0.16, m.deep, [x, A.deck + 0.1, z]));
  k.anchor("track", base, [0, 1.3, 3.1]);

  // The gate: two piers and a lintel standing across the runway, buttressed to the deck, with the seal
  // hanging in its opening and a beacon on a mast above the lintel.
  const gate = k.part("gate");
  for (const x of [-1.05, 1.05]) {
    gate.add(k.box(0.62, 3.6, 0.62, m.body, [x, A.deck + 1.8, A.gateZ]));
    gate.add(k.box(0.74, 0.3, 0.74, m.panel, [x, A.deck + 0.15, A.gateZ]));
    gate.add(k.box(0.7, 0.18, 0.7, m.violet, [x, A.deck + 3.69, A.gateZ]));
    for (const z of [-0.24, 0.24]) gate.add(k.box(0.66, 0.07, 0.1, m.crystal, [x, A.deck + 1.1 + z * 4, A.gateZ + 0.32]));
    k.rod(gate, [x * 1.24, 3.6, A.gateZ], [x * 1.71, A.deck + 0.05, A.gateZ], 0.07, m.metal);
  }
  gate.add(k.box(2.76, 0.62, 0.68, m.body, [0, 4.41, A.gateZ]));
  gate.add(k.box(2.84, 0.1, 0.74, m.violet, [0, A.gateTop - 0.05, A.gateZ]));
  k.rod(gate, [0, A.gateTop, A.gateZ], [0, 5.22, A.gateZ], 0.05, m.metal);
  const beaconGem = k.beacon(gate, [0, 5.38, A.gateZ], 0.27, 1.7, 8);
  k.ripple(gate, [0, 5.38, A.gateZ], 0.3, 3, 2600);
  k.anchor("gate", gate, [0, 5.75, A.gateZ]);

  // The seal: a ring in the gate's opening on the state's spinner, with four spokes and a lit hub. Its inner
  // group turns on its own idle loop, so the seal reads as a lock cycling while work waits to pass.
  const sealMount = new Group();
  sealMount.position.set(0, A.sealY, A.gateZ);
  gate.add(sealMount);
  k.spinner("seal", sealMount);
  const sealSpin = new Group();
  sealMount.add(sealSpin);
  sealSpin.add(k.torus(0.78, 0.09, m.violet, [0, 0, 0], false));
  sealSpin.add(k.torus(0.55, 0.04, m.crystal, [0, 0, 0], false));
  for (let s = 0; s < 4; s++) {
    const a = Math.PI / 4 + (s / 4) * TAU;
    k.rod(sealSpin, [0, 0, 0], [Math.sin(a) * 0.78, Math.cos(a) * 0.78, 0], 0.05, m.metal);
  }
  k.gem(sealSpin, [0, 0, 0], 0.15, 1.2);
  k.anchor("seal", gate, [0, A.sealY, A.gateZ + 1.3]);

  // The three reviewer markers: chunky cubes riding the lintel, one per review option — the lit custom
  // Muse review, Greptile violet, CodeRabbit deep. States post them in front of the seal for a review.
  const MARK_MATS = [m.crystal, m.violet, m.deep];
  A.markerX.forEach((x, i) => {
    const mark = k.part(`mark${i}`, { x, y: A.markerRestY, z: A.gateZ });
    mark.add(k.box(0.46, 0.46, 0.46, MARK_MATS[i] ?? m.body, [0, 0, 0]));
    k.gem(mark, [0, 0.37, 0], 0.09, 1.3);
  });

  // The scanner: an arch over the runway in front of the gate, its light strip the Detection-as-Code sweep.
  const scanner = k.part("scanner");
  for (const x of [-1.5, 1.5]) scanner.add(k.box(0.14, 3.1, 0.14, m.metal, [x, A.deck + 1.55, A.scannerZ]));
  scanner.add(k.box(3.14, 0.16, 0.2, m.panel, [0, A.deck + 3.14, A.scannerZ]));
  scanner.add(k.box(3.14, 0.05, 0.06, m.crystal, [0, A.deck + 3.0, A.scannerZ + 0.13]));

  k.units();

  // Hero: three rings round the gate — one at the runway, one at the seal, one over the lintel — the middle
  // one running against the others, as the landing engine's swarm rings its machine. The rings are kept
  // tight round the gate (the reactor's halo is the measure), and the cubes yaw at half the orbit's rate so
  // a landing-orbit keyframe never turns one past the wrap cap.
  k.formations["actions:orbit"] = (n, step) => {
    const g = n % 3;
    const j = Math.floor(n / 3);
    const a = (j / 9) * TAU + g * 0.6 + step * TAU * 0.75 * (g === 1 ? -1 : 1);
    const r = ([2.55, 2.55, 1.6] as const)[g] as number;
    const y = (([1.7, 3.5, 5.15] as const)[g] as number) + Math.sin(a * 2) * 0.16;
    return unit(radial(a, r, y), 30, deg(a) * 0.5, 12);
  };
  k.moving["actions:orbit"] = { ...LANDING_ORBIT };

  // The faq hold: one tight tilted halo round the seal, small enough to keep clear of the wide faq column.
  k.formations["actions:halo"] = (n, step) => {
    const a = (n / 27) * TAU + step * TAU;
    const p = tilt([Math.sin(a) * 2.3, 0, Math.cos(a) * 2.3], 12);
    return unit([p[0], p[1] + 2.6, p[2]], 0, deg(a) + 90, 0);
  };
  k.moving["actions:halo"] = { ...LANDING_BODY };

  // Triage queue: three files of work on the runway in front of the gate, shuffling and bobbing as the
  // queue is worked — heads at the gate, tails at the front of the deck.
  k.formations["actions:queue"] = (n, step) => {
    const lane = n % 3;
    const row = Math.floor(n / 3);
    const x = (lane - 1) * 0.46;
    const z = A.queueFront - row * 0.4 + 0.08 * Math.sin(step * TAU * 2 + row * 0.8);
    const y = A.rest + 0.05 * Math.sin(step * TAU * 2 + n * 1.3);
    return unit([x, y, z], 0, step * 90, 0);
  };
  k.moving["actions:queue"] = { ...LANDING_BODY };

  // Triage proper: the queue sorted into three standing columns by verdict, in front of the scanner,
  // each column breathing as its pile is re-weighed.
  k.formations["actions:triage"] = (n, step) => {
    const lane = n % 3;
    const level = Math.floor(n / 3);
    const x = (lane - 1) * 1.55;
    const y = A.rest + level * 0.27 + 0.08 * Math.sin(step * TAU * 2 + lane * 1.1 + level * 0.4);
    return unit([x, y, 1.25], 0, lane * 30 + step * 45, 0);
  };
  k.moving["actions:triage"] = { ...LANDING_BODY };

  // Review: the work clusters into an inspection shell round the seal — a ring in the gate's own plane and
  // a wider tilted ring through it, counter-turning while the three markers hold their post in front.
  k.formations["actions:review"] = (n, step) => {
    if (n < 14) {
      const a = (n / 14) * TAU + step * TAU * 0.5;
      return unit([Math.sin(a) * 1.6, A.sealY + Math.cos(a) * 1.6, A.gateZ], 20, deg(a), 0);
    }
    const j = n - 14;
    const a = (j / 13) * TAU - step * TAU * 0.35;
    const r = 2.25;
    return unit([Math.sin(a) * r, A.sealY + Math.cos(a) * r * 0.82, A.gateZ + Math.sin(a) * r * 0.45], 20, deg(a), 0);
  };
  k.moving["actions:review"] = { ...LANDING_BODY };

  // Detection as code: the work hangs in a flat sheet under the scanner while a sweep travels across it;
  // each cube lifts toward the light as the sweep passes over it, and settles behind it.
  k.formations["actions:scan"] = (n, step) => {
    const col = n % 9;
    const row = Math.floor(n / 9);
    const x = -2.0 + col * 0.5;
    const sweep = -2.6 + step * 5.2;
    const d = x - sweep;
    const push = 0.4 * Math.exp(-(d * d) / 0.18);
    return unit([x, 1.15 + row * 0.72, A.scannerZ - 0.05 + push], push * 40, step * 20, 0);
  };
  k.moving["actions:scan"] = { ...LANDING_BODY };

  // Auto-merge: single file down the runway strip, through the seal, and out the back of the gate —
  // each cube half a file behind the one ahead, so the file never bunches at the gate.
  k.formations["actions:merge"] = (n, step) => {
    const s = frac(n / 27 + step * 0.9);
    const z = 3.35 - s * 6.7;
    const y = A.rest + 0.05 * Math.sin(s * TAU * 6 + n);
    return unit([0.07 * Math.sin(s * TAU * 3 + n * 2.0), y, z], 0, step * 30, 0);
  };
  k.moving["actions:merge"] = { ...LANDING_BODY };

  // The org at scale: two wide arcs of work round the gate, the inner one high and turning against the
  // outer, every repo in the organisation held in the same orbit.
  k.formations["actions:spread"] = (n, step) => {
    const inner = n < 9;
    const j = inner ? n : n - 9;
    const count = inner ? 9 : 18;
    const a = (j / count) * TAU + step * TAU * (inner ? -0.3 : 0.45) + (inner ? 0.4 : 0);
    const r = inner ? 2.5 : 3.3;
    const y = (inner ? 3.4 : 1.6) + Math.sin(a * 2 + j) * 0.3 + (inner ? 0 : (j % 3) * 0.55);
    return unit(radial(a, r, y), 25, deg(a), 10);
  };
  k.moving["actions:spread"] = { ...LANDING_BODY };

  // Filed: merged work stacked in a neat lattice behind the gate, turning slowly as one body.
  k.formations["actions:docked"] = lattice([0, A.rest, -2.45], 0.42, 15);
  k.moving["actions:docked"] = { ...LANDING_BODY };

  k.idle.push(
    () => k.loop(animate(sealSpin, { rotateZ: 360, duration: 18000, ease: "linear", loop: true })),
    () => k.loop(animate(beaconGem, { rotateY: 360, duration: 10000, ease: "linear", loop: true })),
  );

  return k.finish();
}
