import type { Recap } from "./recap";

export const BEATS = ["goal", "constraints", "candidateArchitecture", "firstSlice", "openQuestion"] as const;
export type Beat = (typeof BEATS)[number];

export const PLAN_IDS = [
  "video-intake",
  "convex-and-supabase",
  "rag-assistant",
  "consented-voice",
  "member-dashboard",
  "omega-prime",
  "substrate",
  "swarm",
  "purple-team",
  "ming",
] as const;
export type PlanId = (typeof PLAN_IDS)[number];

export const PACE_CUES = ["rushed", "detail", "unclear"] as const;
export type PaceCue = (typeof PACE_CUES)[number];

export const PREFERENCE_CHANNELS = ["email", "phone", "video"] as const;
export type PreferenceChannel = (typeof PREFERENCE_CHANNELS)[number];

export function isPreferenceChannel(value: string): value is PreferenceChannel {
  return (PREFERENCE_CHANNELS as readonly string[]).includes(value);
}

export const TEXT_MAX = 400;

// Nothing stored for a meeting may carry a price, date, effort or team size. Core classes, in order:
// currency sign or code, or a count before euro/pound/yen/rupee/cent; whole words price/rate/cost/week/dollar(s)/aud/usd/bucks/ballpark; ISO dates; "team of";
// counted people/engineers/weeks/days/months/hours/sprints/fortnights; 50k / 1.5m style amounts;
// per hour/day/week/month/year; costs/costing/pricing. Counts and amounts accept digits or spelled numbers.
const NUMBER = "(?:\\d+(?:\\.\\d+)?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million)";
const CORE_CLASSES = [
  "[$\u20ac\u00a3\u00a5\u20b9\uff04\uffe5]",
  "\\b(?:nzd|gbp|eur|jpy|inr)\\b",
  `\\b${NUMBER}\\s*(?:cents?|euros?|pounds?|yen|rupees?)\\b`,
  "\\b(?:price|rate|cost|week|dollars?|aud|usd|bucks|ballpark)\\b",
  "\\b\\d{4}-\\d{2}-\\d{2}\\b",
  "\\bteam of\\b",
  `\\b${NUMBER}\\s*(?:people|engineers|weeks?|days?|months?|hours?|sprints?|fortnights?)\\b`,
  `\\b${NUMBER}\\s*[km]\\b`,
  "\\bper\\s+(?:hour|day|week|month|year)\\b",
  "\\b(?:costs|costing|pricing)\\b",
];

// Calendar classes (owner decision 2026-11-18: hold anything Ming says that names a month or weekday):
// any full month name except May; any full weekday name (singular or plural); quarters Q1-Q4; an
// abbreviated month next to a day number ("Mar 3", "3rd of Mar"); an abbreviated weekday before a day
// number ("Tue 4"), never bare "sat"/"sun"/"mon"/"wed"; and May only where it reads as a date. "May" is
// also a common verb, so it matches after by/in/on/from/since/until/till/before/after/mid/end of/start of,
// before a day number ("May 3"), after "<day> of" ("3rd of May"), or after this/next/last/early/late or a
// day number ("3 May", "3rd May") only when the next token cannot continue a verb ("next May.", "this May
// we ship" hold; "this may take a while", "the 2nd may fail" do not).
const DAY = "\\d{1,2}(?:st|nd|rd|th)?";
const MONTH_ABBR = "(?:jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)";
// After an ambiguous lead word, "May" is a date only when what follows cannot start a verb phrase.
const MAY_AS_NOUN = "(?=\\s*$|\\s*[.,;:!?)]|\\s+(?:and|or|but|we|i|you|they|he|she|it|the|a|an|our|your|to|for|with|once|if|is|was|will|would|works|then|when)\\b)";
const CALENDAR_CLASSES = [
  "\\b(?:january|february|march|april|june|july|august|september|october|november|december)\\b",
  "\\b(?:mon|tues|wednes|thurs|fri|satur|sun)days?\\b",
  "\\bq[1-4]\\b",
  `\\b${MONTH_ABBR}\\s+${DAY}\\b`,
  `\\b${DAY}\\s+(?:of\\s+)?${MONTH_ABBR}\\b`,
  `\\b(?:mon|tue|tues|wed|thu|thur|thurs|fri|sat|sun),?\\s+${DAY}\\b`,
  "\\b(?:by|in|on|from|since|until|till|before|after|mid|end\\s+of|start\\s+of)[\\s-]+may\\b",
  `\\bmay\\s+${DAY}\\b`,
  `\\b${DAY}\\s+of\\s+may\\b`,
  `\\b(?:this|next|last|early|late|${DAY})\\s+may\\b${MAY_AS_NOUN}`,
];

// No alternative consumes sentence punctuation, so none can span two sentences.
// BANNED guards everything Ming says and every stored beat except the follow-up window.
export const BANNED = new RegExp([...CORE_CLASSES, ...CALENDAR_CLASSES].join("|"), "i");
// The follow-up window is the visitor's own stated preference ("Tuesday afternoon, Sydney time"), so it
// keeps the core classes and may name a weekday or month. Use it for that one field only.
export const FOLLOWUP_BANNED = new RegExp(CORE_CLASSES.join("|"), "i");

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
  confirmed?: string;
};

// Draft-card keys the owner recap email renders: lib/recap.ts cardFrom builds
// its card from exactly these keys (plus the meeting voiceUrl and the derived
// chosenShape label), so hasRecapCardContent below and the email share one
// source and can't drift.
export const RECAP_CARD_KEYS = [
  "candidateArchitecture",
  "firstSlice",
  "openQuestion",
  "askNext",
  "splitA",
  "splitB",
  "observedOnScreen",
  "preferredContact",
  "preferredTimes",
  "confirmed",
] as const;

// Whether the draft card holds anything the owner recap email would render.
export function hasRecapCardContent(draft: DraftCard | undefined, voiceUrl?: string): boolean {
  return Boolean(voiceUrl) || RECAP_CARD_KEYS.some((key) => Boolean(draft?.[key]));
}
// Single source for the typed voice error codes crossing the Convex action to the tool route.
// loadTool forwards only these; provider detail never crosses the hop.
export const TAVUS_RATE_LIMITED = "tavus_rate_limited";
export const TAVUS_BILLING = "tavus_billing";

export const SAY = {
  captured: "That's on the draft card. It's a draft, not agreed scope. Ove confirms it in writing.",
  confirmed: "I've noted that you confirmed it. It's a draft, not agreed scope. Ove confirms it in writing.",
  blocked: "I can't put a price or a date on the card. Ove confirms that in writing.",
  missing: "I don't have that card in front of me. Ove will confirm it in writing.",
  empty: "I didn't catch a line to write down.",
  beat: "I can only write the goal, the constraints, the draft architecture, the first slice, or one open question.",
  split: "I've got both positions. I won't pick a winner. Ove can read them both.",
  splitMissing: "I need both positions before I write that down.",
  voiceConsent: "I need your agreement before opening a Tavus audio-only follow-up room. It isn't a phone call.",
  voiceReady:
    "I've put a voice room link on your draft card. I won't read the long link out. It's audio only, and it's not a call on the phone network.",
  voiceDuplicate:
    "The voice room link is already on your draft card. I won't read it out. It's a Tavus audio room, not a phone call.",
  voiceFailed: "I can't open a voice room from here. A phone call stays with Ove, and I can't promise a time.",
  voiceRateLimited: "I'm a little busy just now. Try that voice room again in a moment. It's audio only, not a phone call.",
  voiceExpired: "That meeting has already ended, so I can't open a voice room for it. It's audio only, not a phone call, and I can't promise a time.",
  voicePending: "I'm opening that voice room now. The link lands on your draft card in a moment, and I won't read it out. It's audio only, not a phone call.",
  compareIntro: "There are two drafts. I'll say both, and you can tell me which is closer. Ove still confirms it in writing.",
  compareChosen: "I'll put that one on the card as the closer draft. It's not agreed scope.",
  compareNone: "I don't have two shapes for that. I'll leave it for Ove.",
  readbackEmpty: "Nothing's on the card yet. I'll keep going with one question.",
  resourceSent: "I've emailed the deck and your draft card link. Ove confirms the plan in writing.",
  resourceDuplicate: "I've already emailed that deck. Ove confirms it in writing.",
  resourceFailed: "I couldn't send that deck from here. Ove will confirm it in writing.",
  overviewSent: "I've emailed the overview deck and your draft notes link. Ove confirms it in writing.",
  overviewDuplicate: "I've already emailed that overview. Ove confirms it in writing.",
  overviewFailed: "I couldn't send that overview from here. Ove will confirm it in writing.",
  cardSent: "I've emailed your draft notes link. Ove confirms it in writing.",
  cardDuplicate: "I've already emailed your draft notes link. Ove confirms it in writing.",
  cardFailed: "I couldn't send your notes link from here. Ove will confirm it in writing.",
  sendUnknown: "I can't send that from here. Ove will confirm it in writing.",
  smsSent: "I've texted you the link. Ove confirms it in writing.",
  smsDuplicate: "I've already texted you that link. Ove confirms it in writing.",
  smsPlanMissing: "There's no build plan on the card yet. Pull up a build plan first, and I'll text the link.",
  smsFailed: "I couldn't text that from here. Ove will confirm it in writing.",
  smsConsent: "I can only text a number you've confirmed by replying YES to our text. Ove confirms it in writing.",
  smsStopped: "You've opted out of texts, so I won't text you. Ove confirms it in writing.",
  smsQuiet: "I can't text just now. Ove confirms it in writing.",
  smsLimit: "I've already texted you on this call. Ove confirms it in writing.",
  smsNoPhone: "I don't have an Australian mobile to text. Ove confirms it in writing.",
  pdfSent: "I've emailed your build plan PDF and your draft card link. Ove confirms the plan in writing.",
  pdfDuplicate: "I've already emailed that build plan PDF. Ove confirms it in writing.",
  pdfFailed: "I couldn't send that build plan PDF from here. Ove will confirm it in writing.",
  preferenceNoted: "I've noted how you'd like Ove to follow up. Ove confirms it in writing.",
  screenKind: "What have you got on screen: a dashboard, code, a diagram or a document?",
  screenObserved: (kind: string) => screenObserved(kind),
} as const;

export function screenObserved(kind: string) {
  return `I can see your ${kind}; I've noted the current state on the card. Say the word if you'd rather I didn't.`;
}

const READBACK_TAIL = " Correct one line if I've got that wrong. This is a draft. Ove confirms it in writing.";

export type CleanedBeat = { ok: true; text: string } | { ok: false; reason: "empty" | "blocked" };

export function cleanBeat(text: string, max = TEXT_MAX, guard: RegExp = BANNED): CleanedBeat {
  const cleaned = text.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
  if (!cleaned) return { ok: false, reason: "empty" };
  if (guard.test(cleaned)) return { ok: false, reason: "blocked" };
  return { ok: true, text: cleaned };
}

// The follow-up window field only: the visitor's own stated preference may name a weekday or month.
export function cleanFollowupWindow(text: string, max = TEXT_MAX): CleanedBeat {
  return cleanBeat(text, max, FOLLOWUP_BANNED);
}

export function cardPath(token: string) {
  return `/meeting/${token}`;
}

// The visitor's emailed link: the per-meeting email key rides the URL
// fragment, never the query string. A missing or malformed key or token
// falls back to the plain card path, so legacy rows mail a working link.
export function emailCardPath(token: string, emailKey: string | undefined) {
  const shape = /^[a-f0-9]{32}$/;
  return shape.test(token) && shape.test(emailKey ?? "") ? `${cardPath(token)}#k=${emailKey}` : cardPath(token);
}

export function isBeat(value: string): value is Beat {
  return (BEATS as readonly string[]).includes(value);
}

export function isPlanId(value: string): value is PlanId {
  return (PLAN_IDS as readonly string[]).includes(value);
}

// Phase 59 renamed these plans; meetings stored before then keep the old ids.
const LEGACY_PLAN_IDS: Readonly<Record<string, PlanId>> = { "agent-substrate": "substrate", "agent-swarm": "swarm" };

export function canonicalPlanId(value: string | null | undefined): PlanId | null {
  if (!value) return null;
  if (isPlanId(value)) return value;
  return Object.hasOwn(LEGACY_PLAN_IDS, value) ? (LEGACY_PLAN_IDS[value] ?? null) : null;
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
    draft.confirmed ? `You confirmed ${draft.confirmed}` : "",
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

// Post-call build-plan PDF. The PDF is generated per visitor at recap/send time
// from the Convex draft card plus the plan catalogue entry. Every dynamic string
// that lands in the PDF must pass the same BANNED guard as stored beats: no new
// policy, just buildPlanPdfLines to collect the lines and isBuildPlanPdfBlocked
// to refuse the render. The follow-up window is the one exception: it is the
// visitor's own preference, so callers pass it separately and it meets
// FOLLOWUP_BANNED instead. The draft line below repeats on every PDF page.
export const BUILD_PLAN_PDF_DRAFT_LINE =
  "This build plan is a draft, not a commitment. Ove confirms the plan in writing.";

export type BuildPlanPdfInput = {
  name: string;
  planTitle: string;
  spoken: string;
  firstSlice: string;
  openQuestions: readonly string[];
  boundaries: string;
  shapes: readonly { label: string; spoken: string }[];
  draft?: DraftCard;
  cardUrl?: string;
};

export function buildPlanPdfLines(input: BuildPlanPdfInput): string[] {
  const lines = [
    input.name,
    input.planTitle,
    input.spoken,
    input.firstSlice,
    ...input.openQuestions,
    input.boundaries,
  ];
  for (const shape of input.shapes) lines.push(shape.label, shape.spoken);
  const draft = input.draft;
  if (draft) {
    const beats = [
      draft.goal,
      draft.constraints,
      draft.candidateArchitecture,
      draft.firstSlice,
      draft.openQuestion,
      draft.planId,
      draft.shapeChoice,
      draft.askNext,
      draft.splitA,
      draft.splitB,
      draft.observedOnScreen,
      draft.preferredContact,
      draft.confirmed,
    ];
    for (const beat of beats) {
      if (typeof beat === "string" && beat.length > 0) lines.push(beat);
    }
  }
  if (input.cardUrl) lines.push(input.cardUrl);
  return lines;
}

export function isBuildPlanPdfBlocked(lines: readonly string[], followupWindow?: string): boolean {
  return lines.some((line) => BANNED.test(line)) || (followupWindow !== undefined && FOLLOWUP_BANNED.test(followupWindow));
}
