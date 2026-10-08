import { describe, expect, it } from "vitest";
import { PLAN_IDS } from "@/convex/lib/draft";
import { BUILD_PLANS, compareShapes, lookupPlan, shapeSpoken } from "./aimee-plans";

const BANNED = /\$|\bprice\b|\bweek\b|\b\d{4}-\d{2}-\d{2}\b|\bteam of\b|\b\d+\s*(people|engineers|weeks|days)\b/i;

describe("lookupPlan", () => {
  it("returns the Supabase-plus-Convex draft", () => {
    const plan = lookupPlan("convex-and-supabase");
    expect(plan).toEqual(BUILD_PLANS["convex-and-supabase"]);
    expect(plan?.spoken).toContain("accounts and durable records in Supabase");
    expect(plan?.spoken).toContain("timed work, retries and live status in Convex");
    expect(plan?.firstSlice).toBe(
      "The first slice is one signed-in flow plus one background job an operator can see finish or retry.",
    );
  });

  it("returns the member-dashboard draft as the fifth plan", () => {
    const plan = lookupPlan("member-dashboard");
    expect(Object.keys(BUILD_PLANS)).toEqual([...PLAN_IDS]);
    expect(plan?.spoken).toContain("accounts and the records that have to last in Supabase");
    expect(plan?.spoken).toContain("live status in Convex");
    expect(plan?.firstSlice).toBe(
      "The first slice is one role, one screen that replaces the spreadsheet, and one workflow with its approval step.",
    );
    expect(plan?.shapes).toHaveLength(2);
  });

  it("returns null for an unknown id", () => {
    expect(lookupPlan("missing")).toBeNull();
    expect(lookupPlan("")).toBeNull();
    expect(compareShapes("missing")).toBeNull();
    expect(compareShapes("")).toBeNull();
  });

  it("returns two shapes and no third stack", () => {
    const shapes = compareShapes("convex-and-supabase");
    expect(shapes?.shapes).toHaveLength(2);
    expect(shapes?.shapes[0].spoken).toBe(
      "Supabase for accounts and durable records. Convex for timed work, retries and live status. Next.js on Vercel for the app.",
    );
    expect(shapes?.shapes[1].spoken).toContain("Ove confirms later whether accounts sit in Supabase");
    expect(shapeSpoken("consented-voice", "a")?.spoken).toContain("audio-only");
    expect(shapeSpoken("consented-voice", "a")?.spoken).toContain("Not a call on the phone network.");
    expect(shapeSpoken("consented-voice", "c")).toBeNull();
  });

  it("keeps every draft free of price, week count, date and team size", () => {
    for (const plan of Object.values(BUILD_PLANS)) {
      expect(plan.openQuestions).toHaveLength(2);
      expect(plan.boundaries).toBe("Draft only. Ove confirms the shape in writing. No price, effort, dates or team size.");
      expect(`${plan.spoken} ${plan.firstSlice}`).not.toMatch(BANNED);
      for (const shape of plan.shapes) {
        expect(`${shape.label} ${shape.spoken}`).not.toMatch(BANNED);
      }
    }
  });
});
