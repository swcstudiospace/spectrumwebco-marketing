import { fitOnDesktop, nearerOnDesktop } from "@/lib/rigs/states/listing-windows";
import { st, type StateTable } from "@/lib/rigs/states/util";

// The Katalyst product page's chapters in order (app/products/[slug]/page.tsx): hero, about, the five
// sections, audience (which the FAQ chapter reuses), live, next. The engine reads the same way the
// framework runs: work queues at the intake, cycles through the core on the pool rings, and racks up
// lit on the exit shelf.
export const katalystStates: StateTable = {
  hero: st("Katalyst Engine", [24, -14, 22.5, 1.9], {
    formation: "katalyst:orbit",
    spin: { core: 90, poolA: 60, poolB: -60 },
    labels: ["core"],
  }),
  about: st("One engine, every layer", [-30, -22, 23, 1.8], {
    formation: "katalyst:cycle",
    glow: 1.4,
    light: 8,
    spin: { poolA: 120, poolB: -120 },
    labels: ["core", "pools"],
  }),
  s0: st("Named pools, queued work", [38, -18, 21, 1.4], {
    formation: "katalyst:queue",
    spin: { poolA: 45 },
    labels: ["queue"],
  }),
  s1: st("Through the core", [-52, -24, 21.5, 1.7], {
    formation: "katalyst:cycle",
    glow: 1.8,
    light: 11,
    spin: { poolB: 180, core: 45 },
    labels: ["pools"],
  }),
  s2: st("Pools in parallel", [64, -16, 22, 1.6], {
    formation: "katalyst:lanes",
    spin: { poolA: 180, poolB: -180 },
    labels: ["pools", "queue"],
  }),
  s3: st("Work, shipped lit", [155, -20, 21, 1.5], {
    formation: "katalyst:lit",
    glow: 1.6,
    light: 10,
    labels: ["shelf"],
  }),
  s4: st("The halo", [18, -30, 23, 2.2], {
    formation: "katalyst:crown",
    parts: { halo: { scale: 1 } },
    spin: { core: 120 },
    labels: ["halo"],
  }),
  audience: st("Who it runs for", [-18, -38, 24.5, 1.2], {
    formation: "katalyst:dock",
    labels: ["queue"],
  }),
  live: st("Live", [84, -12, 22, 1.8], {
    dark: true,
    formation: "katalyst:cycle",
    glow: 2.4,
    light: 14,
    spin: { poolA: 240, poolB: -240, core: 90 },
    labels: ["core"],
  }),
  next: st("Katalyst Engine", [24, -14, 22.5, 1.9], {
    formation: "katalyst:orbit",
    spin: { core: 90, poolA: 60, poolB: -60 },
  }),
};

nearerOnDesktop(katalystStates, 0.87, []);
fitOnDesktop(katalystStates, { audience: [0, 1.15] });
