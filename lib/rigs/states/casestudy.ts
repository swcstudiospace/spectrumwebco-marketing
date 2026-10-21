import { st, type StateTable } from "@/lib/rigs/states/util";

// Shared with lib/rigs/casestudy.ts, which registers the formation and the section modules.
export const CASESTUDY_FORMATION = "casestudy:shape";
export const MODULE_COUNT = 10;
// Deck top of the plinth built with kit.plinth(…, 2.1, 8); module pylons stand on it.
export const MODULE_REST = 0.56;
const MODULE_LIFT = 1.05;

const FORMATION = CASESTUDY_FORMATION;

const sections: StateTable = {};
for (let k = 0; k < MODULE_COUNT; k++) {
  sections[`s${k}`] = st(`Section ${k + 1}`, [64 + k * 12, k % 2 ? -16 : -12, 38 + (k % 3) * 0.5, 2.4 + (k % 2) * 0.2], {
    formation: FORMATION,
    glow: 1.6,
    light: 9,
    parts: { [`module${k}`]: { y: MODULE_LIFT, scale: 1.15 } },
  });
}

// Every scene the case study page emits has its own entry, so no chapter falls back to hero.
// Chapter cameras sit back (dist 37-39, faq 48) so the orbit clears the chapter text column from 1280 up.
export const casestudyStates: StateTable = {
  hero: st("Case study", [28, -12, 30, 2.5], { formation: FORMATION }),
  problem: st("The problem", [40, -14, 38, 2.4], { formation: FORMATION, glow: 1.3 }),
  toc: st("On this page", [52, -12, 38.5, 2.5], { formation: FORMATION }),
  ...sections,
  faq: st("Questions", [184, -14, 48, 2.4], { formation: FORMATION, glow: 1.3, light: 8 }),
  sources: st("Sources", [196, -12, 38.5, 2.5], { formation: FORMATION }),
  related: st("Related studies", [208, -16, 38, 2.4], { formation: FORMATION }),
  download: st("Download the PDF", [220, -12, 37.5, 2.5], { formation: FORMATION, glow: 1.8, light: 10 }),
  back: st("All case studies", [232, -14, 38, 2.4], { formation: FORMATION }),
};
