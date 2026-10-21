import { st, type StateTable } from "@/lib/rigs/states/util";

const dishes = ["dish-0", "dish-1", "dish-2", "dish-3"];

export const mastStates: StateTable = {
  hero: st("Broadcast · live", [30, -12, 19, 2.6], { ghost: true, formation: "mast:ring", labels: dishes }),
  outcome: st("Narrative", [74, -8, 21, 3], { ghost: true, formation: "mast:beams", glow: 2, light: 12 }),
  s0: st("Vanity", [118, -14, 20, 2.7], { dark: true, ghost: true, formation: "mast:noise", glow: 0.6, light: 3 }),
  s1: st("Pipeline", [164, -26, 20, 2.6], { blueprint: true, ghost: true, formation: "mast:pipeline", glow: 0.9, light: 5 }),
  s2: st("Formats", [210, -6, 20.5, 3], {
    ghost: true,
    formation: "mast:beams",
    glow: 2.2,
    light: 13,
    parts: { dishes: { scale: 1.1 } },
    labels: dishes,
  }),
  s3: st("Proof first", [256, -22, 19.5, 1.8], {
    ghost: true,
    formation: "mast:fromCarts",
    glow: 1.6,
    light: 9,
    parts: { carts: { scale: 1.12 } },
    labels: ["cart-0", "cart-1"],
  }),
  s4: st("Booking open", [302, -16, 20, 2.3], { ghost: true, formation: "mast:parked", glow: 0.9, light: 5 }),
  audience: st("Products", [348, -24, 20.5, 2.4], { ghost: true, formation: "mast:ring" }),
  start: st("Book via the contact form", [394, -10, 20, 2.7], { dark: true, ghost: true, formation: "mast:pipeline", glow: 1.8, light: 11 }),
  next: st("Broadcast · live", [436, -12, 19.5, 2.6], { ghost: true, formation: "mast:ring" }),
};
