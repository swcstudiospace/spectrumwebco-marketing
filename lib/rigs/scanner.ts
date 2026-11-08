import { animate, type JSAnimation } from "animejs";
import { Box3, CircleGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, RingGeometry } from "three";
import { ink } from "@/lib/engine/palette";
import type { Rig } from "@/lib/rigs/kit";

export type Scanner = { start: () => void; dispose: () => void };

const FLOOR = 0.05;

export function createScanner(rig: Rig): Scanner {
  const bounds = new Box3();
  const box = new Box3();
  for (const [name, part] of Object.entries(rig.parts)) {
    if (name === "units") continue;
    box.setFromObject(part);
    if (!box.isEmpty()) bounds.union(box);
  }
  const top = bounds.isEmpty() ? 4 : Math.min(7, Math.max(2.4, bounds.max.y + 0.25));
  const floor = (rig.shadow.geometry as CircleGeometry).parameters?.radius ?? 4;
  const radius = floor * 0.74;

  const edge = new MeshBasicMaterial({ color: ink.neon, transparent: true, opacity: 0, side: DoubleSide, depthWrite: false });
  const haze = new MeshBasicMaterial({ color: ink.neon, transparent: true, opacity: 0, side: DoubleSide, depthWrite: false });
  const ring = new Mesh(new RingGeometry(radius - 0.035, radius, 128), edge);
  const inner = new Mesh(new RingGeometry(radius * 0.9 - 0.012, radius * 0.9, 128), edge);
  const disc = new Mesh(new CircleGeometry(radius, 96), haze);
  const group = new Group();
  for (const mesh of [disc, inner, ring]) {
    mesh.rotation.x = -Math.PI / 2;
    group.add(mesh);
  }
  group.position.y = FLOOR;
  // The ring rides with the shadow, so it follows any pose the rig gives its floor.
  (rig.shadow.parent ?? rig.root).add(group);

  const sweep = { t: 0 };
  let run: JSAnimation | null = null;

  return {
    start: () => {
      run = animate(sweep, {
        t: [0, 1],
        duration: 4800,
        ease: "inOut(2)",
        loop: true,
        loopDelay: 2400,
        onUpdate: () => {
          const fade = Math.sin(sweep.t * Math.PI);
          group.position.y = FLOOR + sweep.t * (top - FLOOR);
          edge.opacity = fade * 0.62;
          haze.opacity = fade * 0.05;
        },
      });
    },
    dispose: () => {
      run?.pause();
      group.removeFromParent();
      for (const mesh of [disc, inner, ring]) mesh.geometry.dispose();
      edge.dispose();
      haze.dispose();
    },
  };
}
