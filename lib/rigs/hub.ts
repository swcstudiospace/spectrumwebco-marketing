import { animate } from "animejs";
import { BoxGeometry, CylinderGeometry, Group, Mesh } from "three";
import { createKit, frac, ring, unit, yaw, type Rig, type Vec } from "@/lib/rigs/kit";

const ANGLES = [20, 140, 260];
const HEIGHTS = [3.05, 2.25, 1.45];
const REACH = 2.6;

export function buildHubRig(): Rig {
  const k = createKit({ floor: 4.2 });
  const { m } = k;

  const plinth = k.part("plinth");
  k.plinth(plinth, 2.1, 8);

  const mast = k.part("mast");
  mast.add(k.cyl(0.66, 0.74, 0.3, 6, m.panel, [0, 0.72, 0]));
  mast.add(k.cyl(0.66, 0.66, 0.2, 6, m.panel, [0, 3.92, 0]));
  const sleeve = new Mesh(new CylinderGeometry(0.6, 0.6, 3.0, 6, 1, true), m.glass);
  sleeve.position.y = 2.37;
  mast.add(sleeve);
  for (let n = 0; n < 6; n++) {
    const a = (n / 6) * Math.PI * 2;
    mast.add(k.box(0.07, 3.0, 0.07, m.metal, [Math.sin(a) * 0.62, 2.37, Math.cos(a) * 0.62]));
  }
  HEIGHTS.forEach((y) => mast.add(k.cyl(0.7, 0.7, 0.14, 6, m.metal, [0, y, 0])));
  mast.add(k.cyl(0.42, 0.6, 0.26, 8, m.body, [0, 4.15, 0]));
  mast.add(k.cyl(0.13, 0.2, 0.46, 12, m.violet, [0, 4.5, 0]));
  k.gem(mast, [0, 4.95, 0], 0.13, 1.5);
  const crystal = k.beacon(mast, [0, 2.37, 0], 0.3, 2.1);

  const fans: Group[] = [];
  ANGLES.forEach((angle, i) => {
    const planned = i === 2;
    const body = planned ? m.ghostSolid : m.body;
    const accent = planned ? m.ghostSolid : i === 0 ? m.violet : m.deep;
    const metal = planned ? m.ghostSolid : m.metal;
    const arm = k.part(`arm${i}`, { y: HEIGHTS[i], rotateY: angle });
    arm.add(k.box(1.8, 0.16, 0.3, body, [1.4, 0, 0]));
    arm.add(k.box(1.56, 0.06, 0.18, accent, [1.36, 0.11, 0]));
    k.rod(arm, [0.72, -0.62, 0], [1.9, -0.08, 0], 0.07, metal);
    k.rod(arm, [0.72, -0.62, 0], [0.72, 0, 0], 0.07, metal);

    const nacelle = new Group();
    nacelle.position.x = REACH;
    arm.add(nacelle);
    const intake = k.torus(0.64, 0.075, metal, [0.34, 0, 0], false);
    intake.rotation.y = Math.PI / 2;
    const exhaust = k.torus(0.56, 0.05, metal, [-0.34, 0, 0], false);
    exhaust.rotation.y = Math.PI / 2;
    const shell = new Mesh(new CylinderGeometry(0.6, 0.6, 0.68, 16, 1, true), planned ? m.ghostSolid : m.glass);
    shell.rotation.z = Math.PI / 2;
    const cone = k.cyl(0.02, 0.22, 0.5, 12, accent, [0.12, 0, 0]);
    cone.rotation.z = -Math.PI / 2;
    const pylon = k.box(0.14, 0.5, 0.2, body, [-0.1, 0.52, 0]);
    nacelle.add(intake, exhaust, shell, cone, pylon);
    k.gem(nacelle, [-0.1, 0.9, 0], 0.08, 1.3);

    const holder = new Group();
    holder.rotation.z = -Math.PI / 2;
    const spin = k.spinner(`fan${i}`, new Group());
    const idle = new Group();
    holder.add(spin);
    spin.add(idle);
    nacelle.add(holder);
    const bladeGeo = new BoxGeometry(0.4, 0.035, 0.14);
    for (let b = 0; b < 9; b++) {
      const pivot = new Group();
      pivot.rotation.y = (b / 9) * Math.PI * 2;
      const blade = k.solid(bladeGeo, accent === m.ghostSolid ? m.ghostSolid : m.panel, [0.34, 0, 0]);
      blade.rotation.x = 0.55;
      pivot.add(blade);
      idle.add(pivot);
    }
    fans.push(idle);
    k.anchor(`arm-${i}`, nacelle, [0, 1.05, 0]);
  });

  k.units();

  const nacelleAt = (i: number, local: Vec): Vec => {
    const p = yaw([REACH + local[0], local[1], local[2]], ANGLES[i]);
    return [p[0], p[1] + HEIGHTS[i], p[2]];
  };

  k.formations["hub:ring"] = ring(3.5, 2.3);
  ANGLES.forEach((angle, i) => {
    k.formations[`hub:feed${i}`] = (n, step) => {
      const t = frac(n / 27 + step);
      const a = t * Math.PI * 2;
      const local: Vec = [1.65 + Math.cos(a) * 1.95, Math.sin(a) * 0.62, Math.sin(a * 3 + n) * 0.12];
      const p = yaw(local, angle);
      return unit([p[0], p[1] + HEIGHTS[i], p[2]], 30 + t * 360, angle + t * 180, 12);
    };
    k.moving[`hub:feed${i}`] = { frames: 8, reach: 0.5 };
  });
  k.formations["hub:grid"] = (n) => {
    const c = nacelleAt(2, [1.35, 0.1, 0]);
    return unit([c[0] + ((n % 3) - 1) * 0.5, c[1] + (Math.floor(n / 9) - 1) * 0.5, c[2] + ((Math.floor(n / 3) % 3) - 1) * 0.5], 0, ANGLES[2], 0);
  };
  k.formations["hub:orbit"] = (n, step) => {
    const i = n % 3;
    const slot = Math.floor(n / 3);
    const a = (slot / 9) * Math.PI * 2 + step * Math.PI * 2 * (i % 2 ? -1 : 1);
    return unit(nacelleAt(i, [0.05, Math.cos(a) * 0.98, Math.sin(a) * 0.98]), 20, ANGLES[i] + slot * 40, 45);
  };
  k.moving["hub:orbit"] = { frames: 8, reach: 0.5 };
  k.moving["hub:ring"] = { frames: 4, reach: 0.35 };

  k.idle.push(
    () => fans.forEach((f, i) => animate(f, { rotateY: i % 2 ? -360 : 360, duration: 3800 + i * 900, ease: "linear", loop: true })),
    () => animate(crystal, { rotateY: 360, duration: 16000, ease: "linear", loop: true }),
  );

  return k.finish();
}
