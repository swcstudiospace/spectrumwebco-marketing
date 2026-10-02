import { animate } from "animejs";
import { BoxGeometry, Group, type Object3D } from "three";
import { createKit, frac, noise, ring, tilt, unit, type Kit, type Rig, type Vec } from "@/lib/rigs/kit";
import { BOOK } from "@/lib/rigs/states/book";

const BASE = 0.56;

function bookPoint(local: Vec): Vec {
  const p = tilt(local, BOOK.tilt);
  return [p[0], p[1] + BOOK.y, p[2]];
}

function gear(k: Kit, parent: Object3D, at: Vec, radius: number, teeth: number, name: string) {
  const holder = new Group();
  holder.position.set(...at);
  holder.rotation.x = Math.PI / 2;
  parent.add(holder);
  const drive = k.spinner(name, new Group());
  const idle = new Group();
  holder.add(drive);
  drive.add(idle);
  idle.add(k.torus(radius, 0.05, k.m.metal));
  idle.add(k.cyl(radius * 0.32, radius * 0.32, 0.1, 12, k.m.violet));
  const tooth = new BoxGeometry(0.1, 0.08, 0.1);
  for (let t = 0; t < teeth; t++) {
    const a = (t / teeth) * Math.PI * 2;
    const g = k.solid(tooth, k.m.metal, [Math.sin(a) * (radius + 0.07), 0, Math.cos(a) * (radius + 0.07)]);
    g.rotation.y = a;
    idle.add(g);
  }
  for (let s = 0; s < 3; s++) {
    const spoke = k.box(0.05, 0.04, radius * 1.9, k.m.metal);
    spoke.rotation.y = (s / 3) * Math.PI;
    idle.add(spoke);
  }
  return idle;
}

function textLines(k: Kit, parent: Object3D, x: number, y: number, count: number, width = 1.1) {
  for (let l = 0; l < count; l++) {
    const w = l % 4 === 3 ? width * 0.6 : width;
    parent.add(k.box(w, 0.004, 0.045, k.m.panel, [x - (width - w) / 2, y, -0.86 + l * 0.2]));
  }
}

export function buildBookRig(): Rig {
  const k = createKit({ floor: 3.4 });
  const { m } = k;

  const base = k.part("base");
  k.plinth(base, 1.9, 8);

  const lectern = k.part("lectern");
  lectern.add(k.cyl(0.36, 0.48, BOOK.y - BASE - 0.2, 8, m.body, [0, (BOOK.y + BASE - 0.2) / 2, 0]));
  lectern.add(k.cyl(0.54, 0.54, 0.1, 8, m.violet, [0, BOOK.y - 0.25, 0]));
  lectern.add(k.box(1.45, 1.05, 0.1, m.panel, [0.1, 1.3, 0.44]));
  const gearA = gear(k, lectern, [-0.2, 1.12, 0.56], 0.36, 12, "gearA");
  const gearB = gear(k, lectern, [0.46, 1.5, 0.56], 0.24, 8, "gearB");
  k.anchor("gears", lectern, [0.1, 1.95, 0.6]);

  const book = k.part("book", { y: BOOK.y, rotateX: BOOK.tilt });
  book.add(k.box(3.8, 0.08, 2.72, m.panel, [0, -0.1, 0]));
  book.add(k.box(1.8, 0.05, 2.42, m.violet, [-0.92, -0.03, 0]), k.box(1.8, 0.05, 2.42, m.violet, [0.92, -0.03, 0]));
  const spine = k.cyl(0.1, 0.1, 2.42, 14, m.deep, [0, -0.02, 0]);
  spine.rotation.x = Math.PI / 2;
  book.add(spine);
  book.add(k.box(1.68, 0.14, 2.3, m.body, [-0.87, 0.06, 0]), k.box(1.68, 0.18, 2.3, m.body, [0.87, 0.08, 0]));
  textLines(k, book, -0.9, 0.132, 9);
  textLines(k, book, 0.9, 0.172, 9);
  for (let i = 0; i < BOOK.pages; i++) {
    const page = k.part(`page${i}`, { y: BOOK.restY(i) }, book, false);
    page.add(k.box(1.64, 0.008, 2.26, m.body, [0.84, 0, 0]));
    page.add(k.box(0.12, 0.014, 0.22, i % 2 ? m.deep : m.violet, [1.68, 0, -0.92 + i * 0.26]));
    textLines(k, page, 0.9, 0.006, 8, 1.05);
    textLines(k, page, 0.9, -0.006, 8, 1.05);
  }
  book.add(k.box(0.08, 0.008, 1.3, m.violet, [0.32, 0.23, -1.55]));
  k.gem(book, [0.32, 0.23, -2.26], 0.05, 1.2);
  k.anchor("book", book, [0, 0.7, -1.3]);
  for (let s = 0; s < BOOK.sections; s++) k.anchor(`sec-${s}`, book, [0.95, 0.42, -0.95]);

  const lamp = k.part("lamp");
  k.rod(lamp, [0, BASE, -1.7], [0, 4.45, -1.7], 0.09, m.metal);
  k.rod(lamp, [0, 4.45, -1.7], [0, 4.45, -0.25], 0.08, m.metal);
  lamp.add(k.cyl(0.12, 0.34, 0.3, 12, m.violet, [0, 4.3, -0.2]));
  lamp.add(k.cyl(0.2, 0.24, 0.12, 8, m.body, [0, BASE + 0.06, -1.7]));
  const crystal = k.beacon(lamp, [0, 4.02, -0.2], 0.16, 1.4);
  k.anchor("lamp", lamp, [0, 4.8, -0.9]);

  k.units();

  k.formations["book:orbit"] = ring(3.1, 2.7, 0.22);
  k.moving["book:orbit"] = { frames: 6, reach: 0.4 };
  k.formations["book:rise"] = (n, step) => {
    const side = n % 2 ? 1 : -1;
    const col = Math.floor(n / 2) % 3;
    const row = Math.floor(n / 6);
    const t = frac(noise(n, 13) + step);
    const local: Vec = [side * (0.4 + col * 0.48), 0.35 + t * 2.3, -0.8 + (row % 5) * 0.4];
    return unit(bookPoint(local), 0, n * 40 + t * 180, 0, 0.62);
  };
  k.moving["book:rise"] = { frames: 8, reach: 0.5 };
  k.formations["book:spiral"] = (n, step) => {
    const a = n * 0.7 + step * Math.PI * 2;
    return unit([Math.sin(a) * 2.35, 0.9 + n * 0.14, Math.cos(a) * 2.35], 0, (a * 180) / Math.PI, 0, 0.72);
  };
  k.moving["book:spiral"] = { frames: 8, reach: 0.5 };

  k.idle.push(
    () => animate(gearA, { rotateY: 360, duration: 9000, ease: "linear", loop: true }),
    () => animate(gearB, { rotateY: -540, duration: 9000, ease: "linear", loop: true }),
    () => animate(crystal, { rotateY: 360, duration: 10000, ease: "linear", loop: true }),
  );

  return k.finish();
}
