import { describe, expect, it } from "vitest";
import { BANNED } from "@/convex/lib/draft";
import { DISCOVERY_CHECKLIST } from "./discovery-checklist";
import { CHECKLIST_PROMPT_INDEX, deckLivePrompt, DISCOVERY_PROMPTS, PROMPT_CHECKLIST_INDEX } from "./discovery-prompts";
import { must } from "@/lib/must";

describe("discovery prompts", () => {
  it("shows only lines the banned-content guard accepts", () => {
    expect(DISCOVERY_PROMPTS.length).toBe(9);
    for (const prompt of DISCOVERY_PROMPTS) expect(BANNED.test(prompt)).toBe(false);
  });

  it("maps every checklist topic to a deck line", () => {
    expect(CHECKLIST_PROMPT_INDEX).toHaveLength(DISCOVERY_CHECKLIST.length);
    for (const promptIndex of CHECKLIST_PROMPT_INDEX) {
      expect(Number.isInteger(promptIndex)).toBe(true);
      expect(promptIndex).toBeGreaterThanOrEqual(0);
      expect(promptIndex).toBeLessThan(DISCOVERY_PROMPTS.length);
    }
  });

  it("reaches a distinct deck line for every reachable next topic", () => {
    // Constraints answers q2 and q5 together, so q5 (index 4) is never
    // itself next; every other index must resolve to its own line or the
    // deck and the agenda could not agree by index.
    expect([0, 1, 2, 3, 5, 6, 7].map((index) => CHECKLIST_PROMPT_INDEX[index])).toEqual([0, 6, 2, 4, 7, 5, 8]);
  });

  it("holds the last line once every topic is noted", () => {
    expect(deckLivePrompt(null)).toBe(DISCOVERY_PROMPTS[must(CHECKLIST_PROMPT_INDEX[7], "last checklist prompt")]);
    expect(deckLivePrompt(0)).toBe(DISCOVERY_PROMPTS[0]);
    expect(deckLivePrompt(1)).toBe(DISCOVERY_PROMPTS[6]);
  });

  it("round-trips every reachable deck line back to its checklist topic", () => {
    for (const next of [0, 1, 2, 3, 5, 6, 7]) {
      const promptIndex = CHECKLIST_PROMPT_INDEX[next]!;
      expect(PROMPT_CHECKLIST_INDEX[promptIndex]).toBe(next);
    }
  });
});
