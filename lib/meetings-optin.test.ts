import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from "vitest";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));
vi.mock("@/lib/mailers", () => ({ mailMeetingRecap: vi.fn(), mailBuildPlanPdf: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { SMS_OPTOUT_SUFFIX, smsFitsBudget, smsOptinText } from "./sms";
import { sendInviteText, sendOptinText, type Meeting } from "./meetings";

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
    status: "scheduled",
    lastError: "",
    phone: "0412 345 678",
    smsOptIn: true,
    ...over,
  };
}

function optinConsent(over: Record<string, unknown> = {}) {
  return {
    phone: "61412345678",
    consentedAt: 0,
    kinds: [],
    stopped: false,
    optinDueAt: Date.now(),
    pendingMeetings: ["meet1"],
    ...over,
  };
}

function inviteConsent(over: Record<string, unknown> = {}) {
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
    byId?: Record<string, Meeting | null>;
    // The outstanding code sms:optinCodeFor returns; null means none, Error means the query fails.
    code?: string | null | Error;
  } = {},
) {
  call.mockImplementation(async (_kind, name: string, args?: Record<string, unknown>) => {
    if (name === "meetings:get") {
      const id = typeof args?.id === "string" ? args.id : fresh._id;
      if (overrides.byId && id in overrides.byId) return overrides.byId[id];
      return { ...fresh };
    }
    if (name === "sms:consentFor") return overrides.consent !== undefined ? overrides.consent : optinConsent();
    if (name === "sms:optinCodeFor") {
      if (overrides.code instanceof Error) throw overrides.code;
      return overrides.code === null ? null : { code: overrides.code ?? "4821" };
    }
    if (name === "sms:recordInviteSms") return overrides.claim ?? { ok: true, duplicate: false };
    return { ok: true };
  });
  const fetcher = vi.fn().mockResolvedValue(
    Response.json(overrides.fetchResult ?? { sid: "SM123", status: "queued" }, { status: overrides.fetchResult ? 400 : 201 }),
  );
  vi.stubGlobal("fetch", fetcher);
  return fetcher;
}

function sentFields(fetcher: Mock) {
  return new URLSearchParams(String(fetcher.mock.calls[0]?.[1]?.body));
}

const mutations = () => call.mock.calls.map(([, name]) => name as string);

beforeEach(() => {
  call.mockReset();
  vi.stubEnv("TWILIO_ACCOUNT_SID", "ACtest");
  vi.stubEnv("TWILIO_AUTH_TOKEN", "api-pass");
  vi.stubEnv("TWILIO_FROM", SENDER);
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("sendOptinText", () => {
  it("sends the meeting confirmation once without a link and marks it sent", async () => {
    const m = meeting();
    const fetcher = mockSms(m);
    await sendOptinText(m);
    expect(fetcher).toHaveBeenCalledTimes(1);
    const body = sentFields(fetcher);
    expect(body.get("To")).toBe("+61412345678");
    expect(body.get("From")).toBe("+61412000000");
    expect(body.get("Body")).toBe(smsOptinText({ code: "4821", variant: "meeting" }));
    expect(body.get("Body")).not.toMatch(/http/);
    expect(fetcher.mock.calls[0]?.[1]?.headers["idempotency-key"]).toBe(`swc-sms-optin-meet1-${Date.now()}`);
    expect(call.mock.calls).toContainEqual(
      expect.arrayContaining([
        "mutation",
        "sms:recordInviteSms",
        expect.objectContaining({ meetingId: `optin:meet1:${Date.now()}` }),
      ]),
    );
    expect(mutations()).toContain("sms:markOptinSent");
    expect(mutations()).not.toContain("sms:releaseOptin");
  });

  it("sends nothing and releases a request that has no code", async () => {
    const m = meeting();
    const fetcher = mockSms(m, { code: null });
    await sendOptinText(m);
    expect(fetcher).not.toHaveBeenCalled();
    expect(mutations()).toContain("sms:releaseOptin");
  });

  it("reads the code from optinCodeFor and sends nothing when that read fails", async () => {
    const m = meeting();
    const fetcher = mockSms(m, { code: new Error("convex down") });
    const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
    await sendOptinText(m);
    expect(fetcher).not.toHaveBeenCalled();
    expect(call.mock.calls).toContainEqual(["query", "sms:optinCodeFor", expect.objectContaining({ phone: "61412345678" })]);
    expect(mutations()).not.toContain("sms:releaseOptin");
    expect(mutations()).not.toContain("sms:recordInviteSms");
    errors.mockRestore();
  });

  it("sends the plan-only text when every pending meeting has ended", async () => {
    const m = meeting({ endsAt: Date.now() - 60_000 });
    const fetcher = mockSms(m);
    await sendOptinText(m);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(sentFields(fetcher).get("Body")).toBe(smsOptinText({ code: "4821", variant: "plan" }));
    expect(mutations()).toContain("sms:markOptinSent");
  });

  it("sends the meeting text when one pending meeting is still active", async () => {
    const ended = meeting({ _id: "ended", endsAt: Date.now() - 60_000 });
    const live = meeting({ _id: "live2", endsAt: Date.now() + 1_800_000 });
    const fetcher = mockSms(ended, {
      consent: optinConsent({ pendingMeetings: ["ended", "live2"] }),
      byId: { ended, live2: live },
    });
    await sendOptinText(ended);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(sentFields(fetcher).get("Body")).toBe(smsOptinText({ code: "4821", variant: "meeting" }));
  });

  it("treats an unreadable pending meeting as ended", async () => {
    const m = meeting({ endsAt: Date.now() - 60_000 });
    const fetcher = mockSms(m, {
      consent: optinConsent({ pendingMeetings: ["meet1", "gone"] }),
      byId: { gone: null },
    });
    await sendOptinText(m);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(sentFields(fetcher).get("Body")).toBe(smsOptinText({ code: "4821", variant: "plan" }));
  });

  it("refuses an alphanumeric sender before claiming and releases the due time", async () => {
    vi.stubEnv("TWILIO_FROM", "SpectrumWeb");
    const m = meeting();
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const fetcher = mockSms(m);
      await sendOptinText(m);
      expect(fetcher).not.toHaveBeenCalled();
      expect(mutations()).not.toContain("sms:recordInviteSms");
      expect(mutations()).toContain("sms:releaseOptin");
      expect(mutations()).not.toContain("sms:markOptinSent");
      expect(errors).toHaveBeenCalledWith("sms optin needs a number sender", {
        hop: "optin-sms",
        id: "meet1",
      });
    } finally {
      errors.mockRestore();
    }
  });

  it("releases the claim and the due time when the provider send fails", async () => {
    const m = meeting();
    const fetcher = mockSms(m, { fetchResult: { results: [{ status: "error", error: "No route" }] } });
    await sendOptinText(m);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(mutations()).toContain("sms:releaseInviteSms");
    expect(mutations()).toContain("sms:releaseOptin");
    expect(mutations()).not.toContain("sms:markOptinSent");
    expect(mutations()).not.toContain("sms:recordStop");
  });

  it("records STOP when the provider reports blocked", async () => {
    const m = meeting();
    mockSms(m, { fetchResult: { code: 21610, message: "unsubscribed", status: 400 } });
    await sendOptinText(m);
    expect(mutations()).toContain("sms:releaseInviteSms");
    expect(mutations()).toContain("sms:releaseOptin");
    expect(mutations()).toContain("sms:recordStop");
    expect(mutations()).not.toContain("sms:markOptinSent");
  });

  it("sends nothing for a stopped, confirmed, already-sent or legacy row", async () => {
    const m = meeting();
    for (const consent of [
      optinConsent({ stopped: true }),
      optinConsent({ confirmedAt: Date.now(), kinds: ["invite", "plan"] }),
      optinConsent({ optinSentAt: Date.now() }),
      { phone: "61412345678", consentedAt: Date.now(), kinds: ["invite", "plan"], stopped: false },
    ]) {
      call.mockReset();
      const fetcher = mockSms(m, { consent });
      await sendOptinText(m);
      expect(fetcher, JSON.stringify(consent)).not.toHaveBeenCalled();
      expect(mutations()).not.toContain("sms:markOptinSent");
      expect(mutations()).not.toContain("sms:releaseOptin");
    }
  });

  it("holds in quiet hours to the next Sydney window instead of releasing the due time", async () => {
    vi.setSystemTime(new Date("2026-10-09T12:00:00Z"));
    const m = meeting();
    const fetcher = mockSms(m);
    await sendOptinText(m);
    expect(fetcher).not.toHaveBeenCalled();
    expect(call.mock.calls).toContainEqual(
      expect.arrayContaining([
        "mutation",
        "sms:scheduleOptinSms",
        expect.objectContaining({ phone: "61412345678", meetingId: "meet1" }),
      ]),
    );
    expect(mutations()).not.toContain("sms:releaseOptin");
    expect(mutations()).not.toContain("sms:markOptinSent");
  });

  it("sends nothing twice on a duplicate claim", async () => {
    const m = meeting();
    const fetcher = mockSms(m, { claim: { ok: true, duplicate: true } });
    await sendOptinText(m);
    expect(fetcher).not.toHaveBeenCalled();
    expect(mutations()).not.toContain("sms:markOptinSent");
  });
});

describe("sendInviteText", () => {
  it("texts the stored phone once after YES and confirms the claim", async () => {
    const m = meeting();
    const fetcher = mockSms(m, { consent: inviteConsent() });
    await sendInviteText(m);
    expect(fetcher).toHaveBeenCalledTimes(1);
    const body = sentFields(fetcher);
    expect(body.get("To")).toBe("+61412345678");
    expect(body.get("Body")).toContain(`/meeting/${TOKEN}`);
    expect(body.get("Body")).not.toContain(KEY);
    expect(body.get("Body")).toContain("Reply STOP");
    expect(mutations()).toContain("sms:confirmInviteSms");
    expect(mutations()).not.toContain("sms:releaseInviteSms");
  });

  it("refuses the invite once the per-call SMS budget is spent, invite included", async () => {
    const m = meeting({ resourcesSent: ["sms:plan", "sms:invite"] });
    const fetcher = mockSms(m, { consent: inviteConsent() });
    await sendInviteText(m);
    expect(fetcher).not.toHaveBeenCalled();
    expect(mutations()).not.toContain("sms:recordInviteSms");
    expect(mutations()).not.toContain("sms:confirmInviteSms");
  });

  it("records the sent invite against the per-call SMS budget", async () => {
    const m = meeting({ tavusConversationId: "conv1" });
    const fetcher = mockSms(m, { consent: inviteConsent() });
    await sendInviteText(m);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(call.mock.calls).toContainEqual([
      "mutation",
      "draft:markResourceSent",
      expect.objectContaining({ conversationId: "conv1", plan: "sms:invite" }),
    ]);
  });

  it("holds in quiet hours to the next Sydney window instead of dropping the text", async () => {
    vi.setSystemTime(new Date("2026-10-09T12:00:00Z"));
    const m = meeting();
    const fetcher = mockSms(m, { consent: inviteConsent() });
    await sendInviteText(m);
    expect(fetcher).not.toHaveBeenCalled();
    expect(call.mock.calls).toContainEqual(
      expect.arrayContaining([
        "mutation",
        "sms:scheduleInviteSms",
        expect.objectContaining({ meetingId: "meet1" }),
      ]),
    );
    expect(mutations()).not.toContain("sms:recordInviteSms");
    expect(mutations()).not.toContain("sms:confirmInviteSms");
  });

  it("sends nothing for an ended meeting, an unconfirmed row or an unticked box", async () => {
    const ended = meeting({ endsAt: Date.now() - 60_000 });
    const cases: { name: string; fresh: Meeting; consent: Record<string, unknown> | null }[] = [
      {
        name: "ended",
        fresh: ended,
        consent: inviteConsent(),
      },
      {
        name: "unconfirmed",
        fresh: meeting(),
        consent: { phone: "61412345678", consentedAt: Date.now(), kinds: ["invite", "plan"], stopped: false },
      },
      {
        name: "unticked",
        fresh: meeting({ smsOptIn: false }),
        consent: inviteConsent(),
      },
    ];
    for (const { name, fresh, consent } of cases) {
      call.mockReset();
      const fetcher = mockSms(fresh, { consent });
      await sendInviteText(fresh);
      expect(fetcher, name).not.toHaveBeenCalled();
      expect(mutations()).not.toContain("sms:confirmInviteSms");
    }
  });

  it("sends nothing to a confirmed number that later replied STOP", async () => {
    const m = meeting();
    const fetcher = mockSms(m, { consent: inviteConsent({ stopped: true }) });
    await sendInviteText(m);
    expect(fetcher).not.toHaveBeenCalled();
    expect(mutations()).not.toContain("sms:recordInviteSms");
    expect(mutations()).not.toContain("sms:confirmInviteSms");
  });

  it("holds in quiet hours and records STOP when blocked", async () => {
    const m = meeting();
    vi.setSystemTime(new Date("2026-10-09T12:00:00Z"));
    const quiet = mockSms(m, { consent: inviteConsent() });
    await sendInviteText(m);
    expect(quiet).not.toHaveBeenCalled();
    vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
    call.mockReset();
    mockSms(m, { consent: inviteConsent(), fetchResult: { code: 21610, message: "unsubscribed", status: 400 } });
    await sendInviteText(m);
    expect(mutations()).toContain("sms:releaseInviteSms");
    expect(mutations()).toContain("sms:recordStop");
    expect(mutations()).not.toContain("sms:confirmInviteSms");
  });
});

describe("optin copy budget", () => {
  it("keeps both confirmation variants to one GSM-7 segment", async () => {
    for (const variant of ["meeting", "plan"] as const) {
      const text = smsOptinText({ code: "4821", variant });
      expect(text.endsWith(SMS_OPTOUT_SUFFIX)).toBe(true);
      expect(smsFitsBudget(text, 1)).toBe(true);
    }
    expect(smsOptinText({ code: "4821", variant: "meeting" }).length).toBe(129);
    expect(smsOptinText({ code: "4821", variant: "plan" }).length).toBe(132);
  });
});
