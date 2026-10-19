import { describe, expect, it } from "vitest";
import { CASE_STUDIES, caseStudyForPlan, type CaseStudy } from "./case-studies";

const study: CaseStudy = {
  id: "fixture",
  consented: true,
  planIds: ["video-intake"],
  title: "A booking that lands one recap",
  outcome: "The recap reached the person who reads it.",
  shape: "One form, one room, one agent, one recap inbox.",
};

describe("case studies", () => {
  it("ships an empty catalogue", () => {
    expect(CASE_STUDIES).toEqual([]);
    expect(caseStudyForPlan("video-intake")).toBeNull();
  });

  it("returns a consented study for its plan and nothing else", () => {
    expect(caseStudyForPlan("video-intake", [study])?.id).toBe("fixture");
    expect(caseStudyForPlan("rag-assistant", [study])).toBeNull();
    expect(caseStudyForPlan(null, [study])).toBeNull();
    expect(caseStudyForPlan("video-intake", [{ ...study, consented: false }])).toBeNull();
  });

  it("drops a study that carries a banned line", () => {
    expect(caseStudyForPlan("video-intake", [{ ...study, outcome: "The price was agreed on the call." }])).toBeNull();
  });

  it("drops a study whose client or built line is banned", () => {
    expect(caseStudyForPlan("video-intake", [{ ...study, client: "The price was agreed on the call." }])).toBeNull();
    expect(caseStudyForPlan("video-intake", [{ ...study, built: "The price was agreed on the call." }])).toBeNull();
  });

  it("returns a consented study that names a client and what was built", () => {
    const named: CaseStudy = { ...study, client: "Approved display name", built: "A booking form that lands one recap." };
    expect(caseStudyForPlan("video-intake", [named])).toMatchObject({ id: "fixture", client: "Approved display name", built: "A booking form that lands one recap." });
  });
});
