import { describe, expect, it, vi } from "vitest";
import { CASESTUDY_MAX_BEATS, CASESTUDY_SCENES, beatScene } from "@/lib/case-study-stage";
import { CASE_STUDY_VARIANTS } from "@/lib/case-study-engine";
import { UNIT_COUNT } from "@/lib/engine/parts";
import { must } from "@/lib/must";
import { buildCasestudyRig } from "@/lib/rigs/casestudy";
import type { Rig } from "@/lib/rigs/kit";
import { stateFor } from "@/lib/rigs/states/index";

// The kit's shadow texture draws on a canvas; a 2D stub is enough to build rigs.
vi.stubGlobal("document", {
  createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }),
});

// One variant per motif: the sweep and the beat sequence differ, and the hand-over depends on both.
const motifs = [...new Map(Object.values(CASE_STUDY_VARIANTS).map((variant) => [variant.motif, variant])).values()];

// Yaw of every cube at one keyframe of a scene. Only yaw is compared: positions hand over between presets whose rest poses
// differ, and the hold's own tween covers that; the turn is what the carried yaw must keep continuous.
function yawsAt(rig: Rig, scene: string, step: number): number[] {
  const state = stateFor("casestudy", scene);
  const formation = must(rig.formations[state.formation ?? ""], `formation for ${scene}`);
  return Array.from({ length: UNIT_COUNT }, (_, n) => formation(n, step, state).rotateY);
}

describe.each(motifs)("the cubes' turn hands over between scenes ($motif)", (variant) => {
  it("carries the hero's turn into the first beat", () => {
    const rig = buildCasestudyRig(variant);
    try {
      const hero = yawsAt(rig, CASESTUDY_SCENES.hero, 1);
      const first = yawsAt(rig, beatScene(0), 0);
      hero.forEach((yaw, n) => expect(yaw, `cube ${n}`).toBeCloseTo(must(first[n], "first beat yaw"), 6));
    } finally {
      rig.dispose();
    }
  });

  // A study renders its own number of beats, so the fixed scenes must pick up the turn of the last one that exists.
  it.each(Array.from({ length: CASESTUDY_MAX_BEATS }, (_, i) => i + 1))("carries the last of %i beats into the first fixed scene", (beats) => {
    const rig = buildCasestudyRig({ ...variant, beats });
    try {
      const last = yawsAt(rig, beatScene(beats - 1), 1);
      const fixed = yawsAt(rig, CASESTUDY_SCENES.faq, 0);
      last.forEach((yaw, n) => expect(yaw, `cube ${n}`).toBeCloseTo(must(fixed[n], "fixed scene yaw"), 6));
    } finally {
      rig.dispose();
    }
  });
});
