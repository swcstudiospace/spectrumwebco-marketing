import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "./route";

const call = vi.mocked(convexCall);

function request(body: unknown, opts: { key?: string; header?: string; raw?: string } = {}) {
  const url = new URL("https://www.spectrumweb.co/api/sms/inbound");
  if (opts.key !== undefined) url.searchParams.set("key", opts.key);
  return new Request(url, {
    method: "POST",
    headers: { "content-type": "application/json", ...(opts.header === undefined ? {} : { "x-sms-key": opts.header }) },
    body: opts.raw ?? JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
  vi.stubEnv("SMS_INBOUND_SECRET", "inbound-test-secret");
  call.mockReset();
  call.mockResolvedValue({ ok: true });
});
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });

describe("POST /api/sms/inbound", () => {
  it("accepts the header key and records inbound STOP words", async () => {
    const res = await POST(
      request({ type: "inbound", sender: "0412345678", message: "STOP" }, { header: "inbound-test-secret" }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(call).toHaveBeenCalledWith("mutation", "sms:recordStop", { secret: "route-test-secret", phone: "61412345678" });
  });

  it("ignores inbound text that merely contains a stop phrase", async () => {
    const res = await POST(
      request({ type: "inbound", sender: "0412345678", message: "please stop now" }, { key: "inbound-test-secret" }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(call).not.toHaveBeenCalled();
  });

  it("rejects an oversize body with 413 only after a valid key", async () => {
    const big = JSON.stringify({ type: "inbound", sender: "0412345678", message: `x${"x".repeat(9000)}` });
    expect((await POST(request({}, { raw: big, key: "inbound-test-secret" }))).status).toBe(413);
    expect(call).not.toHaveBeenCalled();
    expect((await POST(request({}, { raw: big }))).status).toBe(401);
  });

  it("still answers 200 when Convex fails", async () => {
    call.mockRejectedValue(new Error("convex down"));
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await POST(
      request({ type: "unsubscribe", sender: "0412345678", message: "" }, { key: "inbound-test-secret" }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(call).toHaveBeenCalledTimes(1);
    expect(errors).toHaveBeenCalledTimes(1);
  });

  it("falls back to the recipient number when the sender is not an AU mobile", async () => {
    const res = await POST(
      request({ type: "unsubscribe", sender: "SpectrumWeb", to: "0412 345 678", message: "" }, { key: "inbound-test-secret" }),
    );
    expect(res.status).toBe(200);
    expect(call).toHaveBeenCalledWith("mutation", "sms:recordStop", { secret: "route-test-secret", phone: "61412345678" });
  });

  it("never logs a phone number or message text", async () => {
    const spies = [vi.spyOn(console, "error"), vi.spyOn(console, "log"), vi.spyOn(console, "warn")].map((s) =>
      s.mockImplementation(() => {}),
    );
    call.mockRejectedValueOnce(new Error("convex down"));
    await POST(request({ type: "unsubscribe", sender: "0412345678", message: "STOP" }, { key: "inbound-test-secret" }));
    await POST(request({ type: "inbound", sender: "0412345678", message: "hello there" }, { key: "inbound-test-secret" }));
    const out = JSON.stringify(spies.flatMap((s) => s.mock.calls));
    expect(out).not.toMatch(/61412345678|0412345678|0412 345 678|STOP/);
  });
  it("rejects a missing, wrong or unset key with an empty 401 and never touches Convex", async () => {
    for (const req of [request({}), request({}, { key: "nope" }), request({}, { header: "nope" })]) {
      const res = await POST(req);
      expect(res.status).toBe(401);
      expect(await res.text()).toBe("");
    }
    vi.stubEnv("SMS_INBOUND_SECRET", "");
    expect((await POST(request({}, { key: "" }))).status).toBe(401);
    expect(call).not.toHaveBeenCalled();
  });

  it("records STOP for an unsubscribe event and answers 200", async () => {
    const res = await POST(
      request({ type: "unsubscribe", sender: "0412345678", to: "0400999888", message: "" }, { key: "inbound-test-secret" }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(call).toHaveBeenCalledWith("mutation", "sms:recordStop", { secret: "route-test-secret", phone: "61412345678" });
  });

  it("ignores non-STOP inbound, bad JSON and unparseable numbers with 200", async () => {
    const ok = { key: "inbound-test-secret" };
    for (const req of [
      request({ type: "inbound", sender: "0412345678", message: "hello there" }, ok),
      request({ type: "delivery", sender: "0412345678", message: "STOP" }, ok),
      request({ type: "unsubscribe", sender: "not a number", to: "also not", message: "" }, ok),
      request({ type: "unsubscribe", message: "" }, ok),
      request({}, { ...ok, raw: "{not json" }),
    ]) {
      const res = await POST(req);
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ ok: true });
    }
    expect(call).not.toHaveBeenCalled();
  });
});
