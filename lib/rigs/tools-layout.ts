export type Spot = [x: number, y: number, z: number];

export const TOP = 0.5;
export const BENCH_W = 11;

// Left to right in chapter order: the camera orbit steps along this line, one station per chapter.
export const STATIONS = {
  swarm: [-4.3, TOP, 0.2] as Spot,
  substrate: [-2.15, TOP, -0.1] as Spot,
  sandbox: [0, TOP, 0.1] as Spot,
  omega: [2.15, TOP, -0.1] as Spot,
  think: [4.3, TOP, 0.2] as Spot,
};

export const BEACON: Spot = [0, 4.3, -0.9];

export const SLAB_COUNT = 5;
export const DRONES = 14;
