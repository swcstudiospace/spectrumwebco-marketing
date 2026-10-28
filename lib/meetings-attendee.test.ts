import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from "vitest";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));
vi.mock("@/lib/mailers", () => ({ mailMeetingRecap: vi.fn(), mailBuildPlanPdf: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { mailBuildPlanPdf } from "@/lib/mailers";
import { SMS_OPTOUT_SUFFIX, smsFitsBudget } from "./sms";
import { sendAttendeePdf, type Meeting } from "./meetings";

const call = vi.mocked(convexCall);
const mailPdf = vi.mocked(mailBuildPlanPdf);

const TOKEN = "ab".repeat(16);
const KEY = "c".repeat(32);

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
    draft: { planId: "video-intake", goal: "Shape the intake flow" },
    transcript: [{ role: "user", content: "Hello from the intro call" }],
    ...over,
  };
}

beforeEach(() => {
  call.mockReset();
  mailPdf.mockReset();
  mailPdf.mockResolvedValue(true);
  call.mockImplementation(async (_kind, name: string) => {
    if (name === "meetings:claimBuildPlanPdf") return { claimed: true, duplicate: false, claimedAt: 111 };
    if (name === "meetings:get") return { buildPlanPdfClaimedAt: 123 };
    return null;
  });
});
describe("sendAttendeePdf", () => {
  it("skips silently when no plan sits on the draft card", async () => {
    expect(await sendAttendeePdf(meeting({ draft: { goal: "Shape the intake flow" } }))).toBe(true);
    expect(call).not.toHaveBeenCalled();
    expect(mailPdf).not.toHaveBeenCalled();
  });

  it("skips silently when neither transcript nor beats exist", async () => {
    expect(await sendAttendeePdf(meeting({ draft: { planId: "video-intake" }, transcript: [] }))).toBe(true);
    expect(call).not.toHaveBeenCalled();
    expect(mailPdf).not.toHaveBeenCalled();
  });

  it("skips silently when the meeting has no email", async () => {
    expect(await sendAttendeePdf(meeting({ email: "" }))).toBe(true);
    expect(call).not.toHaveBeenCalled();
    expect(mailPdf).not.toHaveBeenCalled();
  });

  it("sends once on first claim and confirms the sent marker", async () => {
    expect(await sendAttendeePdf(meeting())).toBe(true);
    expect(mailPdf).toHaveBeenCalledTimes(1);
    expect(mailPdf).toHaveBeenCalledWith({
      name: "Ada Lovelace",
      email: "ada@example.com",
      planId: "video-intake",
      deckUrl: "https://example.test/ming/presentations/video-intake.pdf",
      draft: { planId: "video-intake", goal: "Shape the intake flow" },
      cardUrl: `https://example.test/meeting/${TOKEN}`,
      idempotencyKey: "swc-build-plan-meet1",
    });
    expect(String(mailPdf.mock.calls[0]?.[0].cardUrl)).not.toContain("#k=");
    expect(call.mock.calls.map(([, name]) => name)).toEqual([
      "meetings:claimBuildPlanPdf",
      "meetings:markBuildPlanPdfSent",
      "meetings:get",
    ]);
  });

  it("sends never when the claim reports a duplicate", async () => {
    call.mockImplementation(async (_kind, name: string) => {
      if (name === "meetings:claimBuildPlanPdf") return { claimed: false, duplicate: true, claimedAt: 0 };
      if (name === "meetings:get") return { buildPlanPdfClaimedAt: 123 };
      return null;
    });
    expect(await sendAttendeePdf(meeting())).toBe(true);
    expect(mailPdf).not.toHaveBeenCalled();
    expect(call.mock.calls.map(([, name]) => name)).toEqual(["meetings:claimBuildPlanPdf", "meetings:get"]);
  });

  it("releases the exact lease and reports false when the mail fails", async () => {
    mailPdf.mockResolvedValue(false);
    expect(await sendAttendeePdf(meeting())).toBe(false);
    expect(call.mock.calls.map(([, name]) => name)).toEqual([
      "meetings:claimBuildPlanPdf",
      "meetings:releaseBuildPlanPdf",
    ]);
    expect(call.mock.calls.find(([, name]) => name === "meetings:releaseBuildPlanPdf")?.[2]).toMatchObject({
      id: "meet1",
      claimedAt: 111,
    });
  });

  it("records ambiguity and reports true when the marker fails after a landed mail", async () => {
    mailPdf.mockResolvedValue(true);
    call.mockImplementation(async (_kind, name: string) => {
      if (name === "meetings:claimBuildPlanPdf") return { claimed: true, duplicate: false, claimedAt: 111 };
      if (name === "meetings:get") return { buildPlanPdfClaimedAt: 123 };
      if (name === "meetings:markBuildPlanPdfSent") throw new Error("convex down");
      return null;
    });
    expect(await sendAttendeePdf(meeting())).toBe(true);
    expect(mailPdf).toHaveBeenCalledTimes(1);
    expect(call.mock.calls.find(([, name]) => name === "meetings:releaseBuildPlanPdf")?.[2]).toMatchObject({
      id: "meet1",
      claimedAt: 111,
      error: "sent_unconfirmed",
    });
  });

  it("logs hop and id with the error name only when the marker and its release both reject", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    call.mockImplementation(async (_kind, name: string) => {
      if (name === "meetings:claimBuildPlanPdf") return { claimed: true, duplicate: false, claimedAt: 111 };
      if (name === "meetings:get") return { buildPlanPdfClaimedAt: 123 };
      if (name === "meetings:markBuildPlanPdfSent") throw new Error("convex down");
      if (name === "meetings:releaseBuildPlanPdf") throw new Error("release down");
      return null;
    });
    try {
      mailPdf.mockResolvedValue(true);
      expect(await sendAttendeePdf(meeting())).toBe(true);
      expect(errorSpy).toHaveBeenCalledWith(
        "meeting build plan pdf unconfirmed release write failed",
        expect.objectContaining({ hop: "build-plan-pdf-release-sent-unconfirmed", id: "meet1", error: "Error" }),
      );
      expect(JSON.stringify(errorSpy.mock.calls)).not.toContain("release down");
    } finally {
      errorSpy.mockRestore();
    }
  });

  it("releases the claim and reports false when the mail throws", async () => {
    mailPdf.mockRejectedValue(new Error("smtp down"));
    expect(await sendAttendeePdf(meeting())).toBe(false);
    expect(call.mock.calls.map(([, name]) => name)).toContain("meetings:releaseBuildPlanPdf");
  });

  it("still emails when the card token is missing, omitting the card url", async () => {
    expect(await sendAttendeePdf(meeting({ cardToken: undefined }))).toBe(true);
    expect(mailPdf).toHaveBeenCalledTimes(1);
    expect(mailPdf.mock.calls[0]?.[0]).toMatchObject({ cardUrl: undefined });
  });

  it("releases the claim and reports false for blocked draft content", async () => {
    mailPdf.mockResolvedValue(false);
    const blocked = meeting({ draft: { planId: "video-intake", goal: "The price is $40" } });
    expect(await sendAttendeePdf(blocked)).toBe(false);
    expect(call.mock.calls.map(([, name]) => name)).toContain("meetings:releaseBuildPlanPdf");
  });
});

describe("sendAttendeePdf plan link text", () => {
  const consent: { phone: string; consentedAt: number; confirmedAt?: number; kinds: string[]; stopped: boolean } = {
    phone: "61412345678",
    consentedAt: Date.now(),
    confirmedAt: Date.now(),
    kinds: ["invite", "plan"],
    stopped: false,
  };

  function mockSms(overrides: {
    consent?: typeof consent | null;
    claim?: { ok: boolean; duplicate: boolean };
    fetchOk?: boolean;
    fresh?: Partial<Meeting>;
  } = {}) {
    call.mockImplementation(async (_kind, name: string) => {
      if (name === "meetings:claimBuildPlanPdf") return { claimed: true, duplicate: false, claimedAt: 111 };
      if (name === "meetings:get") return { ...smsMeeting(), buildPlanPdfClaimedAt: 123, ...overrides.fresh };
      if (name === "sms:consentFor") return overrides.consent !== undefined ? overrides.consent : consent;
      if (name === "sms:recordInviteSms") return overrides.claim ?? { ok: true, duplicate: false };
      return { ok: true };
    });
    const fetcher = vi.fn().mockResolvedValue(
      overrides.fetchOk === false
        ? Response.json({ code: 21211, message: "No route" }, { status: 400 })
        : Response.json({ sid: "SM123", status: "queued" }, { status: 201 }),
    );
    vi.stubGlobal("fetch", fetcher);
    return fetcher;
  }

  function smsMeeting(over: Partial<Meeting> = {}) {
    // D-03: the plan-text suite books with the checkbox checked unless a
    // case overrides it; pre-change rows (no field) are covered explicitly.
    return meeting({ phone: "0412 345 678", tavusConversationId: "conv1", smsOptIn: true, ...over });
  }

  function sentMessage(fetcher: Mock) {
    return new URLSearchParams(String(fetcher.mock.calls[0]?.[1]?.body)).get("Body") ?? "";
  }

  beforeEach(() => {
    vi.stubEnv("TWILIO_ACCOUNT_SID", "ACtest");
    vi.stubEnv("TWILIO_AUTH_TOKEN", "api-pass");
    vi.stubEnv("TWILIO_FROM", "0412000000");
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("texts the plan link after email success and records the sent marker", async () => {
    const fetcher = mockSms();
    expect(await sendAttendeePdf(smsMeeting())).toBe(true);
    expect(fetcher).toHaveBeenCalledTimes(1);
    const message = sentMessage(fetcher);
    expect(new URLSearchParams(String(fetcher.mock.calls[0]?.[1]?.body)).get("To")).toBe("+61412345678");
    expect(message).toContain(`/meeting/${TOKEN}/plan.pdf`);
    expect(message).not.toContain(KEY);
    expect(message.endsWith(SMS_OPTOUT_SUFFIX)).toBe(true);
    expect(smsFitsBudget(message, 1)).toBe(true);
    expect(fetcher.mock.calls[0]?.[1]?.headers["idempotency-key"]).toBe("swc-sms-plan-pdf-conv1");
    expect(call.mock.calls.some(([, name]) => name === "meetings:markPlanSmsSent")).toBe(true);
    expect(call.mock.calls.some(([, name]) => name === "sms:confirmInviteSms")).toBe(true);
  });

  it("skips the text without plan consent and keeps the email result", async () => {
    const fetcher = mockSms({ consent: { ...consent, kinds: ["invite"] } });
    expect(await sendAttendeePdf(smsMeeting())).toBe(true);
    expect(fetcher).not.toHaveBeenCalled();
    expect(call.mock.calls.some(([, name]) => name === "meetings:markPlanSmsSent")).toBe(false);
  });

  it("skips the text for a legacy row with kinds but no confirmedAt", async () => {
    const fetcher = mockSms({ consent: { ...consent, confirmedAt: undefined } });
    expect(await sendAttendeePdf(smsMeeting())).toBe(true);
    expect(fetcher).not.toHaveBeenCalled();
    expect(call.mock.calls.some(([, name]) => name === "meetings:markPlanSmsSent")).toBe(false);
  });

  it("skips the text for a confirmed number that later replied STOP and keeps the email result", async () => {
    const fetcher = mockSms({ consent: { ...consent, stopped: true } });
    expect(await sendAttendeePdf(smsMeeting())).toBe(true);
    expect(fetcher).not.toHaveBeenCalled();
    expect(call.mock.calls.some(([, name]) => name === "sms:recordInviteSms")).toBe(false);
    expect(call.mock.calls.some(([, name]) => name === "meetings:markPlanSmsSent")).toBe(false);
  });

  it("refuses the text without this booking's opt-in and keeps the email result", async () => {
    // An unchecked box stores false; a pre-change row carries no field.
    // Both read as not opted in and never claim.
    for (const fresh of [{ smsOptIn: false } as Partial<Meeting>, { smsOptIn: undefined } as Partial<Meeting>]) {
      const fetcher = mockSms({ fresh });
      expect(await sendAttendeePdf(smsMeeting())).toBe(true);
      expect(fetcher).not.toHaveBeenCalled();
      expect(call.mock.calls.some(([, name]) => name === "meetings:markPlanSmsSent")).toBe(false);
      expect(call.mock.calls.some(([, name]) => name === "sms:recordInviteSms")).toBe(false);
    }
  });

  it("skips the text in quiet hours and keeps the email result", async () => {
    const fetcher = mockSms();
    vi.setSystemTime(new Date("2026-10-09T12:00:00Z"));
    expect(await sendAttendeePdf(smsMeeting())).toBe(true);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("skips the text over the per-call SMS budget", async () => {
    // The budget counts any sms:-prefixed entry, whatever its kind.
    const fetcher = mockSms({ fresh: { resourcesSent: ["sms:x", "sms:y"] } });
    expect(await sendAttendeePdf(smsMeeting())).toBe(true);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("budgets on the fresh snapshot, not the stale call", async () => {
    const fetcher = mockSms();
    expect(await sendAttendeePdf(smsMeeting({ resourcesSent: ["sms:x", "sms:y"] }))).toBe(true);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("skips when the fresh snapshot shows an in-call plan text", async () => {
    const fetcher = mockSms({ fresh: { resourcesSent: ["sms:plan"] } });
    expect(await sendAttendeePdf(smsMeeting())).toBe(true);
    expect(fetcher).not.toHaveBeenCalled();
    expect(call.mock.calls.some(([, name]) => name === "sms:recordInviteSms")).toBe(false);
  });

  it("keeps the email marked sent when the text fails, releasing the SMS claim", async () => {
    const fetcher = mockSms({ fetchOk: false });
    expect(await sendAttendeePdf(smsMeeting())).toBe(true);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(call.mock.calls.some(([, name]) => name === "meetings:markBuildPlanPdfSent")).toBe(true);
    expect(call.mock.calls.some(([, name]) => name === "sms:releaseInviteSms")).toBe(true);
    expect(call.mock.calls.some(([, name]) => name === "meetings:markPlanSmsSent")).toBe(false);
  });

  it("records STOP when the provider blocks the plan text", async () => {
    mockSms();
    const blocked = vi.fn().mockResolvedValue(
      Response.json({ code: 21610, message: "unsubscribed" }, { status: 400 }),
    );
    vi.stubGlobal("fetch", blocked);
    expect(await sendAttendeePdf(smsMeeting())).toBe(true);
    expect(blocked).toHaveBeenCalledTimes(1);
    expect(call.mock.calls.some(([, name]) => name === "sms:releaseInviteSms")).toBe(true);
    expect(call.mock.calls.find(([, name]) => name === "sms:recordStop")?.[2]).toMatchObject({
      phone: "61412345678",
    });
    expect(call.mock.calls.some(([, name]) => name === "meetings:markPlanSmsSent")).toBe(false);
  });

  it("never texts twice on retry once the sent marker is set", async () => {
    const fetcher = mockSms();
    call.mockImplementation(async (_kind, name: string) => {
      if (name === "meetings:claimBuildPlanPdf") return { claimed: false, duplicate: true, claimedAt: 0 };
      if (name === "meetings:get") return { ...smsMeeting(), planSmsSentAt: Date.now() };
      if (name === "sms:consentFor") return consent;
      return { ok: true };
    });
    expect(await sendAttendeePdf(smsMeeting({ planSmsSentAt: Date.now() }))).toBe(true);
    expect(mailPdf).not.toHaveBeenCalled();
    expect(fetcher).not.toHaveBeenCalled();
    expect(call.mock.calls.some(([, name]) => name === "sms:recordInviteSms")).toBe(false);
  });

  it("a racing retry loses the SMS claim and never texts", async () => {
    const fetcher = mockSms({ claim: { ok: true, duplicate: true } });
    expect(await sendAttendeePdf(smsMeeting())).toBe(true);
    expect(fetcher).not.toHaveBeenCalled();
    expect(call.mock.calls.some(([, name]) => name === "meetings:markPlanSmsSent")).toBe(false);
  });
  it("never claims when the fresh snapshot already used the two-text budget", async () => {
    const fetcher = mockSms({ fresh: { resourcesSent: ["sms:x", "sms:y"] } });
    expect(await sendAttendeePdf(smsMeeting())).toBe(true);
    expect(fetcher).not.toHaveBeenCalled();
    expect(call.mock.calls.some(([, name]) => name === "sms:recordInviteSms")).toBe(false);
    expect(call.mock.calls.some(([, name]) => name === "meetings:markPlanSmsSent")).toBe(false);
  });

  it("never claims when the fresh snapshot has no stored plan", async () => {
    const fetcher = mockSms({ fresh: { draft: undefined } });
    expect(await sendAttendeePdf(smsMeeting())).toBe(true);
    expect(mailPdf).toHaveBeenCalledTimes(1);
    expect(fetcher).not.toHaveBeenCalled();
    expect(call.mock.calls.some(([, name]) => name === "sms:recordInviteSms")).toBe(false);
    expect(call.mock.calls.some(([, name]) => name === "meetings:markPlanSmsSent")).toBe(false);
  });

  it("logs a claim transport failure and a claim rejection instead of failing silently", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      call.mockImplementation(async (_kind, name: string) => {
        if (name === "meetings:claimBuildPlanPdf") return { claimed: true, duplicate: false, claimedAt: 111 };
        if (name === "meetings:get") return { ...smsMeeting(), buildPlanPdfClaimedAt: 123 };
        if (name === "sms:consentFor") return consent;
        if (name === "sms:recordInviteSms") throw new Error("convex down");
        return { ok: true };
      });
      const fetcher = vi.fn().mockResolvedValue(
        Response.json({ sid: "SM123", status: "queued" }, { status: 201 }),
      );
      vi.stubGlobal("fetch", fetcher);
      expect(await sendAttendeePdf(smsMeeting())).toBe(true);
      expect(fetcher).not.toHaveBeenCalled();
      expect(logged).toHaveBeenCalledWith("meeting plan sms claim failed", { hop: "plan-sms", id: "meet1" });

      logged.mockClear();
      call.mockImplementation(async (_kind, name: string) => {
        if (name === "meetings:claimBuildPlanPdf") return { claimed: true, duplicate: false, claimedAt: 111 };
        if (name === "meetings:get") return { ...smsMeeting(), buildPlanPdfClaimedAt: 123 };
        if (name === "sms:consentFor") return consent;
        if (name === "sms:recordInviteSms") return { ok: false, duplicate: false };
        return { ok: true };
      });
      expect(await sendAttendeePdf(smsMeeting())).toBe(true);
      expect(fetcher).not.toHaveBeenCalled();
      expect(logged).toHaveBeenCalledWith("meeting plan sms claim rejected", { hop: "plan-sms", id: "meet1" });
    } finally {
      logged.mockRestore();
    }
  });
  it("logs a consent transport failure without the number and keeps the email result", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      call.mockImplementation(async (_kind, name: string) => {
        if (name === "meetings:claimBuildPlanPdf") return { claimed: true, duplicate: false, claimedAt: 111 };
        if (name === "meetings:get") return { ...smsMeeting(), buildPlanPdfClaimedAt: 123 };
        if (name === "sms:consentFor") throw new Error("convex down");
        return { ok: true };
      });
      const fetcher = vi.fn().mockResolvedValue(
        Response.json({ sid: "SM123", status: "queued" }, { status: 201 }),
      );
      vi.stubGlobal("fetch", fetcher);
      expect(await sendAttendeePdf(smsMeeting())).toBe(true);
      expect(fetcher).not.toHaveBeenCalled();
      expect(logged).toHaveBeenCalledWith("meeting plan sms consent lookup failed", { hop: "plan-sms", id: "meet1" });
      expect(JSON.stringify(logged.mock.calls)).not.toMatch(/61412345678|0412 ?345 ?678/);
    } finally {
      logged.mockRestore();
    }
  });

});
