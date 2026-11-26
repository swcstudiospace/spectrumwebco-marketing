import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Meeting } from "@/lib/meetings";
import { siteKey } from "@/lib/tavus";
import { siteKey as convexSiteKey } from "@/convex/lib/keys";
import { must } from "@/lib/must";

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

const WEBHOOK_MAX_BYTES = 1024 * 1024;

function streamedRequest(chunks: Uint8Array[], headers: Record<string, string> = {}) {
  let next = 0;
  return new Request("https://www.spectrumweb.co/api/tavus/webhook", {
    method: "POST",
    headers: { "x-site-key": siteKey("tavus"), ...headers },
    body: new ReadableStream<Uint8Array>(
      {
        pull(controller) {
          if (next < chunks.length) controller.enqueue(chunks[next++]);
          else controller.close();
        },
      },
      { highWaterMark: 0 },
    ),
    duplex: "half",
  } as RequestInit & { duplex: "half" });
}

function paddedEventBytes(size: number) {
  const event = ready("conv-limit");
  const line = must(event.properties.transcript[0], "transcript line");
  line.content = "café 東京 🙂 \"quoted\"\nC:\\notes";
  const json = JSON.stringify(event);
  const encoder = new TextEncoder();
  return encoder.encode(json + " ".repeat(size - encoder.encode(json).byteLength));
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

  it("accepts only the webhook-purpose key in the query, never the tool-route key", async () => {
    const toolKey = await POST(request(ready("conv1"), siteKey("tavus")));
    expect(toolKey.status).toBe(401);
    expect(await toolKey.text()).toBe("");
    expect(call).not.toHaveBeenCalled();
    // The header stays on the "tavus" purpose: the webhook key there is refused too.
    const webhookHeader = await POST(requestHeader(ready("conv1"), siteKey("tavus-webhook")));
    expect(webhookHeader.status).toBe(401);
    expect(call).not.toHaveBeenCalled();
    call.mockResolvedValueOnce({ duplicate: false, recap: false, channel: "meet", meeting });
    const res = await POST(request(ready("conv1"), siteKey("tavus-webhook")));
    expect(res.status).toBe(200);
    expect(call.mock.calls[0]?.slice(0, 2)).toEqual(["mutation", "meetings:tavusEvent"]);
    // Convex builds the callback URL with its own WebCrypto siteKey; it must derive the key this route checks.
    expect(await convexSiteKey("tavus-webhook")).toBe(siteKey("tavus-webhook"));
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
    const res = await POST(request(voiceRecapReady("voice1"), siteKey("tavus-webhook")));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(call.mock.calls[0]?.slice(0, 2)).toEqual(["mutation", "meetings:tavusEvent"]);
    expect(call.mock.calls[0]?.[2]).toMatchObject({ conversationId: "voice1", event: "spectrum.intro_call_recap" });
    expect(mail).toHaveBeenCalledTimes(1);
    expect(must(mail.mock.calls[0], "mail call")[0]).toMatchObject({ channel: "voice", analysis: { summary: "Voice recap" }, transcript: meeting.voiceTranscript });
    expect(markCalls()).toEqual(["meetings:tavusEvent", "meetings:markVoiceRecapSent"]);
    expect(call.mock.calls[1]?.[2]).toMatchObject({ id: "m1" });
  });

  it("does not mail when the recap was already sent or is not due", async () => {
    call.mockResolvedValueOnce({ duplicate: true, recap: false, channel: "voice", meeting });
    expect(await (await POST(request(ready("voice1"), siteKey("tavus-webhook")))).json()).toEqual({ ok: true });
    call.mockResolvedValueOnce({ duplicate: false, recap: false, channel: "meet", meeting });
    expect(await (await POST(request({ conversation_id: "conv1", event_type: "system.shutdown" }, siteKey("tavus-webhook")))).json()).toEqual({ ok: true });
    expect(mail).not.toHaveBeenCalled();
    expect(markCalls()).toEqual(["meetings:tavusEvent", "meetings:tavusEvent"]);
  });

  it("answers 500 when the voice mail fails and hands back the claim it held so the Tavus retry can mail", async () => {
    const claimed = { ...meeting, voiceRecapClaimedAt: 1_760_000_000_000 };
    call.mockResolvedValueOnce({ duplicate: false, recap: true, channel: "voice", meeting: claimed }).mockResolvedValueOnce(null);
    mail.mockResolvedValueOnce(false);
    const res = await POST(request(ready("voice1"), siteKey("tavus-webhook")));
    expect(res.status).toBe(500);
    expect(markCalls()).toEqual(["meetings:tavusEvent", "meetings:releaseVoiceRecap"]);
    expect(call.mock.calls[1]?.[2]).toMatchObject({ id: "m1", claimedAt: 1_760_000_000_000 });
  });

  it("keeps the Meet claim when the Meet mail fails, leaving the retry to the sweep", async () => {
    call.mockResolvedValueOnce({ duplicate: false, recap: true, channel: "meet", meeting });
    mail.mockResolvedValueOnce(false);
    const res = await POST(request(ready("conv1"), siteKey("tavus-webhook")));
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
      request({ conversation_id: "conv1", event_type: "canvas.interaction", properties: {} }, siteKey("tavus-webhook")),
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
    const end = await POST(request(ready("conv1"), siteKey("tavus-webhook")));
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
    const res = await POST(request(ready("conv1"), siteKey("tavus-webhook")));
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ ok: false });
    expect(mailPdf).toHaveBeenCalledTimes(1);
  });

  it("rejects missing and wrong credentials before reading even an oversized poisonous stream", async () => {
    for (const key of [undefined, "wrong-key"]) {
      const pull = vi.fn(() => { throw new Error("unauthorised body must not be read"); });
      const req = new Request("https://www.spectrumweb.co/api/tavus/webhook", {
        method: "POST",
        headers: {
          "content-length": String(WEBHOOK_MAX_BYTES + 1),
          ...(key === undefined ? {} : { "x-site-key": key }),
        },
        body: new ReadableStream({ pull }, { highWaterMark: 0 }),
        duplex: "half",
      } as RequestInit & { duplex: "half" });
      const res = await POST(req);
      expect(res.status).toBe(401);
      expect(await res.text()).toBe("");
      expect(pull).not.toHaveBeenCalled();
      expect(req.bodyUsed).toBe(false);
    }
    expect(call).not.toHaveBeenCalled();
    expect(mail).not.toHaveBeenCalled();
    expect(mailPdf).not.toHaveBeenCalled();
  });

  it.each([undefined, "text/plain", "application/json"])("accepts exactly 1 MiB with Content-Type %s", async (contentType) => {
    const bytes = paddedEventBytes(WEBHOOK_MAX_BYTES);
    expect(bytes.byteLength).toBe(WEBHOOK_MAX_BYTES);
    call.mockResolvedValueOnce({ duplicate: false, recap: true, channel: "meet", meeting }).mockResolvedValue(null);
    const res = await POST(streamedRequest(
      [bytes.subarray(0, 65535), bytes.subarray(65535)],
      { "content-length": String(bytes.byteLength), ...(contentType === undefined ? {} : { "content-type": contentType }) },
    ));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(mail).toHaveBeenCalledTimes(1);
    expect(mailPdf).not.toHaveBeenCalled();
  });

  it.each([undefined, "1", String(WEBHOOK_MAX_BYTES), String(WEBHOOK_MAX_BYTES + 1)])(
    "rejects 1 MiB plus one actual byte without Convex or delivery, declared length %s",
    async (contentLength) => {
      const bytes = paddedEventBytes(WEBHOOK_MAX_BYTES + 1);
      expect(bytes.byteLength).toBe(WEBHOOK_MAX_BYTES + 1);
      const res = await POST(streamedRequest(
        [bytes.subarray(0, WEBHOOK_MAX_BYTES - 1), bytes.subarray(WEBHOOK_MAX_BYTES - 1)],
        contentLength === undefined ? {} : { "content-length": contentLength },
      ));
      expect(res.status).toBe(413);
      expect(await res.json()).toEqual({ ok: false, reason: "too_large" });
      expect(call).not.toHaveBeenCalled();
      expect(mail).not.toHaveBeenCalled();
      expect(mailPdf).not.toHaveBeenCalled();
    },
  );

  it.each(["{", "", "null", "[]", "42", JSON.stringify({ event_type: "canvas.interaction" })])(
    "ACKs malformed or irrelevant native JSON without effects: %s",
    async (body) => {
      const res = await POST(streamedRequest([new TextEncoder().encode(body)], { "content-type": "text/plain" }));
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ ok: true });
      expect(call).not.toHaveBeenCalled();
      expect(mail).not.toHaveBeenCalled();
      expect(mailPdf).not.toHaveBeenCalled();
    },
  );

  it("keeps the ACK for a failed body transport without Convex or delivery", async () => {
    const req = new Request("https://www.spectrumweb.co/api/tavus/webhook", {
      method: "POST",
      headers: { "x-site-key": siteKey("tavus") },
      body: new ReadableStream({ pull(controller) { controller.error(new Error("stream failed")); } }, { highWaterMark: 0 }),
      duplex: "half",
    } as RequestInit & { duplex: "half" });
    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(call).not.toHaveBeenCalled();
    expect(mail).not.toHaveBeenCalled();
    expect(mailPdf).not.toHaveBeenCalled();
  });

  it.each([undefined, "text/plain", "application/json"])(
    "retains every turn of a 30-minute-shaped 6000-word escaped multibyte transcript with Content-Type %s",
    async (contentType) => {
      // Synthetic 200 words/minute over 30 minutes: 240 alternating turns of 25 words.
      const words = [
        "café", "東京", "🙂", 'quote:"yes"', "C:\\notes", "déjà", "mañana", "résumé",
        "κόσμος", "مرحبا", "नमस्ते", "meeting", "product", "customer", "workflow", "design",
        "delivery", "review", "budget", "timeline", "research", "testing", "launch", "support",
      ];
      const transcript = Array.from({ length: 240 }, (_, turn) => ({
        role: turn % 2 === 0 ? "user" : "assistant",
        content: [`turn-${turn}`, ...words].join(turn % 2 === 0 ? "\n" : "\t"),
      }));
      expect(transcript.reduce((count, turn) => count + turn.content.split(/\s+/u).length, 0)).toBe(6000);
      const bytes = new TextEncoder().encode("\uFEFF" + JSON.stringify({
        conversation_id: "conv-long-call",
        event_type: "application.transcription_ready",
        properties: { transcript },
      }));
      expect(bytes.byteLength).toBeGreaterThan(32 * 1024);
      expect(bytes.byteLength).toBeLessThan(WEBHOOK_MAX_BYTES);
      const firstMultibyte = bytes.indexOf(0xc3);
      call.mockResolvedValueOnce(null);
      const res = await POST(streamedRequest(
        [bytes.subarray(0, 1), bytes.subarray(1, firstMultibyte + 1), bytes.subarray(firstMultibyte + 1)],
        contentType === undefined ? {} : { "content-type": contentType },
      ));
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ ok: true });
      // Provider contract: no body cap, decoder, or envelope parser may truncate/alter the long transcript.
      expect(call).toHaveBeenCalledExactlyOnceWith("mutation", "meetings:tavusEvent", {
        secret: "webhook-test-secret",
        conversationId: "conv-long-call",
        event: "application.transcription_ready",
        transcript,
      });
      expect(mail).not.toHaveBeenCalled();
      expect(mailPdf).not.toHaveBeenCalled();
    },
  );

  it("keeps the Convex failure 500 without attempting owner or attendee delivery", async () => {
    call.mockRejectedValueOnce(new Error("store unavailable"));
    const res = await POST(requestHeader(ready("conv1"), siteKey("tavus")));
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ ok: false });
    expect(mail).not.toHaveBeenCalled();
    expect(mailPdf).not.toHaveBeenCalled();
  });
  it("logs the Convex failure name-only, never the error text", async () => {
    const failure = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      call.mockRejectedValueOnce(new Error("store unavailable for conv1"));
      const res = await POST(requestHeader(ready("conv1"), siteKey("tavus")));
      expect(res.status).toBe(500);
      expect(failure).toHaveBeenCalledExactlyOnceWith("tavus webhook failed", { hop: "convex", error: "Error" });
      expect(JSON.stringify(failure.mock.calls)).not.toContain("store unavailable");
    } finally {
      failure.mockRestore();
    }
  });

  it.each(["meet", "voice"])("does not deliver either recap leg for a duplicate %s event", async (channel) => {
    call.mockResolvedValueOnce({
      duplicate: true,
      recap: true,
      channel,
      meeting: { ...meeting, cardToken: "ab".repeat(16), draft: { planId: "video-intake", goal: "Shape the intake flow" } },
    });
    const res = await POST(requestHeader(ready("conv1"), siteKey("tavus")));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(mail).not.toHaveBeenCalled();
    expect(mailPdf).not.toHaveBeenCalled();
  });

  it("does not send a Meet attendee PDF for a voice recap even when the meeting has a deliverable plan", async () => {
    const withPlan: Meeting = {
      ...meeting,
      cardToken: "ab".repeat(16),
      draft: { planId: "video-intake", goal: "Shape the intake flow" },
    };
    call.mockImplementation(async (_kind, name: string) => {
      if (name === "meetings:tavusEvent") return { duplicate: false, recap: true, channel: "voice", meeting: withPlan };
      if (name === "meetings:claimBuildPlanPdf") return { claimed: true, duplicate: false, claimedAt: 111 };
      if (name === "meetings:get") return { ...withPlan, planSmsSentAt: 1 };
      if (name === "sms:consentFor") return null;
      return null;
    });
    const res = await POST(requestHeader(voiceRecapReady("voice1"), siteKey("tavus")));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(mail).toHaveBeenCalledTimes(1);
    expect(mailPdf).not.toHaveBeenCalled();
  });
});
