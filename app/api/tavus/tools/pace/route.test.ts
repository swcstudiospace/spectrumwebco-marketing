import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "./route";

const callTool = vi.mocked(convexCall);

function call(body: unknown) {
  const url = new URL("https://www.spectrumweb.co/api/tavus/tools/pace");
  return new Request(url, { method: "POST", headers: { "x-site-key": siteKey("tavus") }, body: JSON.stringify(body) });
}

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
  callTool.mockReset();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("POST /api/tavus/tools/pace", () => {
  it("asks one question when the cue is not a known pace", async () => {
    const res = await POST(call({ conversation_id: "conv1", cue: "later" }));
    expect(await res.json()).toEqual({ ok: false, reason: "cue", say: "What's the one job this product has to do?" });
    expect(callTool).not.toHaveBeenCalled();
  });

  it("returns the cue outcome without a lookup for malformed JSON", async () => {
    const request = call({});
    const res = await POST(new Request(request.url, { method: "POST", headers: request.headers, body: "{" }));
    expect(res.status).toBe(200);
    expect((await res.json()).reason).toBe("cue");
    expect(callTool).not.toHaveBeenCalled();
  });

  it("returns the cue outcome without a lookup when the body read fails", async () => {
    const body = new ReadableStream<Uint8Array>({
      pull() { throw new Error("transport failed"); },
    }, { highWaterMark: 0 });
    const template = call({});
    const request = new Request(template.url, { method: "POST", headers: template.headers, body, duplex: "half" } as RequestInit);
    const res = await POST(request);
    expect(res.status).toBe(200);
    expect((await res.json()).reason).toBe("cue");
    expect(callTool).not.toHaveBeenCalled();
  });

  it("requires a conversation after accepting a known cue", async () => {
    const res = await POST(call({ cue: "detail" }));
    expect(res.status).toBe(200);
    expect((await res.json()).reason).toBe("missing");
    expect(callTool).not.toHaveBeenCalled();
  });

  it("does not pace a conversation without a stored card", async () => {
    callTool.mockResolvedValue({ ok: false, reason: "missing" });
    const res = await POST(call({ conversation_id: "conv1", cue: "detail" }));
    expect(res.status).toBe(200);
    expect((await res.json()).reason).toBe("missing");
  });

  it.each([
    ["detail", 8],
    ["rushed", 20],
    ["unclear", 5],
  ] as const)("reads back for cue %s with %s minutes remaining", async (cue, minutes) => {
    const now = Date.UTC(2026, 9, 31, 12);
    vi.spyOn(Date, "now").mockReturnValue(now);
    callTool.mockResolvedValue({ ok: true, endsAt: now + minutes * 60_000, draft: { goal: "Ship the intake" } });
    const res = await POST(call({ conversation_id: "conv1", cue }));
    expect(res.status).toBe(200);
    expect((await res.json()).action).toBe("readback");
  });
});
