import { st, type StateTable } from "@/lib/rigs/states/util";

export const circuitStates: StateTable = {
  hero: st("Race control", [25, -20, 22.5, 1.5], { formation: "circuit:grid", labels: ["start", "tower"] }),
  about: st("Built by the studio", [-35, -26, 23, 1.5], { formation: "circuit:racing", glow: 1.4, light: 8 }),
  s0: st("The grid", [-70, -13, 19.5, 1.1], { formation: "circuit:grid", glow: 1.2, light: 7, labels: ["start"] }),
  s1: st("Fuel", [40, -20, 19, 1.0], { formation: "circuit:pit", glow: 1.8, light: 10, labels: ["pit"] }),
  s2: st("Race weekend", [108, -8, 22, 1.6], {
    dark: true,
    formation: "circuit:racing",
    glow: 2.6,
    light: 15,
    labels: ["tower"],
  }),
  s3: st("Garage", [132, -30, 18, 1.3], {
    blueprint: true,
    formation: "circuit:garage",
    glow: 1.2,
    light: 7,
    parts: { lift: { scale: 1 } },
    labels: ["garage"],
  }),
  s4: st("Podium", [-22, -20, 19, 1.2], {
    formation: "circuit:podium",
    glow: 1.8,
    light: 11,
    parts: { podium: { scale: 1 } },
    labels: ["podium", "stand"],
  }),
  audience: st("The paddock", [30, -42, 25, 1], { formation: "circuit:racing", parts: { podium: { scale: 1 } } }),
  live: st("Live", [84, -10, 22, 1.5], { dark: true, formation: "circuit:racing", glow: 2.6, light: 15, labels: ["tower"] }),
  next: st("Race control", [25, -20, 22.5, 1.5], { formation: "circuit:grid" }),
};
