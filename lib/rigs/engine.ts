import { animate, stagger } from "animejs";
import type { Object3D } from "three";
import { buildEngine } from "@/lib/engine/parts";
import { unitsFor, type Scene } from "@/lib/engine/scenes";
import type { Formation, Rig } from "@/lib/rigs/kit";
import { CUBE_IDLE, applyPose } from "@/lib/rigs/kit";
import { engineState } from "@/lib/rigs/states/engine";
import type { PartPose, Unit } from "@/lib/rigs/types";
import { must } from "@/lib/must";

const FORMATIONS = ["ring", "offers", "lattice", "cadence", "ship", "halo", "shortlist", "orbit", "board", "stack", "race", "lanes", "bento", "helix", "vortex", "armillary"];

export function buildEngineRig(): Rig {
  const e = buildEngine();
  const parts: Record<string, Object3D> = {
    chassis: e.chassisMount,
    core: e.coreMount,
    crown: e.crownMount,
    units: e.swarmGroup,
  };
  e.rotors.forEach((r, n) => (parts[`rotor${n}`] = r.mount));
  e.pistons.forEach((p, n) => (parts[`slide${n}`] = p.slide));
  e.cartridges.forEach((c, n) => (parts[`bay${n}`] = c.body));

  const home = engineState("home-core");
  const base: Record<string, Required<PartPose>> = {};
  for (const [name, part] of Object.entries(parts)) {
    base[name] = { x: 0, y: 0, z: 0, rotateX: 0, rotateY: 0, rotateZ: 0, scale: 1, ...(home.parts?.[name] ?? {}) };
    if (name.startsWith("bay")) base[name].x = 0;
    applyPose(part, base[name]);
  }

  const anchors: Record<string, Object3D> = {};
  e.rotors.forEach((r, n) => (anchors[`rotor-${n}`] = r.anchor));
  e.cartridges.forEach((c, n) => (anchors[`bay-${n}`] = c.anchor));

  const cache = new Map<string, Unit[]>();
  const pick = (scene: Scene, step: number) => {
    const key = `${scene.name}|${scene.formation}|${scene.cam.rot}|${scene.crownY}|${step}`;
    let list = cache.get(key);
    if (!list) {
      list = unitsFor(scene, step);
      cache.set(key, list);
    }
    return list;
  };
  const formations: Record<string, Formation> = {};
  for (const f of FORMATIONS) formations[`engine:${f}`] = (n, step, s) => must(pick(s.extra as Scene, step)[n], `engine ${f} unit ${n}`);

  const moving: Record<string, { frames: number; reach: number }> = {
    "engine:cadence": { frames: 12, reach: 1 },
    "engine:ship": { frames: 4, reach: 1 },
    "engine:race": { frames: 4, reach: 1 },
    "engine:halo": { frames: 4, reach: 0.35 },
    "engine:orbit": { frames: 4, reach: 0.35 },
    "engine:ring": { frames: 4, reach: 0.35 },
    "engine:stack": { frames: 12, reach: 1 },
    "engine:offers": { frames: 12, reach: 1 },
    "engine:lattice": { frames: 12, reach: 1 },
    "engine:shortlist": { frames: 12, reach: 1 },
    "engine:bento": { frames: 4, reach: 1 },
    "engine:helix": { frames: 8, reach: 0.5 },
    "engine:vortex": { frames: 12, reach: 1 },
    "engine:armillary": { frames: 12, reach: 0.5 },
  };

  // These idle loops bypass the kit's loop recorder, so the rig keeps their handles and stops them in dispose
  // before the objects they drive are freed (they tick on the global engine otherwise).
  const loops: { cancel: () => unknown }[] = [];

  return {
    root: e.root,
    materials: e.materials,
    grid: e.grid,
    shadow: e.shadow,
    surface: 0,
    swarm: e.swarm,
    light: e.coreLight,
    parts,
    base,
    spinners: { boost0: must(e.rotors[0], "rotor 0").boost, boost1: must(e.rotors[1], "rotor 1").boost, boost2: must(e.rotors[2], "rotor 2").boost },
    anchors,
    intro: [must(e.crownMount.children[0], "crown mount child"), ...e.rotors.map((r) => r.boost), ...e.pistons.map((p) => p.arm)],
    formations,
    moving,
    unitIdle: CUBE_IDLE,
    idle: [
      () => e.rotors.forEach((r, n) => loops.push(animate(r.spin, { rotateY: n % 2 ? -360 : 360, duration: 9000 + n * 3500, ease: "linear", loop: true }))),
      () => loops.push(animate(e.pistons.map((p) => p.head), { y: [1.66, 1.96], duration: 620, ease: "inOut(2)", loop: true, alternate: true, delay: stagger(105) })),
      () => loops.push(animate(e.crystal, { rotateY: 360, duration: 16000, ease: "linear", loop: true })),
    ],
    extraMaterials: [],
    dispose: () => {
      loops.forEach((animation) => animation.cancel());
      loops.length = 0;
      e.dispose();
    },
  };
}
