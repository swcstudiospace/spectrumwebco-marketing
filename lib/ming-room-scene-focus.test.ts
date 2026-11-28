import { describe, expect, it } from "vitest";
import { isCurrentGenuiRequest, validSceneFocus } from "@/components/draft/MingRoom";
import { buildCallScene, type SceneFocus } from "@/lib/call-scene";
import { applyFocus } from "@/lib/call-scene-ai";
import { buildPlanScene } from "@/lib/ming-build-plan-scene";

describe("room scene focus validation", () => {
  it("accepts a server-selected catalogue plan distinct from the scene plan", () => {
    const model = buildPlanScene("video-intake");
    const scene = { ...buildCallScene({ planId: "video-intake" }), sceneModel: model ?? undefined };
    const refined = applyFocus(scene, { plan: "rag-assistant", checklist: 2 });

    expect(refined.focus).toEqual({ plan: "rag-assistant", checklist: 2 });
    expect(validSceneFocus(refined.focus, model)).toBe(true);
    expect(validSceneFocus({ plan: "rag-assistant" }, null)).toBe(true);
  });

  it("rejects unknown plans and keeps model-specific selections constrained", () => {
    const model = buildPlanScene("video-intake");
    const other = buildPlanScene("rag-assistant");
    expect(model).not.toBeNull();
    expect(other).not.toBeNull();
    expect(validSceneFocus({ plan: "not-a-plan" }, model)).toBe(false);
    expect(validSceneFocus({ plan: "__proto__" }, model)).toBe(false);
    expect(validSceneFocus({ plan: "rag-assistant", nodes: ["invented"] }, model)).toBe(false);
    expect(validSceneFocus({ plan: "rag-assistant", pattern: "invented" }, model)).toBe(false);
    expect(validSceneFocus({ plan: 42 } as unknown as SceneFocus, model)).toBe(false);
    expect(validSceneFocus({ plan: "rag-assistant", extra: true } as SceneFocus, model)).toBe(false);
    expect(validSceneFocus({ plan: "rag-assistant", nodes: [other!.nodes[0]!.id] }, model)).toBe(false);
  });

  it("only surfaces a genui error for the fresh current request", () => {
    expect(isCurrentGenuiRequest({ aborted: false, joined: true, mine: 3, current: 3 })).toBe(true);
    expect(isCurrentGenuiRequest({ aborted: false, joined: true, mine: 2, current: 3 })).toBe(false);
    expect(isCurrentGenuiRequest({ aborted: false, joined: false, mine: 3, current: 3 })).toBe(false);
    expect(isCurrentGenuiRequest({ aborted: true, joined: true, mine: 3, current: 3 })).toBe(false);
  });
});
