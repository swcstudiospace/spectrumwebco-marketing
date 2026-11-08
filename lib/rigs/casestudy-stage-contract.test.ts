import { afterAll, describe, expect, it, vi } from "vitest";
import { CASESTUDY_BAYS, CASESTUDY_MAX_BEATS, CASESTUDY_MODULES, CASESTUDY_SCENES, bayLabels, beatScene, litModules } from "@/lib/case-study-stage";
import { CASE_STUDY_VARIANTS } from "@/lib/case-study-engine";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { must } from "@/lib/must";
import { buildCasestudyRig } from "@/lib/rigs/casestudy";
import { FIELD_RADIUS } from "@/lib/rigs/choreography";
import type { Rig } from "@/lib/rigs/kit";
import { casestudyStates, CASESTUDY } from "@/lib/rigs/states/casestudy";
import { stateFor } from "@/lib/rigs/states/index";
import type { RigState, Unit } from "@/lib/rigs/types";

// The kit's shadow texture draws on a canvas; a 2D stub is enough to build rigs.
vi.stubGlobal("document", {
  createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }),
});

const BEATS = Array.from({ length: CASESTUDY_MAX_BEATS }, (_, n) => beatScene(n));
const FIXED = [CASESTUDY_SCENES.faq, CASESTUDY_SCENES.sources, CASESTUDY_SCENES.related, CASESTUDY_SCENES.download, CASESTUDY_SCENES.back];
const EMITTED = [CASESTUDY_SCENES.hero, ...BEATS, ...FIXED];

const variants = Object.values(CASE_STUDY_VARIANTS);
const rigs = [buildCasestudyRig(), ...variants.map((v) => buildCasestudyRig(v))];
const rig: Rig = must(rigs[0], "casestudy rig");

afterAll(() => {
  for (const r of rigs) r.dispose();
  vi.unstubAllGlobals();
});

const state = (scene: string) => stateFor("casestudy", scene);
const beatState = (n: number) => state(beatScene(n));
const modulesLit = (s: RigState) => Array.from({ length: CASESTUDY_MODULES }, (_, j) => s.parts?.[`module${j}`]?.y).filter((y) => y === CASESTUDY.headHigh).length;
const unitsAt = (r: Rig, s: RigState, step: number): Unit[] => {
  const f = must(r.formations[s.formation ?? ""], "formation");
  return Array.from({ length: UNIT_COUNT }, (_, n) => f(n, step, s));
};

describe("scene contract", () => {
  it("maps any number to a numbered beat inside the cap", () => {
    expect(beatScene(0)).toBe("s0");
    expect(beatScene(7)).toBe("s7");
    expect(beatScene(2.9)).toBe("s2");
    expect(beatScene(CASESTUDY_MAX_BEATS - 1)).toBe(`s${CASESTUDY_MAX_BEATS - 1}`);
    for (const n of [CASESTUDY_MAX_BEATS, CASESTUDY_MAX_BEATS + 500, Number.MAX_SAFE_INTEGER, Number.POSITIVE_INFINITY]) {
      expect(beatScene(n), `beat ${n}`).toBe(`s${CASESTUDY_MAX_BEATS - 1}`);
    }
    for (const n of [-1, -50, Number.NEGATIVE_INFINITY, Number.NaN]) expect(beatScene(n), `beat ${n}`).toBe("s0");
  });

  it("gives every emitted scene its own state, never the hero fallback", () => {
    const hero = state(CASESTUDY_SCENES.hero);
    expect(hero).toBe(casestudyStates.hero);
    for (const scene of [...BEATS, ...FIXED]) {
      expect(casestudyStates[scene], `${scene} has no entry`).toBeDefined();
      expect(state(scene), `${scene} fell back to hero`).not.toBe(hero);
    }
  });

  it("only poses built parts, shows anchored labels and uses defined formations, for every study", () => {
    for (const r of rigs) {
      for (const scene of EMITTED) {
        const s = state(scene);
        for (const part of Object.keys(s.parts ?? {})) expect(r.parts[part], `${scene} poses missing part ${part}`).toBeDefined();
        for (const name of Object.keys(s.spin ?? {})) expect(r.spinners[name], `${scene} spins missing spinner ${name}`).toBeDefined();
        for (const label of s.labels ?? []) expect(r.anchors[label], `${scene} shows unanchored label ${label}`).toBeDefined();
        expect(r.formations[s.formation ?? ""], `${scene} formation ${s.formation}`).toBeDefined();
        expect(r.moving[s.formation ?? ""], `${scene} motion ${s.formation}`).toBeDefined();
      }
    }
  });

  it("labels the bay that faces the camera on every beat, one at a time", () => {
    for (const scene of BEATS) {
      const labels = state(scene).labels ?? [];
      expect(labels, scene).toHaveLength(1);
      const bay = Number(must(labels[0], "bay label").replace("bay", ""));
      // Angular distance from the camera's azimuth to each bay, which stand at 90 degree intervals.
      const gap = (i: number) => Math.abs((((state(scene).cam.rot - i * 90) % 360) + 540) % 360 - 180);
      expect(gap(bay), scene).toBe(Math.min(...Array.from({ length: CASESTUDY_BAYS }, (_, i) => gap(i))));
    }
  });

  it("caps the stage labels at the four bays", () => {
    expect(bayLabels(["a", "b", "c", "d", "e"])).toEqual([
      { key: "bay0", text: "a" },
      { key: "bay1", text: "b" },
      { key: "bay2", text: "c" },
      { key: "bay3", text: "d" },
    ]);
    expect(bayLabels([])).toEqual([]);
    for (const v of variants) for (const { key } of bayLabels(v.labels)) expect(rig.anchors[key], `${v.key} ${key}`).toBeDefined();
  });
});

describe("beat progression", () => {
  it("raises pylons cumulatively and never lowers one", () => {
    let previous = litModules(null);
    expect(modulesLit(state(CASESTUDY_SCENES.hero))).toBe(previous);
    for (let n = 0; n < CASESTUDY_MAX_BEATS; n++) {
      const lit = litModules(n);
      expect(lit, `beat ${n}`).toBeGreaterThanOrEqual(previous);
      expect(lit, `beat ${n}`).toBeLessThanOrEqual(CASESTUDY_MODULES);
      expect(modulesLit(beatState(n)), `beat ${n} poses`).toBe(lit);
      previous = lit;
    }
    expect(litModules(0), "first beat adds a pylon to the hero's").toBeGreaterThan(litModules(null));
    expect(litModules(CASESTUDY_MAX_BEATS - 1)).toBe(CASESTUDY_MODULES);
    for (const scene of FIXED) expect(modulesLit(state(scene)), scene).toBe(CASESTUDY_MODULES);
  });

  it("raises each pylon in the same order as the ring is numbered", () => {
    for (let n = 0; n < CASESTUDY_MAX_BEATS; n++) {
      const lit = litModules(n);
      for (let j = 0; j < CASESTUDY_MODULES; j++) {
        expect(beatState(n).parts?.[`module${j}`]?.y, `beat ${n} module ${j}`).toBe(j < lit ? CASESTUDY.headHigh : CASESTUDY.headLow);
      }
    }
  });

  it("steps the camera round the engine on every beat, inside the vetted family", () => {
    for (let n = 1; n < CASESTUDY_MAX_BEATS; n++) {
      const a = beatState(n - 1).cam;
      const b = beatState(n).cam;
      expect(b.rot - a.rot, `beat ${n} orbit step`).toBeGreaterThan(0);
      expect(b.rot - a.rot, `beat ${n} orbit step`).toBeLessThan(180);
      expect(b, `beat ${n} camera`).not.toEqual({ ...a, rot: b.rot });
    }
    for (const scene of BEATS) {
      const { pitch, dist, y } = state(scene).cam;
      expect(pitch, scene).toBeLessThanOrEqual(-8);
      expect(pitch, scene).toBeGreaterThanOrEqual(-30);
      expect(dist, scene).toBeGreaterThanOrEqual(22);
      expect(dist, scene).toBeLessThanOrEqual(26);
      expect(y, scene).toBeGreaterThanOrEqual(2.4);
      expect(y, scene).toBeLessThanOrEqual(3.1);
    }
  });

  it("changes the cubes' formation on every beat", () => {
    const scenes = [CASESTUDY_SCENES.hero, ...BEATS];
    for (let i = 1; i < scenes.length; i++) {
      const a = state(must(scenes[i - 1], "scene"));
      const b = state(must(scenes[i], "scene"));
      expect(b.formation, scenes[i]).not.toBe(a.formation);
      const from = unitsAt(rig, a, 0);
      const to = unitsAt(rig, b, 0);
      const moved = from.reduce((sum, u, n) => {
        const v = must(to[n], "cube");
        return sum + Math.hypot(v.x - u.x, v.y - u.y, v.z - u.z);
      }, 0) / UNIT_COUNT;
      expect(moved, `${scenes[i - 1]} → ${scenes[i]} mean cube travel`).toBeGreaterThan(0.5);
    }
  });

  it("speeds the rotors up and opens the crown only at the end", () => {
    const speed = (scene: string) => Math.abs(state(scene).spin?.rotor2 ?? 0);
    for (let n = 1; n < CASESTUDY_MAX_BEATS; n++) expect(speed(beatScene(n)), `beat ${n}`).toBeGreaterThanOrEqual(speed(beatScene(n - 1)));
    const crown = (scene: string) => state(scene).parts?.crown?.y ?? 0;
    const opened = Math.max(...BEATS.map(crown));
    expect(crown(CASESTUDY_SCENES.download)).toBe(CASESTUDY.crownOpen);
    expect(crown(CASESTUDY_SCENES.back)).toBe(CASESTUDY.crownOpen);
    expect(opened).toBeLessThan(CASESTUDY.crownOpen / 2);
    expect(state(CASESTUDY_SCENES.download).glow ?? 0).toBeGreaterThan(Math.max(...BEATS.map((scene) => state(scene).glow ?? 0)));
  });
});

describe("case study rig", () => {
  it("keeps the engine's 27 cubes and moves them on the study's own choreography", () => {
    for (const r of rigs) expect(r.swarm?.count).toBe(UNIT_COUNT);
    const opening = (r: Rig) => JSON.stringify(Array.from({ length: 8 }, (_, n) => unitsAt(r, beatState(n), 0.5)));
    expect(new Set(rigs.slice(1).map(opening)).size).toBe(variants.length);
  });

  it("tints the machine in each study's accent", () => {
    const crystal = rigs.slice(1).map((r) => r.materials.crystal.emissive.getHexString());
    expect(new Set(crystal).size).toBe(variants.length);
    const cubes = rigs.slice(1).map((r) => r.materials.unit.color.getHexString());
    expect(new Set(cubes).size).toBe(variants.length);
  });

  it("reaches every cube", () => {
    for (const r of rigs) {
      r.shadow.geometry.computeBoundingSphere();
      expect(FIELD_RADIUS).toBeLessThanOrEqual((r.shadow.geometry.boundingSphere?.radius ?? 0) * 1.25);
    }
  });

  it("keeps the cubes alive without scrolling", () => {
    expect(rig.unitIdle.sway).toBeGreaterThan(0);
    expect(rig.unitIdle.hover).toBeGreaterThan(0);
    expect(rig.idle.length).toBeGreaterThan(0);
  });

  it("registers one formation per scene the stage contract can emit", () => {
    for (const scene of EMITTED) expect(rig.formations[`casestudy:${scene}`], scene).toBeDefined();
  });
});
