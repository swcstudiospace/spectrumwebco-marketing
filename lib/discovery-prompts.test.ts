import { describe, expect, it } from "vitest";
import { BANNED } from "@/convex/lib/draft";
import { DISCOVERY_PROMPTS, nextPrompt } from "./discovery-prompts";

describe("discovery prompts", () => {
  it("shows only lines the banned-content guard accepts", () => {
    expect(DISCOVERY_PROMPTS.length).toBeGreaterThan(4);
    for (const prompt of DISCOVERY_PROMPTS) expect(BANNED.test(prompt)).toBe(false);
  });

  it("walks goal, constraints, stack, slice, then who decides", () => {
    expect(nextPrompt()).toBe(DISCOVERY_PROMPTS[0]);
    expect(nextPrompt({ goal: "One recap" })).toBe(DISCOVERY_PROMPTS[6]);
    expect(nextPrompt({ goal: "One recap", constraints: "Keep the calendar" })).toBe(DISCOVERY_PROMPTS[5]);
    expect(nextPrompt({ goal: "One recap", constraints: "Keep the calendar", candidateArchitecture: "Next.js" })).toBe(DISCOVERY_PROMPTS[7]);
    expect(
      nextPrompt({
        goal: "One recap",
        constraints: "Keep the calendar",
        candidateArchitecture: "Next.js",
        firstSlice: "One form",
      }),
    ).toBe(DISCOVERY_PROMPTS[8]);
  });
});
