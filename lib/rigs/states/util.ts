import type { RigState } from "@/lib/rigs/types";

export type CamTuple = [rot: number, pitch: number, dist: number, y: number, x?: number, z?: number];

export function st(name: string, cam: CamTuple, rest: Omit<Partial<RigState>, "name" | "cam"> = {}): RigState {
  const [rot, pitch, dist, y, x, z] = cam;
  return { name, cam: x === undefined && z === undefined ? { rot, pitch, dist, y } : { rot, pitch, dist, y, x: x ?? 0, z: z ?? 0 }, ...rest };
}

export type StateTable = Record<string, RigState>;
