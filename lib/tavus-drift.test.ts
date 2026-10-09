import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { diffPal, fingerprint, hasDrift, type PalExpectation, type PalLive } from "./tavus-drift";

const expected: PalExpectation = {
  palName: "Ming Chen - Spectrum Web Co Solutions Architect",
  systemPrompt: "## Identity & Role\nYou are Ming.",
  greeting: "Hi, great to meet you.",
  disclosureType: "always",
  verbalDisclosure: "Just so you know, I'm Ming, not a person.",
  visualDisclosure: "You're speaking with Ming. This call is transcribed.",
  defaultFaceId: "r2821874203e",
  documentTag: "swc-aimee",
  conferencing: { username: "spectrumweb-aimee-2", allowlist: ["hello@spectrumwebco.com.au"] },
  layers: {
    llm: { model: "tavus-gemma-4", speculative_inference: true, extra_body: { temperature: 0.6 } },
    knowledge_base: { rag_n_chunks: 6, rag_score_threshold: 0.6 },
  },
  objectiveNames: ["confirm_time", "identify_need", "recap"],
  guardrailNames: ["no_pricing_or_commitments", "architecture_is_draft"],
  detachedSkills: ["memory", "internet_search", "magic_canvas"],
  presentation: true,
};

const live = (): PalLive => ({
  pal: {
    pal_id: "p123",
    pal_name: expected.palName,
    system_prompt: expected.systemPrompt,
    greeting: expected.greeting,
    disclosure_type: "always",
    verbal_disclosure: expected.verbalDisclosure,
    visual_disclosure: expected.visualDisclosure,
    default_face_id: "r2821874203e",
    document_tags: ["swc-aimee"],
    objectives_id: "o456",
    guardrail_ids: ["g1", "g2"],
    layers: {
      conferencing: { username: "spectrumweb-aimee-2", allowlist: ["hello@spectrumwebco.com.au"] },
      llm: { model: "tavus-gemma-4", speculative_inference: true, extra_body: { temperature: 0.6, top_p: 1 }, max_tokens: 512 },
      knowledge_base: { rag_n_chunks: 6, rag_score_threshold: 0.6, rag_strategy: "speed" },
    },
    skills: { presentation: { attached_at: "2026-10-08" } },
  },
  objectiveNames: ["confirm_time", "identify_need", "recap"],
  guardrailNames: ["no_pricing_or_commitments", "architecture_is_draft"],
});

const FIELDS = [
  "pal_name",
  "system_prompt",
  "greeting",
  "disclosure_type",
  "verbal_disclosure",
  "visual_disclosure",
  "default_face_id",
  "document_tags",
  "conferencing.username",
  "conferencing.allowlist",
  "layers.llm",
  "layers.knowledge_base",
  "objectives_id",
  "objectives",
  "guardrails",
  "skills.detached",
  "skills.presentation",
];

describe("diffPal", () => {
  it("reports every field ok when the live PAL matches", () => {
    const rows = diffPal(expected, live());
    expect(rows.map((row) => row.field)).toEqual(FIELDS);
    expect(rows.every((row) => row.status === "ok")).toBe(true);
    expect(hasDrift(rows)).toBe(false);
  });

  it("reports drift rows with expected and live text", () => {
    const current = live();
    current.pal.pal_name = "Ming Chen - Spectrum Web Co Voice Architect";
    current.pal.greeting = "Hello there.";
    const rows = diffPal(expected, current);
    const drift = rows.filter((row) => row.status === "drift");
    expect(drift).toEqual([
      { field: "pal_name", status: "drift", expected: expected.palName, live: "Ming Chen - Spectrum Web Co Voice Architect" },
      { field: "greeting", status: "drift", expected: expected.greeting, live: "Hello there." },
    ]);
    expect(hasDrift(rows)).toBe(true);
  });

  it("marks a missing live field unknown, never drift", () => {
    const current = live();
    delete current.pal.verbal_disclosure;
    delete current.pal.objectives_id;
    delete current.pal.skills;
    const rows = diffPal(expected, { ...current, objectiveNames: null, guardrailNames: null });
    const unknown = rows.filter((row) => row.status === "unknown").map((row) => row.field);
    expect(unknown).toEqual(["verbal_disclosure", "objectives_id", "objectives", "guardrails", "skills.detached", "skills.presentation"]);
    expect(rows.find((row) => row.field === "verbal_disclosure")?.live).toBe("not reported by the API");
    expect(hasDrift(rows)).toBe(false);
  });

  it("compares objectives, guardrails and allowlist as sets", () => {
    const current = live();
    current.objectiveNames = ["recap", "confirm_time", "identify_need"];
    current.guardrailNames = ["architecture_is_draft", "no_pricing_or_commitments"];
    const rows = diffPal(expected, current);
    expect(rows.find((row) => row.field === "objectives")?.status).toBe("ok");
    expect(rows.find((row) => row.field === "guardrails")?.status).toBe("ok");
    current.objectiveNames = ["confirm_time", "identify_need"];
    expect(diffPal(expected, current).find((row) => row.field === "objectives")).toMatchObject({
      status: "drift",
      expected: "confirm_time, identify_need, recap",
      live: "confirm_time, identify_need",
    });
  });

  it("flags a reset model or knowledge setting but not a server-side default beside the authored keys", () => {
    const current = live();
    expect(diffPal(expected, current).filter((row) => row.field.startsWith("layers.")).every((row) => row.status === "ok")).toBe(true);
    (current.pal.layers as { llm: Record<string, unknown> }).llm.model = "tavus-llama-3";
    (current.pal.layers as { knowledge_base: Record<string, unknown> }).knowledge_base.rag_score_threshold = 0.3;
    const drift = diffPal(expected, current).filter((row) => row.status === "drift");
    expect(drift).toEqual([
      {
        field: "layers.llm",
        status: "drift",
        expected: 'model="tavus-gemma-4", speculative_inference=true, extra_body={"temperature":0.6}',
        live: 'model="tavus-llama-3", speculative_inference=true, extra_body={"temperature":0.6,"top_p":1}',
      },
      {
        field: "layers.knowledge_base",
        status: "drift",
        expected: "rag_n_chunks=6, rag_score_threshold=0.6",
        live: "rag_n_chunks=6, rag_score_threshold=0.3",
      },
    ]);
    expect(hasDrift(diffPal(expected, current))).toBe(true);
  });

  it("marks a layer or an authored key the API left out unknown, never drift", () => {
    const current = live();
    delete (current.pal.layers as { knowledge_base?: unknown }).knowledge_base;
    delete (current.pal.layers as { llm: Record<string, unknown> }).llm.speculative_inference;
    const rows = diffPal(expected, current);
    expect(rows.find((row) => row.field === "layers.knowledge_base")).toMatchObject({ status: "unknown", live: "not reported by the API" });
    expect(rows.find((row) => row.field === "layers.llm")).toMatchObject({
      status: "unknown",
      live: 'model="tavus-gemma-4", speculative_inference=(missing), extra_body={"temperature":0.6,"top_p":1}',
    });
    expect(hasDrift(rows)).toBe(false);
  });

  it("flags a PAL Maker default skill that is still attached", () => {
    const current = live();
    current.pal.skills = { presentation: {}, memory: { config: {} } };
    const row = diffPal(expected, current).find((item) => item.field === "skills.detached");
    expect(row).toMatchObject({ status: "drift", live: "attached memory" });
    current.pal.skills = ["presentation", { skill_id: "internet_search" }];
    expect(diffPal(expected, current).find((item) => item.field === "skills.detached")?.live).toBe("attached internet_search");
  });

  it("flags a missing presentation skill", () => {
    const current = live();
    current.pal.skills = {};
    const rows = diffPal(expected, current);
    expect(rows.find((row) => row.field === "skills.presentation")).toMatchObject({ status: "drift", expected: "attached", live: "not attached" });
    expect(rows.find((row) => row.field === "skills.detached")?.status).toBe("ok");
    expect(hasDrift(rows)).toBe(true);
  });

  it("shows the system prompt as a fingerprint instead of its text", () => {
    const current = live();
    current.pal.system_prompt = "something else";
    const row = diffPal(expected, current).find((item) => item.field === "system_prompt");
    const hash = createHash("sha256").update(expected.systemPrompt).digest("hex").slice(0, 12);
    expect(row?.status).toBe("drift");
    expect(row?.expected).toBe(`sha256:${hash} (${expected.systemPrompt.length} chars)`);
    expect(row?.live).toMatch(/^sha256:[0-9a-f]{12} \(14 chars\)$/);
    expect(fingerprint("abc")).toMatch(/^sha256:[0-9a-f]{12} \(3 chars\)$/);
  });

  it("reports document_tags drift when the tag is missing and unknown face when TAVUS_FACE_ID is unset", () => {
    const current = live();
    current.pal.document_tags = ["other"];
    const withoutFace = { ...expected, defaultFaceId: undefined };
    const rows = diffPal(withoutFace, current);
    expect(rows.find((row) => row.field === "document_tags")).toMatchObject({ status: "drift", expected: "contains swc-aimee", live: "other" });
    expect(rows.find((row) => row.field === "default_face_id")?.status).toBe("unknown");
  });
});
