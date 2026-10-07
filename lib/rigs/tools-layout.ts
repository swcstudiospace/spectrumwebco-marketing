export type Spot = [x: number, y: number, z: number];

export const TOP = 0.5;

export const STATIONS = {
  swarm: [-3.3, TOP, 0.2] as Spot,
  substrate: [-1.1, TOP, -0.1] as Spot,
  omega: [1.1, TOP, -0.1] as Spot,
  think: [3.3, TOP, 0.2] as Spot,
};

export const BEACON: Spot = [0, 4.3, -0.9];

export const SLAB_NAMES = ["runtime", "memory", "skills", "sandbox", "ledger"] as const;
export const DRONES = 14;
