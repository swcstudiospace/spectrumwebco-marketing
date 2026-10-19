import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));
vi.mock("next/server", () => ({ after: (fn: () => unknown) => fn() }));
vi.mock("@/lib/xai-auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/xai-auth")>();
  return { ...actual, resolveVoiceBearer: vi.fn() };
});

import { convexCall } from "@/lib/convex/server";
import { resolveVoiceBearer } from "@/lib/xai-auth";
import { POST } from "./route";

const call = vi.mocked(convexCall);
const KEY = Buffer.from("spectrum-web-co-xai-sip-test-key");
const SECRET = `whsec_${KEY.toString("base64")}`;

function request(body: unknown, secret = KEY) {
  const raw = JSON.stringify(body);
  const id = "msg_xai_1";
  const ts = String(Math.floor(Date.now() / 1000));
  const signature = `v1,${createHmac("sha256", secret).update(`${id}.${ts}.${raw}`).digest("base64")}`;
  return new Request("https://www.spectrumweb.co/api/voice/xai", {
    method: "POST",
    headers: { "webhook-id": id, "webhook-timestamp": ts, "webhook-signature": signature, "content-type": "application/json" },
    body: raw,
  });
}

const PAYLOAD = { type: "realtime.call.incoming", data: { call_id: "call-1", sip_headers: [{ name: "X-Meeting-Id", value: "k1" }] } };

describe("xAI SIP webhook", () => {
  beforeEach(() => {
    vi.stubEnv("XAI_SIP_WEBHOOK_SECRET", SECRET);
    vi.stubEnv("SITE_SERVER_SECRET", "test-secret");
    vi.stubEnv("XAI_API_KEY", "");
    call.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("rejects a bad signature and does not join a call that was not dialed", async () => {
    expect((await POST(request(PAYLOAD, Buffer.from("other-key")))).status).toBe(401);
    expect(call).not.toHaveBeenCalled();
    call.mockResolvedValueOnce({ ok: false, reason: "missing" });
    const ignored = await POST(request(PAYLOAD));
    expect(ignored.status).toBe(200);
    expect(call).toHaveBeenCalledWith("mutation", "voice:bindPhoneCall", expect.objectContaining({ meetingId: "k1", xaiCallId: "call-1" }));
  });

  it("finishes a bound call as failed when the voice bearer is unavailable", async () => {
    vi.mocked(resolveVoiceBearer).mockResolvedValueOnce(null);
    call.mockResolvedValueOnce({ ok: true, name: "Sam", topic: "intake" });
    call.mockResolvedValueOnce(undefined);
    expect((await POST(request(PAYLOAD))).status).toBe(200);
    expect(call).toHaveBeenCalledWith("mutation", "voice:finishOutbound", expect.objectContaining({ meetingId: "k1", status: "failed" }));
  });
});
