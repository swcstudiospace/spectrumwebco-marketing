import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Meeting } from "@/lib/meetings";
import { legacyTavusKey, siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));
vi.mock("@/lib/mailers", () => ({ mailMeetingRecap: vi.fn(), mailBuildPlanPdf: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { mailBuildPlanPdf, mailMeetingRecap } from "@/lib/mailers";
import { POST } from "./route";

const call = vi.mocked(convexCall);
const mail = vi.mocked(mailMeetingRecap);
const mailPdf = vi.mocked(mailBuildPlanPdf);

const meeting: Meeting = {
  _id: "m1",
  name: "Priya Raman",
  email: "priya@example.com",
  topic: "Ship a Product",
  mode: "now",
  startsAt: Date.UTC(2026, 9, 9, 0, 30),
  endsAt: Date.UTC(2026, 9, 9, 1, 0),
  timezone: "Australia/Sydney",
  status: "completed",
  lastError: "",
  transcript: [{ role: "user", content: "Hello from the Meet call" }],
  recap: { summary: "Meet recap" },
  voiceTranscript: [{ role: "user", content: "Hello from the voice room" }],
  voiceRecap: { summary: "Voice recap" },
};

function request(body: unknown, key?: string) {
  const url = new URL("https://www.spectrumweb.co/api/tavus/webhook");
  if (key !== undefined) url.searchParams.set("key", key);
  return new Request(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
}

function requestHeader(body: unknown, key?: string) {
  const url = new URL("https://www.spectrumweb.co/api/tavus/webhook");
  return new Request(url, {
    method: "POST",
    headers: { "content-type": "application/json", ...(key === undefined ? {} : { "x-site-key": key }) },
    body: JSON.stringify(body),
  });
}

const ready = (conversation_id: string) => ({
  conversation_id,
  event_type: "application.transcription_ready",
  properties: { transcript: [{ role: "user", content: "Hello" }] },
});
// D-05: the voice recap sends on the recap event with the transcript
// present (the two-step flow), not on the transcript alone.
const voiceRecapReady = (conversation_id: string) => ({
  conversation_id,
  event_type: "spectrum.intro_call_recap",
  properties: { recap: { summary: "Voice recap" } },
});

const markCalls = () => call.mock.calls.filter(([kind]) => kind === "mutation").map(([, name]) => name);

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", "webhook-test-secret");
  call.mockReset();
  mail.mockReset();
  mail.mockResolvedValue(true);
  mailPdf.mockReset();
  mailPdf.mockResolvedValue(true);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("POST /api/tavus/webhook", () => {
  it("rejects a missing or wrong key with an empty 401", async () => {
    for (const req of [request(ready("conv1")), request(ready("conv1"), "nope")]) {
      const res = await POST(req);
      expect(res.status).toBe(401);
      expect(await res.text()).toBe("");
    }
    expect(call).not.toHaveBeenCalled();
  });

  it("accepts a header-authenticated request and still returns 401 for a missing key", async () => {
    for (const req of [requestHeader(ready("conv1")), requestHeader(ready("conv1"), "nope")]) {
      const res = await POST(req);
      expect(res.status).toBe(401);
      expect(await res.text()).toBe("");
    }
    call.mockResolvedValueOnce({ duplicate: false, recap: false, channel: "meet", meeting });
    const res = await POST(requestHeader(ready("conv1"), siteKey("tavus")));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(call.mock.calls[0]?.slice(0, 2)).toEqual(["mutation", "meetings:tavusEvent"]);
  });

  it("sends the voice recap and marks the voice channel", async () => {
    call.mockResolvedValueOnce({ duplicate: false, recap: true, channel: "voice", meeting }).mockResolvedValueOnce(null);
    const res = await POST(request(voiceRecapReady("voice1"), siteKey("tavus")));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(call.mock.calls[0]?.slice(0, 2)).toEqual(["mutation", "meetings:tavusEvent"]);
    expect(call.mock.calls[0]?.[2]).toMatchObject({ conversationId: "voice1", event: "spectrum.intro_call_recap" });
    expect(mail).toHaveBeenCalledTimes(1);
    expect(mail.mock.calls[0][0]).toMatchObject({ channel: "voice", analysis: { summary: "Voice recap" }, transcript: meeting.voiceTranscript });
    expect(markCalls()).toEqual(["meetings:tavusEvent", "meetings:markVoiceRecapSent"]);
    expect(call.mock.calls[1]?.[2]).toMatchObject({ id: "m1" });
  });

  it("sends the Meet recap and marks the meet channel with the legacy key", async () => {
    call.mockResolvedValueOnce({ duplicate: false, recap: true, channel: "meet", meeting }).mockResolvedValueOnce(null);
    const res = await POST(request(ready("conv1"), legacyTavusKey()));
    expect(await res.json()).toEqual({ ok: true });
    expect(mail.mock.calls[0][0]).toMatchObject({ analysis: { summary: "Meet recap" }, transcript: meeting.transcript });
    expect(mail.mock.calls[0][0].channel).toBeUndefined();
    expect(markCalls()).toEqual(["meetings:tavusEvent", "meetings:markRecapSent"]);
  });

  it("does not mail when the recap was already sent or is not due", async () => {
    call.mockResolvedValueOnce({ duplicate: true, recap: false, channel: "voice", meeting });
    expect(await (await POST(request(ready("voice1"), siteKey("tavus")))).json()).toEqual({ ok: true });
    call.mockResolvedValueOnce({ duplicate: false, recap: false, channel: "meet", meeting });
    expect(await (await POST(request({ conversation_id: "conv1", event_type: "system.shutdown" }, siteKey("tavus")))).json()).toEqual({ ok: true });
    expect(mail).not.toHaveBeenCalled();
    expect(markCalls()).toEqual(["meetings:tavusEvent", "meetings:tavusEvent"]);
  });

  it("answers 500 when the voice mail fails and hands back the claim it held so the Tavus retry can mail", async () => {
    const claimed = { ...meeting, voiceRecapClaimedAt: 1_760_000_000_000 };
    call.mockResolvedValueOnce({ duplicate: false, recap: true, channel: "voice", meeting: claimed }).mockResolvedValueOnce(null);
    mail.mockResolvedValueOnce(false);
    const res = await POST(request(ready("voice1"), siteKey("tavus")));
    expect(res.status).toBe(500);
    expect(markCalls()).toEqual(["meetings:tavusEvent", "meetings:releaseVoiceRecap"]);
    expect(call.mock.calls[1]?.[2]).toMatchObject({ id: "m1", claimedAt: 1_760_000_000_000 });
  });

  it("keeps the Meet claim when the Meet mail fails, leaving the retry to the sweep", async () => {
    call.mockResolvedValueOnce({ duplicate: false, recap: true, channel: "meet", meeting });
    mail.mockResolvedValueOnce(false);
    const res = await POST(request(ready("conv1"), siteKey("tavus")));
    expect(res.status).toBe(500);
    expect(markCalls()).toEqual(["meetings:tavusEvent"]);
  });
  it("sends the attendee PDF only on the end-of-call signal, never on a mid-call callback", async () => {
    const TOKEN = "ab".repeat(16);
    const withPlan: Meeting = {
      ...meeting,
      cardToken: TOKEN,
      draft: { planId: "video-intake", goal: "Shape the intake flow" },
    };
    call.mockImplementation(async () => null);
    // Mid-call canvas interaction: transcript and analysis are not both in,
    // so no owner claim and no attendee email for the unfinished draft.
    call.mockImplementationOnce(async () => ({ duplicate: false, recap: false, channel: "meet", meeting: withPlan }));
    const mid = await POST(
      request({ conversation_id: "conv1", event_type: "canvas.interaction", properties: {} }, siteKey("tavus")),
    );
    expect(await mid.json()).toEqual({ ok: true });
    expect(mailPdf).not.toHaveBeenCalled();
    // End of call: both artifacts present, the owner recap is claimable, and
    // the attendee email goes out on the same signal.
    call.mockImplementation(async (_kind, name: string) => {
      if (name === "meetings:tavusEvent") return { duplicate: false, recap: true, channel: "meet", meeting: withPlan };
      if (name === "meetings:claimBuildPlanPdf") return { claimed: true, duplicate: false, claimedAt: 111 };
      if (name === "meetings:get") return { ...withPlan, planSmsSentAt: 1 };
      if (name === "sms:consentFor") return null;
      return null;
    });
    const end = await POST(request(ready("conv1"), siteKey("tavus")));
    expect(await end.json()).toEqual({ ok: true });
    expect(mailPdf).toHaveBeenCalledTimes(1);
  });
  it("still attempts the attendee email when the owner send fails, keeping the 500 owner retry signal", async () => {
    const TOKEN = "ab".repeat(16);
    const withPlan: Meeting = {
      ...meeting,
      cardToken: TOKEN,
      draft: { planId: "video-intake", goal: "Shape the intake flow" },
    };
    call.mockImplementation(async (_kind, name: string) => {
      if (name === "meetings:tavusEvent") return { duplicate: false, recap: true, channel: "meet", meeting: withPlan };
      if (name === "meetings:claimBuildPlanPdf") return { claimed: true, duplicate: false, claimedAt: 111 };
      if (name === "meetings:get") return { ...withPlan, planSmsSentAt: 1 };
      if (name === "sms:consentFor") return null;
      return null;
    });
    mail.mockResolvedValueOnce(false);
    const res = await POST(request(ready("conv1"), siteKey("tavus")));
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ ok: false });
    expect(mailPdf).toHaveBeenCalledTimes(1);
  });
});
