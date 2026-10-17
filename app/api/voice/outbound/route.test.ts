import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "./route";

const call = vi.mocked(convexCall);

function request(body: unknown, key = siteKey("tavus")) {
  return new Request("https://www.spectrumweb.co/api/voice/outbound", {
    method: "POST",
    headers: { "content-type": "application/json", "x-site-key": key },
    body: JSON.stringify(body),
  });
}

describe("outbound dial route", () => {
  beforeEach(() => {
    vi.stubEnv("SITE_SERVER_SECRET", "test-secret");
    vi.stubEnv("TWILIO_ACCOUNT_SID", "ACtest");
    vi.stubEnv("TWILIO_AUTH_TOKEN", "api-pass");
    vi.stubEnv("TWILIO_FROM", "0412000000");
    call.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("refuses a call without native consent and without a confirmed number", async () => {
    expect((await POST(request({ meetingId: "k1", consent: "true" }))).status).toBe(422);
    expect(call).not.toHaveBeenCalled();
    call.mockResolvedValueOnce({ ok: false, reason: "unconfirmed" });
    const refused = await POST(request({ meetingId: "k1", consent: true }));
    expect(refused.status).toBe(422);
    expect(await refused.json()).toEqual({ ok: false, reason: "unconfirmed" });
  });

  it("places one Twilio call and does not return the number", async () => {
    call.mockResolvedValueOnce({ ok: true, phone: "61412345678", name: "Ada", topic: "intake" });
    call.mockResolvedValue({ ok: true });
    const fetcher = vi.fn().mockResolvedValue(Response.json({ sid: "CA1" }));
    vi.stubGlobal("fetch", fetcher);
    const res = await POST(request({ meetingId: "k1", consent: true }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({ ok: true, id: "CA1" });
    expect(JSON.stringify(body)).not.toContain("61412345678");
    expect(String(fetcher.mock.calls[0]?.[0])).toContain("/Calls.json");
  });

  it("keeps the claim open when Twilio's outcome is unknown, so a retry cannot ring twice", async () => {
    call.mockResolvedValueOnce({ ok: true, phone: "61412345678", name: "Ada", topic: "intake" });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(Object.assign(new Error("timed out"), { name: "TimeoutError" })));
    const res = await POST(request({ meetingId: "k1", consent: true }));
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ ok: false, reason: "dial_unknown" });
    expect(call.mock.calls.some(([, name]) => name === "voice:finishOutbound")).toBe(false);
  });

  it("marks a definite Twilio refusal as failed", async () => {
    call.mockResolvedValueOnce({ ok: true, phone: "61412345678", name: "Ada", topic: "intake" });
    call.mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ code: 21211, message: "Invalid To" }, { status: 400 })));
    const res = await POST(request({ meetingId: "k1", consent: true }));
    expect(res.status).toBe(502);
    expect(call.mock.calls.find(([, name]) => name === "voice:finishOutbound")?.[2]).toMatchObject({ status: "failed" });
  });
});
