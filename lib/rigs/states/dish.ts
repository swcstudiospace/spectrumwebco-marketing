import { st, type StateTable } from "@/lib/rigs/states/util";

export const dishStates: StateTable = {
  hero: st("Listening", [28, -12, 22, 3.3], {
    formation: "dish:incoming",
    glow: 1.8,
    light: 10,
    parts: { mount: { rotateY: -12 }, dish: { rotateX: 22 } },
    labels: ["dish"],
  }),
  message: st("Inbox", [96, -18, 19.5, 2.2], {
    formation: "dish:queue",
    glow: 1.3,
    light: 8,
    parts: { mount: { rotateY: -30 }, dish: { rotateX: 24 } },
    labels: ["inbox", "archive"],
  }),
  book: st("Face to face", [150, -14, 20.5, 2.8], {
    dark: true,
    formation: "dish:incoming",
    glow: 2.2,
    light: 12,
    parts: { mount: { rotateY: 90 }, dish: { rotateX: 36 } },
    labels: ["dish"],
  }),
  x: st("Signal", [196, -6, 22.5, 3.6], {
    formation: "dish:beam",
    glow: 2.8,
    light: 15,
    parts: { mount: { rotateY: 150 }, dish: { rotateX: 52 } },
    labels: ["dish"],
  }),
};
