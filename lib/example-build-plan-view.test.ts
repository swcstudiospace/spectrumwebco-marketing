import { describe, expect, it } from "vitest";

import {
  EXAMPLE_PLAN_UNKNOWN,
  EXAMPLE_PLANS_EMPTY,
  EXAMPLE_PLANS_HEADING,
  closePlanName,
  contentsTargets,
  hrefWithPlan,
  onThisCall,
  openPlanName,
  planBlocks,
  planButtonText,
  meetingHasPlan,
  planParam,
  shouldRestorePlanPanel,
  type ExampleBuildPlanView,
} from "./example-build-plan-view";

const PLAN: ExampleBuildPlanView = {
  id: "omega",
  name: "Omega",
  catalogueIds: ["omega", "omega-prime"],
  outcome: "A studio control plane.",
  audience: "Operators on a call.",
  goals: ["Keep the merge with a person"],
  inScope: ["Route work"],
  outOfScope: ["Commercial terms stay in writing"],
  sequence: [{ title: "Frame", detail: "Name the shape" }],
  deliverables: ["A written shape"],
  acceptance: ["A person can read the shape"],
  clientInputs: ["Nothing further is stated in the source."],
  risks: [{ risk: "Unclear boundary", mitigation: "Fail closed" }],
  assumptions: ["The draft is an example"],
  openDecisions: ["Timing stays with Ove in writing"],
  definitionOfDone: "Practice example",
  sources: ["lib/ming-plans.ts"],
};

describe("example build plan view", () => {
  it("names the list, the empty meeting, and a plan that is not attached", () => {
    expect(EXAMPLE_PLANS_HEADING).toBe("Example build plans");
    expect(EXAMPLE_PLANS_EMPTY).toBe("This meeting has no build plans attached.");
    expect(EXAMPLE_PLAN_UNKNOWN).toBe("This build plan is not part of this meeting.");
  });

  it("builds the open and close accessible names", () => {
    expect(openPlanName("Omega")).toBe("Open the Omega build plan");
    expect(closePlanName("Omega")).toBe("Close the Omega build plan");
    expect(planButtonText("Omega", false)).toBe("Open the Omega build plan");
    expect(planButtonText("Omega", true)).toBe("Open the Omega build plan On this call");
  });

  it("marks a plan on this call only through its catalogue ids", () => {
    expect(onThisCall(PLAN.catalogueIds, "omega-prime")).toBe(true);
    expect(onThisCall(PLAN.catalogueIds, "omega")).toBe(true);
    expect(onThisCall(PLAN.catalogueIds, "ming")).toBe(false);
    expect(onThisCall(PLAN.catalogueIds, null)).toBe(false);
  });

  it("reads and rewrites only the plan query", () => {
    expect(planParam("")).toBeNull();
    expect(planParam("?room=studio")).toBeNull();
    expect(planParam("?plan=omega-prime&room=studio")).toBe("omega-prime");
    expect(planParam("?plan=")).toBe("");
    expect(hrefWithPlan("/meet/studio?room=1#stage", "omega")).toBe("/meet/studio?room=1&plan=omega#stage");
    expect(hrefWithPlan("/meet/studio?room=1&plan=omega#stage", null)).toBe("/meet/studio?room=1#stage");
    expect(hrefWithPlan("https://studio.example/meet?room=1", "ming")).toBe(
      "https://studio.example/meet?room=1&plan=ming",
    );
  });

  it("restores the plan panel only for a plan this meeting has", () => {
    const known = (id: string) => id === "omega";
    expect(shouldRestorePlanPanel("", known)).toBe(false);
    expect(shouldRestorePlanPanel("?room=1", known)).toBe(false);
    expect(shouldRestorePlanPanel("?plan=", known)).toBe(false);
    expect(shouldRestorePlanPanel("?plan=missing", known)).toBe(false);
    expect(shouldRestorePlanPanel("?room=1&plan=omega", known)).toBe(true);
  });

  it("treats a catalogue alias as a plan this meeting has", () => {
    const plans = [PLAN];
    const known = (id: string) => meetingHasPlan(id, plans);
    expect(meetingHasPlan("omega", plans)).toBe(true);
    expect(meetingHasPlan("omega-prime", plans)).toBe(true);
    expect(meetingHasPlan("missing", plans)).toBe(false);
    expect(shouldRestorePlanPanel("?plan=omega-prime", known)).toBe(true);
    expect(shouldRestorePlanPanel("?plan=missing", known)).toBe(false);
  });

  it("stacks visitor sections and leaves sources out", () => {
    const blocks = planBlocks(PLAN);
    const headings = blocks.flatMap((block) => (block.kind === "heading" ? [block.text] : []));
    expect(headings).toEqual([
      "Outcome",
      "Audience",
      "Goals",
      "Scope",
      "In scope",
      "Out of scope",
      "Sequence",
      "Deliverables",
      "Acceptance",
      "Client inputs",
      "Risks",
      "Assumptions",
      "Open decisions",
      "Definition of done",
    ]);
    const jumps = blocks.flatMap((block) => (block.kind === "heading" && block.jump ? [block.text] : []));
    expect(jumps).toEqual(["Scope", "Sequence", "Deliverables", "Acceptance", "Risks", "Open decisions"]);
    expect(contentsTargets("omega").map((item) => item.label)).toEqual(jumps);
    expect(JSON.stringify(blocks)).not.toContain("lib/ming-plans.ts");
    const steps = blocks.find((block) => block.kind === "steps");
    expect(steps).toEqual({ kind: "steps", steps: PLAN.sequence });
    const risks = blocks.find((block) => block.kind === "risks");
    expect(risks).toEqual({ kind: "risks", items: PLAN.risks });
  });
});
