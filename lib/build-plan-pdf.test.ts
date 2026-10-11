import { inflateSync } from "node:zlib";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BUILD_PLAN_PDF_DRAFT_LINE,
  renderBuildPlanPdf,
  renderSceneBuildPlanPdf,
  sceneChecklistLine,
  type BuildPlanPdfInput,
} from "./build-plan-pdf";
import { buildPlanScene, type BuildPlanScene } from "./ming-build-plan-scene";

const input: BuildPlanPdfInput = {
  name: "Ada Lovelace", planTitle: "Intake", spoken: "Route intake into a shared calendar.",
  firstSlice: "Start with an intake form.", openQuestions: ["Who approves the intake?"],
  boundaries: "A draft for discussion.", shapes: [{ label: "Form", spoken: "A visitor completes the form." }],
  draft: { goal: "Ship the intake", constraints: "One calendar" },
  cardUrl: `https://example.test/meeting/${"ab".repeat(16)}`,
};

// Read the real renderer's compressed content streams and Helvetica hex text.
// This is test-only inspection, never byte rewriting or a replacement renderer.
function pdfText(bytes: Buffer) {
  const raw = bytes.toString("latin1");
  return [...raw.matchAll(/<<(?:[^>]|>(?!>))*\/Filter\s*\/FlateDecode(?:[^>]|>(?!>))*>>\s*stream\r?\n([\s\S]*?)\r?\nendstream/g)]
    .flatMap((match) => {
      const stream = inflateSync(Buffer.from(match[1], "latin1")).toString("latin1");
      return [...stream.matchAll(/<([a-f0-9]+)>/gi)].map((text) => Buffer.from(text[1], "hex").toString("latin1"));
    }).join("");
}

afterEach(() => vi.useRealTimers());

describe("real build-plan PDF reproducibility", () => {
  it("renders equal complete bytes across wall clocks and concurrent requests while retaining real content", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-10-10T01:00:00Z"));
    const first = await renderBuildPlanPdf(input);
    vi.setSystemTime(new Date("2026-10-11T09:30:00Z"));
    const later = await renderBuildPlanPdf(input);
    const concurrent = await Promise.all([renderBuildPlanPdf(input), renderBuildPlanPdf(input)]);
    if (!first.ok || !later.ok || concurrent.some((pdf) => !pdf.ok)) throw new Error("valid fixture was blocked");
    expect(first.bytes.subarray(0, 5).toString()).toBe("%PDF-");
    expect(first.bytes.toString("latin1")).toMatch(/%%EOF\s*$/);
    expect(later.bytes).toEqual(first.bytes);
    for (const pdf of concurrent) {
      if (!pdf.ok) throw new Error("valid fixture was blocked");
      expect(pdf.bytes).toEqual(first.bytes);
    }
    const text = pdfText(first.bytes);
    for (const content of [input.spoken, input.firstSlice, input.openQuestions[0], "Ship the intake", "One calendar", BUILD_PLAN_PDF_DRAFT_LINE]) {
      expect(text).toContain(content);
    }
    const changed = await renderBuildPlanPdf({ ...input, draft: { ...input.draft, goal: "Replace the intake form" } });
    if (!changed.ok) throw new Error("changed fixture was blocked");
    expect(changed.bytes).not.toEqual(first.bytes);
    expect(pdfText(changed.bytes)).toContain("Replace the intake form");
    expect(pdfText(changed.bytes)).not.toContain("Ship the intake");
  });

  it.each([
    { ...input, spoken: "The price is $100" },
    { ...input, draft: { goal: "team of 4 engineers" } },
    { ...input, openQuestions: ["Can it ship in two weeks?"] },
  ])("refuses blocked dynamic PDF content without returning bytes", async (blocked) => {
    expect(await renderBuildPlanPdf(blocked)).toEqual({ ok: false, reason: "blocked" });
  });
});

describe("scene-driven build-plan PDF", () => {
  const draft = {
    goal: "Shape the intake flow",
    constraints: "One shared calendar",
    candidateArchitecture: "A form feeding the calendar",
    firstSlice: "An intake form that books",
    openQuestion: "Who approves new intake?",
    shapeChoice: "a",
    confirmed: "The intake form matters. The calendar stays shared.",
    observedOnScreen: "A dashboard with a queue",
  };

  it("renders the diagram, marked alternative, patterns, confirmations and checklist outcome", async () => {
    const scene = buildPlanScene("video-intake", draft);
    if (!scene) throw new Error("scene fixture was blocked");
    const pdf = await renderSceneBuildPlanPdf({
      name: "Ada Lovelace",
      scene,
      draft,
      cardUrl: `https://example.test/meeting/${"ab".repeat(16)}`,
    });
    if (!pdf.ok) throw new Error("valid scene was blocked");
    expect(pdf.bytes.subarray(0, 5).toString()).toBe("%PDF-");
    const text = pdfText(pdf.bytes);
    expect(text).toContain(scene.nodes[0].label);
    expect(text).toContain("Confirmed");
    expect(text).toContain(scene.patterns[0]);
    expect(text).toContain("We covered 6 of 8 discovery questions on the call.");
    expect(text).toContain("Still to cover with Ove:");
    expect(text).not.toContain("Next:");
    expect(text).toContain("The intake form matters");
    expect(text).toContain(BUILD_PLAN_PDF_DRAFT_LINE);
  });

  it("renders nodes with zero edges and omits the section for empty confirmations", async () => {
    const scene = buildPlanScene("video-intake", { goal: "Shape the intake flow" });
    if (!scene) throw new Error("scene fixture was blocked");
    const pdf = await renderSceneBuildPlanPdf({ name: "Ada Lovelace", scene: { ...scene, edges: [] } });
    if (!pdf.ok) throw new Error("edgeless scene was blocked");
    const text = pdfText(pdf.bytes);
    expect(text).toContain(scene.nodes[0].label);
    expect(text).not.toContain("Confirmed");
    expect(text).not.toContain("What you confirmed");
    expect(text).toContain(BUILD_PLAN_PDF_DRAFT_LINE);
  });

  it.each([
    { patch: (scene: BuildPlanScene) => ({ nodes: [{ ...scene.nodes[0], label: "The price is $40" }] }) },
    { patch: () => ({ confirmations: ["Ship it in two sprints"] }) },
  ])("refuses blocked scene strings without returning bytes", async ({ patch }) => {
    const scene = buildPlanScene("video-intake", draft);
    if (!scene) throw new Error("scene fixture was blocked");
    expect(await renderSceneBuildPlanPdf({ name: "Ada Lovelace", scene: { ...scene, ...patch(scene) } })).toEqual({
      ok: false,
      reason: "blocked",
    });
  });
});

describe("sceneChecklistLine attendee wording", () => {
  it("reports all covered without a follow-up", () => {
    expect(sceneChecklistLine({ answered: 8, total: 8, next: null, done: true })).toBe(
      "We covered all 8 discovery questions on the call.",
    );
  });

  it("reports none covered with the first question to start", () => {
    expect(
      sceneChecklistLine({
        answered: 0,
        total: 8,
        next: "What is the one job the product must do?",
        done: false,
      }),
    ).toBe(
      "We have not covered the discovery questions yet. To start with: What is the one job the product must do?",
    );
  });

  it("reports partial coverage with the remaining question for Ove", () => {
    expect(
      sceneChecklistLine({
        answered: 6,
        total: 8,
        next: "What timing do you have in mind, in your words?",
        done: false,
      }),
    ).toBe(
      "We covered 6 of 8 discovery questions on the call. Still to cover with Ove: What timing do you have in mind, in your words?",
    );
  });
});
