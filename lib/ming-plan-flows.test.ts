import { describe, expect, it } from "vitest";
import { PLAN_FLOWS } from "@/lib/ming-plan-flows";
import { BUILD_PLANS } from "@/lib/ming-plans";

describe("PLAN_FLOWS", () => {
  it("has a four-step flow for every build plan and no stray plan ids", () => {
    expect(Object.keys(PLAN_FLOWS).sort()).toEqual(Object.keys(BUILD_PLANS).sort());
    for (const [id, steps] of Object.entries(PLAN_FLOWS)) {
      expect(steps, id).toHaveLength(4);
      steps.forEach((step, n) => {
        expect(step.step.startsWith(`${n + 1}.`), `${id} step ${n + 1}`).toBe(true);
        expect(step.role.trim().length, `${id} role`).toBeGreaterThan(0);
        expect(step.desc.trim().length, `${id} desc`).toBeGreaterThan(0);
      });
    }
  });

  it("never states a price, effort, date, team size or an unmeasured speed claim", () => {
    const text = JSON.stringify(PLAN_FLOWS);
    expect(text).not.toMatch(/\$|price|cost|\bweeks?\b|\bdays?\b|team of|\bms\b|sub-\d|millisecond|instant/i);
  });
});
