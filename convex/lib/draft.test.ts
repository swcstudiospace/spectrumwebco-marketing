import { describe, expect, it } from "vitest";
import { cleanBeat, paceLine, readbackSay, SAY } from "./draft";

describe("cleanBeat", () => {
  it("rejects an empty line and a price or a week count", () => {
    expect(cleanBeat("   ")).toEqual({ ok: false, reason: "empty" });
    expect(cleanBeat("It costs $500 a month")).toEqual({ ok: false, reason: "blocked" });
    expect(cleanBeat("about 4 weeks")).toEqual({ ok: false, reason: "blocked" });
  });

  it("rejects spoken money, amounts, rates and effort", () => {
    for (const line of [
      "about fifty k",
      "50k a month",
      "two hundred dollars",
      "AUD 5,000",
      "per month",
      "3 months",
      "two sprints",
      "a ballpark figure",
      "We can finish in one day",
      "1 day of work",
    ]) {
      expect(cleanBeat(line), line).toEqual({ ok: false, reason: "blocked" });
    }
  });

  it("keeps a plain beat", () => {
    expect(cleanBeat("  One recap inbox.  ")).toEqual({ ok: true, text: "One recap inbox." });
    for (const line of [
      "One role first, sign-in without passwords",
      "The operator rates the job as done",
      "Launch after the trade show",
    ]) {
      expect(cleanBeat(line), line).toEqual({ ok: true, text: line });
    }
  });
});

describe("readbackSay", () => {
  it("says the card is empty", () => {
    expect(readbackSay({})).toBe(SAY.readbackEmpty);
  });

  it("speaks only the stored goal", () => {
    expect(readbackSay({ goal: "Ship the intake" })).toBe(
      "The goal is Ship the intake. Correct one line if I've got that wrong. This is a draft. Ove confirms it in writing.",
    );
  });
});

describe("paceLine", () => {
  const empty = {};

  it("plays back when they are rushed", () => {
    expect(paceLine({ cue: "rushed", endsAt: Date.now() + 20 * 60_000, now: Date.now(), draft: empty })).toEqual({
      action: "readback",
      say: "We've only got a few minutes. I'll play back what's on the card, and you can correct one line.",
    });
  });

  it("asks the one job when there is time and no goal", () => {
    const now = Date.now();
    expect(paceLine({ cue: "detail", endsAt: now + 30 * 60_000, now, draft: empty })).toEqual({
      action: "ask",
      say: "What's the one job this product has to do?",
    });
  });

  it("plays back when only a few minutes remain", () => {
    const now = Date.now();
    expect(paceLine({ cue: "detail", endsAt: now + 3 * 60_000, now, draft: empty }).action).toBe("readback");
  });
});
