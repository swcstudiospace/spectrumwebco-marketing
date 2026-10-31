import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ZodType } from "zod";

vi.mock("ai", () => ({
  generateText: vi.fn(),
  gateway: (id: string) => id,
  Output: { object: (spec: unknown) => spec },
}));

import { generateText } from "ai";
import { buildCallAgenda } from "./call-agenda";
import { buildCallScene } from "./call-scene";
import { applyFocus, isGatewayAvailable, refineCallScene } from "./call-scene-ai";
import { DISCOVERY_CHECKLIST } from "./discovery-checklist";
import { DISCOVERY_PROMPTS, PROMPT_CHECKLIST_INDEX } from "./discovery-prompts";
import { buildPlanScene } from "./ming-build-plan-scene";

const generate = vi.mocked(generateText);

beforeEach(() => {
  generate.mockReset();
  delete process.env.AI_GATEWAY_API_KEY;
  delete process.env.GENUI_MODEL;
  delete process.env.VERCEL;
});

afterEach(() => {
  delete process.env.AI_GATEWAY_API_KEY;
  delete process.env.GENUI_MODEL;
  delete process.env.VERCEL;
});

describe("refineCallScene", () => {
  it("does not call the model when the gateway key is unset", async () => {
    const scene = buildCallScene();
    expect(await refineCallScene(scene, [{ who: "visitor", text: "We need one recap." }])).toBe(scene);
    expect(generate).not.toHaveBeenCalled();
  });

  it("applies a safe reorder and leaves a banned transcript line out of the prompt", async () => {
    process.env.AI_GATEWAY_API_KEY = "test-key";
    generate.mockResolvedValue({ output: { order: ["questions", "brand"] } } as never);
    const scene = buildCallScene();
    const next = await refineCallScene(scene, [
      { who: "visitor", text: "The price is $500 a week." },
      { who: "visitor", text: "We need one recap." },
    ]);
    expect(next.source).toBe("model");
    expect(next.slides[0]?.kind).toBe("questions");
    const options = generate.mock.calls[0]?.[0];
    const prompt = String(options?.prompt ?? "");
    expect(prompt).toContain("We need one recap.");
    expect(prompt).not.toContain("$500");
    expect(String(options?.instructions ?? "")).not.toContain("We need one recap.");
    // Constrain generated data, not the wording of the model's instructions.
    const { schema } = options?.output as unknown as { schema: ZodType };
    expect(schema.safeParse({ order: ["questions", "brand"] }).success).toBe(true);
    expect(schema.safeParse({ order: ["invented-slide"] }).success).toBe(false);
    expect(schema.parse({ order: ["questions"], liveQuestion: 3 })).toEqual({ order: ["questions"] });
  });

  it("keeps the catalogue scene when the model fails or changes nothing", async () => {
    process.env.AI_GATEWAY_API_KEY = "test-key";
    const scene = buildCallScene();
    generate.mockRejectedValueOnce(new Error("down"));
    expect(await refineCallScene(scene, [])).toBe(scene);
    generate.mockResolvedValueOnce({ output: { order: ["brand", "questions"] } } as never);
    expect(await refineCallScene(scene, [])).toBe(scene);
  });
  it("drops a stray liveQuestion and keeps deck and agenda agreement on the refined path", async () => {
    process.env.AI_GATEWAY_API_KEY = "test-key";
    const beats = { goal: "One recap lands with me", constraints: "Only the studio crew may use it" };
    const scene = buildCallScene({ planId: "video-intake", beats });
    const catalogue = scene.slides.find((slide) => slide.kind === "questions");
    const expected = catalogue && catalogue.kind === "questions" ? catalogue.live : null;
    // A stale model reply may still carry a liveQuestion index alongside a
    // different order: the order applies, the index is dropped unread.
    generate.mockResolvedValue({ output: { order: ["questions", "brand"], liveQuestion: 3 } } as never);
    const next = await refineCallScene(scene, [{ who: "visitor", text: "We need one recap." }]);
    expect(next.source).toBe("model");
    expect(next.slides[0]?.kind).toBe("questions");
    const questions = next.slides.find((slide) => slide.kind === "questions");
    const live = questions && questions.kind === "questions" ? questions.live : null;
    expect(live).toBe(expected);
    // Refined-path agreement: the deck live line and the agenda next resolve
    // to the same checklist index (mirrors lib/next-question-agreement.test.ts).
    const agenda = buildCallAgenda({ draft: beats, endsAt: null, now: Date.now() });
    const agendaIndex = agenda?.next === null ? null : DISCOVERY_CHECKLIST.findIndex((item) => item.question === agenda?.next);
    const promptIndex = live === null ? -1 : DISCOVERY_PROMPTS.findIndex((prompt) => prompt === live);
    expect(promptIndex).toBeGreaterThanOrEqual(0);
    expect(PROMPT_CHECKLIST_INDEX[promptIndex] ?? null).toBe(agendaIndex ?? 7);
  });
});

describe("isGatewayAvailable", () => {
  it("is false when neither the key nor VERCEL is set", () => {
    expect(isGatewayAvailable()).toBe(false);
  });

  it("is true with a gateway key", () => {
    process.env.AI_GATEWAY_API_KEY = "test-key";
    expect(isGatewayAvailable()).toBe(true);
  });

  it("is true on Vercel with no key", () => {
    process.env.VERCEL = "1";
    expect(isGatewayAvailable()).toBe(true);
  });

  it("is false with a whitespace-only key and no VERCEL", () => {
    process.env.AI_GATEWAY_API_KEY = "   ";
    expect(isGatewayAvailable()).toBe(false);
  });

  it("is false when VERCEL is any value but the exact string 1", () => {
    process.env.VERCEL = "true";
    expect(isGatewayAvailable()).toBe(false);
  });
});

describe("refineCallScene gateway gating", () => {
  it("returns the identical catalogue scene with no model call when neither is set", async () => {
    const scene = buildCallScene();
    expect(await refineCallScene(scene, [{ who: "visitor", text: "We need one recap." }])).toBe(scene);
    expect(generate).not.toHaveBeenCalled();
  });

  it("attempts the model on Vercel with no key", async () => {
    process.env.VERCEL = "1";
    generate.mockResolvedValue({ output: { order: ["questions", "brand"] } } as never);
    const scene = buildCallScene();
    const next = await refineCallScene(scene, [{ who: "visitor", text: "We need one recap." }]);
    expect(generate).toHaveBeenCalledTimes(1);
    expect(next.source).toBe("model");
  });
});

describe("applyFocus", () => {
  it("ignores a missing or non-object focus", async () => {
    const scene = buildCallScene();
    expect(applyFocus(scene, null)).toBe(scene);
    expect(applyFocus(scene, "video-intake")).toBe(scene);
    expect(applyFocus(scene, {})).toBe(scene);
  });

  it("carries a validated focus selection from allowlisted ids", async () => {
    process.env.AI_GATEWAY_API_KEY = "test-key";
    const scene = buildCallScene({ planId: "video-intake" });
    const model = buildPlanScene("video-intake", { goal: "One recap lands" });
    expect(model).not.toBeNull();
    const nodeId = model?.nodes[0]?.id;
    const pattern = model?.patterns[0];
    expect(nodeId).toBeTruthy();
    expect(pattern).toBeTruthy();
    if (model && nodeId && pattern) scene.sceneModel = model;
    generate.mockResolvedValue({
      output: {
        order: [],
        focus: { plan: "video-intake", pattern, alternative: "a", nodes: [nodeId], checklist: 2, chapter: "how-we-build" },
      },
    } as never);
    const secret = "visitor-only phrase about the recap inbox";
    const next = await refineCallScene(scene, [{ who: "visitor", text: secret }]);
    expect(next.source).toBe("model");
    expect(next.focus).toEqual({ plan: "video-intake", pattern, alternative: "a", nodes: [nodeId], checklist: 2, chapter: "how-we-build" });
    expect(JSON.stringify(next)).not.toContain(secret);
    const options = generate.mock.calls[0]?.[0];
    expect(String(options?.instructions ?? "")).not.toContain(secret);
    const { schema } = options?.output as unknown as { schema: ZodType };
    const focus = { plan: "video-intake", pattern, nodes: [nodeId] };
    expect(schema.safeParse({ order: [], focus }).success).toBe(true);
    expect(schema.safeParse({ order: [], focus: { ...focus, pattern: "invented-pattern" } }).success).toBe(false);
    expect(schema.safeParse({ order: [], focus: { ...focus, nodes: ["invented-node"] } }).success).toBe(false);
  });

  it("drops unknown focus ids while the rest still applies", async () => {
    process.env.AI_GATEWAY_API_KEY = "test-key";
    const scene = buildCallScene({ planId: "video-intake" });
    const model = buildPlanScene("video-intake");
    const nodeId = model?.nodes[0]?.id;
    expect(nodeId).toBeTruthy();
    if (model) scene.sceneModel = model;
    generate.mockResolvedValue({
      output: {
        order: [],
        focus: { plan: "not-a-plan", pattern: "Not a pattern", alternative: "c", nodes: ["nope-n9", nodeId], checklist: 99, chapter: "nope" },
      },
    } as never);
    const next = await refineCallScene(scene, []);
    expect(next.source).toBe("model");
    expect(next.focus).toEqual({ nodes: [nodeId] });
  });

  it("drops pattern and node picks without a scene-model scene", async () => {
    process.env.AI_GATEWAY_API_KEY = "test-key";
    const scene = buildCallScene({ planId: "video-intake" });
    generate.mockResolvedValue({
      output: {
        order: [],
        focus: { plan: "rag-assistant", pattern: "Split store", nodes: ["rag-assistant-n0"], checklist: 0, chapter: "rag-assistant" },
      },
    } as never);
    const next = await refineCallScene(scene, []);
    expect(next.focus).toEqual({ plan: "rag-assistant", checklist: 0, chapter: "rag-assistant" });
  });

  it("falls back to the catalogue scene on timeout", async () => {
    process.env.AI_GATEWAY_API_KEY = "test-key";
    vi.useFakeTimers();
    try {
      const { promise } = Promise.withResolvers<never>();
      generate.mockReturnValueOnce(promise as never);
      const scene = buildCallScene({ planId: "video-intake" });
      const pending = refineCallScene(scene, []);
      await vi.advanceTimersByTimeAsync(4000);
      expect(await pending).toBe(scene);
    } finally {
      vi.useRealTimers();
    }
  });
});
