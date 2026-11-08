import { st, type CamTuple, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";
import { must } from "@/lib/must";

export const CIPHER = {
  rings: 4,
  start: 1.16,
  pitch: 0.52,
  height: 0.44,
  sections: 16,
  ringY: (i: number) => CIPHER.start + 0.3 + i * CIPHER.pitch,
  capY: 3.43,
  shackleY: 3.54,
};

const HOVER: PartPose = { x: 2.6, y: 2.75, z: 0.35, rotateX: -90, rotateY: 20, rotateZ: 0 };
const INSERTED: PartPose = { x: 0, y: 0.86, z: 2.02, rotateX: 0, rotateY: 0, rotateZ: 90 };
const TURNED: PartPose = { ...INSERTED, rotateZ: 0 };

type Lock = { aligned: number; key: PartPose; shield?: boolean; open?: boolean; seed: number };

function scramble(i: number, seed: number) {
  const slot = 1 + ((((i * 5 + seed * 7 + i * seed * 3) % 11) + 11) % 11);
  return slot * 30 * (i % 2 ? 1 : -1);
}

function lock({ aligned, key, shield, open, seed }: Lock): Record<string, PartPose> {
  const parts: Record<string, PartPose> = {
    key,
    shield: { scale: shield ? 1 : 0.0001 },
    shackle: open ? { y: CIPHER.shackleY + 0.55, rotateY: 100 } : { y: CIPHER.shackleY, rotateY: 0 },
  };
  for (let i = 0; i < CIPHER.rings; i++) parts[`ring${i}`] = { rotateY: i < aligned ? 0 : scramble(i, seed) };
  return parts;
}

type Pose = { cam: CamTuple; formation: string; label: string; key: PartPose; shield?: boolean; glow: number; light: number };

const poses: Pose[] = [
  { cam: [30, -14, 19.5, 2.6], formation: "cipher:cipher", label: "rings", key: HOVER, glow: 1.3, light: 8 },
  { cam: [-24, -20, 20, 2.9], formation: "cipher:stream", label: "shackle", key: HOVER, glow: 1.6, light: 10 },
  { cam: [16, -10, 23, 2.9], formation: "cipher:shield", label: "shield", key: HOVER, shield: true, glow: 1.4, light: 9 },
  { cam: [44, -16, 19, 2.3], formation: "cipher:orbit", label: "key", key: INSERTED, glow: 1.2, light: 8 },
  { cam: [-40, -12, 19.5, 2.6], formation: "cipher:cipher", label: "rings", key: TURNED, glow: 1.8, light: 11 },
];

export const cipherStates: StateTable = {
  hero: st("Cipher lock", [24, -12, 21, 2.7], {
    formation: "cipher:orbit",
    parts: lock({ aligned: 0, key: HOVER, seed: 0 }),
    labels: ["rings"],
  }),
};

for (let k = 0; k < CIPHER.sections; k++) {
  const p = must(poses[k % poses.length], "cipher pose");
  const lap = Math.floor(k / poses.length);
  cipherStates[`s${k}`] = st(`Section ${String(k + 1).padStart(2, "0")}`, [p.cam[0] - lap * 7, p.cam[1], p.cam[2], p.cam[3]], {
    formation: p.formation,
    parts: lock({ aligned: Math.floor((k + 1) / 4), key: p.key, shield: p.shield, seed: k + 1 }),
    glow: p.glow,
    light: p.light,
    labels: [p.label],
  });
}

cipherStates.end = st("Unlocked", [-22, -10, 22.5, 3.0], {
  dark: true,
  formation: "cipher:release",
  parts: lock({ aligned: CIPHER.rings, key: TURNED, open: true, seed: 0 }),
  glow: 2.6,
  light: 15,
  labels: ["shackle"],
});
