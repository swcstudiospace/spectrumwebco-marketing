import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "./route";

const callTool = vi.mocked(convexCall);

function call(body: unknown, key = siteKey("tavus")) {
  const url = new URL("https://www.spectrumweb.co/api/tavus/tools/readback");
  url.searchParams.set("key", key);
  return new Request(url, { method: "POST", body: JSON.stringify(body) });
}

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
  callTool.mockReset();
});

afterEach(() => vi.unstubAllEnvs());

describe("POST /api/tavus/tools/readback", () => {
  it("speaks only the stored draft", async () => {
    callTool.mockResolvedValue({ ok: true, endsAt: Date.now(), draft: { goal: "Ship the intake" } });
    const res = await POST(call({ conversation_id: "conv1" }));
    const body = await res.json();
    expect(body.say).toContain("Ship the intake");
    expect(body.say).toContain("Ove confirms it in writing");
    expect(body.draft).toEqual({ goal: "Ship the intake" });
  });

  it("returns the missing-card outcome without a lookup for malformed JSON", async () => {
    const res = await POST(new Request(call({}).url, { method: "POST", body: "{" }));
    expect(res.status).toBe(200);
    expect((await res.json()).reason).toBe("missing");
    expect(callTool).not.toHaveBeenCalled();
  });

  it("returns the missing-card outcome without a lookup when the body read fails", async () => {
    const body = new ReadableStream<Uint8Array>({
      pull() { throw new Error("transport failed"); },
    }, { highWaterMark: 0 });
    const request = new Request(call({}).url, { method: "POST", body, duplex: "half" } as RequestInit);
    const res = await POST(request);
    expect(res.status).toBe(200);
    expect((await res.json()).reason).toBe("missing");
    expect(callTool).not.toHaveBeenCalled();
  });

  it("does not read back a conversation without a stored card", async () => {
    callTool.mockResolvedValue({ ok: false, reason: "missing" });
    const res = await POST(call({ conversation_id: "conv1" }));
    expect(res.status).toBe(200);
    expect((await res.json()).reason).toBe("missing");
  });

  it("reads back the stored goal rather than submitted draft text", async () => {
    const storedGoal = `stored-goal-${Date.now()}`;
    const submittedGoal = `submitted-goal-${Date.now()}`;
    callTool.mockResolvedValue({ ok: true, endsAt: Date.now(), draft: { goal: storedGoal } });
    const res = await POST(call({
      conversation_id: "conv1",
      draft: { goal: submittedGoal },
      goal: submittedGoal,
    }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.action).toBe("readback");
    expect(body.draft).toEqual({ goal: storedGoal });
    expect(body.say).toContain(storedGoal);
    expect(body.say).not.toContain(submittedGoal);
  });
});
