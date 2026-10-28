import "animejs/adapters/three";
import type * as AnimeJs from "animejs";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Rig } from "@/lib/rigs/kit";
import { loadRig } from "@/lib/rigs/registry";
import type { RigName } from "@/lib/rigs/types";

type Handle = { cancelled: boolean; paused: boolean };

const started = vi.hoisted(() => [] as Handle[]);

// Records every animation the rigs start so the test can observe which ones dispose() stopped.
vi.mock("animejs", async (importOriginal) => {
  const real = await importOriginal<typeof AnimeJs>();
  return {
    ...real,
    animate: (...args: Parameters<typeof real.animate>) => {
      const animation = real.animate(...args);
      started.push(animation);
      return animation;
    },
  };
});

// The kit's shadow texture draws on a canvas; a 2D stub is enough to build rigs.
vi.stubGlobal("document", {
  createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }),
});

// Rigs with endless idle motion, including the ripple helper shared through the kit.
const LOOPING: RigName[] = ["casestudy", "realm"];

afterEach(() => {
  started.length = 0;
});

async function mounted(name: RigName): Promise<{ rig: Rig; freed: () => number }> {
  const rig = await loadRig(name);
  let freed = 0;
  rig.swarm?.addEventListener("dispose", () => freed++);
  rig.idle.forEach((start) => start());
  return { rig, freed: () => freed };
}

describe.each(LOOPING)("%s rig dispose", (name) => {
  it("cancels every idle loop it started, so none keep ticking against freed objects", async () => {
    const { rig } = await mounted(name);
    expect(started.length).toBeGreaterThan(0);
    expect(started.every((a) => !a.cancelled)).toBe(true);

    rig.dispose();

    expect(started.filter((a) => !a.cancelled)).toEqual([]);
    expect(started.every((a) => a.paused)).toBe(true);
  });

  it("frees the instanced swarm buffers", async () => {
    const { rig, freed } = await mounted(name);
    expect(rig.swarm).not.toBeNull();

    rig.dispose();

    expect(freed()).toBe(1);
  });

  it("tolerates being disposed twice", async () => {
    const { rig } = await mounted(name);

    rig.dispose();

    expect(() => rig.dispose()).not.toThrow();
  });
});
