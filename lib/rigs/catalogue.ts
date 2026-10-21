import { createKit, ring, type Rig } from "@/lib/rigs/kit";

// Minimal index rig: a plinth and the 27-unit swarm on a ring. C1 replaces this body.
export function buildCatalogueRig(): Rig {
  const k = createKit({ floor: 4.2 });
  const plinth = k.part("plinth");
  k.plinth(plinth, 2.1, 8);

  k.units();
  k.formations["catalogue:ring"] = ring(3.5, 2.3);

  return k.finish();
}
