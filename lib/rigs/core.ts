import { animate } from "animejs";
import { Group, LatheGeometry, Vector2, type Object3D } from "three";
import { BODY_MOVE, createKit, deg, noise, ORBIT_MOVE, rad, unit, yaw, type Rig, type Vec } from "@/lib/rigs/kit";
import { must } from "@/lib/must";
import { CORE } from "@/lib/rigs/states/core";
import type { RigState } from "@/lib/rigs/types";

const TAU = Math.PI * 2;
const R = CORE;
// The hub's beacon bead is the machine's highest point; the crown formation's inner ring rides just over it.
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

/** Spoke `i`'s workbook centre in rig space under state `s`: its berth pose turned by its pivot bearing. */
function spokeCentre(i: number, s: RigState): Vec {
  const pose = s.parts?.[`spoke${i}`];
  const y = pose?.y ?? R.spokeY;
  const z = pose?.z ?? R.spokeR;
  return yaw([0, y, z], must(R.spokeA[i], `spoke ${i} bearing`));
}

export function buildCoreRig(): Rig {
  const k = createKit({ floor: 4.4 });
  const { m } = k;

  // The plinth: an octagonal deck with a lit trim, and a dock pad at each spoke's berth.
  const base = k.part("base");
  k.plinth(base, 2.9, 8, 0.34);
  R.spokeA.forEach((a) => {
    const pad = k.box(0.9, 0.05, 0.9, m.panel, at(a, R.spokeR, R.deck + 0.025));
    pad.rotation.y = rad(a);
    base.add(pad);
    base.add(k.box(0.92, 0.02, 0.92, m.violet, at(a, R.spokeR, R.deck + 0.005)));
  });

  // The hub: the runner itself — two octagonal drums, a glass verdict chamber with the crystal the
  // verdicts are read from, an emitter stack and the beacon the page reads by.
  const hub = k.part("hub");
  const drum = k.cyl(2.0, 2.15, 0.5, 8, m.body, [0, R.deck + 0.25, 0]);
  drum.rotation.y = Math.PI / 8;
  hub.add(drum);
  const drumTrim = k.cyl(2.05, 2.05, 0.05, 8, m.violet, [0, R.deck + 0.5, 0]);
  drumTrim.rotation.y = Math.PI / 8;
  hub.add(drumTrim);
  for (let n = 0; n < 4; n++) {
    const a = (n / 4) * TAU;
    const port = k.box(1.04, 0.2, 0.08, m.deep, radial(a, 2.17, R.deck + 0.22));
    port.rotation.y = a;
    hub.add(port);
  }
  const mid = k.cyl(1.55, 1.7, 0.9, 8, m.body, [0, 1.51, 0]);
  mid.rotation.y = Math.PI / 8;
  hub.add(mid);
  for (let n = 0; n < 8; n++) hub.add(k.cyl(0.07, 0.07, 0.05, 6, m.metal, radial((n / 8) * TAU + Math.PI / 8, 1.62, 1.99)));
  hub.add(k.cyl(1.08, 1.18, 0.26, 6, m.panel, [0, 2.09, 0]));
  hub.add(k.cyl(1.0, 1.0, 1.9, 6, m.glass, [0, 3.25, 0]));
  hub.add(k.cyl(1.08, 1.08, 0.22, 6, m.panel, [0, 4.31, 0]));
  for (let n = 0; n < 6; n++) hub.add(k.box(0.09, 1.9, 0.09, m.metal, radial((n / 6) * TAU, 1.03, 3.25)));
  const crystal = k.gem(hub, [0, 3.25, 0], 0.5, 2.0);
  const emitter = k.cyl(0.85, 0.95, 0.5, 8, m.panel, [0, 4.67, 0]);
  emitter.rotation.y = Math.PI / 8;
  hub.add(emitter);
  for (let n = 0; n < 12; n++) {
    const a = (n / 12) * TAU;
    const fin = k.box(0.06, 0.36, 0.4, m.metal, radial(a, 0.98, 4.67));
    fin.rotation.y = a;
    hub.add(fin);
  }
  const cap = k.cyl(0.56, 0.72, 0.26, 8, m.panel, [0, 5.05, 0]);
  cap.rotation.y = Math.PI / 8;
  hub.add(cap, k.cyl(0.17, 0.27, 0.54, 12, m.violet, [0, 5.45, 0]));
  const bead = k.beacon(hub, [0, CREST, 0], 0.13, 1.4, 8);
  // The phase pointer: a lit fin over the ring's front, fixed to the hub while the ring turns under it.
  hub.add(k.box(0.12, 0.34, 0.12, m.crystal, at(0, R.arcR, R.arcY + 0.78)));
  k.anchor("core", hub, [0, CREST + 0.55, 0]);

  // The phase-loop ring: a spinner at chamber height carrying fifteen teeth and a block for each phase
  // (discuss, plan, execute, verify, ship), held off the chamber by four arms. States turn it through
  // `spin.loop`, bringing each phase under the hub's pointer in turn.
  const arc = k.part("arc");
  const loop = k.spinner("loop", new Group());
  loop.position.y = R.arcY;
  arc.add(loop);
  loop.add(k.torus(R.arcR, 0.045, m.metal));
  const annulusProfile = [new Vector2(R.arcR - 0.28, -0.025), new Vector2(R.arcR - 0.02, -0.025), new Vector2(R.arcR - 0.02, 0.025), new Vector2(R.arcR - 0.28, 0.025), new Vector2(R.arcR - 0.28, -0.025)];
  loop.add(k.solid(new LatheGeometry(annulusProfile, 48), m.panel));
  for (let n = 0; n < 15; n++) {
    const a = (n / 15) * TAU;
    const tooth = k.box(0.1, 0.13, 0.26, n % 3 === 0 ? m.violet : m.deep, radial(a, R.arcR + 0.02, 0));
    tooth.rotation.y = a;
    loop.add(tooth);
  }
  [0, 72, 144, 216, 288].forEach((a, i) => {
    const block = k.box(0.36, 0.2, 0.36, i === 0 ? m.crystal : m.violet, at(a, R.arcR, 0.02));
    block.rotation.y = rad(a);
    loop.add(block);
  });
  // Four arms tie the ring to the chamber at its own height, as the toolkit ring hangs off its core.
  for (const a of [45, 135, 225, 315]) {
    const arm = k.box(0.15, 0.09, R.arcR - 1.03, m.metal, at(a, (1.03 + R.arcR) / 2, 0));
    arm.rotation.y = rad(a);
    loop.add(arm);
  }
  k.anchor("loop", arc, at(52, R.arcR + 0.1, R.arcY + 0.55));

  // The six workbook spokes: a rail runs out of the hub's base drum at each bearing, and a workbook
  // cartridge rides it on a pivot, so a state's pose slides it out (z) and lifts it (y) as it takes work.
  const spokeInners: Object3D[] = [];
  R.spokeA.forEach((a, i) => {
    const pivot = new Group();
    pivot.rotation.y = rad(a);
    k.root.add(pivot);
    const rail = k.box(0.14, 0.07, R.spokeR - 0.8, m.metal, [0, R.spokeY - 0.24, (0.8 + R.spokeR) / 2]);
    pivot.add(rail);
    const inner = k.part(`spoke${i}`, { y: R.spokeY, z: R.spokeR }, pivot);
    k.cartridge(inner, [0, 0, 0]);
    k.gem(inner, [0, 0.34, 0], 0.09, 1.3);
    if (i === 0) k.anchor("spokes", inner, [0, 0.62, 0]);
    spokeInners.push(inner);
  });

  k.units();

  // Hero: three rings round the machine, the middle one running against the others, as the book's orbit does.
  k.formations["core:orbit"] = (n, step) => {
    const g = n % 3;
    const j = Math.floor(n / 3);
    const a = (j / 9) * TAU + g * 0.6 + step * TAU * 0.75 * (g === 1 ? -1 : 1);
    const r = [2.4, 2.55, 1.7][g] as number;
    const y = ([1.2, 3.4, CREST + 0.05][g] as number) + Math.sin(a * 2) * 0.16;
    return unit(radial(a, r, y), 30, deg(a), 12);
  };
  k.moving["core:orbit"] = { ...ORBIT_MOVE };

  // Cubes riding the phase-loop ring itself, synced to the ring's own turn in the state.
  k.formations["core:loop"] = (n, step, s) => {
    const a = (n / 27) * 360 + step * ((s.spin?.loop ?? 0) + 90);
    return unit(at(a, R.arcR, R.arcY + 0.34 + Math.sin(rad(a) * 3) * 0.1), 0, a, 0);
  };
  k.moving["core:loop"] = { ...BODY_MOVE };

  // Work orders travelling out along the six spokes and coming back: each cube rides its spoke's bearing,
  // out on the first half of the hold and back on the second, a step further out per slot on the spoke.
  k.formations["core:dispatch"] = (n, step) => {
    const i = n % 6;
    const j = Math.floor(n / 6);
    const travel = Math.sin(clamp01(step / BODY_MOVE.reach) * Math.PI);
    const r = 1.05 + j * 0.24 + travel * 0.9;
    return unit(at(must(R.spokeA[i], `spoke ${i} bearing`), r, 1.05 + (j % 2) * 0.18 + travel * 0.25), 0, must(R.spokeA[i], `spoke ${i} bearing`), 0);
  };
  k.moving["core:dispatch"] = { ...BODY_MOVE };

  // Verdicts back at the hub: the returned cubes stack into a three-wide ledger panel in front of the
  // chamber, turning slowly as it fills, nine rows of verdicts over the runner.
  k.formations["core:verdict"] = (n, step) => {
    const local: Vec = [((n % 3) - 1) * 0.8, 0.95 + Math.floor(n / 3) * 0.34, 2.1];
    const [x, y, z] = yaw(local, step * 45);
    return unit([x, y, z], 0, step * 45, 0);
  };
  k.moving["core:verdict"] = { ...BODY_MOVE };

  // The tool registry laid out round the deck: three concentric rings of cubes, the middle one turning
  // against the other two, every registered tool in its berth.
  k.formations["core:registry"] = (n, step) => {
    const g = n % 3;
    const j = Math.floor(n / 3);
    const a = (j / 9) * TAU + step * TAU * 0.5 * (g === 1 ? -1 : 1);
    const r = [2.45, 2.8, 3.15][g] as number;
    return unit(radial(a, r, 0.85 + g * 0.12 + Math.sin(a * 3) * 0.05), 0, deg(a), 0);
  };
  k.moving["core:registry"] = { ...BODY_MOVE };

  // Cubes gathered at the six workbook cartridges, a working cluster round each spoke's end.
  k.formations["core:cluster"] = (n, step, s) => {
    const i = n % 6;
    const j = Math.floor(n / 6);
    const count = i < 3 ? 5 : 4;
    const b = (j / count) * TAU + step * Math.PI;
    const centre = spokeCentre(i, s);
    const local: Vec = [Math.cos(b) * 0.38, Math.sin(b * 2) * 0.14 + (j % 2 ? 0.17 : -0.17), Math.sin(b) * 0.38];
    const [ox, oy, oz] = yaw(local, must(R.spokeA[i], `spoke ${i} bearing`));
    return unit([centre[0] + ox, centre[1] + oy, centre[2] + oz], 0, (R.spokeA[i] ?? 0) + deg(b), 0);
  };
  k.moving["core:cluster"] = { ...BODY_MOVE };

  // Cubes spiralling in from a wide holding ring to the hub's crystal, each on its own lag: intake for
  // the next work order the runner takes on.
  k.formations["core:converge"] = (n, step) => {
    const e = ease(step * 1.7 - noise(n, 5) * 0.55);
    const a = n * 0.85 + step * TAU * 0.6;
    const r = 3.0 + (1.3 - 3.0) * e;
    return unit(radial(a, r, 1.15 + e * 1.9 + (n % 4) * 0.12), 0, deg(a), 0);
  };
  k.moving["core:converge"] = { ...BODY_MOVE };

  // The outro crown: two counter-turning halo rings over the beacon, the runner idling between orders.
  k.formations["core:crown"] = (n, step) => {
    if (n < 18) {
      const a = (n / 18) * TAU + step * TAU * 0.5;
      return unit(radial(a, 2.15, CREST + 0.45 + Math.sin(a * 2) * 0.12), 0, deg(a), 20);
    }
    const a = ((n - 18) / 9) * TAU - step * TAU * 0.75;
    return unit(radial(a, 1.05, CREST + 0.95), 0, deg(a), 20);
  };
  k.moving["core:crown"] = { ...BODY_MOVE };

  k.idle.push(
    () => k.loop(animate(crystal, { rotateY: 360, duration: 14000, ease: "linear", loop: true })),
    () => k.loop(animate(bead, { rotateY: 360, duration: 9000, ease: "linear", loop: true })),
    () => spokeInners.forEach((inner, i) => k.loop(animate(inner, { rotateY: i % 2 ? -360 : 360, duration: 13000 + i * 1900, ease: "linear", loop: true }))),
  );

  return k.finish();
}
