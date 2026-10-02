import { st, type StateTable } from "@/lib/rigs/states/util";

const seated = { seat: { scale: 1 } };

export const sorterStates: StateTable = {
  hero: st("Talent sorter", [28, -14, 20.5, 2.2], { formation: "sorter:hopper", labels: ["hopper"] }),
  outcome: st("Shortlist", [68, -22, 18, 1.8], { formation: "sorter:shortlist", glow: 1.5, light: 9, labels: ["shortlist"] }),
  s0: st("Noise", [112, -10, 21.5, 2.7], { dark: true, formation: "sorter:noise", glow: 0.7, light: 3, labels: ["hopper"] }),
  s1: st("Scorecard", [158, -16, 19.5, 2.8], {
    blueprint: true,
    formation: "sorter:cards",
    glow: 0.8,
    light: 4,
    parts: { cards: { scale: 1 } },
    labels: ["scorecard"],
  }),
  s2: st("Sourcing", [204, -24, 21.5, 2.7], { formation: "sorter:intake", glow: 1.3, light: 8, labels: ["hopper"] }),
  s3: st("Screening", [250, -18, 19, 1.9], { formation: "sorter:belt", glow: 1.9, light: 12, labels: ["scanner", "shortlist"] }),
  s4: st("Placement", [296, -12, 17, 1.8], { formation: "sorter:placed", glow: 2.2, light: 13, parts: seated, labels: ["seat"] }),
  s5: st("Retainer", [344, -20, 21, 2], { formation: "sorter:retainer", glow: 1.4, light: 9, parts: seated }),
  audience: st("Hiring teams", [392, -26, 21.5, 2.1], { formation: "sorter:ring", parts: seated }),
  start: st("Intake", [436, -10, 20, 2.3], { dark: true, formation: "sorter:belt", glow: 2.1, light: 13, parts: seated }),
  next: st("Talent sorter", [476, -14, 20.5, 2.2], { formation: "sorter:hopper", parts: seated }),
};
