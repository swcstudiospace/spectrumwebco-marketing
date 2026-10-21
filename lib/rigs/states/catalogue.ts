import { st, type StateTable } from "@/lib/rigs/states/util";

// Keys match the study-<n> anchors built in lib/rigs/catalogue.ts (CATALOGUE_MODULES = 8).
const studyLabels = Array.from({ length: 8 }, (_, n) => `study-${n}`);

export const catalogueStates: StateTable = {
  hero: st("Case study catalogue", [28, -12, 24, 2.5], { formation: "catalogue:ring" }),
  catalogue: st("Eight studies", [70, -18, 24, 3.4], {
    formation: "catalogue:modules",
    glow: 1.4,
    light: 9,
    labels: studyLabels,
  }),
  contact: st("Talk to Spectrum Web Co", [110, -14, 19.5, 2.5], {
    dark: true,
    formation: "catalogue:lattice",
    glow: 0.8,
    light: 5,
  }),
};
