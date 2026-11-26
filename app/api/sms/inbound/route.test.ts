import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { smsInboundUrl, twilioSignature } from "@/lib/sms";
import { POST } from "./route";

const call = vi.mocked(convexCall);

const TOKEN = "webhook-test-secret";

function signed(params: Record<string, string>, opts: { token?: string; url?: string; signature?: string } = {}) {
  const url = opts.url ?? smsInboundUrl();
  const token = opts.token ?? TOKEN;
  const body = new URLSearchParams(params).toString();
  return new Request(url, {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      "x-twilio-signature": opts.signature ?? twilioSignature(url, params, token),
    },
    body,
  });
}

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
  vi.stubEnv("TWILIO_AUTH_TOKEN", TOKEN);
  call.mockReset();
  call.mockResolvedValue({ ok: true });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("POST /api/sms/inbound", () => {
  it("answers an empty 401 when the token is unset and never touches Convex", async () => {
    vi.stubEnv("TWILIO_AUTH_TOKEN", "");
    const res = await POST(signed({ From: "+61412345678", Body: "STOP", OptOutType: "STOP" }));
    expect(res.status).toBe(401);
    expect(await res.text()).toBe("");
    expect(call).not.toHaveBeenCalled();
  });
  it("rejects a missing, wrong, or mismatched signature", async () => {
    const params = { From: "+61412345678", Body: "STOP" };
    const missing = new Request(smsInboundUrl(), {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(params).toString(),
    });
    const wrongToken = signed(params, { token: "another-secret" });
    // Signed for the canonical URL but arriving on another URL: the
    // signature does not cover the request URL, so it must still reject.
    const canonicalSignedElsewhere = new Request("https://evil.example/api/sms/inbound", {
      method: "POST",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
        "x-twilio-signature": twilioSignature(smsInboundUrl(), params, TOKEN),
      },
      body: new URLSearchParams(params).toString(),
    });
    const mismatched = new Request(smsInboundUrl(), {
      method: "POST",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
        "x-twilio-signature": twilioSignature(smsInboundUrl(), { ...params, Body: "NO" }, TOKEN),
      },
      body: new URLSearchParams(params).toString(),
    });
    const forgedYes = signed({ From: "+61412345678", Body: "YES" }, { token: "another-secret" });
    for (const req of [missing, wrongToken, canonicalSignedElsewhere, mismatched, forgedYes]) {
      const res = await POST(req);
      expect(res.status).toBe(401);
      expect(await res.text()).toBe("");
    }
    expect(call).not.toHaveBeenCalled();
  });

  it("validates a signed inbound whose request URL carries a query string", async () => {
    // The signature covers the full request URL including the query
    // (the standard Twilio pattern), so a query string no longer fails.
    const url = new URL(smsInboundUrl());
    url.searchParams.set("key", TOKEN);
    const params = { From: "+61412345678", Body: "STOP" };
    const req = new Request(url, {
      method: "POST",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
        "x-twilio-signature": twilioSignature(url.toString(), params, TOKEN),
      },
      body: new URLSearchParams(params).toString(),
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(call).toHaveBeenCalledWith("mutation", "sms:recordStop", { secret: "route-test-secret", phone: "61412345678" });
  });

  it("accepts a signed reply on a drifted host URL instead of silently dropping it", async () => {
    // site.url drifted from the Twilio-configured webhook host: Twilio
    // signs the URL it POSTed to, and validation follows that URL, so a
    // canonical drift cannot 401 every legitimate reply.
    const drifted = "https://spectrumweb.co/api/sms/inbound";
    const params = { From: "+61412345678", Body: "STOP" };
    const res = await POST(signed(params, { url: drifted }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(call).toHaveBeenCalledWith("mutation", "sms:recordStop", { secret: "route-test-secret", phone: "61412345678" });
  });

  it("records STOP from OptOutType and from the body, and ignores text that merely contains STOP", async () => {
    const optOut = await POST(signed({ From: "+61412345678", Body: "", OptOutType: "STOP" }));
    expect(optOut.status).toBe(200);
    expect(await optOut.json()).toEqual({ ok: true });
    expect(call).toHaveBeenCalledWith("mutation", "sms:recordStop", { secret: "route-test-secret", phone: "61412345678" });
    call.mockClear();
    const word = await POST(signed({ From: "0412345678", Body: "STOP" }));
    expect(word.status).toBe(200);
    expect(call).toHaveBeenCalledWith("mutation", "sms:recordStop", { secret: "route-test-secret", phone: "61412345678" });
    call.mockClear();
    const near = await POST(signed({ From: "+61412345678", Body: "please stop now" }));
    expect(near.status).toBe(200);
    expect(await near.json()).toEqual({ ok: true });
    expect(call).not.toHaveBeenCalled();
  });

  it("ignores non-STOP inbound and non-Australian senders with 200", async () => {
    const cases: Record<string, string>[] = [
      { From: "+61412345678", Body: "hello there" },
      { From: "SpectrumWeb", Body: "STOP" },
      { From: "", Body: "STOP" },
      { Body: "YES" },
    ];
    for (const params of cases) {
      const res = await POST(signed(params));
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ ok: true });
    }
    expect(call).not.toHaveBeenCalled();
  });

  it("rejects an oversize body with 413 before any signature check", async () => {
    const big = `Body=${"x".repeat(9000)}`;
    expect((await POST(signed({}, { signature: "nope" }))).status).toBe(401);
    const forged = new Request(smsInboundUrl(), {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", "content-length": String(big.length) },
      body: big,
    });
    expect((await POST(forged)).status).toBe(413);
    expect(call).not.toHaveBeenCalled();
  });

  it("413s a chunked body that exceeds the cap with no content-length and cancels the stream", async () => {
    let cancelled = false;
    const chunk = new TextEncoder().encode("x".repeat(1024));
    let sent = 0;
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        if (sent >= 10) {
          controller.close();
          return;
        }
        controller.enqueue(chunk);
        sent += 1;
      },
      cancel() {
        cancelled = true;
      },
    });
    const req = new Request(smsInboundUrl(), {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: stream,
      duplex: "half",
    } as RequestInit);
    const res = await POST(req);
    expect(res.status).toBe(413);
    expect(call).not.toHaveBeenCalled();
    expect(cancelled).toBe(true);
  });

  it("answers an empty 503 when Convex fails so Twilio retries", async () => {
    call.mockRejectedValue(new Error("convex down"));
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const res = await POST(signed({ From: "+61412345678", Body: "STOP" }));
      expect(res.status).toBe(503);
      expect(await res.text()).toBe("");
      expect(call).toHaveBeenCalledTimes(1);
      expect(errors).toHaveBeenCalledTimes(1);
    } finally {
      errors.mockRestore();
    }
  });

  it("answers an empty 503 when Convex never settles within 8000 ms", async () => {
    vi.useFakeTimers();
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      call.mockReturnValue(new Promise<never>(() => {}));
      let settled = false;
      const pending = POST(signed({ From: "+61412345678", Body: "STOP" })).then((res) => {
        settled = true;
        return res;
      });
      await vi.advanceTimersByTimeAsync(7999);
      expect(call).toHaveBeenCalledTimes(1);
      expect(settled).toBe(false);
      await vi.advanceTimersByTimeAsync(1);
      const res = await pending;
      expect(res.status).toBe(503);
      expect(await res.text()).toBe("");
      expect(errors).toHaveBeenCalledTimes(1);
      expect(errors).toHaveBeenCalledWith("sms inbound failed", {
        route: "/api/sms/inbound",
        reason: "convex-deadline",
      });
    } finally {
      errors.mockRestore();
      vi.useRealTimers();
    }
  });

  it("keeps the success response when Convex settles at once and clears the deadline timer", async () => {
    vi.useFakeTimers();
    try {
      const res = await POST(signed({ From: "+61412345678", Body: "YES 4821", MessageSid: "SMYES1" }));
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ ok: true });
      expect(call).toHaveBeenCalledWith("mutation", "sms:confirmOptin", {
        secret: "route-test-secret",
        phone: "61412345678",
        code: "4821",
        sid: "SMYES1",
      });
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it("confirms a signed YES and lets STOP win", async () => {
    const yes = await POST(signed({ From: "+61412345678", Body: "YES 4821", MessageSid: "SMYES2" }));
    expect(yes.status).toBe(200);
    expect(await yes.json()).toEqual({ ok: true });
    expect(call).toHaveBeenCalledWith("mutation", "sms:confirmOptin", {
      secret: "route-test-secret",
      phone: "61412345678",
      code: "4821",
      sid: "SMYES2",
    });
    call.mockClear();
    const hello = await POST(signed({ From: "+61412345678", Body: "hello there" }));
    expect(hello.status).toBe(200);
    expect(call).not.toHaveBeenCalled();
    const stop = await POST(signed({ From: "+61412345678", Body: "YES", OptOutType: "STOP" }));
    expect(stop.status).toBe(200);
    expect(call).toHaveBeenCalledWith("mutation", "sms:recordStop", {
      secret: "route-test-secret",
      phone: "61412345678",
    });
    expect(call).not.toHaveBeenCalledWith("mutation", "sms:confirmOptin", expect.anything());
  });

  it("ignores a bare YES", async () => {
    const res = await POST(signed({ From: "+61412345678", Body: "YES", MessageSid: "SMBARE" }));
    expect(res.status).toBe(200);
    expect(call).not.toHaveBeenCalled();
  });

  it("ignores a YES that has no MessageSid", async () => {
    const res = await POST(signed({ From: "+61412345678", Body: "YES 4821" }));
    expect(res.status).toBe(200);
    expect(call).not.toHaveBeenCalled();
  });

  it("never logs a phone number or message text", async () => {
    const spies = [vi.spyOn(console, "error"), vi.spyOn(console, "log"), vi.spyOn(console, "warn")].map((s) =>
      s.mockImplementation(() => {}),
    );
    try {
      call.mockRejectedValueOnce(new Error("convex down"));
      await POST(signed({ From: "+61412345678", Body: "STOP" }));
      call.mockRejectedValueOnce(new Error("convex down"));
      await POST(signed({ From: "+61412345678", Body: "YES" }));
      await POST(signed({ From: "+61412345678", Body: "hello there" }));
      const out = JSON.stringify(spies.flatMap((s) => s.mock.calls));
      expect(out).not.toMatch(/61412345678|0412345678|0412 345 678|STOP|YES/);
    } finally {
      spies.forEach((s) => s.mockRestore());
    }
  });
});
