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
