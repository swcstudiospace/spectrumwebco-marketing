import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as OutboundCall from "@/lib/outbound-call";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));
vi.mock("next/server", () => ({ after: (fn: () => unknown) => fn() }));
vi.mock("@/lib/outbound-call", async (importOriginal) => {
  const actual = await importOriginal<typeof OutboundCall>();
  return { ...actual, runPhoneSession: vi.fn() };
});

import { convexCall } from "@/lib/convex/server";
import { runPhoneSession } from "@/lib/outbound-call";
import { clearVoiceBearerCache } from "@/lib/xai-auth";
import { POST } from "./route";

const call = vi.mocked(convexCall);
const run = vi.mocked(runPhoneSession);
const KEY = Buffer.from("spectrum-web-co-xai-fallback-test-key");
const SECRET = `whsec_${KEY.toString("base64")}`;

function request() {
  const raw = JSON.stringify({
    type: "realtime.call.incoming",
    data: { call_id: "call-9", sip_headers: [{ name: "X-Meeting-Id", value: "k9" }] },
  });
  const id = "msg_fallback_1";
  const ts = String(Math.floor(Date.now() / 1000));
  const signature = `v1,${createHmac("sha256", KEY).update(`${id}.${ts}.${raw}`).digest("base64")}`;
  return new Request("https://www.spectrumweb.co/api/voice/xai", {
    method: "POST",
    headers: { "webhook-id": id, "webhook-timestamp": ts, "webhook-signature": signature, "content-type": "application/json" },
    body: raw,
  });
}

describe("xAI voice authentication fallback", () => {
  beforeEach(() => {
    clearVoiceBearerCache();
    vi.stubEnv("XAI_SIP_WEBHOOK_SECRET", SECRET);
    vi.stubEnv("SITE_SERVER_SECRET", "test-secret");
    vi.stubEnv("XAI_OAUTH_REFRESH_TOKEN", "refresh-1");
    vi.stubEnv("XAI_API_KEY", "api-key-1");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ access_token: "oauth-1", expires_in: 3600 })));
    call.mockReset();
    run.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("retries with the API key when the subscription token is refused, then closes the call row", async () => {
    call.mockResolvedValue({ ok: true, name: "Ada", topic: "intake" });
    run.mockRejectedValueOnce(new Error("voice_socket")).mockResolvedValueOnce(undefined);
    const res = await POST(request());
    expect(res.status).toBe(200);
    await vi.waitFor(() => expect(call.mock.calls.some(([, name]) => name === "voice:finishOutbound")).toBe(true));
    expect(run.mock.calls.map(([input]) => input.apiKey)).toEqual(["oauth-1", "api-key-1"]);
    expect(call.mock.calls.find(([, name]) => name === "voice:finishOutbound")?.[2]).toMatchObject({ meetingId: "k9", status: "ended" });
  });
});
