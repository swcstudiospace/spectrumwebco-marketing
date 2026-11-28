import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { must } from "@/lib/must";
import { diffPal, fingerprint, hasDrift, hasIncomplete, type PalExpectation, type PalLive } from "./tavus-drift";

// Authored tool shapes mirror scripts/tavus-pal.mjs (delivery.api with url,
// method, header auth and body_template; parameters with properties and
// required). Only the documented response fields enter the comparison.
type FixtureTool = {
  tool_id?: string;
  name: string;
  created_at?: string;
  parameters?: { properties?: Record<string, unknown>; required?: string[] };
  delivery?: {
    api?: { url?: string; method?: string; auth?: { name?: string; location?: string }; body_template?: Record<string, unknown> };
  };
};

const toolBodies = (): FixtureTool[] => [
  {
    name: "swc_intro_call_recap",
    parameters: {
      properties: {
        summary: { type: "string", description: "What they want." },
        constraints: { type: "string", description: "Constraints they named." },
      },
      required: ["summary", "constraints"],
    },
    delivery: {
      api: {
        url: "https://example.test/api/tavus/webhook",
        method: "POST",
        auth: { name: "x-site-key", location: "header" },
        body_template: {
          conversation_id: "{tavus_conversation_id}",
          event_type: "application.recap_ready",
          properties: { summary: "{summary}" },
        },
      },
    },
  },
  {
    name: "swc_lookup_build_plan",
    parameters: {
      properties: { plan: { type: "string", enum: ["video-intake", "rag-assistant"] } },
      required: ["plan"],
    },
    delivery: {
      api: {
        url: "https://example.test/api/tavus/tools/build-plan",
        method: "POST",
        auth: { name: "x-site-key", location: "header" },
        body_template: { conversation_id: "{tavus_conversation_id}", plan: "{plan}" },
      },
    },
  },
];

const expected: PalExpectation = {
  palName: "Ming Chen - Spectrum Web Co Solutions Architect",
  systemPrompt: "## Identity & Role\nYou are Ming.",
  greeting: "Hi, great to meet you.",
  disclosureType: "always",
  verbalDisclosure: "Just so you know, I'm Ming, not a person.",
  visualDisclosure: "You're speaking with Ming. This call is transcribed.",
  defaultFaceId: "r-face-fixture",
  chapterDocuments: "how-we-build=d123,video-intake=d456",
  documentTag: "swc-ming",
  layers: {
    llm: { model: "tavus-gemma-4", speculative_inference: true, extra_body: { temperature: 0.6 } },
    knowledge_base: { rag_n_chunks: 6, rag_score_threshold: 0.6 },
  },
  objectiveNames: ["confirm_time", "identify_need", "recap"],
  guardrailNames: ["no_pricing_or_commitments", "architecture_is_draft"],
  tools: toolBodies(),
  attachedSkills: ["presentation", "magic_canvas", "internet_search", "memory"],
  dictionaryName: "Spectrum Web Co terms",
  documentNames: ["00-ming-brief", "01-what-we-build", "how-we-build"],
  mcpConnectors: [],
};

// Extra server fields (tool_id, created_at, ...) must never count as drift.
// The intersection keeps the fixture tool shape visible so the helpers below
// can mutate deliveries and parameters with no assertions.
const live = (): PalLive & { liveTools: FixtureTool[] } => ({
  pal: {
    pal_id: "p123",
    pal_name: expected.palName,
    system_prompt: expected.systemPrompt,
    greeting: expected.greeting,
    disclosure_type: "always",
    verbal_disclosure: expected.verbalDisclosure,
    visual_disclosure: expected.visualDisclosure,
    default_face_id: "r-face-fixture",
    document_tags: ["swc-ming"],
    objectives_id: "o456",
    guardrail_ids: ["g1", "g2"],
    layers: {
      llm: { model: "tavus-gemma-4", speculative_inference: true, extra_body: { temperature: 0.6, top_p: 1 }, max_tokens: 512 },
      knowledge_base: { rag_n_chunks: 6, rag_score_threshold: 0.6, rag_strategy: "speed" },
    },
    skills: { presentation: { attached_at: "2026-10-08" } },
  },
  objectiveNames: ["confirm_time", "identify_need", "recap"],
  guardrailNames: ["no_pricing_or_commitments", "architecture_is_draft"],
  liveTools: toolBodies().map((tool) => ({ ...tool, tool_id: `t-${tool.name}`, created_at: "2026-10-01T00:00:00Z" })),
  liveAttachedSkills: ["presentation", "magic_canvas", "internet_search", "memory"],
  liveDictionaryName: "Spectrum Web Co terms",
  liveReadyDocumentNames: ["00-ming-brief", "01-what-we-build", "how-we-build"],
  liveChapterDocuments: { d123: "how-we-build", d456: "video-intake" },
  liveMcpConnectors: [],
});

const RECAP = "swc_intro_call_recap";
const LOOKUP = "swc_lookup_build_plan";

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
  `tools.${RECAP}.url`,
  `tools.${RECAP}.method`,
  `tools.${RECAP}.auth`,
  `tools.${RECAP}.parameters`,
  `tools.${RECAP}.required`,
  `tools.${RECAP}.types`,
  `tools.${LOOKUP}.url`,
  `tools.${LOOKUP}.method`,
  `tools.${LOOKUP}.auth`,
  `tools.${LOOKUP}.parameters`,
  `tools.${LOOKUP}.required`,
  `tools.${LOOKUP}.types`,
  "skills.attached",
  "tts.pronunciation_dictionary",
  "documents",
  "chapter_documents",
  "layers.mcp.connectors",
  "layers.mcp.connector_tools",
];

const recapApi = (current: { liveTools: FixtureTool[] | null }) => {
  const recap = current.liveTools?.find((tool) => tool.name === RECAP);
  if (!recap?.delivery?.api) throw new Error("recap tool missing");
  return recap.delivery.api;
};

const recapParameters = (current: { liveTools: FixtureTool[] | null }) => {
  const recap = current.liveTools?.find((tool) => tool.name === RECAP);
  if (!recap?.parameters) throw new Error("recap parameters missing");
  return recap.parameters;
};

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
      liveTools: null,
      liveAttachedSkills: null,
      liveDictionaryName: null,
      liveReadyDocumentNames: null,
      liveChapterDocuments: null,
      liveMcpConnectors: null,
    });
    const unknown = rows.filter((row) => row.status === "unknown").map((row) => row.field);
    expect(unknown).toEqual([
      "verbal_disclosure",
      "objectives_id",
      "objectives",
      "guardrails",
      "tools",
      `tools.${RECAP}.url`,
      `tools.${RECAP}.method`,
      `tools.${RECAP}.auth`,
      `tools.${RECAP}.parameters`,
      `tools.${RECAP}.required`,
      `tools.${RECAP}.types`,
      `tools.${LOOKUP}.url`,
      `tools.${LOOKUP}.method`,
      `tools.${LOOKUP}.auth`,
      `tools.${LOOKUP}.parameters`,
      `tools.${LOOKUP}.required`,
      `tools.${LOOKUP}.types`,
      "skills.attached",
      "tts.pronunciation_dictionary",
      "documents",
      "chapter_documents",
      "layers.mcp.connectors",
    ]);
    expect(rows.find((row) => row.field === "verbal_disclosure")?.live).toBe("not reported by the API");
    expect(hasDrift(rows)).toBe(false);
  });

  it("compares objectives and guardrails as sets", () => {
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
    must(layers.llm, "llm layer").model = "tavus-llama-3";
    must(layers.knowledge_base, "knowledge_base layer").rag_score_threshold = 0.3;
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
    delete must(layers.llm, "llm layer").speculative_inference;
    const rows = diffPal(expected, current);
    expect(rows.find((row) => row.field === "layers.knowledge_base")).toMatchObject({ status: "unknown", live: "not reported by the API" });
    expect(rows.find((row) => row.field === "layers.llm")).toMatchObject({
      status: "unknown",
      live: 'model="tavus-gemma-4", speculative_inference=(missing), extra_body={"temperature":0.6,"top_p":1}',
    });
    expect(hasDrift(rows)).toBe(false);
  });

  it("flags a missing tool and an extra tool", () => {
    // Plain PalLive: this test reassigns liveTools and never needs the narrowed helpers.
    const current: PalLive = live();
    current.liveTools = (current.liveTools ?? []).filter((tool) => tool.name !== LOOKUP);
    const missing = diffPal(expected, current).find((item) => item.field === "tools");
    expect(missing?.status).toBe("drift");
    expect(missing?.live).not.toContain(LOOKUP);
    current.liveTools = [...(current.liveTools ?? []), { name: "swc_extra" }];
    const extra = diffPal(expected, current).find((item) => item.field === "tools");
    expect(extra).toMatchObject({ status: "drift" });
    expect(extra?.live).toContain("swc_extra");
    expect(hasDrift(diffPal(expected, current))).toBe(true);
  });

  it("reports tools unknown when the tools call failed", () => {
    const rows = diffPal(expected, { ...live(), liveTools: null });
    expect(rows.find((row) => row.field === "tools")).toMatchObject({ status: "unknown", live: "not reported by the API" });
    expect(hasDrift(rows)).toBe(false);
  });

  it("flags a wrong delivery URL but not a trailing slash", () => {
    const current = live();
    expect(diffPal(expected, current).find((row) => row.field === `tools.${RECAP}.url`)?.status).toBe("ok");
    recapApi(current).url = "https://example.test/api/tavus/other";
    const drift = diffPal(expected, current).find((row) => row.field === `tools.${RECAP}.url`);
    expect(drift).toMatchObject({
      status: "drift",
      expected: "https://example.test/api/tavus/webhook",
      live: "https://example.test/api/tavus/other",
    });
    expect(hasDrift(diffPal(expected, current))).toBe(true);
    recapApi(current).url = "https://example.test/api/tavus/webhook/";
    expect(diffPal(expected, current).find((row) => row.field === `tools.${RECAP}.url`)).toMatchObject({ status: "ok" });
  });

  it("flags a wrong auth header and reports a missing auth unknown", () => {
    const current = live();
    const api = recapApi(current);
    if (!api.auth) throw new Error("recap auth missing");
    api.auth.name = "x-other-key";
    expect(diffPal(expected, current).find((row) => row.field === `tools.${RECAP}.auth`)).toMatchObject({
      status: "drift",
      expected: "x-site-key (header)",
      live: "x-other-key (header)",
    });
    expect(hasDrift(diffPal(expected, current))).toBe(true);
    delete api.auth;
    const rows = diffPal(expected, current);
    expect(rows.find((row) => row.field === `tools.${RECAP}.auth`)).toMatchObject({ status: "unknown" });
    expect(hasDrift(rows)).toBe(false);
  });

  it("flags missing and extra parameter names but not template text", () => {
    const current = live();
    const parameters = recapParameters(current);
    if (!parameters.properties) throw new Error("recap properties missing");
    delete parameters.properties.constraints;
    expect(diffPal(expected, current).find((row) => row.field === `tools.${RECAP}.parameters`)).toMatchObject({ status: "drift" });
    parameters.properties.extra = { type: "string" };
    expect(diffPal(expected, current).find((row) => row.field === `tools.${RECAP}.parameters`)).toMatchObject({ status: "drift" });
    expect(hasDrift(diffPal(expected, current))).toBe(true);
    parameters.properties = {
      summary: { type: "string", description: "Reworded but the same parameter." },
      constraints: { type: "string", description: "Constraints they named." },
    };
    const api = recapApi(current);
    api.body_template = { conversation_id: "other-template", summary: "{other}" };
    const rows = diffPal(expected, current);
    expect(rows.find((row) => row.field === `tools.${RECAP}.parameters`)?.status).toBe("ok");
    expect(hasDrift(rows)).toBe(false);
  });

  it("flags missing and extra required names", () => {
    const current = live();
    const parameters = recapParameters(current);
    parameters.required = ["summary"];
    expect(diffPal(expected, current).find((row) => row.field === `tools.${RECAP}.required`)).toMatchObject({
      status: "drift",
      expected: "constraints, summary",
      live: "summary",
    });
    parameters.required = ["summary", "constraints", "extra"];
    expect(diffPal(expected, current).find((row) => row.field === `tools.${RECAP}.required`)).toMatchObject({ status: "drift" });
    expect(hasDrift(diffPal(expected, current))).toBe(true);
  });

  it("flags a re-typed parameter but not a reworded description", () => {
    const current = live();
    const parameters = recapParameters(current);
    if (!parameters.properties) throw new Error("recap properties missing");
    must((parameters.properties as Record<string, { type?: string }>).summary, "summary property").type = "number";
    expect(diffPal(expected, current).find((row) => row.field === `tools.${RECAP}.types`)).toMatchObject({
      status: "drift",
      expected: "constraints:string, summary:string",
      live: "constraints:string, summary:number",
    });
    expect(hasDrift(diffPal(expected, current))).toBe(true);
    must((parameters.properties as Record<string, { type?: string }>).summary, "summary property").type = "string";
    const api = recapApi(current);
    api.body_template = { conversation_id: "other-template", summary: "{other}" };
    const rows = diffPal(expected, current);
    expect(rows.find((row) => row.field === `tools.${RECAP}.types`)).toMatchObject({ status: "ok" });
    expect(hasDrift(rows)).toBe(false);
  });

  it("reports a live property without a string type unknown, never drift", () => {
    const current = live();
    const parameters = recapParameters(current);
    if (!parameters.properties) throw new Error("recap properties missing");
    delete must((parameters.properties as Record<string, { type?: string }>).summary, "summary property").type;
    const rows = diffPal(expected, current);
    expect(rows.find((row) => row.field === `tools.${RECAP}.types`)).toMatchObject({
      status: "unknown",
      expected: "constraints:string, summary:string",
      live: "not reported by the API",
    });
    expect(hasDrift(rows)).toBe(false);
  });

  it("reports a renamed parameter on the parameters row only", () => {
    const current = live();
    const parameters = recapParameters(current);
    if (!parameters.properties) throw new Error("recap properties missing");
    const summary = parameters.properties.summary;
    delete parameters.properties.summary;
    parameters.properties.synopsis = summary;
    const rows = diffPal(expected, current);
    expect(rows.find((row) => row.field === `tools.${RECAP}.parameters`)).toMatchObject({ status: "drift" });
    expect(rows.find((row) => row.field === `tools.${RECAP}.types`)).toMatchObject({ status: "ok" });
    expect(hasDrift(rows)).toBe(true);
  });

  it("reports a tool with no typed parameter ok on the types row", () => {
    const readback: PalExpectation = {
      ...expected,
      tools: [
        {
          name: "swc_readback",
          parameters: { properties: {}, required: [] },
          delivery: { api: { url: "https://example.test/api/tavus/tools/readback", method: "POST" } },
        },
      ],
    };
    const presented = live();
    presented.liveTools = [{ name: "swc_readback", parameters: { properties: {} } }];
    const rows = diffPal(readback, presented);
    expect(rows.find((row) => row.field === "tools.swc_readback.types")).toMatchObject({
      status: "ok",
      expected: "(none)",
      live: "(none)",
    });
    expect(hasDrift(rows)).toBe(false);
  });

  it("ignores an authored property without a declared type", () => {
    const authoredTools = toolBodies();
    const authoredRecap = authoredTools.find((tool) => tool.name === RECAP);
    if (!authoredRecap?.parameters?.properties) throw new Error("recap properties missing");
    const authoredProps: Record<string, unknown> = authoredRecap.parameters.properties;
    authoredProps.notes = { description: "Free text." };
    const authored: PalExpectation = { ...expected, tools: authoredTools };
    const current = live();
    const liveParameters = recapParameters(current);
    if (!liveParameters.properties) throw new Error("recap properties missing");
    const liveProps: Record<string, unknown> = liveParameters.properties;
    liveProps.notes = { type: "string", description: "Free text." };
    const rows = diffPal(authored, current);
    const row = rows.find((item) => item.field === `tools.${RECAP}.types`);
    expect(row).toMatchObject({
      status: "ok",
      expected: "constraints:string, summary:string",
      live: "constraints:string, summary:string",
    });
    expect(JSON.stringify(row)).not.toContain("null");
    expect(hasDrift(rows)).toBe(false);
  });

  it("reports an unreported tool field unknown, never drift", () => {
    const current = live();
    const api = recapApi(current);
    delete api.method;
    delete api.auth;
    const rows = diffPal(expected, current);
    expect(rows.find((row) => row.field === `tools.${RECAP}.method`)).toMatchObject({
      status: "unknown",
      expected: "POST",
      live: "not reported by the API",
    });
    expect(rows.find((row) => row.field === `tools.${RECAP}.auth`)).toMatchObject({ status: "unknown" });
    expect(hasDrift(rows)).toBe(false);
  });

  it("flags a wrong HTTP method and a moved auth location", () => {
    const current = live();
    const api = recapApi(current);
    api.method = "GET";
    expect(diffPal(expected, current).find((row) => row.field === `tools.${RECAP}.method`)).toMatchObject({
      status: "drift",
      expected: "POST",
      live: "GET",
    });
    api.method = "POST";
    if (!api.auth) throw new Error("recap auth missing");
    api.auth.location = "query";
    expect(diffPal(expected, current).find((row) => row.field === `tools.${RECAP}.auth`)).toMatchObject({
      status: "drift",
      expected: "x-site-key (header)",
      live: "x-site-key (query)",
    });
    expect(hasDrift(diffPal(expected, current))).toBe(true);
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

  it("flags a stale or renamed document but not a reordered set", () => {
    const renamed = diffPal(expected, { ...live(), liveReadyDocumentNames: ["00-ming-brief", "01-what-we-build", "renamed-deck"] });
    expect(renamed.find((row) => row.field === "documents")).toMatchObject({
      status: "drift",
      expected: "00-ming-brief, 01-what-we-build, how-we-build",
      live: "00-ming-brief, 01-what-we-build, renamed-deck",
    });
    expect(hasDrift(renamed)).toBe(true);
    const stale = diffPal(expected, {
      ...live(),
      liveReadyDocumentNames: ["00-ming-brief", "01-what-we-build", "how-we-build", "README"],
    });
    expect(stale.find((row) => row.field === "documents")).toMatchObject({ status: "drift" });
    const reordered = diffPal(expected, {
      ...live(),
      liveReadyDocumentNames: ["how-we-build", "01-what-we-build", "00-ming-brief"],
    });
    expect(reordered.find((row) => row.field === "documents")).toMatchObject({ status: "ok" });
    expect(hasDrift(reordered)).toBe(false);
  });

  it("ignores duplicated ready names but flags a missing or extra name", () => {
    const duplicated = diffPal(expected, {
      ...live(),
      liveReadyDocumentNames: ["00-ming-brief", "01-what-we-build", "how-we-build", "how-we-build"],
    });
    expect(duplicated.find((row) => row.field === "documents")).toMatchObject({ status: "ok" });
    expect(hasDrift(duplicated)).toBe(false);
    const missing = diffPal(expected, {
      ...live(),
      liveReadyDocumentNames: ["00-ming-brief", "01-what-we-build"],
    });
    expect(missing.find((row) => row.field === "documents")).toMatchObject({
      status: "drift",
      expected: "00-ming-brief, 01-what-we-build, how-we-build",
      live: "00-ming-brief, 01-what-we-build",
    });
    expect(hasDrift(missing)).toBe(true);
    const extra = diffPal(expected, {
      ...live(),
      liveReadyDocumentNames: ["00-ming-brief", "01-what-we-build", "how-we-build", "how-we-build", "stale-deck"],
    });
    expect(extra.find((row) => row.field === "documents")).toMatchObject({ status: "drift" });
    expect(hasDrift(extra)).toBe(true);
  });

  it("reports documents unknown when the document list could not be read", () => {
    const rows = diffPal(expected, { ...live(), liveReadyDocumentNames: null });
    expect(rows.find((row) => row.field === "documents")).toMatchObject({
      status: "unknown",
      expected: "00-ming-brief, 01-what-we-build, how-we-build",
    });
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

  it("flags any live conferencing identity as drift", () => {
    const current = live();
    const layers = current.pal.layers as Record<string, Record<string, unknown>>;
    layers.conferencing = { username: "spectrumweb-ming", allowlist: ["hello@spectrumwebco.com.au"] };
    const drifted = diffPal(expected, current);
    expect(drifted.find((row) => row.field === "conferencing.username")).toMatchObject({
      status: "drift",
      expected: "(none)",
      live: "spectrumweb-ming",
    });
    expect(drifted.find((row) => row.field === "conferencing.allowlist")).toMatchObject({ status: "drift" });
    expect(hasDrift(drifted)).toBe(true);
    const bare = live();
    const absent = diffPal(expected, bare);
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

  it("reports chapter documents ok when the env map equals the live map", () => {
    const row = diffPal(expected, live()).find((item) => item.field === "chapter_documents");
    expect(row).toMatchObject({
      status: "ok",
      expected: "how-we-build=d123,video-intake=d456",
      live: "how-we-build=d123,video-intake=d456",
    });
    expect(hasDrift(diffPal(expected, live()))).toBe(false);
  });

  it("compares chapter documents as a map, not as a string", () => {
    const reordered = { ...expected, chapterDocuments: "video-intake=d456,how-we-build=d123" };
    expect(diffPal(reordered, live()).find((row) => row.field === "chapter_documents")).toMatchObject({ status: "ok" });
    const drifted = { ...expected, chapterDocuments: "how-we-build=d123,video-intake=d999" };
    expect(diffPal(drifted, live()).find((row) => row.field === "chapter_documents")).toMatchObject({
      status: "drift",
      expected: "how-we-build=d123,video-intake=d999",
      live: "how-we-build=d123,video-intake=d456",
    });
    expect(hasDrift(diffPal(drifted, live()))).toBe(true);
  });

  it("reports chapter documents unknown with the live value when the env is absent", () => {
    const withoutEnv = { ...expected };
    delete withoutEnv.chapterDocuments;
    const row = diffPal(withoutEnv, live()).find((item) => item.field === "chapter_documents");
    expect(row?.status).toBe("unknown");
    expect(row?.expected).toBe("(unset)");
    expect(row?.live).toBe("how-we-build=d123,video-intake=d456 (not compared: TAVUS_CHAPTER_DOCUMENTS is not set)");
    expect(hasDrift(diffPal(withoutEnv, live()))).toBe(false);
  });

  it("reports chapter documents unknown when the live list could not be read", () => {
    const rows = diffPal(expected, { ...live(), liveChapterDocuments: null });
    expect(rows.find((row) => row.field === "chapter_documents")).toMatchObject({
      status: "unknown",
      expected: "how-we-build=d123,video-intake=d456",
    });
    expect(hasDrift(rows)).toBe(false);
  });

  it("skips the chapter documents row when neither side is present", () => {
    const withoutEnv = { ...expected };
    delete withoutEnv.chapterDocuments;
    const rows = diffPal(withoutEnv, { ...live(), liveChapterDocuments: null });
    expect(rows.map((row) => row.field)).not.toContain("chapter_documents");
    expect(hasDrift(rows)).toBe(false);
  });
  it("compares connector tool scope, not just connector ids (WR-01)", () => {
    const withTools: PalExpectation = {
      ...expected,
      mcpConnectors: ["cb-1"],
      mcpConnectorTools: { "cb-1": ["save_issue"] },
    };
    const current = live();
    current.liveMcpConnectors = ["cb-1"];
    current.liveMcpConnectorTools = { "cb-1": ["save_issue"] };
    expect(diffPal(withTools, current).find((row) => row.field === "layers.mcp.connector_tools")).toMatchObject({
      status: "ok",
      expected: "cb-1: save_issue",
    });
    current.liveMcpConnectorTools = { "cb-1": ["delete_issue", "save_issue"] };
    const widened = diffPal(withTools, current);
    expect(widened.find((row) => row.field === "layers.mcp.connector_tools")).toMatchObject({
      status: "drift",
      live: "cb-1: delete_issue, save_issue",
    });
    expect(widened.find((row) => row.field === "layers.mcp.connectors")).toMatchObject({ status: "ok" });
    expect(hasDrift(widened)).toBe(true);
    const unreadable = live();
    unreadable.liveMcpConnectors = ["cb-1"];
    unreadable.liveMcpConnectorTools = { "cb-1": "save_issue" };
    expect(diffPal(withTools, unreadable).find((row) => row.field === "layers.mcp.connector_tools")).toMatchObject({
      status: "unknown",
    });
  });

  it("marks malformed conferencing values unknown, never ok (WR-03)", () => {
    const current = live();
    const layers = current.pal.layers as Record<string, Record<string, unknown>>;
    layers.conferencing = { username: { email: "x@y.z" }, allowlist: { email: "x@y.z" } };
    const rows = diffPal(expected, current);
    expect(rows.find((row) => row.field === "conferencing.username")).toMatchObject({ status: "unknown" });
    expect(rows.find((row) => row.field === "conferencing.allowlist")).toMatchObject({ status: "unknown" });
    expect(hasDrift(rows)).toBe(false);
    expect(hasIncomplete(rows)).toBe(true);
    const bare = live();
    expect(diffPal(expected, bare).find((row) => row.field === "conferencing.allowlist")).toMatchObject({ status: "ok" });
  });

  it("distinguishes unreadable live data from a real pass (WR-02)", () => {
    expect(hasIncomplete(diffPal(expected, live()))).toBe(false);
    const current = live();
    const layers = current.pal.layers as Record<string, Record<string, unknown>>;
    delete layers.knowledge_base;
    const rows = diffPal(expected, current);
    expect(rows.find((row) => row.field === "layers.knowledge_base")?.status).toBe("unknown");
    expect(hasDrift(rows)).toBe(false);
    expect(hasIncomplete(rows)).toBe(false);
    const unreadable = diffPal(expected, { ...live(), liveTools: null });
    expect(hasDrift(unreadable)).toBe(false);
    expect(hasIncomplete(unreadable)).toBe(true);
  });
});
