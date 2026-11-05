import { describe, expect, it } from "vitest";
import { CASESTUDY_MAX_BEATS } from "@/lib/case-study-stage";
import { CASE_STUDY_VARIANTS } from "@/lib/case-study-engine";
import { UNIT_COUNT } from "@/lib/engine/parts";
import {
  CUBES,
  DEFAULT_MOTIF,
  FIELD_CEIL,
  FIELD_FLOOR,
  FIELD_RADIUS,
  FIXED_SCENES,
  MOTIF_NAMES,
  PRESETS,
  TAU,
  beatMove,
  beatPreset,
  choreographyFor,
  fixedMove,
  type Choreography,
  type Move,
  type PresetName,
} from "@/lib/rigs/choreography";
import type { Unit } from "@/lib/rigs/types";
import { must } from "@/lib/must";

const variants = Object.values(CASE_STUDY_VARIANTS);
const choreographies = variants.map((v) => ({ key: v.key, c: choreographyFor(v.motif, v.key) }));
const PRESET_NAMES = Object.keys(PRESETS) as PresetName[];
// The spine turns a unit at most this far between two keyframes of a hold (the news rule D-06), and a
// cube covers at most this much distance, so a sweep never reads as a jump.
const MAX_TURN = 45;
const MAX_TRAVEL = 1.25;

const keyframes = (c: Choreography) => [0, ...Array.from({ length: c.tempo.frames }, (_, i) => (i + 1) / c.tempo.frames)];
const units = (move: Move, t: number): Unit[] => Array.from({ length: CUBES }, (_, n) => move(n, t));
const numbers = (u: Unit) => [u.x, u.y, u.z, u.rotateX, u.rotateY, u.rotateZ, u.scale ?? 1];

// Every move the case study rig registers for a choreography: hero, numbered beats, fixed scenes.
function movesOf(c: Choreography): [string, Move][] {
  return [
    ["hero", beatMove(c, null)],
    ...Array.from({ length: CASESTUDY_MAX_BEATS }, (_, n): [string, Move] => [`s${n}`, beatMove(c, n)]),
    ...FIXED_SCENES.map(([scene]): [string, Move] => [scene, fixedMove(c, scene)]),
  ];
}

describe("presets", () => {
  it("place exactly the engine's 27 cubes", () => {
    expect(CUBES).toBe(UNIT_COUNT);
  });

  it.each(PRESET_NAMES)("%s gives finite, bounded and repeatable poses over a full sweep", (name) => {
    const preset = PRESETS[name];
    for (const phase of [-TAU, -1, 0, 0.7, Math.PI, TAU]) {
      for (let n = 0; n < CUBES; n++) {
        const u = preset(n, phase);
        expect(numbers(u).every(Number.isFinite), `${name} unit ${n} phase ${phase}`).toBe(true);
        expect(Math.hypot(u.x, u.z), `${name} unit ${n} phase ${phase} radius`).toBeLessThanOrEqual(FIELD_RADIUS);
        expect(u.y, `${name} unit ${n} phase ${phase} height`).toBeGreaterThanOrEqual(FIELD_FLOOR);
        expect(u.y, `${name} unit ${n} phase ${phase} height`).toBeLessThanOrEqual(FIELD_CEIL);
        expect(preset(n, phase), `${name} unit ${n} phase ${phase} determinism`).toEqual(u);
      }
    }
  });

  it("keeps the rest pose distinct from every other preset", () => {
    const signature = (name: PresetName) => JSON.stringify(Array.from({ length: CUBES }, (_, n) => PRESETS[name](n, 0)));
    expect(new Set(PRESET_NAMES.map(signature)).size).toBe(PRESET_NAMES.length);
  });
});

describe("motif sequences", () => {
  it.each(MOTIF_NAMES)("%s lists distinct presets and a length no stride divides", (motif) => {
    const { sequence } = choreographyFor(motif, "any");
    expect(new Set(sequence).size).toBe(sequence.length);
    for (const stride of [2, 3]) expect(sequence.length % stride, `stride ${stride}`).not.toBe(0);
  });

  it.each(MOTIF_NAMES)("%s never repeats a preset next to itself, including the wrap round", (motif) => {
    const { sequence } = choreographyFor(motif, "any");
    expect(sequence.length).toBeGreaterThanOrEqual(4);
    sequence.forEach((name, i) => expect(name, `${motif} position ${i}`).not.toBe(sequence[(i + 1) % sequence.length]));
  });

  it("gives every motif its own order", () => {
    const orders = MOTIF_NAMES.map((motif) => choreographyFor(motif, "any").sequence.join(">"));
    expect(new Set(orders).size).toBe(MOTIF_NAMES.length);
  });

  it("falls back to the orbit choreography for an unknown motif", () => {
    expect(choreographyFor("not-a-motif", "k")).toEqual(choreographyFor(DEFAULT_MOTIF, "k"));
    expect(choreographyFor("constructor", "k")).toEqual(choreographyFor(DEFAULT_MOTIF, "k"));
  });

  it("makes the eight studies play different opening beats", () => {
    const opening = (c: Choreography) => `${c.direction}|${Array.from({ length: 8 }, (_, n) => beatPreset(c, n)).join(">")}`;
    const seen = choreographies.map(({ c }) => opening(c));
    expect(new Set(seen).size, seen.join("\n")).toBe(variants.length);
  });

  it("is stable for the same study", () => {
    const v = must(CASE_STUDY_VARIANTS.ompos, "ompos study");
    expect(choreographyFor(v.motif, v.key)).toEqual(choreographyFor(v.motif, v.key));
  });
});

describe.each(choreographies)("choreography of $key", ({ c }) => {
  it("changes preset on every beat from the hero to the last beat", () => {
    const names = [null, ...Array.from({ length: CASESTUDY_MAX_BEATS }, (_, n) => n)].map((beat) => beatPreset(c, beat));
    names.forEach((name, i) => {
      if (i > 0) expect(name, `beat ${i - 2}`).not.toBe(names[i - 1]);
    });
  });

  it("keeps every cube finite and inside the field at every keyframe of every scene", () => {
    for (const [scene, move] of movesOf(c)) {
      for (const t of keyframes(c)) {
        units(move, t).forEach((u, n) => {
          const label = `${scene} unit ${n} t ${t.toFixed(3)}`;
          expect(numbers(u).every(Number.isFinite), label).toBe(true);
          expect(Math.hypot(u.x, u.z), `${label} radius`).toBeLessThanOrEqual(FIELD_RADIUS + 1e-9);
          expect(u.y, `${label} height`).toBeGreaterThanOrEqual(FIELD_FLOOR - 1e-9);
          expect(u.y, `${label} height`).toBeLessThanOrEqual(FIELD_CEIL + 1e-9);
        });
      }
    }
  });

  it("turns a cube at most 45 degrees and moves it at most 1.25 units per keyframe", () => {
    for (const [scene, move] of movesOf(c)) {
      const frames = keyframes(c);
      for (let k = 1; k < frames.length; k++) {
        const a = units(move, must(frames[k - 1], `keyframe ${k - 1}`));
        const b = units(move, must(frames[k], `keyframe ${k}`));
        for (let n = 0; n < CUBES; n++) {
          const label = `${scene} unit ${n} keyframe ${k}`;
          const from = must(a[n], `${label} from`);
          const to = must(b[n], `${label} to`);
          expect(Math.abs(to.rotateY - from.rotateY), `${label} yaw`).toBeLessThanOrEqual(MAX_TURN);
          expect(Math.abs(to.rotateX - from.rotateX), `${label} pitch`).toBeLessThanOrEqual(MAX_TURN);
          expect(Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z), `${label} travel`).toBeLessThanOrEqual(MAX_TRAVEL);
        }
      }
    }
  });

  it("leaves each beat exactly in the next beat's rest pose, so the next chapter starts where this one ends", () => {
    const hold = (beat: number | null) => beatMove(c, beat);
    for (const beat of [null, ...Array.from({ length: CASESTUDY_MAX_BEATS - 1 }, (_, n) => n)]) {
      const next = beat === null ? 0 : beat + 1;
      const end = units(hold(beat), 1);
      const rest = units(hold(next), 0);
      end.forEach((u, n) => {
        const r = must(rest[n], `beat ${beat} unit ${n} rest`);
        for (const key of ["x", "y", "z", "rotateX", "rotateY"] as const) expect(u[key], `beat ${beat} unit ${n} ${key}`).toBeCloseTo(r[key], 9);
      });
    }
  });

  it("keeps scale and roll fixed through a hold, which the spine would otherwise ignore", () => {
    for (const [scene, move] of movesOf(c)) {
      const first = units(move, 0);
      for (const t of keyframes(c)) {
        units(move, t).forEach((u, n) => {
          const f = must(first[n], `${scene} unit ${n} start`);
          expect(u.scale, `${scene} unit ${n}`).toBe(f.scale);
          expect(u.rotateZ, `${scene} unit ${n}`).toBe(f.rotateZ);
        });
      }
    }
  });

  it("actually moves the cubes during a hold", () => {
    for (const [scene, move] of movesOf(c)) {
      const start = units(move, 0);
      const mid = units(move, 0.3);
      const travelled = start.reduce((sum, u, n) => {
        const m = must(mid[n], `${scene} unit ${n} mid`);
        return sum + Math.hypot(m.x - u.x, m.y - u.y, m.z - u.z);
      }, 0) / CUBES;
      expect(travelled, scene).toBeGreaterThan(0.2);
    }
  });
});
