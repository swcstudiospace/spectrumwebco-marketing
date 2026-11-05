import { ROTOR_Y, UNIT_COUNT, ringPoint } from "@/lib/engine/parts";
import { must } from "@/lib/must";

export type Cam = { rot: number; pitch: number; dist: number; y: number };
export type Bay = { y: number; z: number; s: number };
export type UnitsFormation = "ring" | "offers" | "lattice" | "cadence" | "ship" | "halo" | "shortlist" | "orbit" | "board" | "stack" | "race" | "lanes" | "bento" | "helix" | "vortex" | "armillary";
export type Unit = { x: number; y: number; z: number; rotateX: number; rotateY: number; rotateZ: number };

export type Scene = {
  name: string;
  cam: Cam;
  dark: boolean;
  blueprint: boolean;
  ghost: boolean;
  lap: boolean;
  chassis: number;
  pistons: number;
  core: number;
  crown: number;
  units: number;
  rotorShow: number[];
  rotorY: number[];
  rotorScale: number[];
  crownY: number;
  coreY: number;
  chassisY: number;
  pistonR: number;
  bays: Bay[];
  glow: number;
  light: number;
  formation: UnitsFormation;
  boost: number;
  labels: string[];
};

export const DOCKED: Bay = { y: 0.24, z: 2.86, s: 1 };
export const AWAY: Bay = { y: 3.4, z: 7.5, s: 0 };

const docked = () => [DOCKED, DOCKED, DOCKED, DOCKED];
const away = () => [AWAY, AWAY, AWAY, AWAY];
const bayLabels = ["bay-0", "bay-1", "bay-2", "bay-3"];
const rotorLabels = ["rotor-0", "rotor-1", "rotor-2"];

function scene(p: Partial<Scene> & Pick<Scene, "name" | "cam">): Scene {
  return {
    dark: false,
    blueprint: false,
    ghost: false,
    lap: false,
    chassis: 1,
    pistons: 1,
    core: 1,
    crown: 1,
    units: 1,
    rotorShow: [1, 1, 1],
    rotorY: ROTOR_Y,
    rotorScale: [1, 1, 1],
    crownY: 0,
    coreY: 0,
    chassisY: 0,
    pistonR: 1.9,
    bays: away(),
    glow: 1.1,
    light: 7,
    formation: "ring",
    boost: 0,
    labels: [],
    ...p,
  };
}

const presets: Record<string, (arg: number) => Scene> = {
  "home-core": () => scene({ name: "Assembled", cam: { rot: 32, pitch: -16, dist: 20.5, y: 2.55 } }),
  "home-about": () =>
    scene({ name: "Collective", cam: { rot: 46, pitch: -26, dist: 22.5, y: 2.3 }, glow: 1.5, light: 9, formation: "orbit" }),
  "home-offers": () =>
    scene({
      name: "Service rotors",
      cam: { rot: 62, pitch: -8, dist: 24.5, y: 3.95 },
      rotorY: [2.0, 3.35, 4.7],
      crownY: 2.3,
      ghost: true,
      formation: "offers",
      labels: rotorLabels,
    }),
  "home-build": () =>
    scene({
      name: "Build stack",
      cam: { rot: 86, pitch: -30, dist: 22.5, y: 2.75 },
      rotorY: [1.95, 3.2, 4.45],
      crownY: 1.2,
      glow: 1.3,
      formation: "stack",
    }),
  "home-blueprint": () =>
    scene({
      name: "Blueprint",
      cam: { rot: 112, pitch: -42, dist: 23.5, y: 2.6 },
      rotorY: [1.9, 3.1, 4.3],
      crownY: 1.9,
      coreY: 0.35,
      chassisY: -0.35,
      pistonR: 3.1,
      glow: 0.6,
      light: 3,
      blueprint: true,
      dark: true,
      formation: "lattice",
    }),
  "home-cadence": () =>
    scene({ name: "Monthly cadence", cam: { rot: 168, pitch: -14, dist: 21, y: 2.85 }, dark: true, glow: 1.9, light: 11, formation: "cadence", boost: 540 }),
  "home-ship": () =>
    scene({ name: "Shipping", cam: { rot: 214, pitch: -6, dist: 28, y: 5.3 }, dark: true, crownY: 0.25, glow: 3.2, light: 18, formation: "ship", boost: 360 }),
  "home-who": () =>
    scene({ name: "Shortlist", cam: { rot: 252, pitch: -18, dist: 22, y: 2.8 }, glow: 1.2, light: 8, formation: "shortlist" }),
  "home-shelf": () =>
    scene({ name: "Product bays", cam: { rot: 292, pitch: -22, dist: 20.5, y: 2.95 }, glow: 1.3, light: 8, bays: docked(), formation: "halo", labels: bayLabels }),
  "home-faq-0": () =>
    scene({ name: "Question bank", cam: { rot: 316, pitch: -12, dist: 24.5, y: 3.1 }, glow: 1.5, light: 9, formation: "helix", labels: [] }),
  "home-faq-1": () =>
    scene({
      name: "Answer grid",
      cam: { rot: 338, pitch: -20, dist: 23.5, y: 2.9 },
      dark: true,
      glow: 2.4,
      light: 13,
      boost: 180,
      crownY: 0.6,
      formation: "vortex",
    }),
  "home-faq-2": () =>
    scene({ name: "Resolved", cam: { rot: 356, pitch: -15, dist: 25, y: 3.2 }, glow: 1.8, light: 10, formation: "armillary", rotorY: [1.6, 2.6, 3.6] }),
  "home-outro": () => scene({ name: "Assembled", cam: { rot: 32, pitch: -16, dist: 20.5, y: 2.55 }, lap: true }),
};

export function sceneFor(key: string): Scene {
  const make = must(presets[key] ?? presets["home-core"], "scene preset");
  return make(0);
}

const rad = (d: number) => (d * Math.PI) / 180;

function loopPoint(t: number, phi: number) {
  const u = ((t % 1) + 1) % 1;
  let r: number;
  let y: number;
  if (u < 0.34) {
    r = 0;
    y = 0.9 + (u / 0.34) * 4.3;
  } else if (u < 0.5) {
    const a = ((u - 0.34) / 0.16) * (Math.PI / 2);
    r = Math.sin(a) * 3.1;
    y = 5.2 - (1 - Math.cos(a)) * 1.2;
  } else if (u < 0.82) {
    r = 3.1;
    y = 4.0 - ((u - 0.5) / 0.32) * 3.3;
  } else {
    const a = (u - 0.82) / 0.18;
    r = 3.1 * (1 - a);
    y = 0.7 + a * 0.2;
  }
  return { x: Math.sin(phi) * r, y, z: Math.cos(phi) * r };
}

export function unitsFor(s: Scene, step = 0): Unit[] {
  const rot = s.cam.rot;
  return Array.from({ length: UNIT_COUNT }, (_, n) => {
    switch (s.formation) {
      case "offers": {
        const g = Math.floor(n / 9);
        const k = n % 9;
        const dir = g % 2 ? -1 : 1;
        const a = rad(rot - 78) + (k / 9) * Math.PI * 2 + step * Math.PI * 2 * dir;
        const r = 2.5 + Math.sin(step * Math.PI * 2 + k * 0.7 + g) * 0.18;
        return {
          x: Math.sin(a) * r,
          y: must(s.rotorY[g], "rotor height") + Math.sin(a * 2 + step * Math.PI * 2) * 0.16,
          z: Math.cos(a) * r,
          rotateX: 0,
          rotateY: (a * 180) / Math.PI,
          rotateZ: 0,
        };
      }
      case "lattice": {
        const a = rad(rot - 95) - step * Math.PI * 0.9;
        const i = n % 3;
        const j = Math.floor(n / 3) % 3;
        const k = Math.floor(n / 9);
        const breath = 0.55 + 0.4 * (0.5 - 0.5 * Math.cos(step * Math.PI * 4 + k * 0.9));
        const spin = step * Math.PI + k * 0.35;
        const lx = (i - 1) * breath;
        const lz = (j - 1) * breath;
        return {
          x: Math.sin(a) * 4.2 + lx * Math.cos(spin) + lz * Math.sin(spin),
          y: 0.35 + k * (0.5 + 0.12 * Math.sin(step * Math.PI * 4)),
          z: Math.cos(a) * 4.2 - lx * Math.sin(spin) + lz * Math.cos(spin),
          rotateX: 0,
          rotateY: (spin * 180) / Math.PI,
          rotateZ: 0,
        };
      }
      case "cadence": {
        const phi = rad(rot + 90) + (n % 2 ? Math.PI : 0);
        const p = loopPoint(n / UNIT_COUNT + step, phi);
        return { ...p, rotateX: n * 40 + step * 360, rotateY: n * 25 + step * 240, rotateZ: 0 };
      }
      case "ship": {
        const a = n * 0.62 + step * 1.4;
        const r = 0.5 + (n % 3) * 0.12;
        return {
          x: Math.sin(a) * r,
          y: 5.7 + s.crownY + n * 0.12 + step * 1.3,
          z: Math.cos(a) * r,
          rotateX: 0,
          rotateY: (a * 180) / Math.PI,
          rotateZ: 0,
        };
      }
      case "halo": {
        const p = ringPoint(n, step * 3, 2.35, 5.45 + s.crownY);
        return { ...p, rotateX: 35, rotateY: n * 23 + step * 120, rotateZ: 17 };
      }
      case "shortlist": {
        const a = rad(rot - 72) + step * Math.PI * 0.7;
        const i = n % 9;
        const j = Math.floor(n / 9);
        const scan = 4 + 4.4 * Math.sin(step * Math.PI * 2 + j * 0.9);
        const near = Math.exp(-((i - scan) * (i - scan)) / 1.6);
        const tx = Math.cos(a);
        const tz = -Math.sin(a);
        const r = 3.8 - near * 0.6;
        return {
          x: Math.sin(a) * r + tx * (i - 4) * 0.38,
          y: 0.35 + j * 0.38 + near * 0.9,
          z: Math.cos(a) * r + tz * (i - 4) * 0.38,
          rotateX: near * 40,
          rotateY: (a * 180) / Math.PI + near * 90,
          rotateZ: 0,
        };
      }
      case "board": {
        const a = rad(rot - 74);
        const col = n % 3;
        const row = Math.floor(n / 3);
        const tx = Math.cos(a);
        const tz = -Math.sin(a);
        const lift = col === 1 && row === 4 ? 0.5 : 0;
        return {
          x: Math.sin(a) * 4 + tx * (col - 1) * 0.72,
          y: 0.35 + row * 0.34 + lift,
          z: Math.cos(a) * 4 + tz * (col - 1) * 0.72,
          rotateX: 0,
          rotateY: (a * 180) / Math.PI,
          rotateZ: 0,
        };
      }
      case "stack": {
        const a = rad(rot + 76) + step * Math.PI * 0.8;
        const i = n % 3;
        const j = Math.floor(n / 3) % 3;
        const k = Math.floor(n / 9);
        const twist = step * Math.PI * 2 * (k % 2 ? -1 : 1);
        const lx = (i - 1) * 0.42;
        const lz = (j - 1) * 0.42;
        const slide = Math.sin(step * Math.PI * 2 + k * 1.3) * 0.28;
        return {
          x: Math.sin(a) * 3.7 + lx * Math.cos(twist) + lz * Math.sin(twist) + Math.cos(a) * slide,
          y: 0.3 + k * 0.3 + Math.max(0, Math.sin(step * Math.PI * 2 + k * 1.3)) * 0.12,
          z: Math.cos(a) * 3.7 - lx * Math.sin(twist) + lz * Math.cos(twist) - Math.sin(a) * slide,
          rotateX: 0,
          rotateY: 45 + (twist * 180) / Math.PI,
          rotateZ: 0,
        };
      }
      case "race": {
        const lane = n % 3;
        const slot = Math.floor(n / 3);
        const a = (slot / 9) * Math.PI * 2 + lane * 0.14 + step * Math.PI * 0.5;
        const r = 3.35 + lane * 0.42;
        return {
          x: Math.sin(a) * r,
          y: 0.18,
          z: Math.cos(a) * r,
          rotateX: 0,
          rotateY: (a * 180) / Math.PI + 90,
          rotateZ: 0,
        };
      }
      case "lanes": {
        const counts = [7, 6, 5, 4, 3, 2];
        let lane = 0;
        let k = n;
        while (lane < counts.length - 1 && k >= must(counts[lane], "lane count")) {
          k -= must(counts[lane], "lane count");
          lane++;
        }
        const a = rad(rot - 76);
        const tx = Math.cos(a);
        const tz = -Math.sin(a);
        return {
          x: Math.sin(a) * 4 + tx * (lane - 2.5) * 0.46,
          y: 0.3 + k * 0.3,
          z: Math.cos(a) * 4 + tz * (lane - 2.5) * 0.46,
          rotateX: 0,
          rotateY: (a * 180) / Math.PI,
          rotateZ: 0,
        };
      }
      case "bento": {
        if (n >= 24) {
          const p = ringPoint(n - 24, step * 3, 1.2, 5.6 + s.crownY);
          return { ...p, rotateX: 30, rotateY: n * 40 + step * 160, rotateZ: 12 };
        }
        const a = rad(rot + 62);
        const block = Math.floor(n / 6);
        const i = n % 6;
        const col = i % 3;
        const row = Math.floor(i / 3);
        const bx = block % 2;
        const by = Math.floor(block / 2);
        const tx = Math.cos(rad(rot));
        const tz = -Math.sin(rad(rot));
        const across = bx * 1.55 + col * 0.42 - 1.2;
        const cx = Math.sin(a) * 3.9;
        const cz = Math.cos(a) * 3.9;
        const wave = Math.sin(step * Math.PI * 2 + block) * 0.08;
        return {
          x: cx + tx * across,
          y: 3.9 - (by * 1.25 + row * 0.42) + wave,
          z: cz + tz * across,
          rotateX: 0,
          rotateY: rot,
          rotateZ: 0,
        };
      }
      case "helix": {
        const strand = n % 2;
        const t = Math.floor(n / 2) / 13;
        const a = t * Math.PI * 2.6 + strand * Math.PI + step * Math.PI * 2;
        const r = 3.1 + Math.sin(t * Math.PI) * 0.5;
        return {
          x: Math.sin(a) * r,
          y: 0.6 + t * 5.4,
          z: Math.cos(a) * r,
          rotateX: 20 + t * 40,
          rotateY: (a * 180) / Math.PI,
          rotateZ: strand ? 14 : -14,
        };
      }
      case "vortex": {
        const t = (((n / UNIT_COUNT + step) % 1) + 1) % 1;
        const a = n * 2.4 + t * 5.2;
        const r = 0.8 + t * t * 3.2;
        return {
          x: Math.sin(a) * r,
          y: 6.2 - t * 5.6,
          z: Math.cos(a) * r,
          rotateX: t * 300,
          rotateY: (a * 180) / Math.PI,
          rotateZ: t * 120,
        };
      }
      case "armillary": {
        const g = n % 3;
        const k = Math.floor(n / 3);
        const a = (k / 9) * Math.PI * 2 + step * Math.PI * 2 * (g % 2 ? -1 : 1) + g * 0.7;
        const tilt = rad(28 + g * 26);
        const yaw = rad(g * 60 + rot);
        const lx = Math.sin(a) * 3.3;
        const ly = Math.cos(a) * 3.3 * Math.sin(tilt);
        const lz = Math.cos(a) * 3.3 * Math.cos(tilt);
        return {
          x: lx * Math.cos(yaw) + lz * Math.sin(yaw),
          y: 3.1 + ly,
          z: -lx * Math.sin(yaw) + lz * Math.cos(yaw),
          rotateX: 25,
          rotateY: (a * 180) / Math.PI,
          rotateZ: 10,
        };
      }
      case "orbit": {
        const p = ringPoint(n, step * 4, 2.35, 1.9);
        return { ...p, rotateX: 25, rotateY: n * 30 + step * 180, rotateZ: 10 };
      }
      default: {
        const p = ringPoint(n, step * 2);
        return { ...p, rotateX: 34, rotateY: n * 23 + step * 90, rotateZ: 17 };
      }
    }
  });
}
