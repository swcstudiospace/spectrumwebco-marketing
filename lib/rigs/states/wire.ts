import { must } from "@/lib/must";
import { st, type StateTable } from "@/lib/rigs/states/util";
import { addListingWindows, nearerOnDesktop } from "@/lib/rigs/states/listing-windows";

export const WIRE = {
  boardY: 3.05,
  rows: [0.6, 0, -0.6],
  desks: ["ai", "tech", "web3"],
  drumRadius: 0.27,
  railRadius: 1.95,
  railY: 1.25,
  beacon: [0, 6.0, -0.9] as [number, number, number],
  deck: 0.56,
  engineX: 0.7,
};

const flip = { drum0: 120, drum1: 180, drum2: 240 };

export const wireStates: StateTable = {
  hero: st("Newswire", [24, -14, 23, 3.3], {
    formation: "wire:orbit",
    glow: 1.4,
    light: 9,
    labels: ["board", "uplink"],
  }),
  latest: st("Top story", [-30, -10, 20, 3.3], {
    formation: "wire:flaps",
    glow: 1.8,
    light: 11,
    spin: { ...flip, uplink: 120 },
    labels: ["board"],
  }),
  archive: st("More stories", [38, -20, 21.5, 2.6], {
    formation: "wire:ticker",
    glow: 1.3,
    light: 9,
    phoneScale: 0.93,
    spin: { drum0: 120, drum1: 60, drum2: 180, uplink: 180 },
    labels: ["ticker"],
  }),
  desks: st("The desks", [-18, -8, 19.5, 3.1], {
    dark: true,
    formation: "wire:desks",
    glow: 2.4,
    light: 14,
    spin: { drum0: 360, drum1: 360, drum2: 360, uplink: 90 },
    labels: ["ai", "tech", "web3"],
  }),
  standards: st("How we report", [52, -24, 22, 3.0], {
    blueprint: true,
    formation: "wire:flaps",
    glow: 1.0,
    light: 6,
    phoneScale: 0.91,
    spin: { ...flip, uplink: 60 },
    labels: ["board"],
  }),
  faq: st("Answered", [-44, -16, 22.5, 3.1], {
    formation: "wire:ticker",
    glow: 1.3,
    light: 8,
    spin: { drum0: 60, drum1: 60, drum2: 60, uplink: 120 },
  }),
  follow: st("Uplink", [16, -26, 22.6, 3.6], {
    dark: true,
    formation: "wire:burst",
    glow: 2.8,
    light: 16,
    phoneScale: 0.87,
    spin: { ...flip, uplink: 540 },
    labels: ["uplink"],
  }),
};

// The faq chapter's wide column leaves no room to come closer; the hero keeps its owner-approved framing. /news opens on
// the plain `hero` key: the desk heroes (`hero.<desk>`) belong to the paper rig of /news/[slug], and the wire's own desk
// variants (`latest.<desk>`) copy `latest` after this call, so they take its closer camera on purpose.
nearerOnDesktop(wireStates, 0.93, ["hero", "faq"]);
addListingWindows(wireStates, "archive", { engine: { x: WIRE.engineX } });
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
