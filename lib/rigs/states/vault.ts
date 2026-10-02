import { st, type StateTable } from "@/lib/rigs/states/util";
import type { PartPose } from "@/lib/rigs/types";

export const VAULT = {
  center: 2.35,
  plates: 6,
  plateY: (i: number) => -1.05 + i * 0.42,
  open: (i: number) => ({ y: -1.05 + i * 0.42, z: 0.55 + i * 0.12 }),
};

const opened: Record<string, PartPose> = { door: { rotateY: -104 } };
for (let i = 0; i < VAULT.plates; i++) opened[`plate${i}`] = { y: VAULT.center + VAULT.open(i).y, z: VAULT.open(i).z };

export const vaultStates: StateTable = {
  hero: st("Ledger vault", [24, -10, 19, 2.4], { formation: "vault:ring", labels: ["door"] }),
  summary: st("On file", [58, -16, 17.5, 2.4], { formation: "vault:files", glow: 1.8, light: 11, parts: opened, labels: ["ledger"] }),
};
