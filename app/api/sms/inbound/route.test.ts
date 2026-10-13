import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "./route";

const call = vi.mocked(convexCall);

const SECRET = "webhook-test-secret";
const INBOUND_URL = "https://www.spectrumweb.co/api/sms/inbound";

function nowSeconds() {
  return Math.floor(Date.now() / 1000);
}

function sign(timestamp: string, raw: string, secret: string = SECRET) {
  return createHmac("sha256", secret).update(`${timestamp}.${raw}`).digest("hex");
}

function signed(body: unknown, opts: { raw?: string; at?: number; secret?: string; headers?: Record<string, string> } = {}) {
  const raw = opts.raw ?? JSON.stringify(body);
  const timestamp = String(opts.at ?? nowSeconds());
  return new Request(INBOUND_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-mm-timestamp": timestamp,
      "x-mm-signature": sign(timestamp, raw, opts.secret ?? SECRET),
      ...opts.headers,
    },
    body: raw,
  });
}

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
  vi.stubEnv("MOBILE_MESSAGE_WEBHOOK_SECRET", SECRET);
  call.mockReset();
  call.mockResolvedValue({ ok: true });
});
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); vi.useRealTimers(); });

describe("POST /api/sms/inbound", () => {
  it("answers an empty 401 when the secret is unset and never touches Convex", async () => {
    vi.stubEnv("MOBILE_MESSAGE_WEBHOOK_SECRET", "");
    const res = await POST(signed({ type: "unsubscribe", sender: "0412345678" }));
    expect(res.status).toBe(401);
    expect(await res.text()).toBe("");
    expect(call).not.toHaveBeenCalled();
  });

  it("rejects missing, non-numeric, stale and future timestamps with an empty 401", async () => {
    // Pinned clock: the route compares against its own Date.now, so signing
    // at now plus 301 must read as 301 on both sides, never 300.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
    const body = { type: "unsubscribe", sender: "0412345678" };
    const now = nowSeconds();
    const stale = signed(body, { at: now - 301 });
    const future = signed(body, { at: now + 301 });
    const raw = JSON.stringify(body);
    const nonNumeric = new Request(INBOUND_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-mm-timestamp": "not-a-number",
        "x-mm-signature": sign("not-a-number", raw),
      },
      body: raw,
    });
    const missing = new Request(INBOUND_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: raw,
    });
    for (const req of [missing, nonNumeric, stale, future]) {
      const res = await POST(req);
      expect(res.status).toBe(401);
      expect(await res.text()).toBe("");
    }
    // The window edge is inclusive: exactly 300 s either way still verifies.
    // The benign body acks without touching Convex, keeping the no-call pin.
    const benign = { type: "inbound", sender: "0412345678", message: "hello there" };
    for (const at of [now - 300, now + 300]) {
      const res = await POST(signed(benign, { at }));
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ ok: true });
    }
    expect(call).not.toHaveBeenCalled();
  });

  it("rejects wrong signatures and signatures over anything but the exact raw body", async () => {
    const raw = JSON.stringify({ type: "unsubscribe", sender: "0412345678" });
    const ts = String(nowSeconds());
    const wrongSecret = signed({ type: "unsubscribe", sender: "0412345678" }, { secret: "another-secret" });
    const tampered = new Request(INBOUND_URL, {
      method: "POST",
      headers: { "content-type": "application/json", "x-mm-timestamp": ts, "x-mm-signature": sign(ts, `${raw} `) },
      body: raw,
    });
    // A YES bound to the opt-in ref but signed with another secret never confirms.
    const forgedYes = signed(
      { type: "inbound", sender: "0412345678", message: "YES", original_custom_ref: "swc-optin" },
      { secret: "another-secret" },
    );
    for (const req of [wrongSecret, tampered, forgedYes]) {
      const res = await POST(req);
      expect(res.status).toBe(401);
      expect(await res.text()).toBe("");
    }
    expect(call).not.toHaveBeenCalled();
  });

  it("ignores the legacy key query and header without a valid signature", async () => {
    const url = new URL(INBOUND_URL);
    url.searchParams.set("key", SECRET);
    const req = new Request(url, {
      method: "POST",
      headers: { "content-type": "application/json", "x-sms-key": SECRET },
      body: JSON.stringify({ type: "unsubscribe", sender: "0412345678" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
    expect(await res.text()).toBe("");
    expect(call).not.toHaveBeenCalled();
  });

  it("records STOP for an unsubscribe event from the sender and answers 200", async () => {
    const res = await POST(
      signed({ type: "unsubscribe", sender: "0412345678", to: "0400999888", message: "" }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(call).toHaveBeenCalledWith("mutation", "sms:recordStop", { secret: "route-test-secret", phone: "61412345678" });
  });

  it("records inbound STOP words and ignores inbound text that merely contains one", async () => {
    const stop = await POST(signed({ type: "inbound", sender: "0412345678", message: "STOP" }));
    expect(stop.status).toBe(200);
    expect(await stop.json()).toEqual({ ok: true });
    expect(call).toHaveBeenCalledWith("mutation", "sms:recordStop", { secret: "route-test-secret", phone: "61412345678" });
    call.mockClear();
    const near = await POST(signed({ type: "inbound", sender: "0412345678", message: "please stop now" }));
    expect(near.status).toBe(200);
    expect(await near.json()).toEqual({ ok: true });
    expect(call).not.toHaveBeenCalled();
  });

  it("ignores non-STOP inbound, bad JSON and unparseable senders with 200", async () => {
    for (const req of [
      signed({ type: "inbound", sender: "0412345678", message: "hello there" }),
      signed({ type: "delivery", sender: "0412345678", message: "STOP" }),
      signed({ type: "unsubscribe", sender: "not a number", message: "" }),
      signed({ type: "unsubscribe", message: "" }),
      signed({}, { raw: "{not json" }),
    ]) {
      const res = await POST(req);
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ ok: true });
    }
    expect(call).not.toHaveBeenCalled();
  });

  it("ignores the provider-owned recipient number and reads the sender only", async () => {
    const res = await POST(
      signed({ type: "unsubscribe", sender: "SpectrumWeb", to: "0412 345 678", message: "" }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(call).not.toHaveBeenCalled();
  });

  it("rejects an oversize body with 413 before any signature check", async () => {
    const big = JSON.stringify({ type: "inbound", sender: "0412345678", message: `x${"x".repeat(9000)}` });
    expect((await POST(signed({}, { raw: big }))).status).toBe(413);
    expect(call).not.toHaveBeenCalled();
    const forged = new Request(INBOUND_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: big,
    });
    expect((await POST(forged)).status).toBe(413);
  });

  it("verifies the HMAC over the received bytes, so a BOM and non-ASCII body is accepted", async () => {
    // The provider signs the exact wire bytes. A UTF-8 BOM plus a non-ASCII
    // note changes the bytes but not the meaning; a decode-then-re-encode
    // verifier would strip the BOM and reject this legitimate STOP.
    const raw = `{"type":"inbound","sender":"0412345678","message":"STOP","note":"caf\u00e9"}`;
    const bom = `﻿${raw}`;
    const res = await POST(signed({}, { raw: bom }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(call).toHaveBeenCalledWith("mutation", "sms:recordStop", { secret: "route-test-secret", phone: "61412345678" });
  });

  it("accepts an uppercase hex signature", async () => {
    const raw = JSON.stringify({ type: "unsubscribe", sender: "0412345678" });
    const timestamp = String(nowSeconds());
    const req = new Request(INBOUND_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-mm-timestamp": timestamp,
        "x-mm-signature": sign(timestamp, raw).toUpperCase(),
      },
      body: raw,
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(call).toHaveBeenCalledWith("mutation", "sms:recordStop", { secret: "route-test-secret", phone: "61412345678" });
  });

  it("rejects a signature computed over the decoded-and-re-encoded body", async () => {
    // Invalid UTF-8 bytes decode to U+FFFD; a signature over that decoded
    // string must not verify, proving the HMAC input is the received bytes.
    const timestamp = String(nowSeconds());
    const bytes = Buffer.concat([
      Buffer.from(`{"type":"inbound","sender":"0412345678","message":"STOP","pad":"`, "utf8"),
      Buffer.from([0xff, 0xfe]),
      Buffer.from(`"}`, "utf8"),
    ]);
    const reencoded = createHmac("sha256", SECRET).update(`${timestamp}.${new TextDecoder().decode(bytes)}`).digest("hex");
    const overBytes = createHmac("sha256", SECRET)
      .update(Buffer.concat([Buffer.from(`${timestamp}.`, "utf8"), bytes]))
      .digest("hex");
    expect(reencoded).not.toBe(overBytes);
    const req = new Request(INBOUND_URL, {
      method: "POST",
      headers: { "content-type": "application/json", "x-mm-timestamp": timestamp, "x-mm-signature": reencoded },
      body: bytes,
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
    expect(await res.text()).toBe("");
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
    const req = new Request(INBOUND_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: stream,
      duplex: "half",
    } as RequestInit);
    const res = await POST(req);
    expect(res.status).toBe(413);
    expect(call).not.toHaveBeenCalled();
    expect(cancelled).toBe(true);
  });

  it("answers an empty 503 when Convex fails so the provider retries", async () => {
    call.mockRejectedValue(new Error("convex down"));
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const res = await POST(signed({ type: "unsubscribe", sender: "0412345678", message: "" }));
      expect(res.status).toBe(503);
      expect(await res.text()).toBe("");
      expect(call).toHaveBeenCalledTimes(1);
      expect(errors).toHaveBeenCalledTimes(1);
    } finally {
      errors.mockRestore();
    }
  });

  it("confirms a signed YES bound to the opt-in ref and ignores any other YES", async () => {
    const yes = await POST(
      signed({ type: "inbound", sender: "0412345678", message: "YES", original_custom_ref: "swc-optin" }),
    );
    expect(yes.status).toBe(200);
    expect(await yes.json()).toEqual({ ok: true });
    expect(call).toHaveBeenCalledWith("mutation", "sms:confirmOptin", {
      secret: "route-test-secret",
      phone: "61412345678",
    });
    call.mockClear();
    for (const body of [
      { type: "inbound", sender: "0412345678", message: "YES" },
      { type: "inbound", sender: "0412345678", message: "YES", original_custom_ref: "other" },
      { type: "inbound", sender: "0412345678", message: "hello there", original_custom_ref: "swc-optin" },
    ]) {
      const res = await POST(signed(body));
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ ok: true });
    }
    expect(call).not.toHaveBeenCalled();
    // STOP wins over YES even when the ref matches.
    const stop = await POST(
      signed({ type: "inbound", sender: "0412345678", message: "STOP", original_custom_ref: "swc-optin" }),
    );
    expect(stop.status).toBe(200);
    expect(call).toHaveBeenCalledWith("mutation", "sms:recordStop", {
      secret: "route-test-secret",
      phone: "61412345678",
    });
    expect(call).not.toHaveBeenCalledWith(
      "mutation",
      "sms:confirmOptin",
      expect.anything(),
    );
  });

  it("never logs a phone number or message text", async () => {
    const spies = [vi.spyOn(console, "error"), vi.spyOn(console, "log"), vi.spyOn(console, "warn")].map((s) =>
      s.mockImplementation(() => {}),
    );
    try {
      call.mockRejectedValueOnce(new Error("convex down"));
      await POST(signed({ type: "unsubscribe", sender: "0412345678", message: "STOP" }));
      call.mockRejectedValueOnce(new Error("convex down"));
      await POST(
        signed({ type: "inbound", sender: "0412345678", message: "YES", original_custom_ref: "swc-optin" }),
      );
      await POST(signed({ type: "inbound", sender: "0412345678", message: "hello there" }));
      const out = JSON.stringify(spies.flatMap((s) => s.mock.calls));
      expect(out).not.toMatch(/61412345678|0412345678|0412 345 678|STOP|YES/);
    } finally {
      spies.forEach((s) => s.mockRestore());
    }
  });
});
