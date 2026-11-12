import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SAY } from "@/convex/lib/draft";
import { siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "./route";

const callTool = vi.mocked(convexCall);

function call(body: unknown, key?: string) {
  const url = new URL("https://www.spectrumweb.co/api/tavus/tools/capture-beat");
  return new Request(url, { method: "POST", headers: { "content-type": "application/json", ...(key === undefined ? {} : { "x-site-key": key }) }, body: JSON.stringify(body) });
}

function rawRequest(body: string | ReadableStream<Uint8Array>, headers: HeadersInit = {}) {
  const url = new URL("https://www.spectrumweb.co/api/tavus/tools/capture-beat");
  const requestHeaders = new Headers(headers);
  requestHeaders.set("x-site-key", siteKey("tavus"));
  return new Request(url, {
    method: "POST",
    headers: requestHeaders,
    body: typeof body === "string" ? new TextEncoder().encode(body) : body,
    duplex: "half",
  } as RequestInit & { duplex: "half" });
}

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
  callTool.mockReset();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("POST /api/tavus/tools/capture-beat", () => {
  it("rejects a missing or wrong key", async () => {
    for (const req of [call({ beat: "goal", text: "Ship it" }), call({ beat: "goal", text: "Ship it" }, "nope")]) {
      const res = await POST(req);
      expect(res.status).toBe(401);
      expect(await res.text()).toBe("");
    }
  });

  it("maps a blocked beat to the spoken line", async () => {
    callTool.mockResolvedValue({ ok: false, reason: "blocked" });
    const res = await POST(call({ conversation_id: "conv1", beat: "goal", text: "It costs $500" }, siteKey("tavus")));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: false, reason: "blocked", say: SAY.blocked });
  });

  it.each(["{", "beat=goal&text=Ship+it", "null", "[]", '"goal"'])("retains the missing response for malformed or non-record input %s", async (body) => {
    const res = await POST(rawRequest(body, { "content-type": "application/x-www-form-urlencoded" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: false, reason: "missing", say: SAY.missing });
    expect(callTool).not.toHaveBeenCalled();
  });

  it("retains the missing response on a failed body read", async () => {
    const body = new ReadableStream<Uint8Array>({
      pull(controller) { controller.error(new Error("stream failed")); },
    }, { highWaterMark: 0 });
    const res = await POST(rawRequest(body));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: false, reason: "missing", say: SAY.missing });
    expect(callTool).not.toHaveBeenCalled();
  });

  it("does not mutate a beat without a conversation", async () => {
    const res = await POST(call({ beat: "goal", text: "Ship it" }, siteKey("tavus")));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: false, reason: "missing", say: SAY.missing });
    expect(callTool).not.toHaveBeenCalled();
  });

  it("does not mutate an unsupported beat", async () => {
    const res = await POST(call({ conversationId: "conv1", beat: "invalid", text: "Ship it" }, siteKey("tavus")));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: false, reason: "beat", say: SAY.beat });
    expect(callTool).not.toHaveBeenCalled();
  });
});
