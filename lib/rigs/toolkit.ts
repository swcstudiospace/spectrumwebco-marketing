import { animate } from "animejs";
import { Group, LatheGeometry, Vector2, type Object3D } from "three";
import { BODY_MOVE, createKit, deg, noise, ORBIT_MOVE, rad, unit, yaw, type Rig, type Vec } from "@/lib/rigs/kit";
import { must } from "@/lib/must";
import { TOOLKIT } from "@/lib/rigs/states/toolkit";
import type { RigState } from "@/lib/rigs/types";

const TAU = Math.PI * 2;
const R = TOOLKIT;
// The crown's beacon bead is the machine's highest point; the crown formation's inner ring rides just over it.
const CREST = 5.9;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => {
  const e = clamp01(t);
  return e * e * (3 - 2 * e);
};

// A point `r` out from the machine's vertical axis at bearing `a` (radians from +z toward +x), at height `y`.
function radial(a: number, r: number, y: number): Vec {
  return [Math.sin(a) * r, y, Math.cos(a) * r];
}

function at(a: number, r: number, y: number): Vec {
  return radial(rad(a), r, y);
}

/** Satellite `i`'s centre in rig space under state `s`: its berth pose turned by its pivot bearing. */
function satCentre(i: number, s: RigState): Vec {
  const pose = s.parts?.[`sat${i}`];
  const y = pose?.y ?? must(R.satY[i], `satellite ${i} height`);
  const z = pose?.z ?? R.satR;
  return yaw([0, y, z], must(R.satA[i], `satellite ${i} bearing`));
}

export function buildToolkitRig(): Rig {
  const k = createKit({ floor: 4.4 });
  const { m } = k;

  // The plinth: an octagonal deck with a lit trim, and a dock pad at each satellite's berth.
  const base = k.part("base");
  k.plinth(base, 2.9, 8, 0.34);
  R.satA.forEach((a) => {
    const pad = k.box(0.78, 0.05, 0.78, m.panel, at(a, R.satR, R.deck + 0.025));
    pad.rotation.y = rad(a);
    base.add(pad);
    base.add(k.box(0.8, 0.02, 0.8, m.violet, at(a, R.satR, R.deck + 0.005)));
  });

  // The chassis: three octagonal drums shrinking as they climb, with the landing engine's port band on the lowest.
  const chassis = k.part("chassis");
  const drums: [rTop: number, rBottom: number, h: number, y: number][] = [
    [2.35, 2.5, 0.5, R.deck + 0.25],
    [1.95, 2.1, 0.42, R.deck + 0.71],
    [1.55, 1.7, 0.36, R.deck + 1.1],
  ];
  for (const [rt, rb, h, y] of drums) {
    const drum = k.cyl(rt, rb, h, 8, m.body, [0, y, 0]);
    drum.rotation.y = Math.PI / 8;
    chassis.add(drum);
    const trim = k.cyl(rt + 0.05, rt + 0.05, 0.05, 8, m.violet, [0, y + h / 2, 0]);
    trim.rotation.y = Math.PI / 8;
    chassis.add(trim);
  }
  for (let n = 0; n < 4; n++) {
    const a = (n / 4) * TAU;
    const port = k.box(1.04, 0.2, 0.08, m.deep, radial(a, 2.52, R.deck + 0.22));
    port.rotation.y = a;
    chassis.add(port);
  }
  for (let n = 0; n < 8; n++) chassis.add(k.cyl(0.07, 0.07, 0.05, 6, m.metal, radial((n / 8) * TAU + Math.PI / 8, 2.0, R.deck + 0.53)));

  // The core: a hexagonal glass shell on collars, six struts, and the crystal the stack's state lives in.
  const core = k.part("core");
  core.add(k.cyl(1.05, 1.15, 0.28, 6, m.panel, [0, 2.06, 0]));
  core.add(k.cyl(0.95, 0.95, 2.0, 6, m.glass, [0, 3.2, 0]));
  core.add(k.cyl(1.05, 1.05, 0.22, 6, m.panel, [0, 4.31, 0]));
  for (let n = 0; n < 6; n++) core.add(k.box(0.09, 2.0, 0.09, m.metal, radial((n / 6) * TAU, 0.98, 3.2)));
  const crystal = k.gem(core, [0, 3.2, 0], 0.5, 2.0);

  // The phase-loop ring: a spinner at core height carrying teeth and a node block at each satellite's bearing,
  // held off the core by four arms. States turn it through `spin.loop`; the loop formation rides it.
  const ring = k.part("ring");
  const loop = k.spinner("loop", new Group());
  loop.position.y = R.ringY;
  ring.add(loop);
  loop.add(k.torus(R.ringR, 0.045, m.metal));
  const annulusProfile = [new Vector2(R.ringR - 0.28, -0.025), new Vector2(R.ringR - 0.02, -0.025), new Vector2(R.ringR - 0.02, 0.025), new Vector2(R.ringR - 0.28, 0.025), new Vector2(R.ringR - 0.28, -0.025)];
  loop.add(k.solid(new LatheGeometry(annulusProfile, 48), m.panel));
  for (let n = 0; n < 12; n++) {
    const a = (n / 12) * TAU;
    const tooth = k.box(0.1, 0.13, 0.26, n % 3 === 0 ? m.violet : m.deep, radial(a, R.ringR + 0.02, 0));
    tooth.rotation.y = a;
    loop.add(tooth);
  }
  R.satA.forEach((a) => {
    const node = k.box(0.3, 0.18, 0.3, m.violet, at(a, R.ringR, 0.02));
    node.rotation.y = rad(a);
    loop.add(node);
  });
  // Four arms tie the ring to the core at its own height — vertical struts down to the deck would cross
  // the hero orbit's deck-level ring, so the ring hangs off the core instead.
  for (const a of [45, 135, 225, 315]) {
    const arm = k.box(0.15, 0.09, R.ringR - 0.98, m.metal, at(a, (0.98 + R.ringR) / 2, 0));
    arm.rotation.y = rad(a);
    loop.add(arm);
  }
  k.anchor("loop", ring, at(52, R.ringR + 0.1, R.ringY + 0.55));

  // The crown: a finned plate and emitter stack over the core, topped by the beacon the page reads by.
  const crown = k.part("crown");
  const plate = k.cyl(1.3, 1.16, 0.2, 8, m.body, [0, 4.52, 0]);
  plate.rotation.y = Math.PI / 8;
  crown.add(plate);
  for (let n = 0; n < 16; n++) {
    const a = (n / 16) * TAU;
    const fin = k.box(0.06, 0.4, 0.46, m.metal, radial(a, 0.92, 4.82));
    fin.rotation.y = a;
    crown.add(fin);
  }
  const cap = k.cyl(0.56, 0.72, 0.26, 8, m.panel, [0, 5.15, 0]);
  cap.rotation.y = Math.PI / 8;
  crown.add(cap, k.cyl(0.17, 0.27, 0.44, 12, m.violet, [0, 5.5, 0]));
  const bead = k.beacon(crown, [0, CREST, 0], 0.13, 1.4, 8);
  k.anchor("toolkit", crown, [0, CREST + 0.55, 0]);

  // The six satellites: a violet cube-station with a panel cap and a gem, hovering over its dock pad on a
  // pivot at its bearing, so a state's pose slides it radially (z) and lifts it (y) along its own bearing.
  const satInners: Object3D[] = [];
  R.satA.forEach((a, i) => {
    const pivot = new Group();
    pivot.rotation.y = rad(a);
    k.root.add(pivot);
    const inner = k.part(`sat${i}`, { y: must(R.satY[i], `satellite ${i} height`), z: R.satR }, pivot);
    inner.add(k.box(0.58, 0.58, 0.58, m.violet));
    inner.add(k.box(0.62, 0.08, 0.62, m.deep, [0, 0.33, 0]));
    inner.add(k.cyl(0.3, 0.37, 0.07, 6, m.metal, [0, -0.36, 0]));
    k.gem(inner, [0, 0.5, 0], 0.09, 1.3);
    if (i === 0) k.anchor("satellites", inner, [0, 0.95, 0]);
    satInners.push(inner);
  });

  k.units();

  // Hero: three rings round the machine, the middle one running against the others, as the book's orbit does.
  k.formations["toolkit:orbit"] = (n, step) => {
    const g = n % 3;
    const j = Math.floor(n / 3);
    const a = (j / 9) * TAU + g * 0.6 + step * TAU * 0.75 * (g === 1 ? -1 : 1);
    const r = [2.5, 2.6, 1.8][g] as number;
    const y = ([1.5, 3.55, CREST + 0.05][g] as number) + Math.sin(a * 2) * 0.16;
    return unit(radial(a, r, y), 30, deg(a), 12);
  };
  k.moving["toolkit:orbit"] = { ...ORBIT_MOVE };

  // Cubes riding the phase-loop ring itself, synced to the ring's own turn in the state.
  k.formations["toolkit:loop"] = (n, step, s) => {
    const a = (n / 27) * 360 + step * ((s.spin?.loop ?? 0) + 90);
    return unit(at(a, R.ringR, R.ringY + 0.34 + Math.sin(rad(a) * 3) * 0.1), 0, a, 0);
  };
  k.moving["toolkit:loop"] = { ...BODY_MOVE };

  // A staircase of cubes winding up the chassis drums, one cube a step, turning slowly as it climbs.
  k.formations["toolkit:stair"] = (n, step) => {
    const a = 40 + n * 38 + step * 45;
    return unit(at(a, 2.35 - n * (1.0 / 26), 0.9 + n * 0.105), 0, a, 0);
  };
  k.moving["toolkit:stair"] = { ...BODY_MOVE };

  // Two strands climbing the core in opposite phases, the graph's two directions of travel.
  k.formations["toolkit:helix"] = (n, step) => {
    const strand = n % 2;
    const j = Math.floor(n / 2);
    const a = (j / 13) * TAU * 1.5 + strand * Math.PI + step * TAU * 0.5;
    return unit(radial(a, 2.45, 1.0 + (j / 13) * 3.5), 0, deg(a), 0);
  };
  k.moving["toolkit:helix"] = { ...BODY_MOVE };

  // A 3x3x3 cage turning as one body round the core: the graph held as a single state.
  k.formations["toolkit:lattice"] = (n, step) => {
    const local: Vec = [((n % 3) - 1) * 1.15, 2.95 + (Math.floor(n / 9) - 1) * 1.15, ((Math.floor(n / 3) % 3) - 1) * 1.15];
    const [x, y, z] = yaw(local, step * 60);
    return unit([x, y, z], 0, step * 60, 0);
  };
  k.moving["toolkit:lattice"] = { ...BODY_MOVE };

  // Cubes gathered at the six satellites, a working cluster round each member of the stack.
  k.formations["toolkit:dock"] = (n, step, s) => {
    const i = n % 6;
    const j = Math.floor(n / 6);
    const count = i < 3 ? 5 : 4;
    const b = (j / count) * TAU + step * Math.PI;
    const centre = satCentre(i, s);
    const local: Vec = [Math.cos(b) * 0.38, Math.sin(b * 2) * 0.14 + (j % 2 ? 0.17 : -0.17), Math.sin(b) * 0.38];
    const [ox, oy, oz] = yaw(local, must(R.satA[i], `satellite ${i} bearing`));
    return unit([centre[0] + ox, centre[1] + oy, centre[2] + oz], 0, (R.satA[i] ?? 0) + deg(b), 0);
  };
  k.moving["toolkit:dock"] = { ...BODY_MOVE };

  // Cubes spiralling in from a wide holding ring to the core crystal, each on its own lag, intake for the stack.
  k.formations["toolkit:converge"] = (n, step) => {
    const e = ease(step * 1.7 - noise(n, 5) * 0.55);
    const a = n * 0.85 + step * TAU * 0.6;
    const r = 3.0 + (1.3 - 3.0) * e;
    return unit(radial(a, r, 1.15 + e * 1.9 + (n % 4) * 0.12), 0, deg(a), 0);
  };
  k.moving["toolkit:converge"] = { ...BODY_MOVE };

  // The outro crown: two counter-turning halo rings over the beacon, the assembled toolkit idling.
  k.formations["toolkit:crown"] = (n, step) => {
    if (n < 18) {
      const a = (n / 18) * TAU + step * TAU * 0.5;
      return unit(radial(a, 2.15, CREST + 0.45 + Math.sin(a * 2) * 0.12), 0, deg(a), 20);
    }
    const a = ((n - 18) / 9) * TAU - step * TAU * 0.75;
    return unit(radial(a, 1.05, CREST + 0.95), 0, deg(a), 20);
  };
  k.moving["toolkit:crown"] = { ...BODY_MOVE };

  k.idle.push(
    () => k.loop(animate(crystal, { rotateY: 360, duration: 14000, ease: "linear", loop: true })),
    () => k.loop(animate(bead, { rotateY: 360, duration: 9000, ease: "linear", loop: true })),
    () => satInners.forEach((inner, i) => k.loop(animate(inner, { rotateY: i % 2 ? -360 : 360, duration: 11000 + i * 1700, ease: "linear", loop: true }))),
  );

  return k.finish();
}
