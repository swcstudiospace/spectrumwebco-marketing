import { animate } from "animejs";
import { BoxGeometry, Group } from "three";
import { CARD_IDLE, createKit, deg, noise, path, unit, type Rig, type Vec } from "@/lib/rigs/kit";
import { must } from "@/lib/must";

const REELS: [number, number] = [-2.35, -0.85];
const REEL_Y = 2.2;
const REEL_R = 0.7;
const STRIP_Y = REEL_Y - REEL_R + 0.02;
const CUT_X = 0.7;
const BELT_Y = 1.08;
const PORTS: Vec[] = [
  [2.95, 0, -1.25],
  [3.35, 0, -0.42],
  [3.35, 0, 0.42],
  [2.95, 0, 1.25],
];
const SCREEN: Vec = [-1.6, 3.6, -1.05];
const INBOX: Vec[] = [
  [-2.1, 0, 1.05],
  [-1.2, 0, 1.15],
  [-0.3, 0, 1.05],
];
const VAULT: Vec = [1.45, 0, -1.1];

const portFacing = (p: Vec) => Math.atan2(2.2 - p[0], -p[2]) + Math.PI;

export function buildReelsRig(): Rig {
  const k = createKit({ floor: 4.2, unitGeometry: new BoxGeometry(0.46, 0.28, 0.06), unitIdle: CARD_IDLE });
  const { m } = k;

  const deck = k.part("deck");
  deck.add(k.box(6.6, 0.28, 3.0, m.body, [0.3, 0.14, 0]));
  deck.add(k.box(6.64, 0.05, 3.04, m.violet, [0.3, 0.3, 0]));
  deck.add(k.box(6.3, 0.1, 2.7, m.panel, [0.3, 0.37, 0]));

  const reels = k.part("reels");
  REELS.forEach((x, n) => {
    k.rod(reels, [x - 0.42, 0.42, -0.2], [x, REEL_Y, -0.2], 0.08, m.metal);
    k.rod(reels, [x + 0.42, 0.42, -0.2], [x, REEL_Y, -0.2], 0.08, m.metal);
    const holder = new Group();
    holder.position.set(x, REEL_Y, -0.2);
    holder.rotation.x = Math.PI / 2;
    reels.add(holder);
    const spin = k.spinner(n ? "reelB" : "reelA", new Group());
    holder.add(spin);
    spin.add(k.cyl(REEL_R, REEL_R, 0.035, 28, m.panel, [0, 0.13, 0]), k.cyl(REEL_R, REEL_R, 0.035, 28, m.panel, [0, -0.13, 0]));
    spin.add(k.cyl(0.46 - n * 0.12, 0.46 - n * 0.12, 0.2, 28, m.deep));
    spin.add(k.cyl(0.13, 0.13, 0.34, 12, m.violet));
    for (let s = 0; s < 3; s++) {
      const spoke = k.box(0.07, 0.3, 1.2, m.metal);
      spoke.rotation.y = (s / 3) * Math.PI;
      spin.add(spoke);
    }
  });
  reels.add(k.box(CUT_X - REELS[0] + 0.1, 0.025, 0.24, m.deep, [(REELS[0] + CUT_X) / 2, STRIP_Y, -0.2]));
  for (let x = REELS[0] + 0.1; x < CUT_X; x += 0.16) reels.add(k.box(0.05, 0.03, 0.04, m.panel, [x, STRIP_Y + 0.01, -0.09]));
  k.anchor("reels", reels, [REELS[1], REEL_Y + 0.95, -0.2]);

  const cutter = k.part("cutter");
  cutter.add(k.box(0.12, 1.75, 0.12, m.body, [CUT_X, 1.3, 0.38]), k.box(0.12, 1.75, 0.12, m.body, [CUT_X, 1.3, -0.62]));
  cutter.add(k.box(0.56, 0.4, 1.14, m.panel, [CUT_X, 2.25, -0.12]));
  cutter.add(k.box(0.58, 0.06, 1.16, m.violet, [CUT_X, 2.07, -0.12]));
  const blade = new Group();
  blade.position.set(CUT_X, 1.95, -0.12);
  blade.add(k.box(0.46, 0.05, 0.92, m.metal));
  blade.add(k.box(0.48, 0.02, 0.94, m.crystal, [0, -0.035, 0]));
  cutter.add(blade);
  k.beacon(cutter, [CUT_X, 2.7, -0.12], 0.18, 1.6);
  k.anchor("cutter", cutter, [CUT_X, 3.0, -0.12]);

  const belt = k.part("belt");
  belt.add(k.box(1.7, 0.07, 0.52, m.deep, [1.75, BELT_Y - 0.08, 0]));
  belt.add(k.box(1.75, 0.12, 0.05, m.metal, [1.75, BELT_Y - 0.04, 0.28]), k.box(1.75, 0.12, 0.05, m.metal, [1.75, BELT_Y - 0.04, -0.28]));
  belt.add(k.box(0.1, 0.55, 0.1, m.panel, [1.1, 0.7, 0]), k.box(0.1, 0.55, 0.1, m.panel, [2.4, 0.7, 0]));

  const ports = k.part("ports");
  PORTS.forEach((p, q) => {
    const g = new Group();
    g.position.set(p[0], 0, p[2]);
    g.rotation.y = portFacing(p);
    ports.add(g);
    g.add(k.box(0.36, 1.7, 0.36, m.body, [0, 1.27, 0]));
    g.add(k.box(0.3, 0.52, 0.04, q % 2 ? m.deep : m.violet, [0, 1.6, -0.2]));
    g.add(k.box(0.4, 0.08, 0.4, m.panel, [0, 2.16, 0]));
    k.gem(g, [0, 2.36, 0], 0.07, 1.3);
    k.anchor(`port-${q}`, g, [0, 2.55, 0]);
  });

  const command = k.part("command");
  k.rod(command, [SCREEN[0], 0.42, SCREEN[2] - 0.1], [SCREEN[0], SCREEN[1] - 0.6, SCREEN[2] - 0.05], 0.1, m.metal);
  const screen = new Group();
  screen.position.set(...SCREEN);
  screen.rotation.x = -0.18;
  command.add(screen);
  screen.add(k.box(2.3, 1.26, 0.08, m.body));
  screen.add(k.box(2.14, 1.08, 0.02, m.panel, [0, 0, 0.05]));
  screen.add(k.box(2.3, 0.08, 0.1, m.violet, [0, 0.63, 0]));
  k.anchor("command", screen, [0, 0.95, 0]);

  const inbox = k.part("inbox", { scale: 0.0001 });
  INBOX.forEach((p, i) => {
    inbox.add(k.cyl(0.22, 0.26, 0.1, 8, m.panel, [p[0], 0.47, p[2]]));
    k.rod(inbox, [p[0], 0.5, p[2]], [p[0], 1.1, p[2]], 0.05, m.metal);
    inbox.add(k.box(0.5, 0.05, 0.3, i === 0 ? m.violet : i === 1 ? m.deep : m.metal, [p[0], 1.12, p[2]]));
    k.anchor(`inbox-${i}`, inbox, [p[0], 3.9, p[2]]);
  });

  const vault = k.part("vault");
  vault.add(k.box(1.0, 1.2, 0.8, m.body, [VAULT[0], 1.02, VAULT[2]]));
  vault.add(k.box(0.8, 1.0, 0.03, m.panel, [VAULT[0], 1.02, VAULT[2] + 0.41]));
  vault.add(k.box(1.04, 0.06, 0.84, m.violet, [VAULT[0], 1.62, VAULT[2]]));
  k.gem(vault, [VAULT[0] + 0.25, 1.02, VAULT[2] + 0.46], 0.07, 1);
  k.anchor("vault", vault, [VAULT[0], 2.2, VAULT[2]]);

  const stamp = k.part("stamp", { scale: 0.0001 });
  const press = new Group();
  press.position.set(1.85, 0, 0);
  stamp.add(press);
  k.rod(stamp, [1.85, 2.9, -0.5], [1.85, 2.9, 0], 0.08, m.metal);
  k.rod(stamp, [1.85, 0.4, -0.5], [1.85, 2.9, -0.5], 0.08, m.metal);
  press.add(k.cyl(0.06, 0.06, 0.8, 8, m.metal, [0, 2.45, 0]));
  press.add(k.box(0.44, 0.16, 0.44, m.violet, [0, 2.0, 0]));
  press.add(k.box(0.38, 0.03, 0.38, m.crystal, [0, 1.905, 0]));
  k.anchor("stamp", stamp, [1.85, 3.2, 0]);

  k.units();

  const lanes = Array.from({ length: 27 }, (_, n) => {
    const p = must(PORTS[n % 4], "port");
    const j = Math.floor(n / 4);
    return path([
      [REELS[0] + 0.1, STRIP_Y + 0.16, -0.2],
      [CUT_X - 0.1, STRIP_Y + 0.16, -0.2],
      [CUT_X + 0.35, BELT_Y + 0.14, 0],
      [2.45, BELT_Y + 0.14, 0],
      [p[0] - 0.05, 2.45 + j * 0.2, p[2]],
    ]);
  });
  k.formations["reels:pipeline"] = (n, step) => {
    const t = Math.min(1, (n / 27) * 0.92 + step * 0.5);
    const p = must(lanes[n], "reel lane")(t);
    return unit(p, 0, t < 0.9 ? 0 : deg(portFacing(must(PORTS[n % 4], "port"))), 0, 0.72);
  };
  k.moving["reels:pipeline"] = { frames: 10, reach: 1 };
  k.formations["reels:dashboard"] = (n) => {
    const col = n % 9;
    const row = Math.floor(n / 9);
    const y = 0.28 - row * 0.28;
    return unit([SCREEN[0] + (col - 4) * 0.225, SCREEN[1] + y * Math.cos(0.18), SCREEN[2] + 0.1 + y * Math.sin(0.18)], -10, 0, 0, 0.48);
  };
  k.formations["reels:fanout"] = (n, step) => {
    const p = must(PORTS[n % 4], "port");
    const dx = p[0] - 1.2;
    const l = Math.hypot(dx, p[2]);
    const t = noise(n, 7) * 0.45 + step * 0.55;
    const d = 0.2 + t * 3.2;
    const wobble = (noise(n, 3) - 0.5) * 0.5;
    return unit([p[0] + (dx / l) * d - (p[2] / l) * wobble, 2.5 + t * 1.3 + (noise(n, 9) - 0.5) * 0.3, p[2] + (p[2] / l) * d + (dx / l) * wobble], 0, deg(Math.atan2(dx, p[2])), 0);
  };
  k.moving["reels:fanout"] = { frames: 6, reach: 1 };
  k.formations["reels:inbox"] = (n, step) => {
    const c = must(INBOX[n % 3], "inbox slot");
    const j = Math.floor(n / 3);
    return unit([c[0] + (j % 2 ? 0.1 : -0.1), 1.4 + j * 0.28 + Math.sin(step * 6 + n) * 0.03, c[2]], 0, 0, 0, 0.9);
  };
  k.moving["reels:inbox"] = { frames: 4, reach: 0.5 };
  k.formations["reels:vault"] = (n) => {
    const pile = n % 3;
    const j = Math.floor(n / 3);
    return unit([VAULT[0] + (pile - 1) * 0.3, 1.7 + j * 0.05, VAULT[2]], -90, 90, 0, 0.62);
  };

  k.idle.push(
    () => animate(blade, { y: [1.95, 1.58], duration: 520, ease: "inOut(3)", loop: true, alternate: true }),
    () => animate(press, { y: [0, -0.42], duration: 700, ease: "inOut(3)", loop: true, alternate: true, loopDelay: 500 }),
  );

  return k.finish();
}
