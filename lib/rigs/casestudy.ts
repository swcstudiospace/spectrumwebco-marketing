import { createKit, ring, type Rig } from "@/lib/rigs/kit";
import type { RigVariant } from "@/lib/rigs/types";

// Minimal per-study rig: a plinth and the 27-unit swarm on a ring. C2 replaces this body
// and reads the variant for shape, motif, labels and accent. The unit count stays fixed.
export function buildCasestudyRig(_variant?: RigVariant): Rig {
  const k = createKit({ floor: 4.2 });
  const plinth = k.part("plinth");
  k.plinth(plinth, 2.1, 8);

  k.units();
  k.formations["casestudy:ring"] = ring(3.5, 2.3);

  return k.finish();
}
