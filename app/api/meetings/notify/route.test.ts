import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/meetings", () => ({
  getMeeting: vi.fn(),
  sendAttendeePdf: vi.fn(),
  sendInviteText: vi.fn(),
  sendOptinText: vi.fn(),
  sendPlanLinkText: vi.fn(),
  sendRecap: vi.fn(),
  sendVoiceRecap: vi.fn(),
}));
vi.mock("@/lib/mailers", () => ({ mailMeetingIssue: vi.fn() }));
import { mailMeetingIssue } from "@/lib/mailers";
import { getMeeting, sendAttendeePdf, sendInviteText, sendOptinText, sendPlanLinkText, sendRecap, sendVoiceRecap, type Meeting } from "@/lib/meetings";
import { siteKey } from "@/lib/tavus";
import { POST } from "./route";

const get = vi.mocked(getMeeting);
const attendeePdf = vi.mocked(sendAttendeePdf);
const planText = vi.mocked(sendPlanLinkText);
const optinText = vi.mocked(sendOptinText);
const recap = vi.mocked(sendRecap);
const voiceRecap = vi.mocked(sendVoiceRecap);
const inviteText = vi.mocked(sendInviteText);

const meeting: Meeting = {
  _id: "m1",
  name: "Ada Lovelace",
  email: "ada@example.com",
  topic: "Ship a Product",
  mode: "scheduled",
  startsAt: Date.now(),
  endsAt: Date.now() + 1_800_000,
  timezone: "Australia/Sydney",
  status: "scheduled",
  lastError: "",
  siteUrl: "https://example.test",
};
function request(body: unknown, key = siteKey("notify")) {
  return new Request("https://www.spectrumweb.co/api/meetings/notify", {
    method: "POST",
    headers: { "content-type": "application/json", "x-site-key": key },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", "notify-test-secret");
  get.mockReset();
  attendeePdf.mockReset();
  planText.mockReset();
  recap.mockReset();
  optinText.mockReset();
  inviteText.mockReset();
  voiceRecap.mockReset();
  vi.mocked(mailMeetingIssue).mockReset();
  get.mockResolvedValue({ ...meeting });
  attendeePdf.mockResolvedValue(true);
  optinText.mockResolvedValue(undefined);
  inviteText.mockResolvedValue(undefined);
  recap.mockResolvedValue(true);
  voiceRecap.mockResolvedValue(true);
});

describe("POST /api/meetings/notify attendee kinds", () => {
  it("keeps the owner recap kind exactly as before", async () => {
    const res = await POST(request({ id: "m1", kind: "recap" }));
    expect(await res.json()).toEqual({ ok: true });
    expect(recap).toHaveBeenCalledTimes(1);
    expect(attendeePdf).toHaveBeenCalledTimes(1);
    expect(planText).not.toHaveBeenCalled();
  });

  it("runs the attendee email alone for attendee-pdf, never the owner recap", async () => {
    const res = await POST(request({ id: "m1", kind: "attendee-pdf" }));
    expect(await res.json()).toEqual({ ok: true });
    expect(attendeePdf).toHaveBeenCalledTimes(1);
    expect(recap).not.toHaveBeenCalled();
    expect(planText).not.toHaveBeenCalled();
  });

  it("texts only for plan-sms once the attendee email has landed", async () => {
    get.mockResolvedValueOnce({ ...meeting, buildPlanPdfSentAt: Date.now() });
    const res = await POST(request({ id: "m1", kind: "plan-sms" }));
    expect(await res.json()).toEqual({ ok: true });
    expect(planText).toHaveBeenCalledTimes(1);
    expect(recap).not.toHaveBeenCalled();
    expect(attendeePdf).not.toHaveBeenCalled();
  });

  it("texts for plan-sms on the landed-but-unconfirmed email record too", async () => {
    get.mockResolvedValueOnce({ ...meeting, buildPlanPdfError: "sent_unconfirmed" });
    const res = await POST(request({ id: "m1", kind: "plan-sms" }));
    expect(await res.json()).toEqual({ ok: true });
    expect(planText).toHaveBeenCalledTimes(1);
    expect(recap).not.toHaveBeenCalled();
    expect(attendeePdf).not.toHaveBeenCalled();
  });

  it("skips the plan-sms text when the attendee email never landed", async () => {
    const res = await POST(request({ id: "m1", kind: "plan-sms" }));
    expect(await res.json()).toEqual({ ok: true });
    expect(planText).not.toHaveBeenCalled();
  });

  it("texts a phone-call meeting's plan link without the attendee email", async () => {
    get.mockResolvedValueOnce({ ...meeting, phoneCallId: "call-1" });
    const res = await POST(request({ id: "m1", kind: "plan-sms" }));
    expect(await res.json()).toEqual({ ok: true });
    expect(planText).toHaveBeenCalledTimes(1);
    expect(attendeePdf).not.toHaveBeenCalled();
  });

  it("rejects unknown kinds and missing meetings without sending", async () => {
    expect((await POST(request({ id: "m1", kind: "owner-recap" }))).status).toBe(400);
    // D-04: the removed confirmed kind is rejected like any unknown kind,
    // without touching any mailer.
    expect((await POST(request({ id: "m1", kind: "confirmed" }))).status).toBe(400);
    get.mockResolvedValueOnce(null);
    expect((await POST(request({ id: "missing", kind: "attendee-pdf" }))).status).toBe(404);
    expect(recap).not.toHaveBeenCalled();
    expect(attendeePdf).not.toHaveBeenCalled();
    expect(planText).not.toHaveBeenCalled();
    expect(optinText).not.toHaveBeenCalled();
    expect(inviteText).not.toHaveBeenCalled();
    expect(voiceRecap).not.toHaveBeenCalled();
    expect(vi.mocked(mailMeetingIssue)).not.toHaveBeenCalled();
  });

  it("sends the voice recap alone for voice-recap, never the owner recap or attendee PDF", async () => {

    const res = await POST(request({ id: "m1", kind: "voice-recap" }));
    expect(await res.json()).toEqual({ ok: true });
    expect(voiceRecap).toHaveBeenCalledTimes(1);
    expect(recap).not.toHaveBeenCalled();
    expect(attendeePdf).not.toHaveBeenCalled();
    expect(planText).not.toHaveBeenCalled();
  });

  it("dispatches optin-sms and invite-sms to the double opt-in senders", async () => {
    const optin = await POST(request({ id: "m1", kind: "optin-sms" }));
    expect(await optin.json()).toEqual({ ok: true });
    expect(optinText).toHaveBeenCalledTimes(1);
    expect(inviteText).not.toHaveBeenCalled();
    expect(planText).not.toHaveBeenCalled();
    const invite = await POST(request({ id: "m1", kind: "invite-sms" }));
    expect(await invite.json()).toEqual({ ok: true });
    expect(inviteText).toHaveBeenCalledTimes(1);
    expect(optinText).toHaveBeenCalledTimes(1);
  });

  it("short-circuits voice-recap once the voice recap is sent", async () => {
    get.mockResolvedValueOnce({ ...meeting, voiceRecapSentAt: Date.now() });
    const res = await POST(request({ id: "m1", kind: "voice-recap" }));
    expect(await res.json()).toEqual({ ok: true });
    expect(voiceRecap).not.toHaveBeenCalled();
  });

  it("mails the owner issue with the stored error for the failed kind, and nothing else", async () => {
    vi.mocked(mailMeetingIssue).mockResolvedValueOnce(true);
    get.mockResolvedValueOnce({ ...meeting, status: "failed", lastError: "tavus_not_configured" });
    const res = await POST(request({ id: "m1", kind: "failed" }));
    expect(await res.json()).toEqual({ ok: true });
    expect(vi.mocked(mailMeetingIssue)).toHaveBeenCalledTimes(1);
    expect(vi.mocked(mailMeetingIssue).mock.calls[0]?.[0]).toMatchObject({ name: "Ada Lovelace", issue: "tavus_not_configured" });
    expect(recap).not.toHaveBeenCalled();
    expect(voiceRecap).not.toHaveBeenCalled();
    expect(attendeePdf).not.toHaveBeenCalled();
    expect(planText).not.toHaveBeenCalled();
  });
});
