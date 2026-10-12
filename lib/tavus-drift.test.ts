import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { diffPal, fingerprint, hasDrift, type PalExpectation, type PalLive } from "./tavus-drift";

const TOOL_NAMES = [
  "swc_intro_call_recap",
  "swc_lookup_build_plan",
  "swc_capture_beat",
  "swc_readback",
  "swc_confirm_draft",
  "swc_compare_shapes",
  "swc_pace",
  "swc_note_split",
  "swc_prepare_voice_followup",
  "swc_send_resource",
  "swc_followup_preference",
  "swc_screen_observed",
  "swc_recall_hindsight",
];

const expected: PalExpectation = {
  palName: "Ming Chen - Spectrum Web Co Solutions Architect",
  systemPrompt: "## Identity & Role\nYou are Ming.",
  greeting: "Hi, great to meet you.",
  disclosureType: "always",
  verbalDisclosure: "Just so you know, I'm Ming, not a person.",
  visualDisclosure: "You're speaking with Ming. This call is transcribed.",
  defaultFaceId: "r2821874203e",
  documentTag: "swc-ming",
  conferencing: { username: "spectrumweb-ming-2", allowlist: ["hello@spectrumwebco.com.au"] },
  layers: {
    llm: { model: "tavus-gemma-4", speculative_inference: true, extra_body: { temperature: 0.6 } },
    knowledge_base: { rag_n_chunks: 6, rag_score_threshold: 0.6 },
  },
  objectiveNames: ["confirm_time", "identify_need", "recap"],
  guardrailNames: ["no_pricing_or_commitments", "architecture_is_draft"],
  toolNames: TOOL_NAMES,
  attachedSkills: ["presentation", "magic_canvas", "internet_search", "memory"],
  dictionaryName: "Spectrum Web Co terms",
  readyDocumentCount: 35,
  mcpConnectors: [],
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
    document_tags: ["swc-ming"],
    objectives_id: "o456",
    guardrail_ids: ["g1", "g2"],
    layers: {
      conferencing: { username: "spectrumweb-ming-2", allowlist: ["hello@spectrumwebco.com.au"] },
      llm: { model: "tavus-gemma-4", speculative_inference: true, extra_body: { temperature: 0.6, top_p: 1 }, max_tokens: 512 },
      knowledge_base: { rag_n_chunks: 6, rag_score_threshold: 0.6, rag_strategy: "speed" },
    },
    skills: { presentation: { attached_at: "2026-10-08" } },
  },
  objectiveNames: ["confirm_time", "identify_need", "recap"],
  guardrailNames: ["no_pricing_or_commitments", "architecture_is_draft"],
  liveToolNames: [...TOOL_NAMES],
  liveAttachedSkills: ["presentation", "magic_canvas", "internet_search", "memory"],
  liveDictionaryName: "Spectrum Web Co terms",
  readyDocumentCount: 35,
  liveMcpConnectors: [],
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
  "tools",
  "skills.attached",
  "tts.pronunciation_dictionary",
  "documents",
  "layers.mcp.connectors",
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
    const rows = diffPal(expected, {
      ...current,
      objectiveNames: null,
      guardrailNames: null,
      liveToolNames: null,
      liveAttachedSkills: null,
      liveDictionaryName: null,
      readyDocumentCount: null,
      liveMcpConnectors: null,
    });
    const unknown = rows.filter((row) => row.status === "unknown").map((row) => row.field);
    expect(unknown).toEqual([
      "verbal_disclosure",
      "objectives_id",
      "objectives",
      "guardrails",
      "tools",
      "skills.attached",
      "tts.pronunciation_dictionary",
      "documents",
      "layers.mcp.connectors",
    ]);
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
    // Test-only: the fixture layers are known plain objects.
    const layers = current.pal.layers as Record<string, Record<string, unknown>>;
    expect(diffPal(expected, current).filter((row) => row.field.startsWith("layers.")).every((row) => row.status === "ok")).toBe(true);
    layers.llm.model = "tavus-llama-3";
    layers.knowledge_base.rag_score_threshold = 0.3;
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
    // Test-only: the fixture layers are known plain objects.
    const layers = current.pal.layers as Record<string, Record<string, unknown>>;
    delete layers.knowledge_base;
    delete layers.llm.speculative_inference;
    const rows = diffPal(expected, current);
    expect(rows.find((row) => row.field === "layers.knowledge_base")).toMatchObject({ status: "unknown", live: "not reported by the API" });
    expect(rows.find((row) => row.field === "layers.llm")).toMatchObject({
      status: "unknown",
      live: 'model="tavus-gemma-4", speculative_inference=(missing), extra_body={"temperature":0.6,"top_p":1}',
    });
    expect(hasDrift(rows)).toBe(false);
  });

  it("flags a missing tool and an extra tool", () => {
    const current = live();
    current.liveToolNames = TOOL_NAMES.filter((name) => name !== "swc_screen_observed");
    const missing = diffPal(expected, current).find((item) => item.field === "tools");
    expect(missing?.status).toBe("drift");
    expect(missing?.live).not.toContain("swc_screen_observed");
    current.liveToolNames = [...TOOL_NAMES, "swc_extra"];
    const extra = diffPal(expected, current).find((item) => item.field === "tools");
    expect(extra).toMatchObject({ status: "drift" });
    expect(extra?.live).toContain("swc_extra");
    expect(hasDrift(diffPal(expected, current))).toBe(true);
  });

  it("reports tools unknown when the tools call failed", () => {
    const rows = diffPal(expected, { ...live(), liveToolNames: null });
    expect(rows.find((row) => row.field === "tools")).toMatchObject({ status: "unknown", live: "not reported by the API" });
    expect(hasDrift(rows)).toBe(false);
  });

  it("flags a missing or extra attached skill", () => {
    const current = live();
    current.liveAttachedSkills = ["presentation", "internet_search", "memory"];
    const missing = diffPal(expected, current).find((item) => item.field === "skills.attached");
    expect(missing).toMatchObject({ status: "drift", live: "internet_search, memory, presentation" });
    current.liveAttachedSkills = ["presentation", "magic_canvas", "internet_search", "memory", "custom_skill"];
    expect(diffPal(expected, current).find((item) => item.field === "skills.attached")).toMatchObject({ status: "drift" });
    expect(hasDrift(diffPal(expected, current))).toBe(true);
  });

  it("reports skills.attached unknown when neither the PAL nor the skills call reported them", () => {
    const rows = diffPal(expected, { ...live(), liveAttachedSkills: null });
    expect(rows.find((row) => row.field === "skills.attached")).toMatchObject({ status: "unknown", live: "not reported by the API" });
    expect(hasDrift(rows)).toBe(false);
  });

  it("flags a dictionary pointing at another name", () => {
    const rows = diffPal(expected, { ...live(), liveDictionaryName: "Other terms" });
    expect(rows.find((row) => row.field === "tts.pronunciation_dictionary")).toMatchObject({
      status: "drift",
      expected: "Spectrum Web Co terms",
      live: "Other terms",
    });
    expect(hasDrift(rows)).toBe(true);
  });

  it("reports the dictionary unknown when the PAL has none or it could not be read", () => {
    const rows = diffPal(expected, { ...live(), liveDictionaryName: null });
    expect(rows.find((row) => row.field === "tts.pronunciation_dictionary")).toMatchObject({
      status: "unknown",
      expected: "Spectrum Web Co terms",
      live: "not reported by the API",
    });
    expect(hasDrift(rows)).toBe(false);
  });

  it("flags a document count below the expected ready corpus", () => {
    const rows = diffPal(expected, { ...live(), readyDocumentCount: 25 });
    expect(rows.find((row) => row.field === "documents")).toMatchObject({ status: "drift", expected: "35 ready", live: "25 ready" });
    expect(hasDrift(rows)).toBe(true);
  });

  it("reports documents unknown when the document list could not be read", () => {
    const rows = diffPal(expected, { ...live(), readyDocumentCount: null });
    expect(rows.find((row) => row.field === "documents")).toMatchObject({ status: "unknown", expected: "35 ready" });
    expect(hasDrift(rows)).toBe(false);
  });

  it("flags connector drift only when the sets differ", () => {
    const withConnector: PalExpectation = { ...expected, mcpConnectors: ["c8-test"] };
    expect(diffPal(withConnector, live()).find((row) => row.field === "layers.mcp.connectors")).toMatchObject({
      status: "drift",
      expected: "c8-test",
      live: "(none)",
    });
    const current = live();
    current.liveMcpConnectors = ["c8-test"];
    expect(diffPal(withConnector, current).find((row) => row.field === "layers.mcp.connectors")).toMatchObject({ status: "ok" });
    expect(diffPal(expected, { ...live(), liveMcpConnectors: null }).find((row) => row.field === "layers.mcp.connectors")).toMatchObject({
      status: "unknown",
    });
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

  it("expects no conferencing identity when the profile opts out", () => {
    const without = diffPal({ ...expected, conferencing: null }, live());
    expect(without.find((row) => row.field === "conferencing.username")).toMatchObject({
      status: "drift",
      expected: "(none)",
      live: "spectrumweb-ming-2",
    });
    const bare = live();
    delete (bare.pal.layers as { conferencing?: unknown }).conferencing;
    const absent = diffPal({ ...expected, conferencing: null }, bare);
    expect(absent.find((row) => row.field === "conferencing.username")).toMatchObject({ status: "ok", expected: "(none)", live: "(none)" });
    expect(absent.find((row) => row.field === "conferencing.allowlist")).toMatchObject({ status: "ok", live: "(none)" });
    expect(hasDrift(absent)).toBe(false);
  });

  it("reports document_tags drift when the tag is missing and unknown face when TAVUS_FACE_ID is unset", () => {
    const current = live();
    current.pal.document_tags = ["other"];
    const withoutFace = { ...expected, defaultFaceId: undefined };
    const rows = diffPal(withoutFace, current);
    expect(rows.find((row) => row.field === "document_tags")).toMatchObject({ status: "drift", expected: "contains swc-ming", live: "other" });
    expect(rows.find((row) => row.field === "default_face_id")?.status).toBe("unknown");
  });
});
