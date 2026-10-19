import { v, type Infer } from "convex/values";

export const RECAP_TOOL = "swc_intro_call_recap";
export const RECAP_EVENT = "spectrum.intro_call_recap";

export const RECAP_TEXT_KEYS = [
  "summary",
  "who",
  "goals",
  "users",
  "currentState",
  "constraints",
  "timeline",
  "budget",
  "decisionMakers",
  "risks",
  "nextStep",
  "candidateArchitecture",
  "firstSlice",
] as const;

export type RecapTextKey = (typeof RECAP_TEXT_KEYS)[number];

export const RECAP_PARAMS: Record<RecapTextKey, string> = {
  summary: "summary",
  who: "who",
  goals: "goals",
  users: "users",
  currentState: "current_state",
  constraints: "constraints",
  timeline: "timeline",
  budget: "budget_range",
  decisionMakers: "decision_makers",
  risks: "risks",
  nextStep: "next_step",
  candidateArchitecture: "candidate_architecture",
  firstSlice: "first_slice",
};

export const RECAP_QUESTIONS_PARAM = "follow_up_questions";

export const recapFields = v.object({
  summary: v.optional(v.string()),
  who: v.optional(v.string()),
  goals: v.optional(v.string()),
  users: v.optional(v.string()),
  currentState: v.optional(v.string()),
  constraints: v.optional(v.string()),
  timeline: v.optional(v.string()),
  budget: v.optional(v.string()),
  decisionMakers: v.optional(v.string()),
  risks: v.optional(v.string()),
  nextStep: v.optional(v.string()),
  candidateArchitecture: v.optional(v.string()),
  firstSlice: v.optional(v.string()),
  questions: v.optional(v.array(v.string())),
});

export type Recap = Infer<typeof recapFields>;
