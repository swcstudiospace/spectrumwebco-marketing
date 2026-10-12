import { describe, expect, it } from "vitest";
import { buildCallAgenda } from "./call-agenda";
import { buildCallScene } from "./call-scene";
import { DISCOVERY_CHECKLIST, type DiscoveryInput } from "./discovery-checklist";
import { DISCOVERY_PROMPTS, PROMPT_CHECKLIST_INDEX } from "./discovery-prompts";

const NOW = 1_700_000_000_000;

// One stored line per beat key. Values mirror the agenda-view fixtures:
// realistic, BANNED-clean, and cleanBeat-safe, so the deck derives from
// exactly the beats the agenda counts.
const BEAT_KEYS = [
  "goal",
  "constraints",
  "candidateArchitecture",
  "firstSlice",
  "observedOnScreen",
  "preferredTimes",
  "preferredContact",
] as const;

const BEAT_LINES: Record<(typeof BEAT_KEYS)[number], string> = {
  goal: "One recap lands in the inbox",
  constraints: "Only the studio crew may use it",
  candidateArchitecture: "A small service beside the site",
  firstSlice: "A single recap email",
  observedOnScreen: "A landing page with a signup form",
  preferredTimes: "Evenings suit us",
  preferredContact: "Email suits us",
};

describe("deck and agenda next-question agreement", () => {
  it("points at the same checklist index across all 128 stored-beat combinations", () => {
    for (let mask = 0; mask < 128; mask += 1) {
      const draft: DiscoveryInput = {};
      BEAT_KEYS.forEach((key, bit) => {
        if (mask & (1 << bit)) draft[key] = BEAT_LINES[key];
      });
      const agenda = buildCallAgenda({ draft, endsAt: null, now: NOW });
      expect(agenda, `mask ${mask}: agenda`).not.toBeNull();
      const scene = buildCallScene({ planId: "video-intake", beats: draft });
      const questions = scene.slides.find((slide) => slide.kind === "questions");
      const live = questions && questions.kind === "questions" ? questions.live : null;
      // Index resolution only, never wording: the two lists paraphrase each
      // other by construction (T8), so each side is resolved against its own
      // canonical list and only the resulting checklist indices are compared.
      const next = agenda?.next ?? null;
      const agendaIndex = next === null ? null : DISCOVERY_CHECKLIST.findIndex((item) => item.question === next);
      expect(agendaIndex === null || agendaIndex >= 0, `mask ${mask}: agenda next resolves`).toBe(true);
      const promptIndex = live === null ? -1 : DISCOVERY_PROMPTS.findIndex((prompt) => prompt === live);
      expect(promptIndex, `mask ${mask}: deck live is a canonical deck line`).toBeGreaterThanOrEqual(0);
      const deckIndex = PROMPT_CHECKLIST_INDEX[promptIndex] ?? null;
      expect(deckIndex, `mask ${mask}: deck live resolves`).not.toBeNull();
      // Done on both sides: the agenda clears next while the deck holds the
      // last topic's line.
      expect(deckIndex, `mask ${mask}: deck and agenda agree`).toBe(agendaIndex ?? 7);
    }
  });
});
