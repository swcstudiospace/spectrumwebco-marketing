import { must } from "@/lib/must";
import { st, type StateTable } from "@/lib/rigs/states/util";
import { LISTING_MAX_WINDOWS, addListingWindows, listingWindowScene, nearerOnDesktop } from "@/lib/rigs/states/listing-windows";

// The Newswire Tower in the engine part's own units (the rig scales the engine by `scale` and parks it at `engineX`, off
// the orbit centre). A lattice tower rises from the deck to a gallery, the split-flap board hangs on its front, and the
// mast above the gallery carries the antenna panels, the spinning uplink, the beacon and the spire.
export const WIRE = {
  scale: 1.12,
  engineX: 0.7,
  deck: 0.56,
  towerZ: -0.45,
  towerTop: 6.0,
  boardY: 2.9,
  boardZ: 0.75,
  rows: [0.6, 0, -0.6],
  desks: ["ai", "tech", "web3"],
  drumRadius: 0.27,
  railRadius: 1.95,
  railY: 1.25,
  uplinkY: 7.25,
  beacon: [0, 7.8, -0.45] as [number, number, number],
  spire: 8.45,
};

const flip = { drum0: 120, drum1: 180, drum2: 240 };

// Every chapter re-forms the cubes into a new large figure around the tower, and the camera swings between low,
// looking-up angles and high, looking-down ones, so the tower reads tall and each beat reads as its own shot.
export const wireStates: StateTable = {
  hero: st("Newswire", [24, -8, 27.5, 4.75], {
    formation: "wire:orbit",
    glow: 1.6,
    phoneScale: 0.78,
    phoneLift: -0.4,
    light: 11,
    labels: ["board", "uplink"],
  }),
  latest: st("Top story", [-32, -4, 25.5, 4.4], {
    formation: "wire:flaps",
    glow: 2.0,
    phoneScale: 0.83,
    phoneLift: 0.1,
    light: 12,
    spin: { ...flip, uplink: 120 },
    labels: ["board"],
  }),
  archive: st("More stories", [40, -20, 27, 4.5], {
    formation: "wire:ticker",
    glow: 1.4,
    phoneScale: 0.82,
    phoneLift: -0.3,
    light: 10,
    spin: { drum0: 120, drum1: 60, drum2: 180, uplink: 180 },
    labels: ["ticker"],
  }),
  desks: st("The desks", [-22, -2, 26, 4.3], {
    dark: true,
    formation: "wire:desks",
    glow: 2.6,
    phoneScale: 0.81,
    phoneLift: 0.2,
    light: 16,
    spin: { drum0: 360, drum1: 360, drum2: 360, uplink: 90 },
    labels: ["ai", "tech", "web3"],
  }),
  standards: st("How we report", [58, -30, 27, 4.3], {
    blueprint: true,
    formation: "wire:relay",
    glow: 1.0,
    phoneScale: 0.81,
    light: 6,
    spin: { ...flip, uplink: 60 },
    labels: ["board"],
  }),
  faq: st("Answered", [-46, -14, 27.5, 4.9], {
    formation: "wire:carrier",
    glow: 1.5,
    light: 9,
    spin: { drum0: 60, drum1: 60, drum2: 60, uplink: 120 },
  }),
  follow: st("Uplink", [14, 2, 28, 5.1], {
    dark: true,
    formation: "wire:burst",
    glow: 3.0,
    phoneScale: 0.83,
    phoneLift: 0.2,
    light: 18,
    spin: { ...flip, uplink: 540 },
    labels: ["uplink"],
  }),
};

// The faq chapter's wide column leaves no room to come closer, nor does the hero's copy column. /news opens on the plain
// `hero` key: the desk heroes (`hero.<desk>`) belong to the paper rig of /news/[slug], and the wire's own desk variants
// (`latest.<desk>`) copy `latest` after this call, so they take its closer camera on purpose.
nearerOnDesktop(wireStates, 0.93, ["hero", "faq"]);
addListingWindows(wireStates, "archive", { engine: { x: WIRE.engineX } });
// A window's hold carries the ticker on from where the window before it stopped (lib/rigs/wire.ts reads `lap`), so
// scrolling through the listing keeps the bands crawling instead of rewinding them at every window.
for (let n = 1; n < LISTING_MAX_WINDOWS; n++) {
  const key = listingWindowScene("archive", n);
  wireStates[key] = { ...must(wireStates[key], `${key} state`), extra: { lap: n } };
}
const latest = must(wireStates.latest, "latest state");
wireStates.empty = { ...latest, name: "On the wire", formation: "wire:uplink", labels: ["uplink"] };

WIRE.desks.forEach((desk, row) => {
  wireStates[`latest.${desk}`] = {
    ...latest,
    spin: { [`drum${row}`]: 360, uplink: 120 },
    parts: { [`tab-${desk}`]: { z: 0.18, scale: 1.25 } },
    labels: ["board", desk],
  };
});
