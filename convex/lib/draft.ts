import type { Recap } from "./recap";

export const BEATS = ["goal", "constraints", "candidateArchitecture", "firstSlice", "openQuestion"] as const;
export type Beat = (typeof BEATS)[number];

export const PLAN_IDS = ["video-intake", "convex-and-supabase", "rag-assistant", "consented-voice", "member-dashboard"] as const;
export type PlanId = (typeof PLAN_IDS)[number];

export const PACE_CUES = ["rushed", "detail", "unclear"] as const;
export type PaceCue = (typeof PACE_CUES)[number];

export const TEXT_MAX = 400;

// Nothing stored for a meeting may carry a price, date, effort or team size. Classes, in order:
// currency sign; whole words price/rate/cost/week/dollar(s)/aud/usd/bucks/ballpark; ISO dates; "team of";
// counted people/engineers/weeks/days/months/hours/sprints/fortnights; 50k / 1.5m style amounts;
// per hour/day/week/month/year. Counts and amounts accept digits or spelled numbers.
const NUMBER = "(?:\\d+(?:\\.\\d+)?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million)";
export const BANNED = new RegExp(
  [
    "\\$",
    "\\b(?:price|rate|cost|week|dollars?|aud|usd|bucks|ballpark)\\b",
    "\\b\\d{4}-\\d{2}-\\d{2}\\b",
    "\\bteam of\\b",
    `\\b${NUMBER}\\s*(?:people|engineers|weeks?|days?|months?|hours?|sprints?|fortnights?)\\b`,
    `\\b${NUMBER}\\s*[km]\\b`,
    "\\bper\\s+(?:hour|day|week|month|year)\\b",
  ].join("|"),
  "i",
);

export type DraftCard = {
  goal?: string;
  constraints?: string;
  candidateArchitecture?: string;
  firstSlice?: string;
  openQuestion?: string;
  planId?: string;
  shapeChoice?: string;
  askNext?: string;
  splitA?: string;
  splitB?: string;
  observedOnScreen?: string;
  preferredContact?: string;
  preferredTimes?: string;
};

export const SAY = {
  captured: "That's on the draft card. It's a draft, not agreed scope. Ove confirms it in writing.",
  blocked: "I can't put a price or a date on the card. Ove confirms that in writing.",
  missing: "I don't have that card in front of me. Ove will confirm it in writing.",
  empty: "I didn't catch a line to write down.",
  beat: "I can only write the goal, the constraints, the draft architecture, the first slice, or one open question.",
  split: "I've got both positions. I won't pick a winner. Ove can read them both.",
  splitMissing: "I need both positions before I write that down.",
  voiceReady:
    "I've put a voice room link on your draft card. I won't read the long link out. It's audio only, and it's not a call on the phone network.",
  voiceDuplicate:
    "The voice room link is already on your draft card. I won't read it out. It's a Tavus audio room, not a phone call.",
  voiceFailed: "I can't open a voice room from here. A phone call stays with Ove, and I can't promise a time.",
  voicePending: "I'm opening that voice room now. The link lands on your draft card in a moment, and I won't read it out. It's audio only, not a phone call.",
  compareIntro: "There are two drafts. I'll say both, and you can tell me which is closer. Ove still confirms it in writing.",
  compareChosen: "I'll put that one on the card as the closer draft. It's not agreed scope.",
  compareNone: "I don't have two shapes for that. I'll leave it for Ove.",
  readbackEmpty: "Nothing's on the card yet. I'll keep going with one question.",
  resourceSent: "I've emailed the deck and your draft card link. Ove confirms the plan in writing.",
  resourceDuplicate: "I've already emailed that deck. Ove confirms it in writing.",
  resourceFailed: "I couldn't send that deck from here. Ove will confirm it in writing.",
  preferenceNoted: "I've noted how you'd like Ove to follow up. Ove confirms it in writing.",
  screenKind: "What have you got on screen: a dashboard, code, a diagram or a document?",
  screenObserved: (kind: string) => screenObserved(kind),
} as const;

export function screenObserved(kind: string) {
  return `I can see your ${kind}; I've noted the current state on the card. Say the word if you'd rather I didn't.`;
}

const READBACK_TAIL = " Correct one line if I've got that wrong. This is a draft. Ove confirms it in writing.";

export function cleanBeat(text: string, max = TEXT_MAX): { ok: true; text: string } | { ok: false; reason: "empty" | "blocked" } {
  const cleaned = text.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
  if (!cleaned) return { ok: false, reason: "empty" };
  if (BANNED.test(cleaned)) return { ok: false, reason: "blocked" };
  return { ok: true, text: cleaned };
}

export function cardPath(token: string) {
  return `/meetings/${token}`;
}

export function isBeat(value: string): value is Beat {
  return (BEATS as readonly string[]).includes(value);
}

export function isPlanId(value: string): value is PlanId {
  return (PLAN_IDS as readonly string[]).includes(value);
}

export function isPaceCue(value: string): value is PaceCue {
  return (PACE_CUES as readonly string[]).includes(value);
}

export function isShapeChoice(value: string): value is "a" | "b" {
  return value === "a" || value === "b";
}

export function readbackSay(draft: DraftCard) {
  const bits = [
    draft.goal ? `The goal is ${draft.goal}` : "",
    draft.constraints ? `Constraints: ${draft.constraints}` : "",
    draft.candidateArchitecture ? `The draft stack is ${draft.candidateArchitecture}` : "",
    draft.firstSlice ? `The first slice is ${draft.firstSlice}` : "",
    draft.openQuestion ? `One open question is ${draft.openQuestion}` : "",
    draft.observedOnScreen ? `On screen you showed ${draft.observedOnScreen}` : "",
    draft.preferredContact || draft.preferredTimes
      ? `You'd like Ove to follow up${draft.preferredContact ? ` by ${draft.preferredContact}` : ""}${draft.preferredTimes ? ` around ${draft.preferredTimes}` : ""}`
      : "",
  ].filter(Boolean);
  if (!bits.length) return SAY.readbackEmpty;
  return `${bits.join(". ")}.${READBACK_TAIL}`;
}

const ASK = {
  goal: "What's the one job this product has to do?",
  constraints: "What can't change: a tool you have to keep, or a rule you won't break?",
  architecture: "Want me to sketch one draft stack, as something Ove confirms in writing?",
  slice: "What's the smallest slice that would prove that one job?",
  again: "Which part should I say again, in one sentence?",
} as const;

const READBACK = "We've only got a few minutes. I'll play back what's on the card, and you can correct one line.";

export function paceLine(input: {
  cue: PaceCue;
  endsAt: number;
  now: number;
  draft: Pick<DraftCard, "goal" | "constraints" | "candidateArchitecture" | "firstSlice">;
}): { action: "readback" | "ask"; say: string } {
  const minutesLeft = (input.endsAt - input.now) / 60_000;
  if (input.cue === "rushed" || minutesLeft <= 5 || (input.cue === "detail" && minutesLeft <= 8)) {
    return { action: "readback", say: READBACK };
  }
  const draft = input.draft;
  const say = !draft.goal ? ASK.goal : !draft.constraints ? ASK.constraints : !draft.candidateArchitecture ? ASK.architecture : !draft.firstSlice ? ASK.slice : ASK.again;
  return { action: "ask", say };
}

export function fillFromDraft(recap: Recap | undefined, draft: DraftCard | undefined): Recap | undefined {
  if (!recap || !draft) return recap;
  const next: Recap = { ...recap };
  if (!next.candidateArchitecture && draft.candidateArchitecture) next.candidateArchitecture = draft.candidateArchitecture;
  if (!next.firstSlice && draft.firstSlice) next.firstSlice = draft.firstSlice;
  if (draft.openQuestion) {
    const questions = [...(next.questions ?? [])];
    if (!questions.includes(draft.openQuestion)) {
      questions.push(draft.openQuestion);
      next.questions = questions;
    }
  }
  return next;
}
