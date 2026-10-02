import { st, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";

const cam = (q: number) => 32 + q * 26;

export const CAROUSEL = {
  radius: 2.55,
  eject: { r: 3.3, y: 1.8, scale: 1.7 },
  turret: (q: number) => cam(q) - q * 90 + 32,
};

const bays = ["bay-0", "bay-1", "bay-2", "bay-3"];

function eject(q: number): Record<string, PartPose> {
  const a = (q * 90 * Math.PI) / 180;
  return {
    turret: { rotateY: CAROUSEL.turret(q) },
    [`cart${q}`]: {
      x: Math.sin(a) * CAROUSEL.eject.r,
      z: Math.cos(a) * CAROUSEL.eject.r,
      y: CAROUSEL.eject.y,
      scale: CAROUSEL.eject.scale,
    },
  };
}

const present = (q: number) =>
  st(`Bay ${String(q + 1).padStart(2, "0")}`, [cam(q), -16, 17.5, 2], {
    formation: "carousel:present",
    glow: 1.5,
    light: 9,
    parts: eject(q),
    labels: [`bay-${q}`],
    extra: { focus: q, turret: CAROUSEL.turret(q) },
  });

export const carouselStates: StateTable = {
  hero: st("Product turret", [30, -20, 19.5, 2], { formation: "carousel:halo", labels: bays, parts: { turret: { rotateY: CAROUSEL.turret(0) } } }),
  p0: present(0),
  p1: present(1),
  p2: present(2),
  p3: present(3),
  outro: st("Product shelf", [400, -22, 21, 2.3], {
    lap: true,
    formation: "carousel:halo",
    glow: 1.4,
    light: 9,
    labels: bays,
    parts: { turret: { rotateY: CAROUSEL.turret(3) - 60 } },
  }),
};
