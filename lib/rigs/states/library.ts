import { st, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";
import { addListingWindows, nearerOnDesktop } from "@/lib/rigs/states/listing-windows";

export const LIBRARY = {
  featureRadius: 2.45,
  featureY: 2.55,
  feature(angle: number) {
    const a = (angle * Math.PI) / 180;
    return [Math.sin(a) * LIBRARY.featureRadius, LIBRARY.featureY, Math.cos(a) * LIBRARY.featureRadius] as [number, number, number];
  },
};

const LATEST_CAM = 38;
const FEATURE_ANGLE = LATEST_CAM + 34;
const featurePos = LIBRARY.feature(FEATURE_ANGLE);
const feature: Record<string, PartPose> = {
  feature: { x: featurePos[0], y: featurePos[1], z: featurePos[2], rotateY: FEATURE_ANGLE, scale: 1.35 },
};

export const libraryStates: StateTable = {
  hero: st("Library", [26, -12, 21, 2.5], { formation: "library:orbit", labels: ["stacks"] }),
  latest: st("Latest post", [LATEST_CAM, -9, 18.5, 2.6], {
    formation: "library:feature",
    glow: 1.7,
    light: 10,
    parts: { ...feature, ladder: { rotateY: -40 } },
    labels: ["latest"],
    extra: { feature: featurePos },
  }),
  archive: st("Archive", [148, -22, 20.5, 2.5], {
    formation: "library:spiral",
    glow: 1.4,
    light: 9,
    spin: { stacks: 180 },
    parts: { ladder: { rotateY: 150 } },
    labels: ["stacks"],
  }),
  topics: st("Index", [74, -16, 19.5, 2.2], {
    formation: "library:index",
    glow: 1.3,
    light: 8,
    spin: { stacks: 90 },
    parts: { ladder: { rotateY: 250 } },
    labels: ["catalog"],
  }),
  follow: st("Library", [-28, -16, 21, 2.7], {
    dark: true,
    formation: "library:orbit",
    glow: 2.6,
    light: 15,
    spin: { stacks: 120 },
    parts: { ladder: { rotateY: 20 } },
  }),
};

nearerOnDesktop(libraryStates, 0.92);
addListingWindows(libraryStates, "archive");
