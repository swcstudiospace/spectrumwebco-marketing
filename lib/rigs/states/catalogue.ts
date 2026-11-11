import { st, type StateTable } from "@/lib/rigs/states/util";

// Keys match the study-<n> anchors built in lib/rigs/catalogue.ts (CATALOGUE_MODULES = 8).
const studyLabels = Array.from({ length: 8 }, (_, n) => `study-${n}`);

// Each scene poses the machine so it clears the chapter text. The engine part (plinth and modules) and the units part
// (cubes) take the same offset, so the cubes stay on their modules. A camera at rotation rot has its right vector at
// (cos rot, 0, -sin rot), so an offset of d along that vector moves the machine d units right on screen. The offsets
// differ by scene because the cameras face different ways.
const SHIFT = { hero: 1.2, catalogue: 1, contact: 0.9 };

function posed(rot: number, d: number) {
  const a = (rot * Math.PI) / 180;
  const pose = { x: d * Math.cos(a), z: -d * Math.sin(a) };
  return { engine: { ...pose }, units: { ...pose } };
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

// Each group of studies and each breather between groups is a window of its own, with its own camera, so the orbit advances
// down the page. A shared key would return the camera to the catalogue's 70 degrees at every group and rewind the cubes.
// Windows past the cap reuse the last one.
export const CATALOGUE_MAX_WINDOWS = 12;

export function catalogueWindowScene(n: number): string {
  return `catalogue-${Math.min(n, CATALOGUE_MAX_WINDOWS - 1)}`;
}

for (let n = 0; n < CATALOGUE_MAX_WINDOWS; n++) {
  const rot = 70 + n * 18;
  catalogueStates[catalogueWindowScene(n)] = st("Eight studies", [rot, -18, 24, 3.4], {
    formation: "catalogue:modules",
    glow: 1.4,
    light: 9,
    labels: studyLabels,
    parts: posed(rot, SHIFT.catalogue),
  });
}
