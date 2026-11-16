import { animate } from "animejs";
import { must } from "@/lib/must";
import { LANDING_BODY, LANDING_ORBIT, createKit, deg, noise, ring, unit, yaw, type Rig, type Vec } from "@/lib/rigs/kit";
import { MAST, PAPER, sheetY } from "@/lib/rigs/states/paper";

const ENGINE = 1.12;

export function buildPaperRig(): Rig {
  // The engine scales the deck; the ping and click plane rest on its top in world space.
  const k = createKit({ floor: 3.4, surface: PAPER.base * ENGINE });
  const { m } = k;
  const engine = k.part("engine", { scale: ENGINE, x: PAPER.engineX }, undefined, false);

  const base = k.part("base", {}, engine);
  base.add(k.box(3.2, 0.3, 2.4, m.body, [0, 0.15, 0]));
  base.add(k.box(3.24, 0.04, 2.44, m.violet, [0, 0.32, 0]));
  const sheets = Array.from({ length: PAPER.sheets }, (_, i) => {
    const sheet = k.part(`sheet${i}`, { y: sheetY(i) }, engine);
    const lines = i % 2 ? m.panel : m.body;
    sheet.add(k.box(2.4, 0.06, 1.7, i % 2 ? m.body : m.panel));
    sheet.add(k.box(2.42, 0.07, 0.08, m.violet, [0, 0.003, 0.83]));
    sheet.add(k.box(2, 0.008, 0.2, m.deep, [0, 0.034, -0.58]));
    for (let l = 0; l < 3; l++) {
      const w = l === 2 ? 1.15 : 1.9;
      sheet.add(k.box(w, 0.004, 0.05, lines, [-(1.9 - w) / 2, 0.032, -0.22 + l * 0.26]));
    }
    return sheet;
  });
  for (let s = 0; s < PAPER.sections; s++) k.anchor(`sec-${s}`, must(sheets[Math.min(s, PAPER.sheets - 1)], "sheet"), [1.1, 0.14, 0.75]);
  k.anchor("faq", must(sheets[PAPER.sheets - 1], "last sheet"), [0, 0.45, 0]);

  const masthead = k.part("masthead", {}, engine);
  masthead.add(k.box(2.6, 0.9, 0.12, m.deep, [0, MAST.y, MAST.z]));
  masthead.add(k.box(2.2, 0.12, 0.02, m.violet, [0, MAST.y + 0.2, MAST.z + 0.07]));
  masthead.add(k.box(2.2, 0.03, 0.02, m.panel, [0, MAST.y - 0.15, MAST.z + 0.07]));
  k.rod(masthead, [-1.22, PAPER.base, -1.18], [-1.22, MAST.y + 0.2, -1.18], 0.07, m.metal);
  k.rod(masthead, [1.22, PAPER.base, -1.18], [1.22, MAST.y + 0.2, -1.18], 0.07, m.metal);
  const crystal = k.beacon(masthead, [0, PAPER.base + 2.35, MAST.z], 0.16, 1.4);
  k.anchor("masthead", masthead, [0, PAPER.base + 2.85, MAST.z]);

  for (const [desk, x] of Object.entries(MAST.tabs)) {
    k.part(`tab-${desk}`, { x, y: MAST.tabY, z: MAST.z }, engine).add(k.box(0.5, 0.2, 0.14, m.violet));
  }

  const photo = k.part("photo", { x: -0.95, y: PAPER.base + 0.12, z: 0.95, scale: 0.0001 }, engine);
  photo.add(k.box(1.2, 0.08, 0.06, m.deep, [0, 0.385, 0]), k.box(1.2, 0.08, 0.06, m.deep, [0, -0.385, 0]));
  photo.add(k.box(0.08, 0.69, 0.06, m.deep, [-0.56, 0, 0]), k.box(0.08, 0.69, 0.06, m.deep, [0.56, 0, 0]));
  photo.add(k.box(1.04, 0.69, 0.02, m.crystal));
  k.anchor("photo", photo, [0, 0.7, 0]);

  const post = k.part("post", { x: 0.95, y: PAPER.base + 0.12, z: 0.95, scale: 0.0001 }, engine);
  post.add(k.box(0.8, 0.8, 0.08, m.deep));
  post.add(k.box(0.6, 0.6, 0.02, m.crystal, [0, 0, 0.045]));
  k.anchor("post", post, [0, 0.65, 0]);

  const clips = k.part("clips", {}, engine);
  k.rod(clips, [1.57, PAPER.base + 0.05, -0.85], [1.57, PAPER.base + 0.05, 0.85], 0.06, m.metal);
  for (const z of [-0.55, 0, 0.55]) clips.add(k.box(0.08, 0.14, 0.16, m.violet, [1.54, PAPER.base + 0.12, z]));
  k.anchor("sources", clips, [1.57, PAPER.base + 0.6, 0]);

  k.units();

  k.formations["paper:orbit"] = ring(2.8, 1.7, 0.22);
  k.moving["paper:orbit"] = { ...LANDING_ORBIT };
  k.formations["paper:rise"] = (n, step) => {
    const angle = (n % 9) * (Math.PI * 2 / 9);
    const radius = 1.31 + Math.floor(n / 9) * 0.06;
    const t = noise(n, 13) + step * 0.5;
    return unit([Math.cos(angle) * radius, PAPER.base + 1 + t * 2.2, Math.sin(angle) * radius], 0, n * 40 + step * 360, 0, 1);
  };
  k.moving["paper:rise"] = { ...LANDING_BODY };
  k.formations["paper:ring"] = (n, step) => {
    const a = n * 0.7 + step * Math.PI * 2;
    return unit([Math.sin(a) * 1.6, 0.9 + n * 0.12, Math.cos(a) * 1.6], 0, deg(a), 0, 1);
  };
  k.moving["paper:ring"] = { ...LANDING_BODY };
  k.formations["paper:fan"] = (n, step, s) => {
    const { fanned = 1 } = (s.extra ?? {}) as { fanned?: number };
    const count = Math.min(Math.max(Math.round(fanned), 1), PAPER.sheets);
    const j = n % count;
    const slot = Math.floor(n / count);
    const angle = (j + 1) * PAPER.fanStep + (slot % 2) * 180 + step * 180;
    const edge: Vec = [1.25 + (n % 3) * 0.12, PAPER.base + 0.16 + j * PAPER.gap + 0.12, ((Math.floor(slot / 2) % 5) - 2) * 0.3];
    return unit(yaw(edge, angle), 0, angle, 0, 1);
  };
  k.moving["paper:fan"] = { ...LANDING_BODY };
  // A flat crown above the sheets: as wide from every side, so it fills the phone band the way the ring does on the far
  // cameras, where the fan and the rise read too thin.
  k.formations["paper:crown"] = (n, step) => {
    const a = (n / 27) * Math.PI * 2 + step * Math.PI * 2;
    const radius = 1.45 + (n % 3) * 0.1;
    return unit([Math.sin(a) * radius, PAPER.base + 2.1 + Math.sin(a * 3 + n) * 0.22, Math.cos(a) * radius], 0, deg(a), 0, 1);
  };
  k.moving["paper:crown"] = { ...LANDING_BODY };

  k.idle.push(() => animate(crystal, { rotateY: 360, duration: 10000, ease: "linear", loop: true }));

  return k.finish();
}
