import { st, type StateTable } from "@/lib/rigs/states/util";
import { addListingWindows } from "@/lib/rigs/states/listing-windows";

export const LIGHTHOUSE = {
  base: 0.56,
  foot: 1.18,
  height: 3.3,
  door: 30,
  featured: [2.05, 1.8, 1.05] as [number, number, number],
  radius: (y: number) => 0.74 - ((y - LIGHTHOUSE.foot) / LIGHTHOUSE.height) * 0.22,
};

const focus = { sweep: { scale: 0.0001 }, spot: { scale: 1 }, featured: { scale: 1 } };
const unlocked = { door: { rotateY: -105 }, lock: { y: 0.02, rotateZ: -30, scale: 0.0001 } };

export const lighthouseStates: StateTable = {
  hero: st("Guide lighthouse", [24, -10, 22, 3.0], { formation: "lighthouse:buoys", labels: ["lamp"] }),
  featured: st("Featured guide", [8, -12, 20.5, 2.8], {
    dark: true,
    formation: "lighthouse:spot",
    glow: 2.4,
    light: 14,
    parts: focus,
    labels: ["featured"],
  }),
  all: st("Every guide", [-32, -14, 22, 3.0], { formation: "lighthouse:spiral", glow: 1.4, light: 9, labels: ["tower"] }),
  access: st("Members only", [50, -7, 17.5, 2.5], { formation: "lighthouse:queue", glow: 1.3, light: 8, labels: ["door"] }),
  join: st("Join", [18, -8, 21.5, 3.1], { dark: true, formation: "lighthouse:rise", glow: 2.8, light: 16, parts: unlocked, labels: ["door"] }),
};

addListingWindows(lighthouseStates, "all");
