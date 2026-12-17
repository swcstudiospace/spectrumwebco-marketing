import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { Vector3 } from "three";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { must } from "@/lib/must";
import type { Rig } from "@/lib/rigs/kit";
import { rigMeta } from "@/lib/rigs/meta";
import { loadRig } from "@/lib/rigs/registry";
import { stateFor } from "@/lib/rigs/states/index";
import { toolsStates } from "@/lib/rigs/states/tools";
import { BENCH_W, STATIONS } from "@/lib/rigs/tools-layout";

// The kit's shadow texture draws on a canvas; a 2D stub is enough to build rigs.
vi.stubGlobal("document", {
  createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }),
});

// Chapter order on /tools: station, scene key, the label anchor the index page binds to it.
const CHAPTERS = [
  { station: "toolkit", scene: "toolkit", anchor: "toolkit" },
  { station: "core", scene: "core", anchor: "core" },
  { station: "think", scene: "plan", anchor: "spec" },
  { station: "substrate", scene: "stack", anchor: "substrate" },
  { station: "swarm", scene: "agents", anchor: "orchestrator" },
  { station: "sandbox", scene: "sandbox", anchor: "sandbox" },
  { station: "omega", scene: "desk", anchor: "harness" },
  { station: "actions", scene: "gate", anchor: "gate" },
] as const;
const MAX_ORBIT_STEP = 25;

let rig: Rig;

beforeAll(async () => {
  rig = await loadRig("tools");
  rig.root.updateMatrixWorld(true);
});

afterAll(() => {
  rig.dispose();
  vi.unstubAllGlobals();
});

describe("toolbench stations", () => {
  it("counts eight tools and six public repos", () => {
    expect(rigMeta.tools.spec).toEqual(expect.arrayContaining(["8 tools", "6 public repos"]));
  });

  it("lays the stations out left to right in chapter order", () => {
    const xs = CHAPTERS.map((c) => STATIONS[c.station][0]);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
    expect(Math.abs(must(xs[0], "first station"))).toBeLessThan(BENCH_W / 2);
  });

  it("has a scene per tool plus the hero and outro", () => {
    expect(Object.keys(toolsStates).sort()).toEqual(["hero", "outro", ...CHAPTERS.map((c) => c.scene)].sort());
    const hero = stateFor("tools", "hero");
    for (const { scene } of CHAPTERS) expect(stateFor("tools", scene), `${scene} fell back to hero`).not.toBe(hero);
  });

  // A pose on a missing part, a spin without a spinner or a label without an anchor is silently dropped by the spine.
  it("only poses, spins and labels what the rig builds", () => {
    for (const [scene, state] of Object.entries(toolsStates)) {
      for (const part of Object.keys(state.parts ?? {})) expect(rig.parts[part], `${scene} part ${part}`).toBeDefined();
      for (const spinner of Object.keys(state.spin ?? {})) expect(rig.spinners[spinner], `${scene} spinner ${spinner}`).toBeDefined();
      for (const label of state.labels ?? []) expect(rig.anchors[label], `${scene} label ${label}`).toBeDefined();
      expect(rig.formations[state.formation ?? ""], `${scene} formation ${state.formation}`).toBeDefined();
    }
  });

  it("anchors each station's label above that station", () => {
    for (const { station, anchor } of CHAPTERS) {
      const at = must(rig.anchors[anchor], `${anchor} anchor`).getWorldPosition(new Vector3());
      expect(at.x, `${anchor} anchor x`).toBeCloseTo(STATIONS[station][0], 0);
    }
  });

  it("focuses each scene's cubes on its own station", () => {
    for (const { station, scene } of CHAPTERS) {
      const state = stateFor("tools", scene);
      const f = must(rig.formations[state.formation ?? ""], `${scene} formation`);
      let x = 0;
      for (let n = 0; n < UNIT_COUNT; n++) {
        const u = f(n, 0, state);
        for (const v of [u.x, u.y, u.z]) expect(Number.isFinite(v), `${scene} unit ${n}`).toBe(true);
        x += u.x / UNIT_COUNT;
      }
      expect(Math.abs(x - STATIONS[station][0]), `${scene} cubes centre on ${station}`).toBeLessThan(0.6);
    }
  });
});

describe("toolbench camera orbit", () => {
  it("turns steadily from the first station to the last, in small steps", () => {
    const chapters = CHAPTERS.map((c) => ({ scene: c.scene, rot: stateFor("tools", c.scene).cam.rot }));
    for (let i = 1; i < chapters.length; i++) {
      const prev = must(chapters[i - 1], "previous chapter");
      const next = must(chapters[i], "chapter");
      expect(next.rot, `${next.scene} after ${prev.scene}`).toBeLessThan(prev.rot);
      expect(prev.rot - next.rot, `${next.scene} orbit step`).toBeLessThanOrEqual(MAX_ORBIT_STEP);
    }
  });
});
