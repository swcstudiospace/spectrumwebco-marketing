import { animate } from "animejs";
import {
  BoxGeometry,
  BufferGeometry,
  CircleGeometry,
  CylinderGeometry,
  EdgesGeometry,
  GridHelper,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Material,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  OctahedronGeometry,
  PointLight,
  TorusGeometry,
  Vector3,
} from "three";
import { ink } from "@/lib/engine/palette";
import { UNIT_COUNT, createMaterials, type EngineMaterials } from "@/lib/engine/parts";
import { must } from "@/lib/must";
import type { PartPose, RigState, Unit } from "@/lib/rigs/types";

export type Formation = (n: number, step: number, s: RigState) => Unit;

export type UnitIdle = { spin: number; tilt: number; sway: number; hover: number };

export const CUBE_IDLE: UnitIdle = { spin: 55, tilt: 14, sway: 0, hover: 0.1 };
export const CARD_IDLE: UnitIdle = { spin: 32, tilt: 6, sway: 0, hover: 0.06 };
export const SEAT_IDLE: UnitIdle = { spin: 45, tilt: 0, sway: 0, hover: 0.05 };
export const CAR_IDLE: UnitIdle = { spin: 0, tilt: 0, sway: 0, hover: 0.025 };

// The blog stages' motion family, shared so news stages move the same way.
export const ORBIT_MOVE = { frames: 6, reach: 0.4 } as const;
export const BODY_MOVE = { frames: 8, reach: 0.5 } as const;
// The landing engine's orbit and body motion, shared by the news and case-study rigs. A body hold plays 96% of a
// turn in sixteen samples, so each step stays under the wrap-jump cap.
export const LANDING_ORBIT = { frames: 4, reach: 1 } as const;
export const LANDING_BODY = { frames: 16, reach: 0.96 } as const;

export type Rig = {
  root: Group;
  materials: EngineMaterials;
  grid: GridHelper;
  shadow: Mesh;
  surface: number;
  swarm: InstancedMesh | null;
  light: PointLight | null;
  parts: Record<string, Object3D>;
  base: Record<string, Required<PartPose>>;
  spinners: Record<string, Object3D>;
  anchors: Record<string, Object3D>;
  intro: Object3D[];
  formations: Record<string, Formation>;
  moving: Record<string, { frames: number; reach: number }>;
  unitIdle: UnitIdle;
  idle: (() => void)[];
  extraMaterials: Material[];
  dispose: () => void;
};

export type Vec = [number, number, number];

type Cancellable = { cancel: () => unknown };

const ZERO: Required<PartPose> = { x: 0, y: 0, z: 0, rotateX: 0, rotateY: 0, rotateZ: 0, scale: 1 };

export function applyPose(o: Object3D, p: PartPose) {
  if (p.x !== undefined) o.position.x = p.x;
  if (p.y !== undefined) o.position.y = p.y;
  if (p.z !== undefined) o.position.z = p.z;
  if (p.rotateX !== undefined) o.rotation.x = (p.rotateX * Math.PI) / 180;
  if (p.rotateY !== undefined) o.rotation.y = (p.rotateY * Math.PI) / 180;
  if (p.rotateZ !== undefined) o.rotation.z = (p.rotateZ * Math.PI) / 180;
  if (p.scale !== undefined) {
    o.scale.setScalar(Math.max(p.scale, 0.0001));
    // The anime three adapter hides an object whose scale it sets to 0 (spine.ts sets each page's first pose with
    // utils.set). A pose sampled here must undo that, or a part folded away in the first state stays hidden for good.
    o.visible = p.scale > 0;
  }
}

export function createKit(options: { floor?: number; unitGeometry?: BufferGeometry; unitIdle?: UnitIdle; surface?: number } = {}) {
  const m = createMaterials();
  const root = new Group();
  const parts: Record<string, Object3D> = {};
  const base: Record<string, Required<PartPose>> = {};
  const spinners: Record<string, Object3D> = {};
  const anchors: Record<string, Object3D> = {};
  const intro: Object3D[] = [];
  const formations: Record<string, Formation> = {};
  const moving: Record<string, { frames: number; reach: number }> = {};
  const idle: (() => void)[] = [];
  const loops: Cancellable[] = [];
  const extraMaterials: Material[] = [];
  let light: PointLight | null = null;
  let swarm: InstancedMesh | null = null;

  const floorSize = options.floor ?? 4.4;
  const grid = new GridHelper(16, 32, ink.grid, ink.grid);
  const gridMat = grid.material as LineBasicMaterial;
  gridMat.transparent = true;
  gridMat.opacity = 0;
  grid.position.y = -0.01;
  extraMaterials.push(gridMat);
  const shadow = new Mesh(new CircleGeometry(floorSize, 48), m.shadow);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.005;
  root.add(shadow, grid);

  const solid = (geometry: BufferGeometry, material: Material = m.body, at?: Vec, threshold = 24, edge: LineBasicMaterial = m.edge) => {
    const mesh = new Mesh(geometry, material);
    mesh.add(new LineSegments(new EdgesGeometry(geometry, threshold), material === m.ghostSolid ? m.ghostEdge : edge));
    if (at) mesh.position.set(at[0], at[1], at[2]);
    return mesh;
  };

  const box = (w: number, h: number, d: number, material: Material = m.body, at?: Vec) => solid(new BoxGeometry(w, h, d), material, at);

  const cyl = (rt: number, rb: number, h: number, seg: number, material: Material = m.body, at?: Vec, threshold = 24) =>
    solid(new CylinderGeometry(rt, rb, h, seg), material, at, threshold);

  const torus = (r: number, tube: number, material: Material = m.metal, at?: Vec, flat = true) => {
    const t = solid(new TorusGeometry(r, tube, 8, 48), material, at, 40);
    if (flat) t.rotation.x = Math.PI / 2;
    return t;
  };

  const part = (name: string, pose: PartPose = {}, parent: Object3D = root, withIntro = true) => {
    const mount = new Group();
    const inner = new Group();
    mount.add(inner);
    parent.add(mount);
    parts[name] = mount;
    base[name] = { ...ZERO, ...pose };
    applyPose(mount, base[name]);
    if (withIntro) intro.push(inner);
    return inner;
  };

  const anchor = (name: string, parent: Object3D, at: Vec) => {
    const a = new Object3D();
    a.position.set(at[0], at[1], at[2]);
    parent.add(a);
    anchors[name] = a;
    return a;
  };

  const beacon = (parent: Object3D, at: Vec, size = 0.34, stretch = 1.6, reach = 7) => {
    const crystal = solid(new OctahedronGeometry(size, 0), m.crystal, at, 1);
    crystal.scale.set(1, stretch, 1);
    parent.add(crystal);
    light = new PointLight(ink.glow, 7, reach, 1.6);
    light.position.set(at[0], at[1], at[2]);
    parent.add(light);
    return crystal;
  };

  const units = (geometry: BufferGeometry = options.unitGeometry ?? new BoxGeometry(0.24, 0.24, 0.24)) => {
    const inner = part("units", {}, root, false);
    swarm = new InstancedMesh(geometry, m.unit, UNIT_COUNT);
    swarm.frustumCulled = false;
    const dummy = new Object3D();
    for (let n = 0; n < UNIT_COUNT; n++) {
      dummy.position.set(0, -50, 0);
      dummy.updateMatrix();
      swarm.setMatrixAt(n, dummy.matrix);
    }
    swarm.instanceMatrix.needsUpdate = true;
    inner.add(swarm);
    return swarm;
  };

  const glowMaterial = (color: string = ink.glow, opacity = 0.5) => {
    const mat = new MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
    extraMaterials.push(mat);
    return mat;
  };

  const useLight = (l: PointLight) => {
    light = l;
  };

  const gem = (parent: Object3D, at: Vec, size = 0.14, stretch = 1.4) => {
    const g = solid(new OctahedronGeometry(size, 0), m.crystal, at, 1);
    g.scale.set(1, stretch, 1);
    parent.add(g);
    return g;
  };

  const rod = (parent: Object3D, from: Vec, to: Vec, thickness = 0.06, material: Material = m.metal) => {
    const a = new Vector3(...from);
    const b = new Vector3(...to);
    const dir = b.clone().sub(a);
    const length = Math.max(dir.length(), 0.001);
    const r = solid(new BoxGeometry(thickness, length, thickness), material);
    r.position.copy(a.add(b).multiplyScalar(0.5));
    r.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), dir.normalize());
    parent.add(r);
    return r;
  };

  const plinth = (parent: Object3D, radius = 2.4, sides = 8, height = 0.34) => {
    const turn = Math.PI / sides;
    const base = cyl(radius, radius + 0.2, height, sides, m.body, [0, height / 2, 0]);
    const trim = cyl(radius + 0.06, radius + 0.06, 0.06, sides, m.violet, [0, height, 0]);
    const deck = cyl(radius - 0.3, radius - 0.16, 0.22, sides, m.panel, [0, height + 0.11, 0]);
    [base, trim, deck].forEach((p) => (p.rotation.y = turn));
    parent.add(base, trim, deck);
    return height + 0.22;
  };

  const cartridge = (parent: Object3D, at: Vec, stripe: Material = m.violet) => {
    const g = new Group();
    g.position.set(at[0], at[1], at[2]);
    const shell = box(1.0, 0.42, 0.52, m.body);
    const band = box(1.01, 0.08, 0.53, stripe, [0, 0.1, 0]);
    const grip = box(0.62, 0.14, 0.08, m.panel, [0, -0.05, 0.3]);
    const led = new Mesh(new BoxGeometry(0.1, 0.06, 0.02), m.crystal);
    led.position.set(0.36, -0.08, 0.27);
    g.add(shell, band, grip, led);
    parent.add(g);
    return g;
  };

  const ripple = (parent: Object3D, at: Vec, radius = 0.5, count = 3, period = 2400) => {
    const parts: { ring: Mesh; mat: MeshBasicMaterial }[] = [];
    for (let n = 0; n < count; n++) {
      const mat = glowMaterial(ink.glow, 0);
      const r = new Mesh(new TorusGeometry(radius, 0.018, 6, 48), mat);
      r.rotation.x = Math.PI / 2;
      r.position.set(at[0], at[1], at[2]);
      parent.add(r);
      parts.push({ ring: r, mat });
    }
    idle.push(() => {
      parts.forEach(({ ring: r, mat }, n) => {
        loop(animate(r.scale, { x: [0.3, 2.4], y: [0.3, 2.4], z: [0.3, 2.4], duration: period, delay: (n * period) / count, ease: "out(2)", loop: true }));
        loop(animate(mat, { opacity: [0.7, 0], duration: period, delay: (n * period) / count, ease: "out(2)", loop: true }));
      });
    });
    return parts.map(({ ring }) => ring);
  };

  // Records an endless idle animation so the rig's dispose() can stop it; every `loop: true` starter wraps its handle in this.
  const loop = <A extends Cancellable>(animation: A): A => {
    loops.push(animation);
    return animation;
  };

  const spinner = (name: string, obj: Object3D) => {
    spinners[name] = obj;
    return obj;
  };

  const finish = (): Rig => ({
    root,
    materials: m,
    grid,
    shadow,
    surface: options.surface ?? 0,
    swarm,
    light,
    parts,
    base,
    spinners,
    anchors,
    intro,
    formations,
    moving,
    unitIdle: options.unitIdle ?? CUBE_IDLE,
    idle,
    extraMaterials,
    dispose: () => {
      // Loops tick on the global engine, so they must stop before the objects they drive are freed.
      loops.forEach((animation) => animation.cancel());
      loops.length = 0;
      swarm?.dispose();
      root.traverse((o) => {
        const mesh = o as Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
      });
      Object.values(m).forEach((mat) => {
        const withMap = mat as MeshBasicMaterial;
        if (withMap.map) withMap.map.dispose();
        mat.dispose();
      });
      extraMaterials.forEach((mat) => mat.dispose());
    },
  });

  return {
    m,
    root,
    solid,
    box,
    cyl,
    torus,
    part,
    anchor,
    beacon,
    gem,
    rod,
    plinth,
    cartridge,
    ripple,
    units,
    glowMaterial,
    useLight,
    spinner,
    spinners,
    formations,
    moving,
    idle,
    loop,
    finish,
  };
}

export type Kit = ReturnType<typeof createKit>;

export const rad = (d: number) => (d * Math.PI) / 180;
export const deg = (r: number) => (r * 180) / Math.PI;

export function ring(radius: number, y: number, wave = 0.18): Formation {
  return (n, step) => {
    const a = ((n + step * 2) / UNIT_COUNT) * Math.PI * 2;
    return { x: Math.sin(a) * radius, y: y + Math.sin(a * 3) * wave, z: Math.cos(a) * radius, rotateX: 34, rotateY: n * 23 + step * 90, rotateZ: 17 };
  };
}

export function lattice(center: Vec, gap = 0.34, spin = 0): Formation {
  return (n, step) => ({
    x: center[0] + ((n % 3) - 1) * gap,
    y: center[1] + Math.floor(n / 9) * gap,
    z: center[2] + ((Math.floor(n / 3) % 3) - 1) * gap,
    rotateX: 0,
    rotateY: spin + step * 90,
    rotateZ: 0,
  });
}

export function helix(center: Vec, radius = 0.55, rise = 0.12): Formation {
  return (n, step) => {
    const a = n * 0.62 + step * 1.4;
    return {
      x: center[0] + Math.sin(a) * radius,
      y: center[1] + n * rise + step * 1.2,
      z: center[2] + Math.cos(a) * radius,
      rotateX: 0,
      rotateY: deg(a),
      rotateZ: 0,
    };
  };
}

export function scatter(center: Vec, spread: Vec, seed = 1): Formation {
  return (n, step) => {
    const r1 = Math.sin((n + 1) * 12.9898 * seed) * 43758.5453;
    const r2 = Math.sin((n + 1) * 78.233 * seed) * 12345.678;
    const r3 = Math.sin((n + 1) * 39.425 * seed) * 24634.634;
    const f = (v: number) => v - Math.floor(v) - 0.5;
    return {
      x: center[0] + f(r1) * spread[0] + Math.sin(step * 6 + n) * 0.15,
      y: center[1] + f(r2) * spread[1] + Math.cos(step * 5 + n) * 0.15,
      z: center[2] + f(r3) * spread[2],
      rotateX: n * 37 + step * 200,
      rotateY: n * 53 + step * 160,
      rotateZ: n * 11,
    };
  };
}

export function hidden(): Formation {
  return (n) => ({ x: 0, y: -6, z: 0, rotateX: 0, rotateY: 0, rotateZ: 0, scale: 0.0001 + n * 0 });
}

export function path(points: Vec[]) {
  const lengths = [0];
  let length = 0;
  for (let n = 1; n < points.length; n++) {
    const a = must(points[n - 1], "path point");
    const b = must(points[n], "path point");
    length += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    lengths.push(length);
  }
  const total = lengths[lengths.length - 1] || 1;
  return (t: number): Vec => {
    const d = Math.min(Math.max(t, 0), 1) * total;
    let n = 1;
    while (n < lengths.length - 1 && must(lengths[n], "path length") < d) n++;
    const span = must(lengths[n], "path length") - must(lengths[n - 1], "path length") || 1;
    const k = (d - must(lengths[n - 1], "path length")) / span;
    const a = must(points[n - 1], "path point");
    const b = must(points[n], "path point");
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  };
}

export const frac = (v: number) => v - Math.floor(v);

export function noise(n: number, seed = 1) {
  const v = Math.sin((n + 1) * 12.9898 * seed + seed * 78.233) * 43758.5453;
  return v - Math.floor(v);
}

export function unit(at: Vec, rotateX = 0, rotateY = 0, rotateZ = 0, scale?: number): Unit {
  return scale === undefined
    ? { x: at[0], y: at[1], z: at[2], rotateX, rotateY, rotateZ }
    : { x: at[0], y: at[1], z: at[2], rotateX, rotateY, rotateZ, scale };
}

export function yaw(p: Vec, degrees: number): Vec {
  const a = rad(degrees);
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
}

export function tilt(p: Vec, degrees: number): Vec {
  const a = rad(degrees);
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
}

export function roll(p: Vec, degrees: number): Vec {
  const a = rad(degrees);
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]];
}

export type UnitOffset = { x: number; y: number; z: number; s: number; r: number };

const REST: UnitOffset = { x: 0, y: 0, z: 0, s: 0, r: 0 };

export function unitWriter(swarm: InstancedMesh, idle: UnitIdle) {
  const dummy = new Object3D();
  const rates = Array.from({ length: swarm.count }, (_, n) => (0.6 + noise(n, 17) * 0.8) * (n % 2 ? 1 : -1));
  return (units: Unit[], time: number, amount = 1, offsets?: UnitOffset[]) => {
    for (let n = 0; n < units.length; n++) {
      const u = must(units[n], "unit");
      const o = offsets?.[n] ?? REST;
      const wobble = n * 1.37;
      const bob = Math.sin(time * 1.6 + u.x * 1.3 + u.z * 1.7) * idle.hover * amount;
      dummy.position.set(u.x + o.x, u.y + bob + o.y, u.z + o.z);
      dummy.rotation.set(
        rad(u.rotateX + Math.sin(time * 0.9 + wobble) * idle.tilt * amount),
        rad(u.rotateY + o.r + (must(rates[n], "unit rate") * idle.spin * time + Math.sin(time * 1.1 + wobble) * idle.sway) * amount),
        rad(u.rotateZ + Math.cos(time * 0.7 + wobble) * idle.tilt * amount),
      );
      dummy.scale.setScalar(Math.max((u.scale ?? 1) * (1 + o.s), 0.0001));
      dummy.updateMatrix();
      swarm.setMatrixAt(n, dummy.matrix);
    }
    swarm.instanceMatrix.needsUpdate = true;
  };
}
