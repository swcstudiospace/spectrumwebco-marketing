import { addListingWindows, nearerOnDesktop, type Sway } from "@/lib/rigs/states/listing-windows";
import { st, type StateTable } from "@/lib/rigs/states/util";

// Keys match the study-<n> anchors built in lib/rigs/catalogue.ts (CATALOGUE_MODULES = 7).
const studyLabels = Array.from({ length: 7 }, (_, n) => `study-${n}`);

// Each scene poses the machine so it clears the chapter text. The engine part (plinth and modules) and the units part
// (cubes) take the same offset, so the cubes stay on their modules. A camera at rotation rot has its right vector at
// (cos rot, 0, -sin rot), so an offset of d along that vector moves the machine d units right on screen. The offsets
// differ by scene because the cameras face different ways.
const SHIFT = { hero: 1.2, catalogue: 1, contact: 0.9 };

function posed(rot: number, d: number): Sway {
  const a = (rot * Math.PI) / 180;
  const pose = { x: d * Math.cos(a), z: -d * Math.sin(a) };
  return { engine: { ...pose }, units: { ...pose } };
}

export const catalogueStates: StateTable = {
  hero: st("Case study catalogue", [28, -12, 24, 2.5], { formation: "catalogue:ring", parts: posed(28, SHIFT.hero) }),
  catalogue: st("Seven studies", [70, -18, 24, 3.4], {
    formation: "catalogue:modules",
    glow: 1.4,
    light: 9,
    labels: studyLabels,
    parts: posed(70, SHIFT.catalogue),
  }),
  contact: st("Talk to Spectrum Web Co", [110, -26, 19.5, 2.5], {
    dark: true,
    formation: "catalogue:lattice",
    glow: 0.8,
    light: 5,
    parts: posed(110, SHIFT.contact),
  }),
};

// Each group of studies and each breather between groups is a window of its own, with its own camera, so the orbit advances
// down the page. A shared key would return the camera to the catalogue's 70 degrees at every group and rewind the cubes.
// The machine and its cubes turn with the camera, so every window keeps them clear of the text the way the first one does.
// The contact lattice sits on the wide plinth, so it has less room to come closer than the study modules.
nearerOnDesktop(catalogueStates, 0.75, ["hero", "contact"]);
nearerOnDesktop(catalogueStates, 0.85, ["hero", "catalogue"]);
addListingWindows(catalogueStates, "catalogue", posed(70, SHIFT.catalogue));
