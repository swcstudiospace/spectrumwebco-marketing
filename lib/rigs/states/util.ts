import type { RigState } from "@/lib/rigs/types";

export type CamTuple = [rot: number, pitch: number, dist: number, y: number];

export function st(name: string, cam: CamTuple, rest: Omit<Partial<RigState>, "name" | "cam"> = {}): RigState {
  return { name, cam: { rot: cam[0], pitch: cam[1], dist: cam[2], y: cam[3] }, ...rest };
}

export type StateTable = Record<string, RigState>;
