import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { tools } from "@/lib/content";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { holdPoints } from "@/lib/motion/spine";
import { must } from "@/lib/must";
import type { Formation, Rig } from "@/lib/rigs/kit";
import { rigMeta } from "@/lib/rigs/meta";
import { loadRig } from "@/lib/rigs/registry";
import { REALM, realmStates } from "@/lib/rigs/states/realm";
import { stateFor } from "@/lib/rigs/states/index";
import type { RigState, Unit } from "@/lib/rigs/types";

// The kit's shadow texture draws on a canvas; a 2D stub is enough to build rigs.
vi.stubGlobal("document", {
  createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }),
});

const ANCHORS = ["realm", "policy", "cells", "contract", "gate"];
// The tool page plays hero, about, one scene `s<k>` per section in order, who, faq, get and next.
const sections = tools.items.find((t) => t.slug === "realm")?.sections ?? [];
const SCENES = ["hero", "about", ...sections.map((_, k) => `s${k}`), "who", "faq", "get", "next"];
const TOP = REALM.deck + REALM.height;
const HALF_GATE = 0.5;

let rig: Rig;

beforeAll(async () => {
  rig = await loadRig("realm");
  rig.root.updateMatrixWorld(true);
});

afterAll(() => {
  rig.dispose();
  vi.unstubAllGlobals();
});

function stepsFor(move: { frames: number; reach: number }): number[] {
  return [0, ...Array.from({ length: move.frames }, (_, i) => ((i + 1) / move.frames) * move.reach)];
}

function unitsAt(f: Formation, step: number, s: RigState): Required<Unit>[] {
  return Array.from({ length: UNIT_COUNT }, (_, n) => {
    const u = f(n, step, s);
    return { ...u, scale: u.scale ?? 1 };
  });
}

function formationOf(s: RigState): Formation {
  const f = s.formation ? rig.formations[s.formation] : undefined;
  if (!f) throw new Error(`${s.name} has no built formation`);
  return f;
}

/** The keyframes the spine plays for each unit through a scene's moving hold, entered from the scene's arrival pose. */
function holdOf(s: RigState): Unit[][] {
  const points = holdPoints(rig, s, unitsAt(formationOf(s), 0, s));
  if (!points) throw new Error(`${s.name} has no hold`);
  return points;
}

/** Whether a point sits inside one of the enclosure's wall slabs, ignoring the gate opening. */
function inWall(x: number, y: number, z: number, gate: boolean): boolean {
  if (y >= TOP || y <= REALM.deck) return false;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const across = x * Math.sin(a) + z * Math.cos(a);
    const along = x * Math.cos(a) - z * Math.sin(a);
    const half = REALM.wall * Math.tan(Math.PI / 8);
    if (Math.abs(across - REALM.wall) > 0.06 || Math.abs(along) > half) continue;
    if (i === 0 && gate && Math.abs(along) < HALF_GATE) continue;
    return true;
  }
  return false;
}

describe("realm rig contract", () => {
  it("is registered with its mode name and a spec", () => {
    expect(rigMeta.realm.title).toBe("Realm Sandbox");
    expect(rigMeta.realm.spec).toHaveLength(4);
    expect(must(realmStates.hero, "hero state").name).toBe("Realm sandbox");
  });

  it.each(ANCHORS)("exposes the %s anchor the page labels bind to", (key) => {
    expect(rig.anchors[key], key).toBeDefined();
  });

  it("gives every page scene its own state instead of the hero fallback", () => {
    const hero = stateFor("realm", "hero");
    for (const scene of SCENES) {
      if (scene !== "hero") expect(stateFor("realm", scene), `${scene} fell back to hero`).not.toBe(hero);
    }
  });

  // Each section's scene must be the one that explains it; the page plays `s<k>` for the k-th section.
  it("plays the scene that explains each section, in the page's order", () => {
    const pairing = [
      ["What it is", "realm:surfaces"],
      ["The guarantee", "realm:held"],
      ["One contract", "realm:keys"],
      ["Status", "realm:sessions"],
    ];
    expect(sections.map((s, k) => [s.eyebrow, stateFor("realm", `s${k}`).formation])).toEqual(pairing);
  });

  it("defines no scene the page never plays", () => {
    expect(Object.keys(realmStates).sort()).toEqual([...SCENES].sort());
  });

  // A pose on a missing part, a spin without a spinner or a label without an anchor is silently dropped by the spine.
  it("only poses, spins and labels what the rig builds", () => {
    for (const [scene, state] of Object.entries(realmStates)) {
      for (const part of Object.keys(state.parts ?? {})) expect(rig.parts[part], `${scene} part ${part}`).toBeDefined();
      for (const spinner of Object.keys(state.spin ?? {})) expect(rig.spinners[spinner], `${scene} spinner ${spinner}`).toBeDefined();
      for (const label of state.labels ?? []) expect(rig.anchors[label], `${scene} label ${label}`).toBeDefined();
      expect(state.formation, `${scene} formation`).toBeDefined();
      expect(rig.formations[state.formation ?? ""], `${scene} formation ${state.formation}`).toBeDefined();
      expect(rig.moving[state.formation ?? ""], `${scene} motion ${state.formation}`).toBeDefined();
    }
  });

  it("keeps the policy ring spinning in every scene", () => {
    for (const [scene, state] of Object.entries(realmStates)) expect(state.spin?.policy, scene).toBeGreaterThan(0);
  });
});

describe("realm formations", () => {
  it("place 27 finite units inside the plinth footprint and below the finial", () => {
    for (const [scene, state] of Object.entries(realmStates)) {
      const f = formationOf(state);
      for (const step of stepsFor(must(rig.moving[state.formation ?? ""], `${scene} motion`))) {
        const units = unitsAt(f, step, state);
        expect(units, scene).toHaveLength(UNIT_COUNT);
        units.forEach((u, n) => {
          const label = `${scene} unit ${n} step ${step.toFixed(3)}`;
          for (const v of [u.x, u.y, u.z, u.rotateX, u.rotateY, u.rotateZ, u.scale]) expect(Number.isFinite(v), label).toBe(true);
          expect(Math.hypot(u.x, u.z), `${label} radius`).toBeLessThanOrEqual(5.4);
          expect(u.y, `${label} height`).toBeGreaterThan(REALM.deck);
          expect(u.y, `${label} height`).toBeLessThan(4.6);
        });
      }
    }
  });

  it("never pass a unit through the enclosure walls, only through the gate", () => {
    for (const [scene, state] of Object.entries(realmStates)) {
      const f = formationOf(state);
      for (const step of stepsFor(must(rig.moving[state.formation ?? ""], `${scene} motion`))) {
        unitsAt(f, step, state).forEach((u, n) => {
          expect(inWall(u.x, u.y, u.z, true), `${scene} unit ${n} step ${step.toFixed(3)} at ${u.x.toFixed(2)},${u.y.toFixed(2)},${u.z.toFixed(2)}`).toBe(false);
        });
      }
    }
  });

  // The spine samples a hold into keyframes, keeps the scale each unit starts it with, and tweens linearly between keyframes.
  it("keep every unit on stage at one steady size through a hold", () => {
    for (const [scene, state] of Object.entries(realmStates)) {
      holdOf(state).forEach((points, n) => {
        for (const p of points) expect(p.scale, `${scene} unit ${n}`).toBeGreaterThanOrEqual(0.5);
        expect(new Set(points.map((p) => p.scale)).size, `${scene} unit ${n} changes size`).toBe(1);
      });
    }
  });

  it("never let a unit leap across the stage between keyframes", () => {
    for (const [scene, state] of Object.entries(realmStates)) {
      holdOf(state).forEach((points, n) => {
        for (let k = 1; k < points.length; k++) {
          const a = must(points[k - 1], "keyframe");
          const b = must(points[k], "keyframe");
          expect(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z), `${scene} unit ${n} keyframe ${k}`).toBeLessThanOrEqual(1.4);
        }
      });
    }
  });

  it("hold the queue outside a closed gate and admit it only through the one open bar", () => {
    const state = must(realmStates.s1, "s1 state");
    const f = formationOf(state);
    for (const step of stepsFor(must(rig.moving[state.formation ?? ""], "s1 motion"))) {
      unitsAt(f, step, state).forEach((u, n) => {
        if (u.z < REALM.wall - 0.05 || u.z > REALM.wall + 0.5) return;
        const lane = Math.abs(u.x) <= (must(REALM.barX[3], "barX[3]") - must(REALM.barX[2], "barX[2]")) * 0.8;
        expect(lane, `unit ${n} at x ${u.x.toFixed(2)} z ${u.z.toFixed(2)} step ${step.toFixed(3)} crossed the closed bars`).toBe(true);
      });
    }
  });
});
