import { describe, expect, it } from "vitest";
import {
  BANNED,
  buildPlanPdfLines,
  canonicalPlanId,
  cardPath,
  cleanBeat,
  cleanFollowupWindow,
  emailCardPath,
  FOLLOWUP_BANNED,
  isBuildPlanPdfBlocked,
  paceLine,
  readbackSay,
  SAY,
  screenObserved,
} from "./draft";

describe("cleanBeat", () => {
  it("rejects an empty line and a price or a week count", () => {
    expect(cleanBeat("   ")).toEqual({ ok: false, reason: "empty" });
    expect(cleanBeat("It costs $500 a month")).toEqual({ ok: false, reason: "blocked" });
    expect(cleanBeat("about 4 weeks")).toEqual({ ok: false, reason: "blocked" });
  });

  it("rejects spoken money, amounts, rates and effort", () => {
    for (const line of [
      "about fifty k",
      "50k a month",
      "two hundred dollars",
      "AUD 5,000",
      "per month",
      "3 months",
      "two sprints",
      "a ballpark figure",
      "We can finish in one day",
      "1 day of work",
    ]) {
      expect(cleanBeat(line), line).toEqual({ ok: false, reason: "blocked" });
    }
  });

  it("rejects foreign currency signs, codes and money words after a count", () => {
    for (const line of [
      "€500 a month",
      "£2,000 up front",
      "¥50,000",
      "＄500",
      "￥500",
      "₹25,000",
      "AUD 500",
      "NZD 900",
      "500 dollars",
      "five euros",
      "300 pounds",
      "10,000 yen",
      "250 cents",
    ]) {
      expect(cleanBeat(line), line).toEqual({ ok: false, reason: "blocked" });
    }
  });

  it("keeps ordinary sentences without a currency amount", () => {
    for (const line of [
      "Keep the pound key on the keyboard",
      "The euro-zone notes stay in the recap",
      "We review the sign-up flow together",
    ]) {
      expect(cleanBeat(line), line).toEqual({ ok: true, text: line });
    }
  });

  it("keeps a plain beat", () => {
    expect(cleanBeat("  One recap inbox.  ")).toEqual({ ok: true, text: "One recap inbox." });
    for (const line of [
      "One role first, sign-in without passwords",
      "The operator rates the job as done",
      "Launch after the trade show",
    ]) {
      expect(cleanBeat(line), line).toEqual({ ok: true, text: line });
    }
  });
});

describe("BANNED dates and pricing words", () => {
  const MONTHS = ["January", "February", "March", "April", "June", "July", "August", "September", "October", "November", "December"];
  const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  it("holds every sentence naming a month other than May", () => {
    for (const month of MONTHS) {
      expect(BANNED.test(`We could ship by ${month}.`), month).toBe(true);
      expect(BANNED.test(`${month.toLowerCase()} works for the review`), month).toBe(true);
    }
  });

  it("holds every sentence naming a weekday, singular or plural", () => {
    for (const day of WEEKDAYS) {
      expect(BANNED.test(`I will check that next ${day}.`), day).toBe(true);
      expect(BANNED.test(`We meet on ${day}s.`), day).toBe(true);
    }
  });

  it("holds May only where it reads as a date", () => {
    for (const line of [
      "We could ship by May.",
      "We start in May.",
      "Ove follows up May 3.",
      "The review is on the 3rd of May.",
      "The review is on 3 May.",
      "The review is on the 21st May, after the demo.",
      "We launch this May.",
      "Next May we start the second slice.",
      "Early May works for the review",
      "Kick off mid-May",
      "until the end of May",
    ]) {
      expect(BANNED.test(line), line).toBe(true);
    }
    for (const line of [
      "We may start with the API.",
      "This may take a while to settle.",
      "You may want a second role later.",
      "The 2nd may need a review.",
      "Step 3 may fail without a retry.",
      "May I ask what the one job is?",
    ]) {
      expect(BANNED.test(line), line).toBe(false);
    }
  });

  it("holds quarters and abbreviated months or weekdays in date form", () => {
    for (const line of ["We aim for Q3.", "Mar 3 is the demo", "Demo on 3 Mar", "the 3rd of Sept", "Tue 4 works", "Fri, 7th"]) {
      expect(BANNED.test(line), line).toBe(true);
    }
    for (const line of ["Use the sat nav for the field team", "The sun sets the theme", "Mon, the operator, signs in", "We wed the API to the board", "Mar the layout as little as possible"]) {
      expect(BANNED.test(line), line).toBe(false);
    }
  });

  it("holds costs, costing and pricing", () => {
    for (const line of ["Costs vary.", "Ove is costing the slice", "The pricing comes in writing"]) {
      expect(BANNED.test(line), line).toBe(true);
    }
  });
});

describe("follow-up window guard", () => {
  const windowText = "Tuesday afternoon, Sydney time";

  it("stores the visitor's weekday or month window but refuses a price, date or effort in it", () => {
    expect(cleanFollowupWindow(`  ${windowText} `)).toEqual({ ok: true, text: windowText });
    expect(cleanFollowupWindow("Mornings in March")).toEqual({ ok: true, text: "Mornings in March" });
    for (const line of ["$40k Tuesday", "2026-11-15", "about four weeks", "Tuesday, pricing first"]) {
      expect(cleanFollowupWindow(line), line).toEqual({ ok: false, reason: "blocked" });
    }
    expect(cleanBeat(windowText)).toEqual({ ok: false, reason: "blocked" });
  });

  it("keeps every pre-widening class and none of the calendar ones", () => {
    expect(FOLLOWUP_BANNED.test(windowText)).toBe(false);
    expect(BANNED.test(windowText)).toBe(true);
    for (const line of ["It costs $500 a month", "team of three", "per hour", "3 months", "50k"]) {
      expect(FOLLOWUP_BANNED.test(line), line).toBe(true);
    }
  });

  it("lets the window through the PDF guard and the readback, but still refuses a priced window", () => {
    const input = {
      name: "Ada",
      planTitle: "Intake",
      spoken: "Route intake into a shared calendar.",
      firstSlice: "Start with an intake form.",
      openQuestions: [],
      boundaries: "A draft for discussion.",
      shapes: [],
      draft: { goal: "Ship the intake", preferredContact: "email", preferredTimes: windowText },
    };
    expect(isBuildPlanPdfBlocked(buildPlanPdfLines(input), windowText)).toBe(false);
    expect(isBuildPlanPdfBlocked(buildPlanPdfLines(input), "$40k Tuesday")).toBe(true);
    expect(readbackSay(input.draft)).toContain(`You'd like Ove to follow up by email around ${windowText}`);
  });
});

describe("readbackSay", () => {
  it("says the card is empty", () => {
    expect(readbackSay({})).toBe(SAY.readbackEmpty);
  });

  it("speaks only the stored goal", () => {
    expect(readbackSay({ goal: "Ship the intake" })).toBe(
      "The goal is Ship the intake. Correct one line if I've got that wrong. This is a draft. Ove confirms it in writing.",
    );
  });

  it("announces the new SAY lines without an address", () => {
    for (const say of [SAY.resourceSent, SAY.resourceDuplicate, SAY.resourceFailed, SAY.preferenceNoted, SAY.screenKind]) {
      expect(say).not.toContain("@");
    }
    expect(SAY.screenObserved("dashboard")).toContain("dashboard");
    expect(SAY.screenObserved("code")).toContain("code");
    expect(screenObserved("dashboard")).toContain("dashboard");
  });

  it("reads back the screen and follow-up bits only when set", () => {
    expect(readbackSay({ goal: "Ship the intake" })).not.toContain("On screen you showed");
    expect(readbackSay({ goal: "Ship the intake" })).not.toContain("follow up");
    expect(readbackSay({ goal: "Ship it", observedOnScreen: "dashboard: revenue chart" })).toContain(
      "On screen you showed dashboard: revenue chart",
    );
    expect(readbackSay({ preferredContact: "email", preferredTimes: "Tuesday afternoon" })).toContain(
      "You'd like Ove to follow up by email around Tuesday afternoon",
    );
    expect(readbackSay({ preferredContact: "phone" })).toContain("You'd like Ove to follow up by phone");
  });
});

describe("paceLine", () => {
  const empty = {};

  it("plays back when they are rushed", () => {
    expect(paceLine({ cue: "rushed", endsAt: Date.now() + 20 * 60_000, now: Date.now(), draft: empty })).toEqual({
      action: "readback",
      say: "We've only got a few minutes. I'll play back what's on the card, and you can correct one line.",
    });
  });

  it("asks the one job when there is time and no goal", () => {
    const now = Date.now();
    expect(paceLine({ cue: "detail", endsAt: now + 30 * 60_000, now, draft: empty })).toEqual({
      action: "ask",
      say: "What's the one job this product has to do?",
    });
  });

  it("plays back when only a few minutes remain", () => {
    const now = Date.now();
    expect(paceLine({ cue: "detail", endsAt: now + 3 * 60_000, now, draft: empty }).action).toBe("readback");
  });
});

describe("emailCardPath", () => {
  const token = "a".repeat(32);
  const key = "b".repeat(32);

  it("keys a valid key into the fragment", () => {
    expect(emailCardPath(token, key)).toBe(`${cardPath(token)}#k=${key}`);
  });

  it("falls back to the plain path for missing or malformed keys", () => {
    const plain = cardPath(token);
    expect(emailCardPath(token, undefined)).toBe(plain);
    expect(emailCardPath(token, "")).toBe(plain);
    expect(emailCardPath(token, "B".repeat(32))).toBe(plain);
    expect(emailCardPath(token, "b".repeat(31))).toBe(plain);
    expect(emailCardPath(token, "b".repeat(33))).toBe(plain);
    expect(emailCardPath(token, `k=${key}`)).toBe(plain);
  });

  it("falls back to the plain path for a malformed token", () => {
    expect(emailCardPath("XYZ", key)).toBe(cardPath("XYZ"));
    expect(emailCardPath("", key)).toBe(cardPath(""));
  });

  it("never emits a query string", () => {
    for (const result of [emailCardPath(token, key), emailCardPath(token, undefined)]) {
      expect(result).not.toContain("?");
    }
  });
});

describe("canonicalPlanId", () => {
  it("maps pre-rename stored ids, keeps current ids and rejects unknown ids", () => {
    expect(canonicalPlanId("agent-swarm")).toBe("swarm");
    expect(canonicalPlanId("agent-substrate")).toBe("substrate");
    expect(canonicalPlanId("swarm")).toBe("swarm");
    expect(canonicalPlanId("nope")).toBeNull();
  });
});
