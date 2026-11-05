import type { DraftCard } from "@/convex/lib/draft";
import { must } from "@/lib/must";

// Discovery checklist for the thirty-minute intro call, in the
// docs/ming/28-question-checklist.md "Product-build order" sequence.
// Every line below was pre-checked against BANNED at author time (no price,
// date, effort or team-size text); lib/discovery-checklist.test.ts re-checks
// that on every run. Wording here is fixed: the room and the PDF read this
// list, never a re-derived copy.

export type ChecklistItem = { id: string; question: string };

export const DISCOVERY_CHECKLIST: readonly ChecklistItem[] = [
  { id: "q1", question: "What is the one job the product must do?" },
  { id: "q2", question: "Who uses it, and who must not use it?" },
  { id: "q3", question: "What exists already, and what stalled it?" },
  { id: "q4", question: "What does it need to connect to?" },
  { id: "q5", question: "What must stay: stack, compliance, residency, vendors?" },
  { id: "q6", question: "What would a good first release prove?" },
  { id: "q7", question: "What timing do you have in mind, in your words?" },
  { id: "q8", question: "Who decides, and who owns the code and accounts?" },
];

// The 22/8 split: about 22 minutes for questions, about 8 for everything
// else (self-introduction, rapport asides, spoken draft, playback, next
// steps), inside a 30-minute booked call.
export const DISCOVERY_MINUTES = { total: 30, questions: 22, wrap: 8 } as const;

export type ChecklistProgress = { answered: number; total: number; next: string | null; done: boolean };

export type DiscoveryInput = Pick<
  DraftCard,
  | "goal"
  | "constraints"
  | "candidateArchitecture"
  | "firstSlice"
  | "openQuestion"
  | "observedOnScreen"
  | "preferredContact"
  | "preferredTimes"
>;

// Fixed beat mapping, index-aligned with DISCOVERY_CHECKLIST. Constraints is
// shared: it answers both who uses it (q2) and what must stay (q5). A stored
// openQuestion is a pending thread for Ove and marks no item on its own.
const SOURCES: readonly (keyof DiscoveryInput)[] = [
  "goal",
  "constraints",
  "observedOnScreen",
  "candidateArchitecture",
  "constraints",
  "firstSlice",
  "preferredTimes",
  "preferredContact",
];

// Pure function: no I/O, no Date, no AI calls. Whitespace-only beats count
// as unanswered.
function progressFlags(draft?: DiscoveryInput): boolean[] {
  return DISCOVERY_CHECKLIST.map((_item, index) => {
    const raw = draft?.[must(SOURCES[index], "beat source")];
    return typeof raw === "string" && raw.trim().length > 0;
  });
}

// D-10: the deck's live question derives from the same next topic as the
// agenda, so both sides resolve to one checklist index. Returns null when
// every topic is noted; the deck then holds the last topic's line.
export function checklistNextIndex(draft?: DiscoveryInput): number | null {
  const nextIndex = progressFlags(draft).indexOf(false);
  return nextIndex === -1 ? null : nextIndex;
}

export function checklistProgress(draft?: DiscoveryInput): ChecklistProgress {
  const flags = progressFlags(draft);
  const answered = flags.filter((flag) => flag).length;
  const nextIndex = flags.indexOf(false);
  return {
    answered,
    total: DISCOVERY_CHECKLIST.length,
    next: nextIndex === -1 ? null : must(DISCOVERY_CHECKLIST[nextIndex], "checklist item").question,
    done: answered === DISCOVERY_CHECKLIST.length,
  };
}
