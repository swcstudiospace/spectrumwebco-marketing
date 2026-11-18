import { must } from "@/lib/must";
import { deg, noise } from "@/lib/rigs/kit";
import type { Unit } from "@/lib/rigs/types";

// Cube choreography for the case study engine. A preset places the 27 cubes for a sweep angle
// (`phase`, radians); phase 0 is the rest pose the scroll timeline eases the cubes into. A beat does not
// hold its preset still: the spine samples it across the hold between chapters, so the cubes sweep
// their preset and, over the last part of the hold, arc into the next beat's rest pose.

export const CUBES = 27;
export const TAU = Math.PI * 2;

// Cube centres stay inside this cylinder around the engine. The machine is about 2.7 wide and 5.3 tall,
// so the bound keeps every beat clear of the chapter text column without shrinking the object.
export const FIELD_RADIUS = 3;
export const FIELD_FLOOR = 0.9;
export const FIELD_CEIL = 5.7;

// A cube's yaw follows the sweep at half rate: the cubes read as turning, but a yaw blend between two
// beats stays well under the 45 degrees per keyframe the news stages already respect.
const YAW_FOLLOW = 0.5;
// Beats turn one way through their hold and carry that turn into the next beat, so the cubes keep turning as the
// reader scrolls. At this rate a beat turns about as far as a landing chapter does; the hero turns as far as the
// landing hero does.
const BEAT_YAW_FOLLOW = 0.9;
const HERO_YAW_FOLLOW = 0.16;
const BLEND_START = 0.35;
const SWIRL = 0.7;
const ARC_LIFT = 0.55;
// Studies sharing a motif advance through its sequence at one of this many paces.
const MAX_STRIDE = 3;

export type Move = (n: number, t: number) => Unit;
type Preset = (n: number, phase: number) => Unit;

const rest = (n: number) => (noise(n, 3) - 0.5) * 90;
const smooth = (x: number) => x * x * (3 - 2 * x);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

function cube(n: number, phase: number, x: number, y: number, z: number, tilt: number, scale = 1): Unit {
  return { x, y, z, rotateX: tilt, rotateY: rest(n) + YAW_FOLLOW * deg(phase), rotateZ: (n % 3) * 9 - 9, scale };
}

function polar(n: number, phase: number, radius: number, angle: number, y: number, tilt: number, scale = 1): Unit {
  return cube(n, phase, Math.sin(angle) * radius, y, Math.cos(angle) * radius, tilt, scale);
}

const SHELL_TILT = (35 * Math.PI) / 180;

export const PRESETS = {
  // One wavy ring round the rotors, like the landing engine's swarm.
  ring: (n, p) => {
    const a = (n / CUBES) * TAU + p;
    return polar(n, p, 2.85, a, 2.7 + Math.sin(a * 3) * 0.35, 30);
  },
  // A funnel that winds from a wide base up to a tight tip over the crown.
  vortex: (n, p) => {
    const s = n / (CUBES - 1);
    return polar(n, p, 0.8 + 2.1 * (1 - s), s * TAU * 3 + p * 1.2, 1 + 4.6 * s, 20);
  },
  // Two strands climbing the engine.
  helix: (n, p) => {
    const s = Math.floor(n / 2) / 13;
    return polar(n, p, 2.55, s * TAU * 1.6 + (n % 2) * Math.PI + p, 1.05 + 4.5 * s, 0);
  },
  // Three counter-rotating shells: one flat, two tipped either way. The shell tipped about z turns with the flat one and
  // crosses it where x is zero, so it runs half a slot behind and the two never share a centre.
  armillary: (n, p) => {
    const q = n % 3;
    const a = ((Math.floor(n / 3) + (q === 2 ? 0.5 : 0)) / 9) * TAU + p * (q === 1 ? -1.25 : 1.25);
    const x = Math.sin(a) * 2.85;
    const z = Math.cos(a) * 2.85;
    if (q === 1) return cube(n, p, x, 2.8 - z * Math.sin(SHELL_TILT), z * Math.cos(SHELL_TILT), 25);
    if (q === 2) return cube(n, p, x * Math.cos(SHELL_TILT), 2.8 + x * Math.sin(SHELL_TILT), z, 25);
    return cube(n, p, x, 2.8, z, 25);
  },
  // A 3x3x3 cage that turns as one body.
  lattice: (n, p) => {
    const x = ((n % 3) - 1) * 2;
    const z = (Math.floor(n / 3) % 3 - 1) * 2;
    const c = Math.cos(p * 0.8);
    const s = Math.sin(p * 0.8);
    return cube(n, p, x * c + z * s, 2.8 + (Math.floor(n / 9) - 1) * 1.45, -x * s + z * c, 0);
  },
  // Three rows hung round the engine with a wave that travels along them.
  curtain: (n, p) => {
    const q = Math.floor(n / 9);
    const a = ((n % 9) / 9) * TAU + p * (q % 2 ? -1.1 : 1.1) + q * 0.5;
    return polar(n, p, 2.8, a, 1.55 + q * 1.2 + Math.sin(a * 2) * 0.5, 12);
  },
  // Three jets leaving the crown and falling to the deck, breathing in and out. Neighbours along a jet breathe nearly
  // together and the jet twists as it falls, so the cubes over the crown, where the arc flattens, stay a cube apart.
  fountain: (n, p) => {
    const i = Math.floor(n / 3);
    const s = clamp01(((i + 0.4) / 9) * (1 + 0.1 * Math.sin(p * 2 + i * 0.3)));
    return polar(n, p, 0.6 + 2.35 * s, ((n % 3) / 3) * TAU + p * 0.5 + s * 1.4, 5.5 - 4.3 * s ** 1.6 + 0.8 * Math.sin(Math.PI * s), 35 - 20 * s, 0.9);
  },
  // Three small rings spinning round the core crystal: on the gantry, above the robot arms and inside the crane's legs,
  // and wide enough that cubes handing over between them and the outer presets pass a cube apart.
  converge: (n, p) => {
    const q = n % 3;
    const a = (Math.floor(n / 3) / 9) * TAU + p * (q % 2 ? -1.4 : 1.4);
    return polar(n, p, 1.15 + 0.07 * Math.sin(p * 2 + n), a, 2 + q * 0.7, 0, 0.62);
  },
  // Three stacks rising beside the engine, twisting slowly.
  pillars: (n, p) => {
    const i = Math.floor(n / 3);
    return polar(n, p, 2.6, ((n % 3) / 3) * TAU + p * 0.35 + i * 0.1, 1 + i * 0.55, 0, 0.9);
  },
  // A loose cloud outside the pylons, turning both ways.
  cloud: (n, p) =>
    polar(n, p, 2 + noise(n, 6) * 0.95, noise(n, 5) * TAU + p * 0.5 * (n % 2 ? -1 : 1), 1.3 + noise(n, 7) * 4.1, noise(n, 8) * 60),
} satisfies Record<string, Preset>;

export type PresetName = keyof typeof PRESETS;

export type Tempo = { turns: number; frames: number };

// One sequence per motif; every preset appears once, so neighbours (and the wrap round) always differ.
const MOTIFS: Record<string, { sequence: readonly PresetName[]; tempo: Tempo }> = {
  orbit: { sequence: ["ring", "armillary", "vortex", "curtain", "fountain", "helix", "converge"], tempo: { turns: 0.55, frames: 24 } },
  lattice: { sequence: ["lattice", "helix", "converge", "armillary", "pillars", "curtain", "vortex"], tempo: { turns: 0.4, frames: 22 } },
  field: { sequence: ["cloud", "vortex", "fountain", "ring", "pillars", "converge", "armillary"], tempo: { turns: 0.7, frames: 28 } },
  stack: { sequence: ["pillars", "lattice", "curtain", "converge", "helix", "armillary", "ring"], tempo: { turns: 0.45, frames: 22 } },
  relay: { sequence: ["helix", "curtain", "vortex", "pillars", "ring", "fountain", "cloud"], tempo: { turns: 0.65, frames: 26 } },
};

export const DEFAULT_MOTIF = "orbit";
export const MOTIF_NAMES = Object.keys(MOTIFS);

// Scenes after the numbered beats; they chain into one another in this order.
export const FIXED_SCENES = [
  ["faq", "lattice"],
  ["sources", "helix"],
  ["related", "armillary"],
  ["download", "fountain"],
  ["back", "converge"],
] as const satisfies readonly (readonly [string, PresetName])[];

export type FixedScene = (typeof FIXED_SCENES)[number][0];

export type Choreography = {
  sequence: readonly PresetName[];
  tempo: Tempo;
  /** Where in the motif sequence the study starts, so studies sharing a motif still differ. */
  offset: number;
  /** How many sequence places each beat advances. Every sequence is a prime length of distinct presets, so any stride keeps neighbours different. */
  stride: number;
  /** Sweep direction. */
  direction: 1 | -1;
};

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** The choreography for a variant; an unknown motif falls back to the orbit sequence. */
export function choreographyFor(motif: string, key: string): Choreography {
  const { sequence, tempo } = must(Object.prototype.hasOwnProperty.call(MOTIFS, motif) ? MOTIFS[motif] : MOTIFS[DEFAULT_MOTIF], "motif");
  const h = hash(key);
  return { sequence, tempo, offset: h % sequence.length, stride: 1 + ((h >>> 20) % MAX_STRIDE), direction: (h >>> 16) & 1 ? 1 : -1 };
}

/** The preset of a numbered beat; `null` is the hero, which continues the sequence backwards by one. */
export function beatPreset(c: Choreography, beat: number | null): PresetName {
  const { sequence, offset, stride } = c;
  const index = (((offset + stride * (beat ?? -1)) % sequence.length) + sequence.length) % sequence.length;
  return must(sequence[index], "beat preset");
}

/**
 * Sweeps `from` through the hold, then over its last part arcs every cube into `to`'s rest pose, so the
 * next chapter starts where this one ends. Scale and roll stay fixed: the spine only animates position,
 * yaw and pitch while a hold plays.
 */
export function transit(from: PresetName, to: PresetName, c: Choreography): Move {
  const a = PRESETS[from];
  const b = PRESETS[to];
  const sweep = c.direction * c.tempo.turns * TAU;
  return (n, t) => {
    const pa = a(n, sweep * t);
    if (from === to) return pa;
    const pb = b(n, 0);
    const w = smooth(clamp01((t - BLEND_START) / (1 - BLEND_START)));
    const bend = Math.sin(Math.PI * w);
    const swirl = bend * SWIRL * (n % 2 ? 1 : -1) * c.direction;
    const cos = Math.cos(swirl);
    const sin = Math.sin(swirl);
    const x = pa.x + (pb.x - pa.x) * w;
    const z = pa.z + (pb.z - pa.z) * w;
    const lift = bend * ARC_LIFT * (0.4 + noise(n, 11));
    return {
      x: x * cos + z * sin,
      y: Math.min(FIELD_CEIL, pa.y + (pb.y - pa.y) * w + lift),
      z: -x * sin + z * cos,
      rotateX: pa.rotateX + (pb.rotateX - pa.rotateX) * w,
      rotateY: pa.rotateY + (pb.rotateY - pa.rotateY) * w,
      rotateZ: pa.rotateZ,
      scale: pa.scale,
    };
  };
}

/**
 * The yaw a cube has carried into a beat's rest. The hero (`null`) starts at zero, and each beat adds its hold to
 * the turn before it, so every beat starts where the last one ended.
 */
export function turnBefore(c: Choreography, beat: number | null): number {
  if (beat === null) return 0;
  return deg(c.direction * c.tempo.turns * TAU) * (HERO_YAW_FOLLOW + beat * BEAT_YAW_FOLLOW);
}

/**
 * The move of a numbered beat (`null` is the hero). It turns through its hold on top of the turn it carried in, and
 * over the last part arcs into the next beat's rest pose.
 */
export function beatMove(c: Choreography, beat: number | null): Move {
  const move = transit(beatPreset(c, beat), beatPreset(c, (beat ?? -1) + 1), c);
  const sweep = c.direction * c.tempo.turns * TAU;
  const carried = turnBefore(c, beat);
  const factor = beat === null ? HERO_YAW_FOLLOW : BEAT_YAW_FOLLOW;
  return (n, t) => ({ ...move(n, t), rotateY: rest(n) + carried + factor * deg(sweep * t) });
}

/** A fixed scene after the beats; `carried` is the turn the last beat leaves the cubes at. */
export function fixedMove(c: Choreography, scene: FixedScene, carried = 0): Move {
  const at = FIXED_SCENES.findIndex(([name]) => name === scene);
  const move = transit(must(FIXED_SCENES[at], "fixed scene")[1], must(FIXED_SCENES[Math.min(at + 1, FIXED_SCENES.length - 1)], "next fixed scene")[1], c);
  return (n, t) => {
    const u = move(n, t);
    return { ...u, rotateY: u.rotateY + carried };
  };
}
