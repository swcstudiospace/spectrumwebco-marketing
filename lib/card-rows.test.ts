import { describe, expect, it } from "vitest";
import { visibleCardRows } from "../components/draft/LiveCompanionDraft";

describe("visibleCardRows", () => {
  it("shows the confirmation only when stored", () => {
    const stored = visibleCardRows({ goal: "One recap lands in the inbox", confirmed: "The recap covers onboarding" });
    expect(stored.map((row) => row.label)).toContain("You confirmed");
    expect(stored.find((row) => row.label === "You confirmed")?.value).toBe(
      "The recap covers onboarding",
    );
    const missing = visibleCardRows({ goal: "One recap lands in the inbox" });
    expect(missing.map((row) => row.label)).not.toContain("You confirmed");
  });

  it("ignores whitespace-only values instead of rendering empty rows", () => {
    expect(visibleCardRows({ confirmed: "   " })).toHaveLength(0);
    expect(visibleCardRows({ goal: " \t " })).toHaveLength(0);
    expect(visibleCardRows({ goal: "One recap lands in the inbox", confirmed: "  " })).toHaveLength(1);
  });

  it("keeps real rows untouched", () => {
    const rows = visibleCardRows({
      goal: "One recap lands in the inbox",
      openQuestion: "Who signs off?",
    });
    expect(rows).toEqual([
      { label: "Goal", value: "One recap lands in the inbox" },
      { label: "Open question", value: "Who signs off?" },
    ]);
  });
});
