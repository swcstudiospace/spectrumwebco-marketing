import { LANDING_BODY, LANDING_ORBIT, createKit, lattice, ring, unit, type Rig } from "@/lib/rigs/kit";

// Index rig for the case study catalogue: seven study modules on a plinth ring, one per published study.
// The fixed 27 units are dealt round the modules: unit n hovers over module n % 7 at level floor(n / 7).
// Each module exposes the anchor study-<n>, which the page labels by product name.
export const CATALOGUE_MODULES = 7;
const RING_RADIUS = 2.7;

export function buildCatalogueRig(): Rig {
  const k = createKit({ floor: 4.6 });
  const { m } = k;
  // The engine part carries the plinth and modules, and the units part carries the cubes. Each scene poses both, so
  // the machine clears the chapter text together with its cubes.
  const engine = k.part("engine", {}, undefined, false);
  const top = k.plinth(k.part("plinth", {}, engine), 3.4, 8);

  for (let n = 0; n < CATALOGUE_MODULES; n++) {
    const a = (n / CATALOGUE_MODULES) * Math.PI * 2;
    const pad = k.part(`module-${n}`, {
      x: Math.sin(a) * RING_RADIUS,
      y: top,
      z: Math.cos(a) * RING_RADIUS,
      rotateY: (a * 180) / Math.PI,
    }, engine);
    pad.add(k.box(0.9, 0.42, 0.9, m.body, [0, 0.21, 0]));
    pad.add(k.box(0.96, 0.05, 0.96, m.violet, [0, 0.44, 0]));
    k.gem(pad, [0, 0.82, 0], 0.12, 1.3);
    k.anchor(`study-${n}`, pad, [0, 1.2, 0]);
  }

  k.units();

  k.formations["catalogue:ring"] = ring(3.5, 2.3);
  k.moving["catalogue:ring"] = { ...LANDING_ORBIT };

  k.formations["catalogue:modules"] = (n, step) => {
    const slot = n % CATALOGUE_MODULES;
    const level = Math.floor(n / CATALOGUE_MODULES);
    const a = (slot / CATALOGUE_MODULES) * Math.PI * 2;
    const orbit = (step + level / 3) * Math.PI * 2;
    return unit(
      [
        Math.sin(a) * RING_RADIUS + Math.cos(orbit) * 0.3,
        top + 1 + level * 0.36,
        Math.cos(a) * RING_RADIUS + Math.sin(orbit) * 0.3,
      ],
      20,
      (a * 180) / Math.PI + step * 360,
      0,
      1,
    );
  };
  k.moving["catalogue:modules"] = { ...LANDING_BODY };

  const grid = lattice([0, top + 0.7, 0], 0.5);
  k.formations["catalogue:lattice"] = (n, step, s) => ({ ...grid(n, step, s), scale: 1 });
  k.moving["catalogue:lattice"] = { ...LANDING_BODY };

  const rig = k.finish();
  // The shadow and grid ride with the machine, so the plinth stays centred on its own floor.
  const machine = rig.parts.engine;
  if (!machine) throw new Error("catalogue rig has no engine part");
  machine.add(rig.shadow, rig.grid);
  return rig;
}
