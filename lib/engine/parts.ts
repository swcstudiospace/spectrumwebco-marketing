import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  EdgesGeometry,
  GridHelper,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  OctahedronGeometry,
  PointLight,
  SphereGeometry,
  TorusGeometry,
} from "three";
import { ink } from "@/lib/engine/palette";

export type EngineMaterials = {
  body: MeshStandardMaterial;
  panel: MeshStandardMaterial;
  metal: MeshStandardMaterial;
  violet: MeshStandardMaterial;
  deep: MeshStandardMaterial;
  glass: MeshStandardMaterial;
  crystal: MeshStandardMaterial;
  unit: MeshStandardMaterial;
  edge: LineBasicMaterial;
  ghostSolid: MeshStandardMaterial;
  ghostEdge: LineBasicMaterial;
  shadow: MeshBasicMaterial;
};

export type Rotor = {
  mount: Group;
  boost: Group;
  spin: Group;
  anchor: Object3D;
};

export type Piston = {
  arm: Group;
  slide: Group;
  head: Group;
};

export type Cartridge = {
  dock: Group;
  body: Group;
  led: Mesh;
  anchor: Object3D;
};

export type Engine = {
  root: Group;
  chassisMount: Group;
  coreMount: Group;
  crownMount: Group;
  chassis: Group;
  pistons: Piston[];
  core: Group;
  crystal: Mesh;
  coreLight: PointLight;
  rotors: Rotor[];
  crown: Group;
  emitter: Mesh;
  swarmGroup: Group;
  swarm: InstancedMesh;
  cartridges: Cartridge[];
  grid: GridHelper;
  shadow: Mesh;
  materials: EngineMaterials;
  dispose: () => void;
};

export const ROTOR_Y = [1.35, 2.1, 2.85];
export const UNIT_COUNT = 27;

export function createMaterials(): EngineMaterials {
  const std = (color: string, extra: Partial<MeshStandardMaterial> = {}) =>
    Object.assign(
      new MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.08, transparent: true, flatShading: true }),
      extra,
    );
  return {
    body: std(ink.body),
    panel: std(ink.panel),
    metal: std(ink.metal, { metalness: 0.45, roughness: 0.38 }),
    violet: std(ink.violet, { roughness: 0.42, emissive: new Color(ink.neon), emissiveIntensity: 0.12 }),
    deep: std(ink.deep, { roughness: 0.5 }),
    glass: new MeshStandardMaterial({
      color: ink.crystal,
      transparent: true,
      opacity: 0.14,
      roughness: 0.1,
      metalness: 0,
      side: DoubleSide,
      depthWrite: false,
    }),
    crystal: new MeshStandardMaterial({
      color: ink.crystal,
      emissive: new Color(ink.glow),
      emissiveIntensity: 1.1,
      roughness: 0.25,
      metalness: 0.1,
      flatShading: true,
      transparent: true,
    }),
    unit: std(ink.violet, { emissive: new Color(ink.neon), emissiveIntensity: 0.3 }),
    edge: new LineBasicMaterial({ color: ink.edge, transparent: true, opacity: 0.62 }),
    ghostSolid: std(ink.panel, { opacity: 1 }),
    ghostEdge: new LineBasicMaterial({ color: ink.edge, transparent: true, opacity: 0.62 }),
    shadow: new MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, opacity: 0.5 }),
  };
}

function shadowTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, "rgba(58, 23, 132, 0.55)");
    g.addColorStop(0.55, "rgba(113, 55, 234, 0.12)");
    g.addColorStop(1, "rgba(113, 55, 234, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  return new CanvasTexture(canvas);
}

function withEdges(mesh: Mesh, edge: LineBasicMaterial, threshold = 24) {
  mesh.add(new LineSegments(new EdgesGeometry(mesh.geometry, threshold), edge));
  return mesh;
}

function solid(geometry: BufferGeometry, material: Material, edge: LineBasicMaterial, threshold?: number) {
  return withEdges(new Mesh(geometry, material), edge, threshold);
}

export function buildChassis(m: EngineMaterials) {
  const chassis = new Group();
  const base = solid(new CylinderGeometry(2.5, 2.72, 0.36, 8), m.body, m.edge);
  base.position.y = 0.18;
  base.rotation.y = Math.PI / 8;
  const deck = solid(new CylinderGeometry(2.2, 2.38, 0.26, 8), m.panel, m.edge);
  deck.position.y = 0.49;
  deck.rotation.y = Math.PI / 8;
  const trim = solid(new CylinderGeometry(2.56, 2.56, 0.06, 8), m.violet, m.edge);
  trim.position.y = 0.36;
  trim.rotation.y = Math.PI / 8;
  chassis.add(base, deck, trim);
  for (let n = 0; n < 4; n++) {
    const angle = (n / 4) * Math.PI * 2;
    const port = solid(new BoxGeometry(1.04, 0.2, 0.08), m.deep, m.edge);
    port.position.set(Math.sin(angle) * 2.52, 0.19, Math.cos(angle) * 2.52);
    port.rotation.y = angle;
    chassis.add(port);
  }
  for (let n = 0; n < 8; n++) {
    const angle = (n / 8) * Math.PI * 2 + Math.PI / 8;
    const bolt = solid(new CylinderGeometry(0.07, 0.07, 0.05, 6), m.metal, m.edge);
    bolt.position.set(Math.sin(angle) * 2.0, 0.64, Math.cos(angle) * 2.0);
    chassis.add(bolt);
  }
  return chassis;
}

export function buildPiston(m: EngineMaterials, angle: number, radius = 1.9): Piston {
  const arm = new Group();
  arm.rotation.y = angle;
  const slide = new Group();
  slide.position.z = radius;
  const housing = solid(new CylinderGeometry(0.2, 0.22, 1.05, 12), m.metal, m.edge);
  housing.position.y = 1.13;
  const collar = solid(new CylinderGeometry(0.25, 0.25, 0.1, 12), m.panel, m.edge);
  collar.position.y = 0.66;
  const head = new Group();
  head.position.y = 1.66;
  const rod = solid(new CylinderGeometry(0.075, 0.075, 0.5, 10), m.body, m.edge);
  rod.position.y = 0.1;
  const cap = solid(new CylinderGeometry(0.27, 0.27, 0.16, 12), m.violet, m.edge);
  cap.position.y = 0.36;
  head.add(rod, cap);
  slide.add(housing, collar, head);
  arm.add(slide);
  return { arm, slide, head };
}

export function buildCore(m: EngineMaterials) {
  const core = new Group();
  const lower = solid(new CylinderGeometry(1.02, 1.12, 0.3, 6), m.panel, m.edge);
  lower.position.y = 0.76;
  const upper = solid(new CylinderGeometry(1.02, 1.02, 0.2, 6), m.panel, m.edge);
  upper.position.y = 3.62;
  const shell = new Mesh(new CylinderGeometry(0.93, 0.93, 2.66, 6, 1, true), m.glass);
  shell.position.y = 2.2;
  core.add(lower, upper, shell);
  for (let n = 0; n < 6; n++) {
    const angle = (n / 6) * Math.PI * 2;
    const strut = solid(new BoxGeometry(0.09, 2.66, 0.09), m.metal, m.edge);
    strut.position.set(Math.sin(angle) * 0.96, 2.2, Math.cos(angle) * 0.96);
    core.add(strut);
  }
  const crystal = solid(new OctahedronGeometry(0.52, 0), m.crystal, m.edge, 1);
  crystal.scale.set(1, 2.05, 1);
  crystal.position.y = 2.2;
  const coreLight = new PointLight(ink.glow, 7, 7, 1.6);
  coreLight.position.y = 2.2;
  core.add(crystal, coreLight);
  return { core, crystal, coreLight };
}

export function buildRotor(m: EngineMaterials, y: number, variant: 0 | 1 | 2, ghost = false): Rotor {
  const mount = new Group();
  mount.position.y = y;
  const boost = new Group();
  const spin = new Group();
  const bladeMat = ghost ? m.ghostSolid : variant === 0 ? m.violet : variant === 1 ? m.deep : m.panel;
  const ringMat = ghost ? m.ghostSolid : m.metal;
  const edge = ghost ? m.ghostEdge : m.edge;
  const hub = solid(new TorusGeometry(1.08, 0.075, 8, 40), ringMat, edge, 40);
  hub.rotation.x = Math.PI / 2;
  const rim = solid(new TorusGeometry(1.56, 0.04, 6, 48), ringMat, edge, 40);
  rim.rotation.x = Math.PI / 2;
  spin.add(hub, rim);
  const blades = 14;
  const bladeGeo = new BoxGeometry(0.44, 0.05, 0.22);
  for (let n = 0; n < blades; n++) {
    const angle = (n / blades) * Math.PI * 2;
    const pivot = new Group();
    pivot.rotation.y = angle;
    const blade = solid(bladeGeo, bladeMat, edge);
    blade.position.x = 1.32;
    blade.rotation.x = 0.55;
    pivot.add(blade);
    spin.add(pivot);
  }
  boost.add(spin);
  mount.add(boost);
  const anchor = new Object3D();
  anchor.position.set(1.62, 0, 0);
  mount.add(anchor);
  return { mount, boost, spin, anchor };
}

export function buildCrown(m: EngineMaterials) {
  const crown = new Group();
  const plate = solid(new CylinderGeometry(1.32, 1.18, 0.2, 8), m.body, m.edge);
  plate.position.y = 3.86;
  plate.rotation.y = Math.PI / 8;
  crown.add(plate);
  const finGeo = new BoxGeometry(0.06, 0.44, 0.5);
  for (let n = 0; n < 16; n++) {
    const angle = (n / 16) * Math.PI * 2;
    const fin = solid(finGeo, m.metal, m.edge);
    fin.position.set(Math.sin(angle) * 0.92, 4.18, Math.cos(angle) * 0.92);
    fin.rotation.y = angle;
    crown.add(fin);
  }
  const cap = solid(new CylinderGeometry(0.56, 0.72, 0.26, 8), m.panel, m.edge);
  cap.position.y = 4.52;
  const emitter = solid(new CylinderGeometry(0.17, 0.27, 0.5, 12), m.violet, m.edge);
  emitter.position.y = 4.88;
  const bead = new Mesh(new SphereGeometry(0.12, 16, 12), m.crystal);
  bead.position.y = 5.2;
  crown.add(cap, emitter, bead);
  return { crown, emitter };
}

export function buildCartridge(m: EngineMaterials): Cartridge {
  const dock = new Group();
  const body = new Group();
  const shell = solid(new BoxGeometry(1.0, 0.42, 0.52), m.body, m.edge);
  const stripe = solid(new BoxGeometry(1.01, 0.08, 0.53), m.violet, m.edge);
  stripe.position.y = 0.1;
  const grip = solid(new BoxGeometry(0.62, 0.14, 0.08), m.panel, m.edge);
  grip.position.set(0, -0.05, 0.3);
  const led = new Mesh(new BoxGeometry(0.1, 0.06, 0.02), m.crystal);
  led.position.set(0.36, -0.08, 0.27);
  body.add(shell, stripe, grip, led);
  dock.add(body);
  const anchor = new Object3D();
  anchor.position.set(0, 0.32, 0);
  body.add(anchor);
  return { dock, body, led, anchor };
}

export function buildSwarm(m: EngineMaterials) {
  const swarmGroup = new Group();
  const swarm = new InstancedMesh(new BoxGeometry(0.24, 0.24, 0.24), m.unit, UNIT_COUNT);
  const dummy = new Object3D();
  for (let n = 0; n < UNIT_COUNT; n++) {
    const p = ringPoint(n, 0);
    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.set(0.6, n * 0.4, 0.3);
    dummy.updateMatrix();
    swarm.setMatrixAt(n, dummy.matrix);
  }
  swarm.instanceMatrix.needsUpdate = true;
  swarm.frustumCulled = false;
  swarmGroup.add(swarm);
  return { swarmGroup, swarm };
}

export function ringPoint(n: number, shift: number, radius = 3.45, y = 2.1) {
  const a = ((n + shift) / UNIT_COUNT) * Math.PI * 2;
  return { x: Math.sin(a) * radius, y: y + Math.sin(a * 3) * 0.18, z: Math.cos(a) * radius };
}

export function buildEngine(): Engine {
  const materials = createMaterials();
  const root = new Group();
  const chassis = buildChassis(materials);
  const pistons = Array.from({ length: 6 }, (_, n) => buildPiston(materials, (n / 6) * Math.PI * 2 + Math.PI / 6));
  const { core, crystal, coreLight } = buildCore(materials);
  const rotors = ROTOR_Y.map((y, n) => buildRotor(materials, y, n as 0 | 1 | 2, n === 2));
  const { crown, emitter } = buildCrown(materials);
  const { swarmGroup, swarm } = buildSwarm(materials);
  const cartridges = Array.from({ length: 4 }, () => buildCartridge(materials));
  cartridges.forEach((c, n) => {
    const angle = (n / 4) * Math.PI * 2;
    c.dock.rotation.y = angle;
    c.body.position.set(0, 0.24, 2.86);
  });
  const grid = new GridHelper(16, 32, ink.grid, ink.grid);
  const gridMat = grid.material as LineBasicMaterial;
  gridMat.transparent = true;
  gridMat.opacity = 0;
  grid.position.y = -0.01;
  const shadow = new Mesh(new CircleGeometry(4.2, 48), materials.shadow);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.005;
  const chassisMount = new Group();
  const coreMount = new Group();
  const crownMount = new Group();
  chassisMount.add(chassis);
  coreMount.add(core);
  crownMount.add(crown);
  root.add(shadow, grid, chassisMount, coreMount, crownMount, swarmGroup);
  pistons.forEach((p) => root.add(p.arm));
  rotors.forEach((r) => root.add(r.mount));
  cartridges.forEach((c) => root.add(c.dock));

  const dispose = () => {
    // Frees the instanced buffers the renderer holds for the swarm; the traversal below only reaches its geometry.
    swarm.dispose();
    root.traverse((o) => {
      const mesh = o as Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
    });
    Object.values(materials).forEach((mat) => {
      const withMap = mat as MeshBasicMaterial;
      if (withMap.map) withMap.map.dispose();
      mat.dispose();
    });
    gridMat.dispose();
  };

  return {
    root,
    chassisMount,
    coreMount,
    crownMount,
    chassis,
    pistons,
    core,
    crystal,
    coreLight,
    rotors,
    crown,
    emitter,
    swarmGroup,
    swarm,
    cartridges,
    grid,
    shadow,
    materials,
    dispose,
  };
}
