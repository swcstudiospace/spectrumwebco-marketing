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
import { must } from "@/lib/must";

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
      const stream = inflateSync(Buffer.from(must(match[1], "deck stream"), "latin1")).toString("latin1");
      return [...stream.matchAll(/<([a-f0-9]+)>/gi)].map((text) => Buffer.from(must(text[1], "hex text"), "hex").toString("latin1"));
    }).join("");
}
// Page objects in the raw bytes: `/Type /Page` per page, `/Type /Pages` once
// for the tree (the trailing [^s] excludes the tree entry). Verified against
// pdftoppm rasterisation: 2,2,2,2,2 pages for the five plan fixtures, 1 for
// the empty draft, 2 for the stress draft.
function pageCount(bytes: Buffer): number {
  return bytes.toString("latin1").match(/\/Type\s*\/Page[^s]/g)?.length ?? 0;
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

  it("renders with the visitor's weekday follow-up window and refuses a priced one", async () => {
    const draft = { ...input.draft, preferredContact: "email", preferredTimes: "Tuesday afternoon, Sydney time" };
    expect((await renderBuildPlanPdf({ ...input, draft })).ok).toBe(true);
    expect(await renderBuildPlanPdf({ ...input, draft: { ...draft, preferredTimes: "$40k Tuesday" } })).toEqual({ ok: false, reason: "blocked" });
  });
});

describe("scene-driven build-plan PDF", () => {
  const draft = {
    planId: "video-intake",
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
    expect(text).toContain(must(scene.nodes[0], "scene node").label);
    expect(text).toContain("Your pick:");
    expect(text).toContain(scene.patterns[0]);
    expect(text).toContain("Your draft card has notes on 6 of 8 discovery topics. Still to cover with Ove:");
    expect(text).toContain("What timing do you have in mind, in your words?");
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
    expect(text).toContain(must(scene.nodes[0], "scene node").label);
    expect(text).not.toContain("Confirmed");
    expect(text).not.toContain("What you confirmed");
    expect(text).toContain(BUILD_PLAN_PDF_DRAFT_LINE);
  });

  it.each([
    { patch: (scene: BuildPlanScene) => ({ nodes: [{ ...must(scene.nodes[0], "scene node"), label: "The price is $40" }] }) },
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
  it("reports all noted without a follow-up", () => {
    expect(sceneChecklistLine({ answered: 8, total: 8, next: null, done: true })).toBe(
      "Your draft card has notes on all 8 discovery topics.",
    );
  });

  it("reports none noted with the first question to start", () => {
    expect(
      sceneChecklistLine({
        answered: 0,
        total: 8,
        next: "What is the one job the product must do?",
        done: false,
      }),
    ).toBe(
      "Your draft card has no discovery notes yet. To start with: What is the one job the product must do?",
    );
  });

  it("reports partial notes with the remaining question for Ove", () => {
    expect(
      sceneChecklistLine({
        answered: 6,
        total: 8,
        next: "What timing do you have in mind, in your words?",
        done: false,
      }),
    ).toBe(
      "Your draft card has notes on 6 of 8 discovery topics. Still to cover with Ove: What timing do you have in mind, in your words?",
    );
  });
  it("counts against the passed total when the checklist grows", () => {
    expect(sceneChecklistLine({ answered: 10, total: 10, next: null, done: true })).toBe(
      "Your draft card has notes on all 10 discovery topics.",
    );
    expect(
      sceneChecklistLine({ answered: 3, total: 10, next: "What is the one job the product must do?", done: false }),
    ).toBe(
      "Your draft card has notes on 3 of 10 discovery topics. Still to cover with Ove: What is the one job the product must do?",
    );
  });

});

describe("scene PDF page budget", () => {
  const cardUrl = `https://example.test/meeting/${"ab".repeat(16)}`;
  // Realistic BANNED-clean drafts per catalogue plan, alternating the shape
  // choice so the Confirmed marker is exercised on both sides, each with a
  // stored confirmation so What-you-confirmed fills.
  const planDrafts: ReadonlyArray<readonly [string, Parameters<typeof buildPlanScene>[1]]> = [
    [
      "video-intake",
      {
        planId: "video-intake",
        goal: "Shape the intake flow so every request lands in one shared calendar",
        constraints: "One shared calendar and one intake form",
        candidateArchitecture: "A form on the site feeding the shared calendar with a written recap",
        firstSlice: "An intake form that books the slot on the shared calendar",
        openQuestion: "Who approves a new intake request?",
        shapeChoice: "a",
        confirmed: "The intake form matters. The calendar stays shared.",
        observedOnScreen: "A dashboard with a queue of requests",
      },
    ],
    [
      "convex-and-supabase",
      {
        planId: "convex-and-supabase",
        goal: "Give members one signed-in screen for their records",
        constraints: "Accounts live in one durable store",
        candidateArchitecture: "Durable records in one store with timed work handled alongside",
        firstSlice: "One signed-in flow plus one background job an operator can watch",
        openQuestion: "Which signed-in flow should the first slice cover?",
        shapeChoice: "b",
        confirmed: "One signed-in screen first. The store split stays open.",
        observedOnScreen: "A settings screen with role controls",
      },
    ],
    [
      "rag-assistant",
      {
        planId: "rag-assistant",
        goal: "Answer visitor questions only from owned documents",
        constraints: "Only documents the visitor already owns",
        candidateArchitecture: "An assistant over owned documents with the source shown beside each answer",
        firstSlice: "One document set and one question path that shows its source",
        openQuestion: "Which document set does the visitor already own?",
        shapeChoice: "a",
        confirmed: "Answers cite the source. No action that changes data yet.",
        observedOnScreen: "A help centre with grouped articles",
      },
    ],
    [
      "consented-voice",
      {
        planId: "consented-voice",
        goal: "Offer a voice follow-up only to someone who asked to talk",
        constraints: "Audio-only room, never the phone network",
        candidateArchitecture: "An audio-only room for a visitor who asked to talk, with a written recap",
        firstSlice: "One consented voice session and one recap to Ove",
        openQuestion: "Who already asked to talk?",
        shapeChoice: "b",
        confirmed: "Voice stays audio-only. Ove follows up in writing for now.",
        observedOnScreen: "An inbox with a recap draft",
      },
    ],
    [
      "member-dashboard",
      {
        planId: "member-dashboard",
        goal: "Replace the spreadsheet with one role screen",
        constraints: "One role and one screen to start",
        candidateArchitecture: "One app screen over durable records with live status beside it",
        firstSlice: "One role, one screen that replaces the spreadsheet, and one approval step",
        openQuestion: "Which screen would remove the most manual work?",
        shapeChoice: "a",
        confirmed: "One role and one screen. Sign-in has no password.",
        observedOnScreen: "A spreadsheet with status columns",
      },
    ],
  ];

  it.each(planDrafts)("fits the two-page maximum for %s", async (planId, draft) => {
    const scene = buildPlanScene(planId, draft);
    if (!scene) throw new Error(`scene fixture was blocked for ${planId}`);
    const pdf = await renderSceneBuildPlanPdf({ name: "Ada Lovelace", scene, draft, cardUrl });
    if (!pdf.ok) throw new Error(`valid scene was blocked for ${planId}`);
    expect(pageCount(pdf.bytes)).toBeLessThanOrEqual(2);
  });

  it("fits the two-page maximum for the long-text stress draft", async () => {
    const draft = {
      planId: "video-intake",
      goal: "Shape the intake flow so every request lands in one shared calendar",
      constraints: "One shared calendar and one intake form",
      candidateArchitecture: "A form on the site feeding the shared calendar with a written recap",
      firstSlice: "An intake form that books the slot on the shared calendar",
      openQuestion:
        "When two visitors claim the same slot on the same morning, who decides which booking moves and how is the other visitor told about the new arrangement in writing? If the shared calendar shows a clash after the form already confirmed the slot on screen, what should the message to the visitor say, and which inbox receive the recap of the clash?",
      shapeChoice: "a",
      confirmed:
        "The intake form matters most because every request arrives through it. The calendar stays shared so nothing books over another slot. The recap goes to one inbox so nothing is missed. The draft stack looks right for the first slice. Ove confirms the shape in writing before anything is built. The open slot list stays short while the flow is new.",
      observedOnScreen: "A dashboard with a queue of requests",
    };
    const scene = buildPlanScene("video-intake", draft);
    if (!scene) throw new Error("stress scene fixture was blocked");
    const pdf = await renderSceneBuildPlanPdf({ name: "Ada Lovelace", scene, draft, cardUrl });
    if (!pdf.ok) throw new Error("valid stress scene was blocked");
    expect(pageCount(pdf.bytes)).toBeLessThanOrEqual(2);
  });

  it("renders the empty draft inside the page budget", async () => {
    const scene = buildPlanScene("video-intake");
    if (!scene) throw new Error("empty scene fixture was blocked");
    const pdf = await renderSceneBuildPlanPdf({ name: "Ada Lovelace", scene });
    if (!pdf.ok) throw new Error("valid empty scene was blocked");
    expect(pageCount(pdf.bytes)).toBeLessThanOrEqual(2);
  });
});
