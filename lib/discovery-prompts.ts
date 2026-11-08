import { must } from "@/lib/must";

// Questions the room can show while Ming is still in discovery. Wording follows
// docs/ming/04-discovery-questions.md (Ship a Product) and drops any line that
// would steer the screen toward a date, a count, or a price. Ming still asks
// from the knowledge document; this list is only what the deck may display.
export const DISCOVERY_PROMPTS = [
  "What's the one job this has to do?",
  "Who uses it, and what do they do today without it?",
  "What exists already: an idea, designs, a prototype, or something live?",
  "If it stalled, what stalled it?",
  "What does it need to connect to?",
  "Are there any SI or Web3 parts, and what do they need to do?",
  "Which tools or vendors have to stay?",
  "What would a good first release look like?",
  "Who else decides, and who owns the code and accounts today?",
] as const;

export type DiscoveryBeats = {
  goal?: string;
  constraints?: string;
  candidateArchitecture?: string;
  firstSlice?: string;
};

// D-10: one next question. The deck's live line derives from
// checklistProgress of the beats, so the deck and the agenda resolve to the
// same DISCOVERY_CHECKLIST index by construction. Checklist-index-aligned:
// each entry names the DISCOVERY_PROMPTS line shown while that topic is next.
// q2 points at the vendors line: constraints answers q2 and q5 together, so
// q5 is never itself next and the vendors line doubles as the must-stay
// probe once the goal is known (this preserves the goal-known deck step).
// q7 points at the SI/Web3 probe: the deck keeps no timing line by design,
// and the probe is the standing extra line rather than a stall question
// about already-noted topics.
export const CHECKLIST_PROMPT_INDEX: readonly number[] = [0, 6, 2, 4, 6, 7, 5, 8];

// Prompt-index-aligned reverse map for the contradiction test: each deck line
// that can go live resolves to the checklist index it points at, or null
// when the line never goes live.
export const PROMPT_CHECKLIST_INDEX: readonly (number | null)[] = [0, null, 2, null, 3, 6, 1, 5, 7];

// The deck live line for a checklist next index. Null (every topic noted)
// holds the last topic's line; the agenda's next is null in the same state.
// Index the tables directly: DISCOVERY_PROMPTS[CHECKLIST_PROMPT_INDEX[i]]
// forward, PROMPT_CHECKLIST_INDEX[promptIndex] back.
export function deckLivePrompt(nextIndex: number | null): string {
  return must(DISCOVERY_PROMPTS[CHECKLIST_PROMPT_INDEX[nextIndex ?? DISCOVERY_CHECKLIST_LAST_INDEX] ?? 0], "discovery prompt");
}

const DISCOVERY_CHECKLIST_LAST_INDEX = 7;
