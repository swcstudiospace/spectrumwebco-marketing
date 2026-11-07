import { st, type StateTable } from "@/lib/rigs/states/util";

// Keys match the study-<n> anchors built in lib/rigs/catalogue.ts (CATALOGUE_MODULES = 8).
const studyLabels = Array.from({ length: 8 }, (_, n) => `study-${n}`);

// Each scene poses the machine (the plinth and modules, one part named engine) so it clears the chapter text. A
// camera at rotation rot has its right vector at (cos rot, 0, -sin rot), so an offset of d along that vector moves
// the machine d units right on screen. The offsets differ by scene because the cameras face different ways.
const SHIFT = { hero: 2.5, catalogue: 1, contact: 1.5 };

function posed(rot: number, d: number) {
  const a = (rot * Math.PI) / 180;
  return { engine: { x: d * Math.cos(a), z: -d * Math.sin(a) } };
}

export const catalogueStates: StateTable = {
  hero: st("Case study catalogue", [28, -12, 24, 2.5], { formation: "catalogue:ring", parts: posed(28, SHIFT.hero) }),
  catalogue: st("Eight studies", [70, -18, 24, 3.4], {
    formation: "catalogue:modules",
    glow: 1.4,
    light: 9,
    labels: studyLabels,
    parts: posed(70, SHIFT.catalogue),
  }),
  contact: st("Talk to Spectrum Web Co", [110, -14, 19.5, 2.5], {
    dark: true,
    formation: "catalogue:lattice",
    glow: 0.8,
    light: 5,
    parts: posed(110, SHIFT.contact),
  }),
};
