import { BANNED } from "@/convex/lib/draft";

// Consented client stories only. The catalogue ships empty: Ming must not
// invent a client, and a practice transcript is not a case study. Ove adds a
// row here only after that client has agreed in writing to it being shown
// on an intro call. `consented: false` never renders.
export type CaseStudy = {
  id: string;
  consented: boolean;
  planIds: readonly string[];
  title: string;
  outcome: string;
  shape: string;
};

export const CASE_STUDIES: readonly CaseStudy[] = [];

export function caseStudyForPlan(planId: string | null, studies: readonly CaseStudy[] = CASE_STUDIES): CaseStudy | null {
  if (!planId) return null;
  const hit = studies.find((study) => study.consented && study.planIds.includes(planId));
  if (!hit) return null;
  if ([hit.title, hit.outcome, hit.shape].some((line) => BANNED.test(line))) return null;
  return hit;
}
