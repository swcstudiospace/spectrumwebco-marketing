import { st, type StateTable } from "@/lib/rigs/states/util";

function run(turns: number) {
  return { rollerTop: 360 * turns, rollerLow: -360 * turns, flywheel: 360 * turns, handle: 120 * turns };
}

export const pressStates: StateTable = {
  hero: st("Dispatch press", [24, -14, 22, 2.2], { formation: "press:run", labels: ["platen"] }),
  issue: st("The issue", [12, -18, 19, 1.9], {
    formation: "press:pages",
    glow: 1.4,
    light: 9,
    spin: run(1),
    labels: ["tray"],
  }),
  cadence: st("Monthly cadence", [-24, -10, 23.5, 2.8], {
    dark: true,
    formation: "press:calendar",
    glow: 2.3,
    light: 14,
    spin: run(3),
    labels: ["rollers"],
  }),
  subscribe: st("Subscribe", [-44, -18, 21, 2.2], {
    formation: "press:intake",
    glow: 1.6,
    light: 10,
    spin: run(1.5),
    labels: ["feed"],
  }),
  promise: st("The promise", [18, -24, 21, 2.0], {
    formation: "press:stack",
    glow: 1.3,
    light: 8,
    spin: run(0.5),
    labels: ["tray"],
  }),
};
