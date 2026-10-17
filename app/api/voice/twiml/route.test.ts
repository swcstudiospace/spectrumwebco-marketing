import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { twilioSignature } from "@/lib/sms";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { POST } from "./route";

const URL = "https://www.spectrumweb.co/api/voice/twiml?meeting=k1";

function request(signature: string) {
  return new Request(URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", "x-twilio-signature": signature },
    body: "CallSid=CA1",
  });
}

describe("outbound TwiML", () => {
  beforeEach(() => {
    vi.stubEnv("TWILIO_ACCOUNT_SID", "ACtest");
    vi.stubEnv("TWILIO_AUTH_TOKEN", "api-pass");
    vi.stubEnv("TWILIO_FROM", "0412000000");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.spectrumweb.co");
    vi.stubEnv("SITE_SERVER_SECRET", "test-secret");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("hangs up on a bad signature and bridges a signed answer to xAI", async () => {
    expect((await POST(request("nope"))).status).toBe(401);
    const signature = twilioSignature(URL, { CallSid: "CA1" }, "api-pass");
    const res = await POST(request(signature));
    expect(res.status).toBe(200);
    const xml = await res.text();
    expect(xml).toContain("sip:+61412000000@sip.voice.x.ai;transport=tls");
    expect(xml).toContain("?X-Meeting-Id=k1");
  });
});
