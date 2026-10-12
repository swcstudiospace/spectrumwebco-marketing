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
  "Are there any AI or Web3 parts, and what do they need to do?",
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

// Same order as the pace tool: goal, then constraints, then a draft stack,
// then the first slice, then who decides.
export function nextPrompt(beats?: DiscoveryBeats): string {
  if (!beats?.goal) return DISCOVERY_PROMPTS[0];
  if (!beats.constraints) return DISCOVERY_PROMPTS[6];
  if (!beats.candidateArchitecture) return DISCOVERY_PROMPTS[5];
  if (!beats.firstSlice) return DISCOVERY_PROMPTS[7];
  return DISCOVERY_PROMPTS[8];
}
// lib/discovery-checklist.ts mirrors the product-build order above for the room checklist.
