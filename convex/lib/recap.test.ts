import { describe, expect, it } from "vitest";
import { RECAP_TEXT_MAX, sanitiseRecap } from "./recap";

describe("sanitiseRecap", () => {
  it("returns nothing for a missing recap", () => {
    expect(sanitiseRecap(undefined)).toBeUndefined();
  });

  it("drops a field that carries a price, date, effort or team size, and keeps the rest", () => {
    const recap = sanitiseRecap({
      summary: "They want a portal for their clinic",
      budget: "around $50k",
      timeline: "launch by 2026-03-01",
      risks: "two engineers only",
      nextStep: "Send the scoping note",
    });
    expect(recap).toEqual({ summary: "They want a portal for their clinic", nextStep: "Send the scoping note" });
  });

  it("strips angle brackets and collapses whitespace, as the draft beats do", () => {
    expect(sanitiseRecap({ summary: "  Ship <the>\n\n  demo  " })).toEqual({ summary: "Ship the demo" });
  });

  it("caps each answer at the stored length bound", () => {
    const recap = sanitiseRecap({ summary: "a".repeat(RECAP_TEXT_MAX + 500) });
    expect(recap?.summary).toHaveLength(RECAP_TEXT_MAX);
  });

  it("filters the follow-up questions one by one", () => {
    const recap = sanitiseRecap({ questions: ["Who signs off?", "Is it under $10k?", "  "] });
    expect(recap).toEqual({ questions: ["Who signs off?"] });
  });

  it("returns nothing when every field is dropped, so the draft fallback or the empty-recap error takes over", () => {
    expect(sanitiseRecap({ budget: "$5k", timeline: "2026-01-01" })).toBeUndefined();
  });
});
