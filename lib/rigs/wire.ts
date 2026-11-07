import { animate } from "animejs";
import { Group, type Material, type Object3D } from "three";
import { createKit, deg, ring, unit, type Kit, type Rig, type Vec } from "@/lib/rigs/kit";
import { WIRE } from "@/lib/rigs/states/wire";
import { must } from "@/lib/must";

const APOTHEM = WIRE.drumRadius * Math.cos(Math.PI / 6);
const TILE_X = [-1.35, -0.81, -0.27, 0.27, 0.81, 1.35];
// Landing hero orbit: four samples across a full turn. Body holds play 96% of a turn in sixteen samples so each step stays under the wrap-jump cap.
const LANDING_ORBIT = { frames: 4, reach: 1 } as const;
const LANDING_BODY = { frames: 16, reach: 0.96 } as const;
const ENGINE = 1.12;

function drum(k: Kit, parent: Object3D, row: number) {
  const { m } = k;
  const holder = new Group();
  holder.position.set(0, must(WIRE.rows[row], "wire row"), 0.02);
  holder.rotation.z = Math.PI / 2;
  parent.add(holder);
  const drive = k.spinner(`drum${row}`, new Group());
  const flip = new Group();
  holder.add(drive);
  drive.add(flip);
  flip.add(k.cyl(WIRE.drumRadius, WIRE.drumRadius, 3.3, 6, m.panel, undefined, 20));
  flip.add(k.cyl(0.06, 0.06, 3.62, 8, m.metal));
  for (const y of [-1.68, 1.68]) flip.add(k.cyl(WIRE.drumRadius + 0.02, WIRE.drumRadius + 0.02, 0.06, 6, m.violet, [0, y, 0], 20));
  const looks: Material[] = [m.violet, m.deep, m.body, m.crystal];
  for (let f = 0; f < 6; f++) {
    const a = ((f + 0.5) / 6) * Math.PI * 2;
    TILE_X.forEach((x, t) => {
      const lit = (t + f + row) % 5 === 0;
      const look = lit ? looks[3] : looks[(t * 2 + f + row) % 3];
      const tile = k.box(0.2, 0.46, 0.024, look, [Math.sin(a) * (APOTHEM + 0.012), -x, Math.cos(a) * (APOTHEM + 0.012)]);
      tile.rotation.y = a;
      flip.add(tile);
    });
  }
  return flip;
}

export function buildWireRig(): Rig {
  const k = createKit({ floor: 3.6, surface: WIRE.deck });
  const { m } = k;

  const engine = k.part("engine", { scale: ENGINE, x: 0.7 }, undefined, false);
  const base = k.part("base", {}, engine);
  const deck = k.plinth(base, 2.3, 8);

  const rail = k.part("rail", {}, engine);
  rail.add(k.torus(WIRE.railRadius, 0.035, m.violet, [0, WIRE.railY, 0]));
  rail.add(k.torus(WIRE.railRadius, 0.018, m.metal, [0, WIRE.railY - 0.08, 0]));
  for (let p = 0; p < 8; p++) {
    const a = ((p + 0.5) / 8) * Math.PI * 2;
    const at: Vec = [Math.sin(a) * WIRE.railRadius, 0, Math.cos(a) * WIRE.railRadius];
    rail.add(k.box(0.06, WIRE.railY - deck, 0.06, m.metal, [at[0], (WIRE.railY + deck) / 2, at[2]]));
    rail.add(k.box(0.16, 0.05, 0.16, m.deep, [at[0], deck + 0.025, at[2]]));
  }
  k.anchor("ticker", rail, [0, WIRE.railY + 0.35, WIRE.railRadius]);

  const pylon = k.part("pylon", {}, engine);
  for (const x of [-1.05, 1.05]) {
    k.rod(pylon, [x * 1.15, deck, 0.35], [x, WIRE.boardY - 1.08, 0], 0.13, m.body);
    k.rod(pylon, [x * 1.15, deck, -0.35], [x, WIRE.boardY - 1.08, 0], 0.13, m.body);
    pylon.add(k.box(0.4, 0.08, 0.86, m.deep, [x * 1.15, deck + 0.04, 0]));
  }
  pylon.add(k.box(2.5, 0.16, 0.3, m.panel, [0, WIRE.boardY - 1.12, 0]));
  pylon.add(k.box(2.52, 0.05, 0.32, m.violet, [0, WIRE.boardY - 1.21, 0]));

  const board = k.part("board", { y: WIRE.boardY }, engine);
  board.add(k.box(3.96, 0.14, 0.62, m.body, [0, 1.0, 0]), k.box(3.96, 0.14, 0.62, m.body, [0, -1.0, 0]));
  for (const x of [-1.98, 1.98]) board.add(k.box(0.16, 2.14, 0.62, m.body, [x, 0, 0]));
  board.add(k.box(3.98, 0.04, 0.64, m.violet, [0, 1.09, 0]), k.box(3.98, 0.04, 0.64, m.violet, [0, -1.09, 0]));
  board.add(k.box(3.8, 1.9, 0.04, m.deep, [0, 0, -0.28]));
  for (const y of [-0.3, 0.3]) board.add(k.box(3.8, 0.03, 0.5, m.metal, [0, y, -0.02]));
  const drums = WIRE.rows.map((_, row) => drum(k, board, row));
  WIRE.desks.forEach((desk, row) => {
    const tab = k.part(`tab-${desk}`, { x: -2.12, y: WIRE.rows[row] }, board, false);
    tab.add(k.box(0.12, 0.34, 0.5, row === 1 ? m.violet : m.panel));
    k.anchor(desk, board, [-1.45, must(WIRE.rows[row], "wire row") + 0.12, 0.3]);
  });
  k.gem(board, [0, 1.36, 0], 0.11, 1.5);
  k.anchor("board", board, [1.3, 1.45, 0.2]);

  const mast = k.part("mast", {}, engine);
  const top = WIRE.beacon[1];
  mast.add(k.cyl(0.08, 0.16, top - 0.3 - deck, 8, m.metal, [0, (top - 0.3 + deck) / 2, WIRE.beacon[2]]));
  mast.add(k.box(0.3, 0.12, 0.3, m.deep, [0, deck + 0.06, WIRE.beacon[2]]));
  for (const y of [WIRE.boardY - 0.6, WIRE.boardY + 0.6]) mast.add(k.box(0.22, 0.16, 0.7, m.body, [0, y, (WIRE.beacon[2] - 0.31) / 2]));
  const uplinkHolder = new Group();
  uplinkHolder.position.set(0, top - 0.75, WIRE.beacon[2]);
  mast.add(uplinkHolder);
  const uplink = k.spinner("uplink", new Group());
  const sweep = new Group();
  uplinkHolder.add(uplink);
  uplink.add(sweep);
  [0.62, 0.46, 0.3].forEach((r, i) => {
    sweep.add(k.torus(r, 0.022, i === 1 ? m.violet : m.metal, [0, i * 0.24 - 0.24, 0]));
    for (let s = 0; s < 4; s++) {
      const a = ((s + i * 0.5) / 4) * Math.PI * 2;
      sweep.add(k.box(0.08, 0.08, 0.08, i === 1 ? m.crystal : m.deep, [Math.sin(a) * r, i * 0.24 - 0.24, Math.cos(a) * r]));
    }
  });
  const crystal = k.beacon(mast, WIRE.beacon, 0.2, 1.5, 8);
  k.anchor("uplink", mast, [WIRE.beacon[0], top + 0.55, WIRE.beacon[2]]);

  k.units();

  k.formations["wire:orbit"] = ring(3.25, 2.3, 0.26);
  k.moving["wire:orbit"] = { ...LANDING_ORBIT };

  k.formations["wire:ticker"] = (n, step) => {
    const a = (n / 27) * Math.PI * 2 + step * Math.PI * 2;
    return unit([Math.sin(a) * WIRE.railRadius, WIRE.railY + 0.17, Math.cos(a) * WIRE.railRadius], 0, deg(a) + 90, 0, 1);
  };
  k.moving["wire:ticker"] = { ...LANDING_BODY };

  k.formations["wire:flaps"] = (n, step) => {
    const c = n % 9;
    const r = Math.floor(n / 9);
    const drift = Math.sin(step * Math.PI * 2 + (r * Math.PI * 2) / 3) * 0.12;
    return unit([-1.6 + c * 0.4 + drift, WIRE.boardY + must(WIRE.rows[r], "wire row"), 0.62], 0, n * 23 + step * 360, 0, 1);
  };
  k.moving["wire:flaps"] = { ...LANDING_BODY };

  k.formations["wire:uplink"] = (n, step) => {
    const t = (n + 0.5) / 27;
    const a = n * 0.9 + step * Math.PI * 2;
    const r = 0.3 + t * 0.18;
    const lift = deck + 0.3 + t * (top - 0.4 - (deck + 0.3));
    return unit([Math.sin(a) * r, lift, WIRE.beacon[2] + Math.cos(a) * r], 0, deg(a), 0, 1);
  };
  k.moving["wire:uplink"] = { ...LANDING_BODY };

  k.formations["wire:desks"] = (n, step) => {
    const row = n % 3;
    const i = Math.floor(n / 3);
    const a = ((i + row / 3) / 9) * Math.PI * 2 + step * Math.PI * 2;
    return unit([-2.15 + Math.sin(a) * 0.3, WIRE.boardY + must(WIRE.rows[row], "wire row"), 0.96 + Math.cos(a) * 0.3], 0, deg(a), 0, 1);
  };
  k.moving["wire:desks"] = { ...LANDING_BODY };

  k.formations["wire:burst"] = (n, step) => {
    const t = (n + 0.5) / 27;
    const y = 1 - t * 2;
    const r = Math.sqrt(1 - y * y);
    const a = n * 2.399963 + step * Math.PI * 2;
    const reach = 0.6 + t * 1.3;
    const at: Vec = [WIRE.beacon[0] + Math.cos(a) * r * reach, top + y * reach, WIRE.beacon[2] + Math.sin(a) * r * reach];
    return unit(at, n * 31, deg(a), 0, 1);
  };
  k.moving["wire:burst"] = { ...LANDING_BODY };

  const flips = (pause: number) =>
    Array.from({ length: 6 }, (_, i) => [
      { to: (i + 1) * 60, duration: 520, ease: "inOut(3)" },
      { to: (i + 1) * 60, duration: pause },
    ]).flat();

  k.idle.push(
    () => drums.forEach((d, row) => animate(d, { rotateY: flips(1700 + row * 350), delay: row * 600, loop: true })),
    () => animate(sweep, { rotateY: 360, duration: 7000, ease: "linear", loop: true }),
    () => animate(crystal, { rotateY: 360, duration: 10000, ease: "linear", loop: true }),
  );

  return k.finish();
}
