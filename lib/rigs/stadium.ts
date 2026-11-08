import { animate } from "animejs";
import { BoxGeometry, Group } from "three";
import { must } from "@/lib/must";
import { SEAT_IDLE, createKit, noise, rad, ring, unit, type Rig, type Vec } from "@/lib/rigs/kit";
import { STADIUM } from "@/lib/rigs/states/stadium";

const LANES = 12;

function laneOf(n: number, counts: number[]) {
  let i = n;
  for (let lane = 0; lane < LANES; lane++) {
    const count = must(counts[lane], "lane count");
    if (i < count) return { lane, i };
    i -= count;
  }
  return { lane: n % LANES, i: 0 };
}

function seat(n: number, counts: number[]): Vec {
  const { lane, i } = laneOf(n, counts);
  const p = STADIUM.at(lane);
  return [p[0], STADIUM.slotY(i), p[2]];
}

export function buildStadiumRig(): Rig {
  const k = createKit({ floor: 4.4, unitGeometry: new BoxGeometry(0.32, 0.17, 0.32), unitIdle: SEAT_IDLE });
  const { m } = k;

  const deck = k.part("deck");
  k.plinth(deck, 3.25, 12);

  const lanes = k.part("lanes");
  for (let n = 0; n < LANES; n++) {
    const p = STADIUM.at(n);
    const g = new Group();
    g.position.set(p[0], 0, p[2]);
    g.rotation.y = -rad(STADIUM.angle(n));
    lanes.add(g);
    const lead = n === 2 || n === 9 || n === 5;
    g.add(k.box(0.5, 0.12, 0.5, m.panel, [0, STADIUM.top + 0.06, 0]));
    const posts: [number, number][] = [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]];
    for (const [x, z] of posts) g.add(k.box(0.035, 2.3, 0.035, m.metal, [x, STADIUM.top + 1.2, z]));
    g.add(k.box(0.5, 2.3, 0.02, m.glass, [0, STADIUM.top + 1.2, -0.23]));
    g.add(k.box(0.54, 0.1, 0.54, lead ? m.violet : m.body, [0, STADIUM.top + 2.38, 0]));
    g.add(k.box(0.34, 0.14, 0.03, n % 2 ? m.deep : m.violet, [0, STADIUM.top + 0.1, 0.26]));
    k.anchor(`lane-${n}`, g, [0, STADIUM.top + 2.65, 0]);
  }

  const crown = k.part("crown");
  const halo = new Group();
  crown.add(halo);
  halo.add(k.torus(0.42, 0.045, m.violet));
  halo.add(k.torus(0.32, 0.025, m.metal, [0, 0.14, 0]));
  for (let s = 0; s < 5; s++) {
    const a = (s / 5) * Math.PI * 2;
    halo.add(k.box(0.07, 0.26, 0.07, m.violet, [Math.sin(a) * 0.42, 0.15, Math.cos(a) * 0.42]));
    k.gem(halo, [Math.sin(a) * 0.42, 0.34, Math.cos(a) * 0.42], 0.05, 1.2);
  }
  k.beacon(crown, [0, 0.62, 0], 0.2, 1.6, 5);
  k.anchor("crown", crown, [0, 1.05, 0]);

  const ladder = k.part("ladder");
  for (let s = 0; s < 6; s++) {
    const h = 0.14 * (s + 1);
    ladder.add(k.box(1.3, h, 0.36, s === 5 ? m.violet : s % 2 ? m.panel : m.body, [0, STADIUM.top + h / 2, 2.05 - s * 0.38]));
  }
  k.anchor("ladder", ladder, [0, STADIUM.top + 1.2, 0.2]);

  const scanner = k.part("scanner", { scale: 0.0001 });
  scanner.add(k.torus(0.42, 0.03, m.crystal));
  scanner.add(k.torus(0.52, 0.015, m.violet, [0, 0.08, 0]));
  k.rod(scanner, [0, 0.03, -0.45], [0, 0.6, -0.9], 0.04, m.metal);
  k.anchor("scanner", scanner, [0, 0.7, 0]);

  k.units();

  const counts = (s: { extra?: unknown }) => ((s.extra ?? {}) as { counts?: number[] }).counts ?? [2, 1, 4, 2, 1, 3, 1, 3, 1, 4, 3, 2];

  k.formations["stadium:lanes"] = (n, _step, s) => unit(seat(n, counts(s)), 0, -STADIUM.angle(laneOf(n, counts(s)).lane), 0);
  k.formations["stadium:ring"] = ring(4.0, 2.2);
  k.moving["stadium:ring"] = { frames: 4, reach: 0.35 };
  k.formations["stadium:verify"] = (n, step, s) => {
    const c = counts(s);
    const target = ((s.extra ?? {}) as { lane?: number }).lane ?? 5;
    const { lane } = laneOf(n, c);
    const end = seat(n, c);
    if (lane !== target) return unit(end, 0, -STADIUM.angle(lane), 0);
    const p = STADIUM.at(target);
    const i = laneOf(n, c).i;
    const t = Math.min(1, -i * 0.12 + step * 1.35);
    if (t <= 0) return unit([0, STADIUM.top + 0.2 + i * 0.05, 2.3 - i * 0.4], 0, 0, 0);
    const q = t < 0.5 ? t / 0.5 : 1;
    const r = t < 0.5 ? 0 : (t - 0.5) / 0.5;
    const up: Vec = [p[0] * q, STADIUM.top + 0.3 + (3.5 - STADIUM.top - 0.3) * Math.sin((q * Math.PI) / 2), 2.3 + (p[2] - 2.3) * q];
    return unit([up[0], up[1] + (end[1] - up[1]) * r, up[2]], 0, t * 180, 0);
  };
  k.moving["stadium:verify"] = { frames: 10, reach: 1 };
  k.formations["stadium:stories"] = (n, step, s) => {
    const c = counts(s);
    const { lane } = laneOf(n, c);
    const p = STADIUM.at(lane);
    const t = noise(n, 2) * 0.5 + step * 0.5;
    const out = 1 + t * 0.7;
    return unit([p[0] * out, STADIUM.top + 2.8 + t * 2.4 + noise(n, 9) * 0.4, STADIUM.center[1] + (p[2] - STADIUM.center[1]) * out], t * 200, n * 30, t * 90);
  };
  k.moving["stadium:stories"] = { frames: 6, reach: 1 };
  k.formations["stadium:drop"] = (n, step, s) => {
    const c = counts(s);
    const end = seat(n, c);
    const t = Math.min(1, Math.max(0, step * 1.6 - noise(n, 4) * 0.6));
    const ease = t * t;
    return unit([end[0], end[1] + (1 - ease) * 3.6, end[2]], 0, -STADIUM.angle(laneOf(n, c).lane) + (1 - t) * 180, 0);
  };
  k.moving["stadium:drop"] = { frames: 8, reach: 1 };

  k.idle.push(
    () => animate(halo, { rotateY: 360, duration: 6000, ease: "linear", loop: true }),
    () => animate(halo, { y: [0, 0.12], duration: 1100, ease: "inOut(2)", loop: true, alternate: true }),
  );

  return k.finish();
}
