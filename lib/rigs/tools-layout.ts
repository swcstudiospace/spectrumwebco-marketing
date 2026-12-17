export type Spot = [x: number, y: number, z: number];

export const TOP = 0.5;
export const BENCH_W = 16.7;

// Left to right in chapter order: the camera orbit steps along this line, one station per chapter.
export const STATIONS = {
  toolkit: [-7.525, TOP, 0.2] as Spot,
  core: [-5.375, TOP, 0.2] as Spot,
  think: [-3.225, TOP, 0.2] as Spot,
  substrate: [-1.075, TOP, -0.1] as Spot,
  swarm: [1.075, TOP, 0.1] as Spot,
  sandbox: [3.225, TOP, -0.1] as Spot,
  omega: [5.375, TOP, 0.2] as Spot,
  actions: [7.525, TOP, 0.1] as Spot,
};

export const BEACON: Spot = [0, 4.3, -0.9];

export const SLAB_COUNT = 5;
export const DRONES = 14;
