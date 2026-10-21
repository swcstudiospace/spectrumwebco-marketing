import { ink } from "@/lib/engine/palette";
import { createKit, helix, lattice, ORBIT_MOVE, ring, scatter, type Formation, type Rig, type Vec } from "@/lib/rigs/kit";
import { CASESTUDY_FORMATION, MODULE_COUNT, MODULE_REST } from "@/lib/rigs/states/casestudy";
import type { RigVariant } from "@/lib/rigs/types";

const MAX_MARKERS = 12;

// Units stacked three to a layer, centred over the plinth.
function stack(base: Vec, gap = 0.28): Formation {
  return (n) => ({
    x: base[0] + ((n % 3) - 1) * gap,
    y: base[1] + Math.floor(n / 3) * gap,
    z: base[2],
    rotateX: 0,
    rotateY: 0,
    rotateZ: 0,
  });
}

// The variant motif picks the unit shape; an unknown motif falls back to the orbit ring.
function shapeFor(motif: string): Formation {
  switch (motif) {
    case "lattice":
      return lattice([0, 2.4, 0], 0.62, 0);
    case "relay":
      return helix([0, 1.2, 0], 2.2, 0.1);
    case "field":
      return scatter([0, 2.3, 0], [4.2, 1.6, 4.2], 3);
    case "stack":
      return stack([0, 0.9, 0]);
    default:
      return ring(3.5, 2.3);
  }
}

// One rig per study: a plinth with the 27-unit swarm in the variant's shape and accent, a pylon per
// section state, and one accent marker per variant label. The unit count stays fixed.
export function buildCasestudyRig(variant?: RigVariant): Rig {
  const k = createKit({ floor: 4.2 });
  const accent = k.glowMaterial(variant?.accent ?? ink.glow, 0.9);

  const plinth = k.part("plinth");
  k.plinth(plinth, 2.1, 8);

  (variant?.labels ?? []).slice(0, MAX_MARKERS).forEach((_, n, all) => {
    const a = (n / all.length) * Math.PI * 2;
    const marker = k.part(`marker${n}`, { x: Math.sin(a) * 2.2, y: 0.2, z: Math.cos(a) * 2.2 });
    marker.add(k.box(0.16, 0.16, 0.16, accent, [0, 0, 0]));
  });

  for (let n = 0; n < MODULE_COUNT; n++) {
    const a = (n / MODULE_COUNT) * Math.PI * 2;
    const pylon = k.part(`module${n}`, { x: Math.sin(a) * 1.5, y: MODULE_REST, z: Math.cos(a) * 1.5 });
    pylon.add(k.box(0.2, 0.5, 0.2, accent, [0, 0.25, 0]));
  }

  k.units();
  k.formations[CASESTUDY_FORMATION] = shapeFor(variant?.motif ?? "orbit");
  k.moving[CASESTUDY_FORMATION] = { ...ORBIT_MOVE };

  return k.finish();
}
