import { v, type Infer } from "convex/values";
import { BANNED } from "./draft";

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

// The longest a single stored recap answer may be. Tavus fills these from a live conversation, so an unbounded answer
// is not trusted to fit the owner and attendee emails.
export const RECAP_TEXT_MAX = 1200;

// Stored recap text obeys the same BANNED policy as the draft card: nothing carrying a price, date, effort or team size
// is kept. A field that breaks the policy is dropped, not rewritten, so the draft-card fallback fills its place.
function cleanRecapText(text: string): string | undefined {
  const cleaned = text.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, RECAP_TEXT_MAX);
  return cleaned && !BANNED.test(cleaned) ? cleaned : undefined;
}

export function sanitiseRecap(recap: Recap | undefined): Recap | undefined {
  if (!recap) return undefined;
  const next: Recap = {};
  for (const key of RECAP_TEXT_KEYS) {
    const value = recap[key];
    const text = value === undefined ? undefined : cleanRecapText(value);
    if (text !== undefined) next[key] = text;
  }
  const questions = (recap.questions ?? []).flatMap((question) => {
    const text = cleanRecapText(question);
    return text === undefined ? [] : [text];
  });
  if (questions.length) next.questions = questions;
  return Object.keys(next).length ? next : undefined;
}
