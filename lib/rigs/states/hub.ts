import { st, type StateTable } from "@/lib/rigs/states/util";

const arms = ["arm-0", "arm-1", "arm-2", "arm-3"];

export const hubStates: StateTable = {
  hero: st("Service hub", [28, -12, 19.5, 2.5], { ghost: true, formation: "hub:ring", labels: arms }),
  ship: st("Ship a Product", [70, -9, 17, 3.1], {
    ghost: true,
    formation: "hub:feed0",
    glow: 2.3,
    light: 12,
    spin: { fan0: 1440 },
    parts: { arm0: { scale: 1.14 } },
    labels: ["arm-0"],
  }),
  recruiting: st("Recruiting", [190, -13, 17, 2.4], {
    ghost: true,
    formation: "hub:feed1",
    glow: 1.8,
    light: 10,
    spin: { fan1: -1440 },
    parts: { arm1: { scale: 1.14 } },
    labels: ["arm-1"],
  }),
  social: st("Social · live", [312, -28, 18, 1.8], {
    formation: "hub:grid",
    glow: 0.6,
    light: 3,
    parts: { arm2: { scale: 1.14 } },
    labels: ["arm-2"],
  }),
  suite: st("Business Suite Engineering", [12, -40, 18.5, 0.9], {
    ghost: true,
    formation: "hub:feed3",
    glow: 2.0,
    light: 11,
    spin: { fan3: -1440 },
    parts: { arm3: { scale: 1.14 } },
    labels: ["arm-3"],
  }),
  outro: st("Service hub", [388, -16, 20.5, 2.5], {
    ghost: true,
    lap: true,
    formation: "hub:orbit",
    glow: 1.4,
    light: 9,
    spin: { fan0: 720, fan1: -720, fan2: 360 },
  }),
};
