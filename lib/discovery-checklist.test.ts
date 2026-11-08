import { describe, expect, it } from "vitest";
import { BANNED } from "@/convex/lib/draft";
import { DISCOVERY_CHECKLIST, DISCOVERY_MINUTES, checklistNextIndex, checklistProgress } from "./discovery-checklist";
import { DISCOVERY_PROMPTS } from "./discovery-prompts";
import { must } from "@/lib/must";

const FIRST = must(DISCOVERY_CHECKLIST[0], "first checklist item");

describe("DISCOVERY_CHECKLIST", () => {
  it("holds the eight product-build questions in docs/ming/28 order", () => {
    expect(DISCOVERY_CHECKLIST.map((item) => item.id)).toEqual([
      "q1",
      "q2",
      "q3",
      "q4",
      "q5",
      "q6",
      "q7",
      "q8",
    ]);
    expect(DISCOVERY_CHECKLIST.map((item) => item.question)).toEqual([
      "What is the one job the product must do?",
      "Who uses it, and who must not use it?",
      "What exists already, and what stalled it?",
      "What does it need to connect to?",
      "What must stay: stack, compliance, residency, vendors?",
      "What would a good first release prove?",
      "What timing do you have in mind, in your words?",
      "Who decides, and who owns the code and accounts?",
    ]);
  });

  it("splits the thirty minutes into 22 for questions and 8 for wrap", () => {
    expect(DISCOVERY_MINUTES.total).toBe(30);
    expect(DISCOVERY_MINUTES.questions).toBe(22);
    expect(DISCOVERY_MINUTES.wrap).toBe(8);
    expect(DISCOVERY_MINUTES.questions + DISCOVERY_MINUTES.wrap).toBe(DISCOVERY_MINUTES.total);
  });

  it("leaves every question unanswered on an empty draft", () => {
    expect(checklistProgress()).toEqual({
      answered: 0,
      total: 8,
      next: FIRST.question,
      done: false,
    });
    expect(checklistProgress({}).next).toBe(FIRST.question);
  });

  it("marks all eight answered on a full draft and clears next", () => {
    const progress = checklistProgress({
      goal: "One recap inbox",
      constraints: "Keep the calendar tool",
      candidateArchitecture: "Next.js on Vercel",
      firstSlice: "One form",
      openQuestion: "Which inbox first?",
      observedOnScreen: "A dashboard",
      preferredContact: "Email",
      preferredTimes: "Mornings",
    });
    expect(progress).toEqual({ answered: 8, total: 8, next: null, done: true });
  });

  it("counts whitespace-only beats as unanswered", () => {
    const progress = checklistProgress({ goal: "   ", constraints: "" });
    expect(progress.answered).toBe(0);
    expect(progress.next).toBe(FIRST.question);
    expect(progress.done).toBe(false);
  });

  it("marks q8 alone when only a contact preference is stored", () => {
    const progress = checklistProgress({ preferredContact: "Email" });
    expect(progress.answered).toBe(1);
    expect(progress.done).toBe(false);
    expect(progress.next).toBe(FIRST.question);
  });

  it("pins each checklist question to the deck prompts without drifting", () => {
    const promptsText = DISCOVERY_PROMPTS.join("\n").toLowerCase();
    // [checklist id, checklist-side phrase, deck-prompts fragment]. The deck
    // paraphrases two lines ("must not use" <-> "without it", "must stay" <->
    // "have to stay"), so the pin maps the paraphrase instead of pretending
    // the wording matches verbatim.
    const pins: ReadonlyArray<readonly [string, string, string]> = [
      ["q1", "job", "job"],
      ["q2", "must not use", "without it"],
      ["q3", "stalled", "stalled"],
      ["q4", "connect", "connect"],
      ["q5", "must stay", "have to stay"],
      ["q6", "first release", "first release"],
      ["q8", "owns", "owns"],
    ];
    for (const [id, checklistPhrase, promptsFragment] of pins) {
      const item = DISCOVERY_CHECKLIST.find((entry) => entry.id === id)!;
      expect(item.question.toLowerCase(), `${id} checklist wording`).toContain(checklistPhrase);
      expect(promptsText, `${id} deck wording`).toContain(promptsFragment);
    }
    // q7 timing is captured in the visitor's words and has no deck line by
    // design: the checklist keeps the timing question, the deck keeps no
    // timing or commitment line. Either side drifting fails here.
    expect(must(DISCOVERY_CHECKLIST[6], "checklist q7").question.toLowerCase()).toContain("timing");
    expect(promptsText).not.toContain("timing");
    expect(promptsText).not.toContain("commitment");
  });

  it("keeps every checklist question inside the BANNED guard", () => {
    for (const item of DISCOVERY_CHECKLIST) expect(BANNED.test(item.question), item.id).toBe(false);
  });
});

describe("checklistNextIndex", () => {
  it("returns the first unanswered topic as an index", () => {
    expect(checklistNextIndex()).toBe(0);
    expect(checklistNextIndex({})).toBe(0);
    expect(checklistNextIndex({ goal: "One recap lands in the inbox" })).toBe(1);
    expect(checklistNextIndex({ goal: "One recap lands in the inbox", constraints: "Only the studio crew may use it" })).toBe(2);
  });

  it("returns null once every topic is noted", () => {
    expect(
      checklistNextIndex({
        goal: "One recap lands in the inbox",
        constraints: "Only the studio crew may use it",
        observedOnScreen: "A landing page with a signup form",
        candidateArchitecture: "A small service beside the site",
        firstSlice: "A single recap email",
        preferredTimes: "Evenings suit us",
        preferredContact: "Email suits us",
      }),
    ).toBeNull();
  });

  it("agrees with the next question of checklistProgress", () => {
    const draft = { goal: "One recap lands in the inbox" };
    const progress = checklistProgress(draft);
    expect(progress.next).toBe(DISCOVERY_CHECKLIST[checklistNextIndex(draft)!]?.question);
  });
});
