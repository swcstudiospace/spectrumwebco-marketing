import { animate } from "animejs";
import { BoxGeometry, Group, OctahedronGeometry, type Object3D } from "three";
import { CARD_IDLE, createKit, noise, path, unit, yaw, type Rig, type Vec } from "@/lib/rigs/kit";
import { must } from "@/lib/must";

export const COLS: [number, number, number] = [-2.2, -0.7, 0.8];
const GATE_X = 2.3;
const SHIP: Vec = [3.05, 0.62, 0];
const COUNTS = [10, 8, 6];
const GRAPH_C: Vec = [-0.6, 5.0, 0];
const NODES: Vec[] = [
  [-1.8, 0, 0],
  [-0.9, 0.38, 0.2],
  [-0.9, -0.32, -0.2],
  [0, 0.52, 0],
  [0, 0, 0.3],
  [0, -0.46, -0.1],
  [0.9, 0.2, 0],
  [1.8, 0, 0],
];
const EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [1, 4],
  [2, 4],
  [2, 5],
  [3, 6],
  [4, 6],
  [5, 6],
  [6, 7],
];

function slot(col: number, i: number): Vec {
  const x = must(COLS[col], `column ${col}`);
  return [x + (i % 2 ? 0.29 : -0.29), 0.95 + Math.floor(i / 2) * 0.42, 0.12];
}

function shipped(j: number): Vec {
  return [SHIP[0], SHIP[1] + j * 0.055, SHIP[2]];
}

function boardSlot(n: number): { at: Vec; flat: boolean } {
  let i = n;
  for (const [c, count] of COUNTS.entries()) {
    if (i < count) return { at: slot(c, i), flat: false };
    i -= count;
  }
  return { at: shipped(i), flat: true };
}

export function buildKanbanRig(): Rig {
  const k = createKit({ floor: 4.4, unitGeometry: new BoxGeometry(0.46, 0.3, 0.04), unitIdle: CARD_IDLE });
  const { m } = k;

  const substrate = k.part("substrate");
  substrate.add(k.box(7.0, 0.14, 3.1, m.body, [0.2, 0.07, 0]));
  substrate.add(k.box(6.7, 0.1, 2.8, m.crystal, [0.2, 0.19, 0]));
  k.anchor("substrate", substrate, [-2.9, 0.4, 1.3]);

  const board = k.part("board");
  board.add(k.box(6.6, 0.18, 2.6, m.panel, [0.2, 0.33, 0]));
  board.add(k.box(6.64, 0.04, 2.64, m.violet, [0.2, 0.44, 0]));
  COLS.forEach((x, c) => {
    board.add(k.box(1.3, 3.3, 0.04, m.glass, [x, 2.15, -0.06]));
    board.add(k.box(0.07, 3.5, 0.07, m.metal, [x - 0.66, 2.2, 0]), k.box(0.07, 3.5, 0.07, m.metal, [x + 0.66, 2.2, 0]));
    board.add(k.box(1.4, 0.34, 0.12, c === 2 ? m.violet : m.deep, [x, 4.05, 0]));
    for (let r = 0; r < 7; r++) board.add(k.box(1.26, 0.025, 0.1, m.panel, [x, 0.78 + r * 0.42, 0.04]));
    k.anchor(`col-${c}`, board, [x, 4.35, 0]);
  });
  board.add(k.box(0.16, 2.3, 0.16, m.body, [GATE_X, 1.6, 0.62]), k.box(0.16, 2.3, 0.16, m.body, [GATE_X, 1.6, -0.62]));
  board.add(k.box(0.3, 0.26, 1.5, m.panel, [GATE_X, 2.85, 0]));
  board.add(k.box(0.32, 0.06, 1.52, m.violet, [GATE_X, 2.7, 0]));
  board.add(k.cyl(0.36, 0.4, 0.08, 8, m.metal, [SHIP[0], 0.5, 0]));
  k.beacon(board, [GATE_X, 3.3, 0], 0.2, 1.6);
  k.anchor("gate", board, [GATE_X, 3.6, 0]);

  const graph = k.part("graph", { scale: 0.0001 });
  const nodeGeo = new OctahedronGeometry(0.12, 0);
  NODES.forEach((p, n) => {
    const node = k.solid(nodeGeo, n === 7 ? m.crystal : m.violet, [GRAPH_C[0] + p[0], GRAPH_C[1] + p[1], GRAPH_C[2] + p[2]], 1);
    graph.add(node);
  });
  EDGES.forEach(([a, b]) => {
    const pa = must(NODES[a], "graph edge start");
    const pb = must(NODES[b], "graph edge end");
    k.rod(graph, [GRAPH_C[0] + pa[0], GRAPH_C[1] + pa[1], GRAPH_C[2] + pa[2]], [GRAPH_C[0] + pb[0], GRAPH_C[1] + pb[1], GRAPH_C[2] + pb[2]], 0.02, m.metal);
  });
  const tip = must(NODES[7], "graph tip");
  k.anchor("graph", graph, [GRAPH_C[0] + tip[0], GRAPH_C[1] + 0.35, 0]);

  const drones = k.part("drones", { y: 4.6, x: 0.2, scale: 0.0001 });
  const orbit = k.spinner("drones", new Group());
  drones.add(orbit);
  const bodies: Object3D[] = [];
  for (let n = 0; n < 15; n++) {
    const a = (n / 15) * Math.PI * 2;
    const d = new Group();
    d.position.set(Math.sin(a) * 3.5, Math.sin(a * 3) * 0.2, Math.cos(a) * 3.5);
    d.rotation.y = a;
    d.add(k.solid(new OctahedronGeometry(0.1, 0), m.violet, [0, 0, 0], 1));
    d.add(k.box(0.34, 0.02, 0.06, m.metal));
    orbit.add(d);
    bodies.push(d);
  }
  k.anchor("drones", orbit, [0, 0.35, 3.5]);

  k.units();

  k.formations["kanban:board"] = (n) => {
    const { at, flat } = boardSlot(n);
    return unit(at, flat ? -90 : 0, 0, 0);
  };
  const terminals = [0, 72, 144, 216, 288].map((d) => yaw([0, 0, 3.6], d + 20));
  k.formations["kanban:chaos"] = (n, step) => {
    const c = must(terminals[n % 5], `chaos terminal ${n % 5}`);
    const j = Math.floor(n / 5);
    return unit(
      [c[0] + (noise(n, 2) - 0.5) * 0.9 + Math.sin(step * 7 + n) * 0.1, 1.4 + (n % 5) * 0.55 + j * 0.2, c[2] + (noise(n, 3) - 0.5) * 0.9],
      noise(n, 4) * 180,
      noise(n, 5) * 360 + step * 90,
      noise(n, 6) * 60,
    );
  };
  k.moving["kanban:chaos"] = { frames: 4, reach: 0.4 };
  k.formations["kanban:plan"] = (n, step) => {
    const node = must(NODES[n % 8], `plan node ${n % 8}`);
    const a = Math.floor(n / 8) * 2.1 + step * Math.PI * 2;
    const r = n >= 24 ? 0.55 : 0.36;
    return unit([GRAPH_C[0] + node[0] + Math.sin(a) * r, GRAPH_C[1] + node[1] + Math.cos(a) * 0.18, GRAPH_C[2] + node[2] + Math.cos(a) * r], 0, (a * 180) / Math.PI, 0, 0.7);
  };
  k.moving["kanban:plan"] = { frames: 8, reach: 0.5 };
  k.formations["kanban:substrate"] = (n, step) => {
    const a = (n / 27) * Math.PI * 2 + step * Math.PI * 2;
    return unit([0.2 + Math.sin(a) * 3.9, 0.45 + (n % 3) * 0.26, Math.cos(a) * 2.1], 0, (a * 180) / Math.PI + 90, 0);
  };
  k.moving["kanban:substrate"] = { frames: 8, reach: 0.5 };
  const flows = Array.from({ length: 27 }, (_, n) => {
    const h = 0.95 + (n % 7) * 0.42;
    return path([
      [COLS[0], h, 0.12],
      [COLS[1], h, 0.12],
      [COLS[2], h, 0.12],
      [GATE_X, 1.45, 0.12],
      [SHIP[0], SHIP[1] + 0.9, 0],
      shipped(n),
    ]);
  });
  k.formations["kanban:flow"] = (n, step) => {
    const t = Math.min(1, (n / 27) * 0.78 + step * 0.62);
    const flow = must(flows[n], `kanban flow ${n}`);
    const p = flow(t);
    return unit(p, t > 0.9 ? -90 * ((t - 0.9) / 0.1) : 0, 0, 0);
  };
  k.moving["kanban:flow"] = { frames: 10, reach: 1 };

  k.idle.push(() => bodies.forEach((b, n) => animate(b, { y: [-0.12, 0.12], duration: 900 + (n % 5) * 140, ease: "inOut(2)", loop: true, alternate: true })));

  return k.finish();
}
