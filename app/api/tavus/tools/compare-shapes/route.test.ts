import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SAY } from "@/convex/lib/draft";
import { siteKey } from "@/lib/tavus";
import { BUILD_PLANS } from "@/lib/ming-plans";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "./route";

const callTool = vi.mocked(convexCall);

function call(body: unknown) {
  const url = new URL("https://www.spectrumweb.co/api/tavus/tools/compare-shapes");
  return new Request(url, { method: "POST", headers: { "x-site-key": siteKey("tavus") }, body: JSON.stringify(body) });
}

function rawRequest(bytes: Uint8Array<ArrayBuffer>, headers: HeadersInit = {}) {
  const url = new URL("https://www.spectrumweb.co/api/tavus/tools/compare-shapes");
  const requestHeaders = new Headers(headers);
  requestHeaders.set("x-site-key", siteKey("tavus"));
  return new Request(url, { method: "POST", headers: requestHeaders, body: bytes });
}

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
  callTool.mockReset();
});

afterEach(() => vi.unstubAllEnvs());

describe("POST /api/tavus/tools/compare-shapes", () => {
  it("does not call Convex for an unknown plan", async () => {
    const res = await POST(call({ conversation_id: "conv1", plan: "hiring" }));
    expect(await res.json()).toEqual({ ok: false, reason: "plan", say: SAY.compareNone });
    expect(callTool).not.toHaveBeenCalled();
  });

  it("returns two shapes and does not store a choice yet", async () => {
    const res = await POST(call({ conversation_id: "conv1", plan: "convex-and-supabase", choice: "{choice}" }));
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.shapes).toHaveLength(2);
    expect(callTool).not.toHaveBeenCalled();
  });

  it("AC-2 returns the chosen shape's domain presentation", async () => {
    callTool.mockResolvedValueOnce({ ok: true });
    const response = await POST(call({ conversation_id: "conv1", plan: "video-intake", choice: "b" }));
    const shape = BUILD_PLANS["video-intake"].shapes[1];
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true, plan: "video-intake", choice: "b", label: shape.label, spoken: shape.spoken, say: SAY.compareChosen,
    });
  });

  it("AC-2 lists a known plan before requiring a conversation", async () => {
    const response = await POST(call({ plan: "video-intake" }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      plan: "video-intake",
      title: BUILD_PLANS["video-intake"].title,
      shapes: BUILD_PLANS["video-intake"].shapes,
      say: SAY.compareIntro,
    });
    expect(callTool).not.toHaveBeenCalled();
  });

  it.each(["{", "plan=video-intake", "null", "[]", "3", '"text"'])(
    "AC-2 preserves malformed plan200 for %s", async (text) => {
      const response = await POST(rawRequest(new TextEncoder().encode(text), { "content-type": "application/x-www-form-urlencoded" }));
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ ok: false, reason: "plan", say: SAY.compareNone });
      expect(callTool).not.toHaveBeenCalled();
    },
  );

  it("AC-2 keeps transport failures on the existing empty-envelope path", async () => {
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) { controller.error(new Error("read failed")); },
    }, { highWaterMark: 0 });
    const url = new URL("https://www.spectrumweb.co/api/tavus/tools/compare-shapes");
    const response = await POST(new Request(url, {
      method: "POST", headers: { "x-site-key": siteKey("tavus") }, body: stream, duplex: "half",
    } as RequestInit & { duplex: "half" }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: false, reason: "plan", say: SAY.compareNone });
    expect(callTool).not.toHaveBeenCalled();
  });

  it("AC-2 requires a conversation before storing a shape choice", async () => {
    const response = await POST(call({ plan: "video-intake", choice: "a" }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: false, reason: "missing", say: SAY.missing });
    expect(callTool).not.toHaveBeenCalled();
  });

  it("AC-2 resolves legacy agent-swarm to swarm shapes", async () => {
    const response = await POST(call({ plan: "agent-swarm" }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      plan: "swarm",
      title: BUILD_PLANS["swarm"].title,
      shapes: BUILD_PLANS["swarm"].shapes,
      say: SAY.compareIntro,
    });
    expect(callTool).not.toHaveBeenCalled();
  });

  it("AC-2 stores the canonical plan id for a legacy choice", async () => {
    callTool.mockResolvedValueOnce({ ok: true });
    const response = await POST(call({ conversation_id: "conv1", plan: "agent-substrate", choice: "a" }));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.ok).toBe(true);
    expect(body.plan).toBe("substrate");
    expect(callTool).toHaveBeenCalledWith("mutation", "draft:chooseShape", {
      secret: "route-test-secret",
      conversationId: "conv1",
      planId: "substrate",
      choice: "a",
    });
  });

  it.each([
    { ok: false, reason: "missing" },
    { ok: false, reason: "plan" },
    { ok: false, reason: "choice" },
  ])("AC-2 retains chooseShape backend refusal %s", async (result) => {
    callTool.mockResolvedValueOnce(result);
    const response = await POST(call({ conversation_id: "conv1", plan: "video-intake", choice: "a" }));
    const reason = result.reason === "missing" ? "missing" : "plan";
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: false, reason, say: reason === "missing" ? SAY.missing : SAY.compareNone });
  });
});
