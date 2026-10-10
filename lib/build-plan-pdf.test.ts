import { inflateSync } from "node:zlib";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BUILD_PLAN_PDF_DRAFT_LINE, renderBuildPlanPdf, type BuildPlanPdfInput } from "./build-plan-pdf";

const input: BuildPlanPdfInput = {
  name: "Ada Lovelace", planTitle: "Intake", spoken: "Route intake into a shared calendar.",
  firstSlice: "Start with an intake form.", openQuestions: ["Who approves the intake?"],
  boundaries: "A draft for discussion.", shapes: [{ label: "Form", spoken: "A visitor completes the form." }],
  draft: { goal: "Ship the intake", constraints: "One calendar" },
  cardUrl: `https://example.test/meetings/${"ab".repeat(16)}`,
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
