import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BANNED } from "@/convex/lib/draft";
import { must } from "@/lib/must";
import { BUILD_PLANS } from "./ming-plans";
import { hostSummary, keyExcerpts, type Turn } from "./recap";

const DIR = path.join(process.cwd(), "docs", "ming");
const FILES = readdirSync(DIR)
  .filter((name) => /^\d+-mock-meeting-.*\.md$/.test(name))
  .sort();

type Mock = {
  file: string;
  planId: string;
  about: string;
  turns: Turn[];
  toolCalls: string[];
  sections: Record<string, string>;
};

// Body of one `## heading` section, up to the next `## `.
function section(text: string, heading: string) {
  const part = text.split(/^## /m).find((candidate) => candidate.startsWith(`${heading}\n`));
  return part ? part.slice(heading.length).trim() : "";
}

function parseMock(file: string): Mock {
  const text = readFileSync(path.join(DIR, file), "utf8");
  const planId = /^Plan id: `([^`]+)`$/m.exec(text)?.[1] ?? "";
  const transcript = section(text, "Transcript");
  const toolCalls = transcript.match(/\[swc_[^\]]*\]/g) ?? [];
  const turns = transcript
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block): Turn => {
      const match = /^(Visitor|Colleague|Ming): (.+)$/.exec(block);
      if (!match) throw new Error(`${file}: bad turn "${block.slice(0, 60)}"`);
      return {
        role: match[1] === "Ming" ? "assistant" : "user",
        content: must(match[2], "turn text").replace(/\s*\[swc_[^\]]*\]\s*/g, " ").replace(/\s+/g, " ").trim(),
      };
    });
  const sections: Record<string, string> = {};
  for (const part of section(text, "Build plan").split(/^### /m).slice(1)) {
    const [heading, ...body] = part.split("\n");
    sections[must(heading, "section heading").trim()] = body.join("\n").trim();
  }
  return { file, planId, about: section(text, "About this mock"), turns, toolCalls, sections };
}

const MOCKS = FILES.map(parseMock);

const PLAN_SECTIONS = [
  "Outcome",
  "Users",
  "Current state",
  "Data and integrations",
  "Constraints",
  "Draft (spoken)",
  "First slice",
  "Open questions",
  "Next step",
  "What Ove confirms",
];

describe("mock meeting documents", () => {
  it("cover each build plan exactly once", () => {
    expect(FILES).toHaveLength(Object.keys(BUILD_PLANS).length);
    expect(MOCKS.map((mock) => mock.planId).sort()).toEqual(Object.keys(BUILD_PLANS).sort());
  });

  describe.each(MOCKS)("$file", (mock) => {
    const plan = BUILD_PLANS[mock.planId as keyof typeof BUILD_PLANS];
    const assistant = mock.turns.filter((turn) => turn.role === "assistant");

    it("names a known plan and flags itself as practice", () => {
      expect(plan).toBeDefined();
      expect(mock.about).toContain("practice");
    });

    it("reads as a full intro call with tool calls", () => {
      expect(mock.turns.length).toBeGreaterThanOrEqual(24);
      expect(mock.toolCalls.length).toBeGreaterThanOrEqual(1);
      expect(mock.toolCalls.some((call) => call.startsWith("[swc_lookup_build_plan"))).toBe(true);
      expect(mock.toolCalls.some((call) => call.startsWith("[swc_capture_beat"))).toBe(true);
      expect(mock.turns.filter((turn) => turn.role === "user").every((turn) => turn.content.length >= 12)).toBe(true);
    });

    it("speaks the catalogue draft and keeps the first slice verbatim", () => {
      expect(assistant.some((turn) => turn.content.includes(plan.spoken))).toBe(true);
      expect(PLAN_SECTIONS.every((heading) => heading in mock.sections)).toBe(true);
      expect(mock.sections["First slice"]).toContain(plan.firstSlice);
    });

    it("never lets Ming or the build plan carry a price, date or team size", () => {
      for (const turn of assistant) expect(turn.content).not.toMatch(BANNED);
      for (const [heading, body] of Object.entries(mock.sections)) {
        for (const line of body.split("\n")) expect(`${heading}: ${line}`).not.toMatch(BANNED);
      }
    });

    it("gives the recap a playback and enough visitor excerpts", () => {
      const summary = hostSummary(mock.turns);
      expect(typeof summary).toBe("string");
      expect(summary?.length).toBeGreaterThan(0);
      expect(keyExcerpts(mock.turns).excerpts.length).toBeGreaterThanOrEqual(3);
    });
  });
});
