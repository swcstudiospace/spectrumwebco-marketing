import { sceneFor, type Scene } from "@/lib/engine/scenes";
import { must } from "@/lib/must";
import type { PartPose, RigState } from "@/lib/rigs/types";

export function stateFromScene(scene: Scene): RigState {
  const parts: Record<string, PartPose> = {
    chassis: { y: scene.chassisY, scale: scene.chassis },
    core: { y: scene.coreY, scale: scene.core },
    crown: { y: scene.crownY, scale: scene.crown },
    units: { scale: scene.units },
  };
  scene.rotorY.forEach((y, n) => {
    parts[`rotor${n}`] = { y, scale: must(scene.rotorShow[n], "rotor show") * must(scene.rotorScale[n], "rotor scale") };
  });
  for (let n = 0; n < 6; n++) parts[`slide${n}`] = { z: scene.pistonR, scale: scene.pistons };
  scene.bays.forEach((b, n) => {
    parts[`bay${n}`] = { y: b.y, z: b.z, scale: b.s };
  });
  return {
    name: scene.name,
    cam: scene.cam,
    dark: scene.dark,
    blueprint: scene.blueprint,
    ghost: scene.ghost,
    lap: scene.lap,
    glow: scene.glow,
    light: scene.light,
    formation: `engine:${scene.formation}`,
    labels: scene.labels,
    parts,
    spin: scene.boost ? { boost0: scene.boost, boost1: -scene.boost, boost2: scene.boost } : undefined,
    extra: scene,
  };
}

export function engineState(key: string) {
  return stateFromScene(sceneFor(key));
}
