import { st, type StateTable } from "@/lib/rigs/states/util";

export const CONSOLE = {
  base: 0.56,
  desk: 1.46,
  seat: [0, 0, 1.3] as [number, number, number],
  radius: 1.98,
  screenY: 2.26,
  mast: [0, 0, -1.25] as [number, number, number],
  holoY: 3.62,
  screens: [
    { name: "screenL", a: 132, w: 1.2, h: 0.8 },
    { name: "screenC", a: 90, w: 1.5, h: 0.95 },
    { name: "screenR", a: 48, w: 1.2, h: 0.8 },
  ],
};

const retract = CONSOLE.screenY - 0.95;

export const consoleStates: StateTable = {
  hero: st("Member console", [24, -14, 20, 2.6], { formation: "console:orbit", labels: ["console"] }),
  studio: st("AI & Web3 Studio", [14, -8, 18, 2.5], {
    formation: "console:tree",
    glow: 2.2,
    light: 12,
    parts: { holo: { scale: 1.25, y: CONSOLE.holoY - 0.05 }, chair: { rotateY: 90, x: 0.35, z: 1.6 } },
    labels: ["studio"],
  }),
  guides: st("Guides", [4, -8, 16, 2.45], {
    formation: "console:grid",
    glow: 1.4,
    light: 9,
    parts: { chair: { rotateY: 150, x: 0.55, z: 1.75 } },
    labels: ["guides"],
  }),
  repos: st("Private repos", [-26, -10, 19.5, 3.2], {
    dark: true,
    formation: "console:tree",
    glow: 2.6,
    light: 15,
    parts: { holo: { scale: 1.45, y: CONSOLE.holoY - 0.1 }, screenL: { rotateY: 18 }, screenR: { rotateY: -18 } },
    labels: ["repos"],
  }),
  newsletter: st("Newsletter", [44, -12, 18.5, 2.5], {
    formation: "console:send",
    glow: 1.6,
    light: 10,
    parts: { knob: { x: 0.36 }, optin: { scale: 1 }, chair: { rotateY: -30 } },
    labels: ["newsletter"],
  }),
  session: st("Session", [-14, -22, 20.5, 2.2], {
    formation: "console:standby",
    glow: 1.2,
    light: 7,
    parts: {
      screenL: { y: retract },
      screenC: { y: retract },
      screenR: { y: retract },
      knob: { x: 0.36 },
      optin: { scale: 1 },
      badge: { y: 0.42, rotateY: 180 },
      holo: { scale: 0.45, y: CONSOLE.holoY - 0.04 },
      chair: { rotateY: 200, x: -0.2, z: 1.95 },
    },
    labels: ["session"],
  }),
};
