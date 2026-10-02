import { st, type StateTable } from "@/lib/rigs/states/util";

const ports = ["port-0", "port-1", "port-2", "port-3"];
const inbox = ["inbox-0", "inbox-1", "inbox-2"];
const rolling = { reelA: 720, reelB: 900 };

export const reelsStates: StateTable = {
  hero: st("Clip machine", [26, -11, 21.5, 2.3], { formation: "reels:pipeline", labels: ["cutter"] }),
  about: st("Built by the studio", [-30, -18, 21, 2.5], { formation: "reels:pipeline", glow: 1.3, light: 8, spin: rolling }),
  s0: st("Command", [-12, -6, 17, 3.3], { formation: "reels:dashboard", glow: 1.2, light: 7, labels: ["command"] }),
  s1: st("Clip pipeline", [30, -14, 20, 2.1], {
    dark: true,
    formation: "reels:pipeline",
    glow: 2.2,
    light: 13,
    spin: { reelA: 1440, reelB: 1800 },
    labels: ["reels", "cutter"],
  }),
  s2: st("Social machine", [58, -12, 22, 2.6], { formation: "reels:fanout", glow: 1.8, light: 10, labels: ports }),
  s3: st("Liaison", [-26, -18, 19.5, 2.1], {
    formation: "reels:inbox",
    glow: 1.3,
    light: 8,
    parts: { inbox: { scale: 1 } },
    labels: inbox,
  }),
  s4: st("Approvals", [38, -26, 20, 2.2], {
    blueprint: true,
    formation: "reels:vault",
    glow: 1,
    light: 6,
    parts: { stamp: { scale: 1 } },
    labels: ["stamp", "vault"],
  }),
  audience: st("Studios", [-20, -22, 21.5, 2.3], { formation: "reels:pipeline", parts: { stamp: { scale: 1 } } }),
  live: st("Live", [30, -10, 21, 2.4], {
    dark: true,
    formation: "reels:pipeline",
    glow: 2.4,
    light: 14,
    spin: rolling,
    parts: { stamp: { scale: 1 } },
  }),
  next: st("Clip machine", [22, -12, 21.5, 2.3], { formation: "reels:pipeline", parts: { stamp: { scale: 1 } } }),
};
