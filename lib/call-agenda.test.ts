import { describe, expect, it } from "vitest";
import { DISCOVERY_CHECKLIST, DISCOVERY_MINUTES } from "./discovery-checklist";
import { buildCallAgenda } from "./call-agenda";

const NOW = 1_700_000_000_000;
const MIN = 60_000;

describe("buildCallAgenda", () => {
  it("passes counts and the next question through from a partial draft", () => {
    const agenda = buildCallAgenda({
      draft: { goal: "One recap lands in the inbox", constraints: "Only the studio crew may use it" },
      now: NOW,
    });
    expect(agenda).not.toBeNull();
    // goal answers q1; constraints answers both q2 and q5.
    expect(agenda?.answered).toBe(3);
    expect(agenda?.total).toBe(8);
    expect(agenda?.next).toBe(DISCOVERY_CHECKLIST[2].question);
  });

  it("treats whitespace-only beats as unanswered", () => {
    const agenda = buildCallAgenda({ draft: { goal: "   " }, now: NOW });
    expect(agenda?.answered).toBe(0);
    expect(agenda?.next).toBe(DISCOVERY_CHECKLIST[0].question);
  });

  it("stays in discovery with no endsAt and leaves minutesLeft null", () => {
    const agenda = buildCallAgenda({
      draft: { goal: "One recap lands in the inbox" },
      now: NOW,
    });
    expect(agenda?.phase).toBe("discovery");
    expect(agenda?.minutesLeft).toBeNull();
  });

  it("enters wrap at exactly the wrap boundary and stays in discovery just above it", () => {
    const at = buildCallAgenda({
      draft: { goal: "One recap lands in the inbox" },
      endsAt: NOW + DISCOVERY_MINUTES.wrap * MIN,
      now: NOW,
    });
    expect(at?.phase).toBe("wrap");
    const above = buildCallAgenda({
      draft: { goal: "One recap lands in the inbox" },
      endsAt: NOW + DISCOVERY_MINUTES.wrap * MIN + 1,
      now: NOW,
    });
    expect(above?.phase).toBe("discovery");
  });

  it("reports over just past endsAt", () => {
    const agenda = buildCallAgenda({
      draft: { goal: "One recap lands in the inbox" },
      endsAt: NOW,
      now: NOW + 1,
    });
    expect(agenda?.phase).toBe("over");
  });

  it("rounds minutesLeft up to the whole minute", () => {
    const agenda = buildCallAgenda({
      draft: { goal: "One recap lands in the inbox" },
      endsAt: NOW + 14.2 * MIN,
      now: NOW,
    });
    expect(agenda?.minutesLeft).toBe(15);
  });

  it("returns a 0-of-8 agenda when only endsAt is known", () => {
    const agenda = buildCallAgenda({ endsAt: NOW + 20 * MIN, now: NOW });
    expect(agenda?.answered).toBe(0);
    expect(agenda?.total).toBe(8);
    expect(agenda?.next).toBe(DISCOVERY_CHECKLIST[0].question);
    expect(agenda?.minutesLeft).toBe(20);
  });

  it("returns null when both inputs are missing", () => {
    expect(buildCallAgenda({ draft: undefined, endsAt: null, now: NOW })).toBeNull();
    expect(buildCallAgenda({ draft: undefined, endsAt: undefined, now: NOW })).toBeNull();
  });
});
