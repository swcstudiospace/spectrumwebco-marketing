import { st, type StateTable } from "@/lib/rigs/states/util";

const layers = { chain: { scale: 1 }, neural: { scale: 1 } };

export const constellationStates: StateTable = {
  hero: st("Sydney node", [24, -18, 21, 2.3], { formation: "constellation:orbit", labels: ["sydney"] }),
  sydney: st("National", [4, -46, 20.5, 1.2], {
    formation: "constellation:national",
    glow: 1.8,
    light: 11,
    labels: ["perth", "darwin", "melbourne", "brisbane"],
  }),
  stack: st("Web3 + AI", [62, -10, 21, 3.0], {
    dark: true,
    formation: "constellation:chain",
    glow: 2.2,
    light: 12,
    spin: { chain: 120 },
    parts: layers,
    labels: ["chain", "neural"],
  }),
  team: st("Small team", [118, -20, 17.5, 1.9], {
    formation: "constellation:team",
    glow: 1.4,
    light: 9,
    parts: { team: { scale: 1 } },
    labels: ["team"],
  }),
  proof: st("Product bays", [172, -24, 21, 1.9], {
    formation: "constellation:halo",
    glow: 1.4,
    light: 9,
    parts: { carts: { scale: 1 } },
    labels: ["bay-0", "bay-1", "bay-2", "bay-3"],
  }),
  solved: st("Solved", [226, -6, 25, 4], { dark: true, formation: "constellation:beam", glow: 3, light: 17, parts: { carts: { scale: 1 } } }),
  find: st("Sydney node", [282, -20, 21, 2.3], { formation: "constellation:orbit", parts: { carts: { scale: 1 } }, labels: ["sydney"] }),
};
