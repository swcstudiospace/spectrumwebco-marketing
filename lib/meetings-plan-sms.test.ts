import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from "vitest";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));
vi.mock("@/lib/mailers", () => ({ mailMeetingRecap: vi.fn(), mailBuildPlanPdf: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { sendPlanLinkText, type Meeting } from "./meetings";

const call = vi.mocked(convexCall);

const TOKEN = "ab".repeat(16);
const KEY = "c".repeat(32);
const SENDER = "0412000000";

function meeting(over: Partial<Meeting> = {}): Meeting {
  return {
    _id: "meet1",
    name: "Ada Lovelace",
    email: "ada@example.com",
    topic: "Shape the intake flow",
    mode: "now",
    startsAt: Date.now(),
    endsAt: Date.now() + 1_800_000,
    timezone: "Australia/Sydney",
    siteUrl: "https://example.test",
    cardToken: TOKEN,
    emailKey: KEY,
    status: "completed",
    lastError: "",
    phone: "0412 345 678",
    smsOptIn: true,
    phoneCallId: "CA123",
    draft: { planId: "video-intake", goal: "Shape the intake flow" },
    ...over,
  };
}

function planConsent(over: Record<string, unknown> = {}) {
  return {
    phone: "61412345678",
    consentedAt: Date.now(),
    confirmedAt: Date.now(),
    kinds: ["invite", "plan"],
    stopped: false,
    ...over,
  };
}

function mockSms(
  fresh: Meeting,
  overrides: {
    consent?: Record<string, unknown> | null;
    claim?: { ok: boolean; duplicate: boolean };
    fetchResult?: Record<string, unknown>;
  } = {},
) {
  call.mockImplementation(async (_kind, name: string) => {
    if (name === "meetings:get") return { ...fresh };
    if (name === "sms:consentFor") return overrides.consent !== undefined ? overrides.consent : planConsent();
    if (name === "sms:recordInviteSms") return overrides.claim ?? { ok: true, duplicate: false };
    if (name === "voice:schedulePlanSms") return { ok: true, at: Date.now() + 3_600_000 };
    return { ok: true };
  });
  const fetcher = vi.fn().mockResolvedValue(
    Response.json(overrides.fetchResult ?? { sid: "SM123", status: "queued" }, { status: overrides.fetchResult ? 400 : 201 }),
  );
  vi.stubGlobal("fetch", fetcher);
  return fetcher;
}

const mutations = () => call.mock.calls.map(([, name]) => name as string);

beforeEach(() => {
  call.mockReset();
  vi.stubEnv("TWILIO_ACCOUNT_SID", "ACtest");
  vi.stubEnv("TWILIO_AUTH_TOKEN", "api-pass");
  vi.stubEnv("TWILIO_FROM", SENDER);
  vi.useFakeTimers();
  // 14:00 Sydney — allowed window.
  vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("sendPlanLinkText quiet-hours hold", () => {
  it("reschedules at the next Sydney window instead of vanishing when quiet hours start", async () => {
    // 23:00 Sydney: quiet. A call that scheduled just before 20:00 can land here.
    vi.setSystemTime(new Date("2026-10-09T12:00:00Z"));
    const m = meeting();
    const fetcher = mockSms(m);
    await sendPlanLinkText(m);
    expect(fetcher).not.toHaveBeenCalled();
    expect(mutations()).toContain("voice:schedulePlanSms");
    expect(mutations()).not.toContain("sms:recordInviteSms");
    expect(call.mock.calls).toContainEqual(
      expect.arrayContaining(["mutation", "voice:schedulePlanSms", expect.objectContaining({ meetingId: "meet1" })]),
    );
  });

  it("texts in the allowed window without holding", async () => {
    const m = meeting();
    const fetcher = mockSms(m);
    await sendPlanLinkText(m);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(mutations()).toContain("sms:recordInviteSms");
    expect(mutations()).not.toContain("voice:schedulePlanSms");
  });
});
