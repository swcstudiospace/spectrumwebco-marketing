import { animate } from "animejs";
import { Group } from "three";
import { createKit, ring, unit, type Rig } from "@/lib/rigs/kit";
import { VAULT } from "@/lib/rigs/states/vault";

export function buildVaultRig(): Rig {
  const k = createKit({ floor: 3.6 });
  const { m } = k;
  const c = VAULT.center;

  const base = k.part("base");
  k.plinth(base, 2.0, 8);

  const frame = k.part("frame");
  frame.add(k.box(3.3, 0.32, 0.7, m.body, [0, c + 1.5, 0]));
  frame.add(k.box(3.3, 0.32, 0.7, m.body, [0, c - 1.5, 0]));
  frame.add(k.box(0.32, 3.3, 0.7, m.body, [-1.5, c, 0]));
  frame.add(k.box(0.32, 3.3, 0.7, m.body, [1.5, c, 0]));
  frame.add(k.box(3.36, 0.06, 0.74, m.violet, [0, c + 1.68, 0]));
  frame.add(k.box(2.7, 2.7, 0.08, m.panel, [0, c, -0.32]));
  k.beacon(frame, [0, c, -0.12], 0.2, 1.5, 6);

  for (let i = 0; i < VAULT.plates; i++) {
    const plate = k.part(`plate${i}`, { y: c + VAULT.plateY(i) }, frame, false);
    plate.add(k.box(2.3, 0.06, 0.5, i % 2 ? m.panel : m.body));
    plate.add(k.box(2.32, 0.02, 0.06, i === 0 ? m.violet : m.deep, [0, 0.03, 0.24]));
  }

  const door = k.part("door", { x: -1.3, y: c, z: 0.42 });
  const leaf = new Group();
  leaf.position.x = 1.3;
  door.add(leaf);
  const disc = k.cyl(1.22, 1.22, 0.24, 40, m.body);
  disc.rotation.x = Math.PI / 2;
  leaf.add(disc);
  const trim = k.torus(1.22, 0.03, m.violet, [0, 0, 0.12], false);
  leaf.add(trim);
  for (let b = 0; b < 12; b++) {
    const a = (b / 12) * Math.PI * 2;
    const bolt = k.cyl(0.06, 0.06, 0.1, 8, m.metal, [Math.sin(a) * 1.02, Math.cos(a) * 1.02, 0.15]);
    bolt.rotation.x = Math.PI / 2;
    leaf.add(bolt);
  }
  const wheel = new Group();
  wheel.position.z = 0.24;
  leaf.add(wheel);
  wheel.add(k.torus(0.38, 0.035, m.metal, [0, 0, 0], false));
  for (let s = 0; s < 3; s++) {
    const spoke = k.box(0.05, 0.76, 0.05, m.metal);
    spoke.rotation.z = (s / 3) * Math.PI;
    wheel.add(spoke);
  }
  wheel.add(k.cyl(0.1, 0.1, 0.1, 12, m.violet, [0, 0, 0]).rotateX(Math.PI / 2));
  door.add(k.box(0.18, 0.42, 0.22, m.metal, [0, 0.7, 0]), k.box(0.18, 0.42, 0.22, m.metal, [0, -0.7, 0]));
  k.anchor("door", leaf, [0, 1.5, 0.2]);
  k.anchor("ledger", frame, [0.9, c + 1.3, 0.8]);

  k.units();
  k.formations["vault:ring"] = ring(3.3, 2.2);
  k.moving["vault:ring"] = { frames: 4, reach: 0.35 };
  k.formations["vault:files"] = (n) => {
    const i = n % VAULT.plates;
    const j = Math.floor(n / VAULT.plates);
    const pose = VAULT.open(i);
    return unit([(j - 2) * 0.42, c + pose.y + 0.07, pose.z], 0, 0, 0, 0.9);
  };

  k.idle.push(() => animate(wheel, { rotateZ: 360, duration: 9000, ease: "linear", loop: true }));

  return k.finish();
}
