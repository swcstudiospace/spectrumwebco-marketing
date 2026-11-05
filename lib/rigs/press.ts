import { animate } from "animejs";
import { BoxGeometry, Group, type Object3D } from "three";
import { createKit, noise, path, roll, unit, type Kit, type Rig, type UnitIdle, type Vec } from "@/lib/rigs/kit";
import { must } from "@/lib/must";

const DECK = 0.52;
const RX = -0.75;
const PX = 1.15;
const FX = -2.55;
const TX = 2.65;
const NIP = 1.62;
const LOW_Y = 1.2;
const TOP_Y = 2.04;
const ROLL_R = 0.4;
const BED = 1.56;
const TRAY = 1.0;
const FEED: Vec = [FX, 1.1, 0];
const FEED_TILT = 14;
const SHEET: UnitIdle = { spin: 0, tilt: 3, sway: 5, hover: 0.035 };

function onFeed(i: number): Vec {
  const p = roll([0, 0.08 + 10 * 0.034 + i * 0.03, 0], FEED_TILT);
  return [FEED[0] + p[0], FEED[1] + p[1], FEED[2] + p[2]];
}

function roller(k: Kit, parent: Object3D, name: string, y: number, top: boolean) {
  const { m } = k;
  const holder = new Group();
  holder.position.set(RX, y, 0);
  holder.rotation.x = Math.PI / 2;
  parent.add(holder);
  const spin = k.spinner(name, new Group());
  holder.add(spin);
  spin.add(k.cyl(ROLL_R, ROLL_R, 1.76, 28, top ? m.panel : m.body));
  spin.add(k.cyl(0.07, 0.07, 2.14, 10, m.metal));
  for (const s of [-0.84, 0.84]) spin.add(k.cyl(ROLL_R + 0.012, ROLL_R + 0.012, 0.08, 28, m.violet, [0, s, 0]));
  const strips = top ? 3 : 6;
  for (let n = 0; n < strips; n++) {
    const a = (n / strips) * Math.PI * 2;
    const strip = k.box(top ? 0.08 : 0.03, top ? 1.3 : 1.6, 0.03, top ? m.deep : m.metal, [Math.sin(a) * (ROLL_R + 0.01), 0, Math.cos(a) * (ROLL_R + 0.01)]);
    strip.rotation.y = a;
    spin.add(strip);
  }
}

export function buildPressRig(): Rig {
  const k = createKit({ floor: 4.2, unitGeometry: new BoxGeometry(0.5, 0.02, 0.38), unitIdle: SHEET });
  const { m } = k;

  const deck = k.part("deck");
  for (const x of [-2.85, 2.85]) for (const z of [-0.95, 0.95]) deck.add(k.box(0.5, 0.14, 0.5, m.deep, [x, 0.07, z]));
  deck.add(k.box(6.6, 0.26, 2.6, m.body, [0, 0.27, 0]));
  deck.add(k.box(6.64, 0.05, 2.64, m.violet, [0, 0.42, 0]));
  deck.add(k.box(6.3, 0.08, 2.3, m.panel, [0, 0.48, 0]));
  for (const z of [-0.75, 0.75]) deck.add(k.box(5.9, 0.02, 0.05, m.metal, [0, DECK + 0.01, z]));

  const rollers = k.part("rollers");
  for (const z of [-0.98, 0.98]) {
    k.rod(rollers, [RX - 0.72, DECK, z], [RX - 0.16, 2.8, z], 0.12, m.body);
    k.rod(rollers, [RX + 0.72, DECK, z], [RX + 0.16, 2.8, z], 0.12, m.body);
    rollers.add(k.box(0.14, 2.3, 0.1, m.panel, [RX, 1.67, z]));
    rollers.add(k.box(0.52, 0.14, 0.22, m.violet, [RX, 2.84, z]));
    rollers.add(k.box(1.3, 0.08, 0.12, m.metal, [RX, 0.86, z]));
    for (const x of [RX - 0.72, RX + 0.72]) rollers.add(k.box(0.32, 0.06, 0.28, m.deep, [x, DECK + 0.03, z]));
    for (const y of [LOW_Y, TOP_Y]) rollers.add(k.cyl(0.19, 0.19, 0.1, 16, m.violet, [RX, y, z + Math.sign(z) * 0.08]).rotateX(Math.PI / 2));
  }
  roller(k, rollers, "rollerLow", LOW_Y, false);
  roller(k, rollers, "rollerTop", TOP_Y, true);
  const inks: Object3D[] = [];
  for (const dx of [-0.3, 0.3]) {
    const holder = new Group();
    holder.position.set(RX + dx, 2.6, 0);
    holder.rotation.x = Math.PI / 2;
    rollers.add(holder);
    const spin = new Group();
    holder.add(spin);
    spin.add(k.cyl(0.16, 0.16, 1.7, 16, m.deep), k.cyl(0.04, 0.04, 1.92, 8, m.metal));
    inks.push(spin);
  }
  const board = k.box(0.72, 0.03, 1.3, m.metal, [-1.48, 1.44, 0]);
  board.rotation.z = Math.atan2(0.34, 0.72);
  rollers.add(board);
  const wheel = new Group();
  wheel.position.set(RX, TOP_Y, 1.3);
  wheel.rotation.x = Math.PI / 2;
  rollers.add(wheel);
  const fly = k.spinner("flywheel", new Group());
  wheel.add(fly);
  fly.add(k.torus(0.8, 0.06, m.metal), k.torus(0.7, 0.025, m.violet));
  for (let s = 0; s < 3; s++) {
    const spoke = k.box(0.06, 0.05, 1.46, m.body);
    spoke.rotation.y = (s / 3) * Math.PI;
    fly.add(spoke);
  }
  fly.add(k.cyl(0.17, 0.17, 0.22, 16, m.violet), k.cyl(0.06, 0.06, 0.42, 10, m.metal, [0, -0.18, 0]));
  fly.add(k.cyl(0.055, 0.055, 0.34, 8, m.deep, [0.8, 0.17, 0]));
  k.anchor("rollers", rollers, [RX, 2.95, 1.3]);

  const feed = k.part("feed");
  const tray = new Group();
  tray.position.set(...FEED);
  tray.rotation.z = (FEED_TILT * Math.PI) / 180;
  feed.add(tray);
  tray.add(k.box(1.35, 0.06, 1.3, m.panel));
  for (const z of [-0.66, 0.66]) tray.add(k.box(1.35, 0.16, 0.05, m.body, [0, 0.05, z]));
  tray.add(k.box(0.05, 0.34, 1.3, m.violet, [-0.68, 0.14, 0]));
  for (let i = 0; i < 10; i++) tray.add(k.box(1.0 - (i % 3) * 0.02, 0.028, 0.9, i === 9 ? m.violet : m.body, [0.04 + (i % 2) * 0.02, 0.06 + i * 0.034, 0]));
  for (const x of [-0.45, 0.45]) {
    for (const z of [-0.5, 0.5]) {
      const top = roll([x, -0.03, z], FEED_TILT);
      k.rod(feed, [FEED[0] + x, DECK, z], [FEED[0] + top[0], FEED[1] + top[1], z], 0.06, m.metal);
    }
  }
  k.anchor("feed", feed, [FX, 2.1, 0]);

  const platen = k.part("platen");
  platen.add(k.box(1.3, 0.12, 1.5, m.panel, [PX, BED - 0.06, 0]));
  platen.add(k.box(1.32, 0.03, 1.52, m.violet, [PX, BED - 0.13, 0]));
  for (const x of [PX - 0.5, PX + 0.5]) for (const z of [-0.55, 0.55]) k.rod(platen, [x, DECK, z], [x, BED - 0.14, z], 0.07, m.metal);
  for (let l = 0; l < 5; l++) platen.add(k.box(l === 0 ? 0.5 : 0.8 - (l % 2) * 0.2, 0.012, 0.07, m.deep, [PX - (l === 0 ? 0.15 : 0), BED + 0.006, -0.36 + l * 0.18]));
  for (const z of [-0.88, 0.88]) {
    platen.add(k.box(0.16, 3.05, 0.16, m.body, [PX, DECK + 1.525, z]));
    platen.add(k.box(0.3, 0.1, 0.3, m.deep, [PX, DECK + 0.05, z]));
  }
  platen.add(k.box(0.5, 0.32, 2.04, m.body, [PX, 3.5, 0]));
  platen.add(k.box(0.52, 0.06, 2.06, m.violet, [PX, 3.38, 0]));
  platen.add(k.cyl(0.1, 0.1, 1.15, 12, m.metal, [PX, 2.78, 0]));
  for (let t = 0; t < 8; t++) platen.add(k.torus(0.11, 0.022, m.metal, [PX, 2.3 + t * 0.13, 0]));
  const handle = new Group();
  handle.position.set(PX, 3.74, 0);
  platen.add(handle);
  const turn = k.spinner("handle", new Group());
  handle.add(turn);
  turn.add(k.cyl(0.15, 0.15, 0.16, 12, m.violet), k.box(1.7, 0.07, 0.07, m.metal));
  for (const x of [-0.85, 0.85]) turn.add(k.cyl(0.1, 0.1, 0.14, 12, m.deep, [x, 0, 0]));
  const plate = new Group();
  plate.position.set(PX, 2.2, 0);
  platen.add(plate);
  plate.add(k.box(1.1, 0.14, 1.3, m.violet));
  plate.add(k.box(1.0, 0.03, 1.2, m.crystal, [0, -0.085, 0]));
  plate.add(k.cyl(0.18, 0.2, 0.2, 12, m.body, [0, 0.17, 0]));
  plate.add(k.cyl(0.06, 0.06, 1.0, 10, m.metal, [0, 0.6, 0]));
  const crystal = k.beacon(platen, [PX, 4.1, 0], 0.15, 1.4, 7);
  k.anchor("platen", platen, [PX, 4.45, 0]);

  const out = k.part("tray");
  out.add(k.box(1.1, 0.08, 1.2, m.panel, [TX, TRAY - 0.04, 0]));
  out.add(k.box(0.06, 0.42, 1.2, m.violet, [TX + 0.58, TRAY + 0.13, 0]));
  for (const z of [-0.62, 0.62]) out.add(k.box(1.1, 0.16, 0.05, m.body, [TX, TRAY + 0.04, z]));
  for (const x of [TX - 0.4, TX + 0.4]) for (const z of [-0.45, 0.45]) k.rod(out, [x, DECK, z], [x, TRAY - 0.08, z], 0.06, m.metal);
  const chute = k.box(0.62, 0.03, 1.1, m.metal, [2.04, 1.3, 0]);
  chute.rotation.z = -Math.atan2(0.5, 0.5);
  out.add(chute);
  k.anchor("tray", out, [TX + 0.85, 1.55, 0]);

  k.units();

  const lanes = Array.from({ length: 27 }, (_, n) =>
    path([
      onFeed(0),
      [FX + 0.75, 1.42, 0],
      [RX - 0.55, NIP, 0],
      [RX + 0.55, NIP, 0],
      [PX - 0.3, BED + 0.03, 0],
      [PX + 0.4, BED + 0.03, 0],
      [2.2, 1.2, 0],
      [TX, TRAY + 0.03 + (26 - n) * 0.03, 0],
    ]),
  );
  k.formations["press:run"] = (n, step) => {
    const t = Math.min(1, (n / 27) * 0.92 + step * 0.5);
    return unit(must(lanes[n], "press lane")(t), 0, 0, 0);
  };
  k.moving["press:run"] = { frames: 10, reach: 1 };
  k.formations["press:pages"] = (n, step) => {
    const lift = n * 0.078 + Math.sin(step * Math.PI * 2 + n * 0.4) * 0.02;
    return unit([TX - 0.08 + Math.sin(n * 0.35) * 0.08, TRAY + 0.12 + lift, Math.cos(n * 0.35) * 0.06], 0, -40 + n * 5.5 + step * 30, 0);
  };
  k.moving["press:pages"] = { frames: 6, reach: 1 };
  k.formations["press:calendar"] = (n) => {
    if (n < 12) {
      const col = n % 4;
      const row = Math.floor(n / 4);
      const now = n === 9;
      return unit([RX + (col - 1.5) * 0.62, 4.45 - row * 0.5, -1.2 + (now ? 0.45 : 0)], 90, 0, 0, now ? 1.2 : 1);
    }
    return unit(onFeed(n - 12), 0, 0, FEED_TILT);
  };
  k.formations["press:intake"] = (n, step) => {
    const t = Math.min(1, noise(n, 11) * 0.5 + step * 0.6);
    const from: Vec = [-3.9 + noise(n, 3) * 1.2, 3.3 + noise(n, 5) * 1.1, 1.3 + noise(n, 7) * 0.8];
    const to = onFeed(n % 9);
    const lift = Math.sin(t * Math.PI) * 0.5;
    return unit([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t + lift, from[2] + (to[2] - from[2]) * t], (1 - t) * 40, (1 - t) * (noise(n, 9) - 0.5) * 120, t * FEED_TILT, 1 - (1 - t) * 0.15);
  };
  k.moving["press:intake"] = { frames: 8, reach: 1 };
  k.formations["press:stack"] = (n) => unit([TX + (noise(n, 4) - 0.5) * 0.05, TRAY + 0.03 + n * 0.03, (noise(n, 6) - 0.5) * 0.05], 0, (noise(n, 8) - 0.5) * 8, 0);

  k.idle.push(
    () => animate(plate, { y: [2.2, 1.73], duration: 620, ease: "inOut(3)", loop: true, alternate: true, loopDelay: 380 }),
    () => inks.forEach((s, n) => animate(s, { rotateY: -360, duration: 2600 + n * 200, ease: "linear", loop: true })),
    () => animate(crystal, { rotateY: 360, duration: 9000, ease: "linear", loop: true }),
  );

  return k.finish();
}
