import { animate } from "animejs";
import { Group, type Object3D } from "three";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { createKit, frac, noise, unit, type Kit, type Rig, type Vec } from "@/lib/rigs/kit";
import { PAPER } from "@/lib/rigs/states/paper";

function lines(k: Kit, parent: Object3D, x: number, y: number, count: number) {
  for (let l = 0; l < count; l++) {
    const w = l % 4 === 3 ? 0.7 : 1.15;
    parent.add(k.box(w, 0.004, 0.04, k.m.panel, [x, y, -0.9 + l * 0.22]));
  }
}

function block(k: Kit, name: string, at: Vec, size: number) {
  const holder = new Group();
  holder.position.set(...at);
  const spin = k.spinner(name, new Group());
  holder.add(spin);
  spin.add(k.box(size, size, size, k.m.violet));
  spin.add(k.box(size * 0.55, size * 0.55, size * 1.15, k.m.crystal));
  return holder;
}

export function buildPaperRig(): Rig {
  const k = createKit({ floor: 3.6 });
  const { m } = k;

  const desk = k.part("desk");
  desk.add(k.box(4.4, 0.12, 2.4, m.panel, [0, 0.72, 0.2]));
  desk.add(k.box(0.16, 0.7, 0.16, m.metal, [-1.9, 0.36, 1.15]));
  desk.add(k.box(0.16, 0.7, 0.16, m.metal, [1.9, 0.36, 1.15]));
  desk.add(k.box(0.16, 0.7, 0.16, m.metal, [-1.9, 0.36, -0.85]));
  desk.add(k.box(0.16, 0.7, 0.16, m.metal, [1.9, 0.36, -0.85]));

  const sheet = k.part("sheet", { y: PAPER.y, rotateX: PAPER.tilt });
  sheet.add(k.box(3.7, 0.04, 2.55, m.deep, [0, -0.04, 0]));
  for (let i = 0; i < PAPER.pages; i++) {
    const page = k.part(`page${i}`, { y: 0.02 + (PAPER.pages - i) * 0.007 }, sheet, false);
    page.add(k.box(1.72, 0.006, 2.36, i % 2 ? m.body : m.panel, [0.88, 0, 0]));
    page.add(k.box(0.08, 0.01, 0.28, m.violet, [1.62, 0.004, -0.9]));
    lines(k, page, 0.9, 0.008, 8);
  }
  k.anchor("paper", sheet, [0, 0.55, -1.15]);
  k.anchor("fold", sheet, [0.05, 0.4, 0]);

  const lamp = k.part("lamp");
  lamp.add(k.box(0.12, 1.6, 0.12, m.metal, [-2.15, 1.7, -0.7]));
  lamp.add(k.box(0.9, 0.08, 0.08, m.metal, [-1.7, 2.5, -0.7]));
  const crystal = k.beacon(lamp, [-1.25, 2.35, -0.7], 0.14, 1.3);
  k.anchor("lamp", lamp, [-1.25, 2.8, -0.7]);

  const orbit = k.part("blocks", { y: 2.4 });
  const blockA = block(k, "blockA", [1.4, 0.35, 1.15], 0.28);
  const blockB = block(k, "blockB", [2.25, 0.85, 0.4], 0.22);
  const blockC = block(k, "blockC", [1.65, 1.35, -1.35], 0.18);
  orbit.add(blockA, blockB, blockC);
  k.anchor("blocks", orbit, [0, 1.1, 0.2]);

  k.units();
  k.formations["paper:orbit"] = (n, step) => {
    const a = ((n + step * 2) / UNIT_COUNT) * Math.PI * 2;
    const radius = 3.15;
    return unit([0.55 + radius * (1 + Math.sin(a)), 2.65 + Math.sin(a * 3) * 0.24, Math.cos(a) * radius], 34, n * 23 + step * 90, 17, 0.74);
  };
  k.moving["paper:orbit"] = { frames: 6, reach: 0.4 };
  k.formations["paper:rise"] = (n, step) => {
    const col = n % 6;
    return unit([0.9 + col * 0.36, 1.1 + (n % 5) * 0.28 + step * 0.4, -0.4 + (n % 3) * 0.55], 0, n * 12 + step * 18, 0, 0.7);
  };
  k.moving["paper:rise"] = { frames: 8, reach: 0.5 };
  k.formations["paper:ring"] = (n, step) => {
    const a = n * 0.55 + step * Math.PI * 2;
    const y = 1.2 + Math.sin(a * 2) * 0.35 + frac(noise(n, 3)) * 0.2;
    return unit([0.7 + 2.5 * (1 + Math.sin(a)), y, Math.cos(a) * 2.2], 0, (a * 180) / Math.PI, 0, 0.74);
  };
  k.moving["paper:ring"] = { frames: 8, reach: 0.5 };

  k.idle.push(
    () => animate(blockA, { rotateY: 360, duration: 8000, ease: "linear", loop: true }),
    () => animate(blockB, { rotateY: -360, duration: 11000, ease: "linear", loop: true }),
    () => animate(blockC, { rotateX: 360, duration: 9000, ease: "linear", loop: true }),
    () => animate(crystal, { rotateY: 360, duration: 10000, ease: "linear", loop: true }),
  );

  return k.finish();
}
