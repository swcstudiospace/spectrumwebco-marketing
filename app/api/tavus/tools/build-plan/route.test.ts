import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BUILD_PLANS, lookupPlan } from "@/lib/ming-plans";
import { siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "./route";

const callTool = vi.mocked(convexCall);

function call(body: unknown, key?: string) {
  const url = new URL("https://www.spectrumweb.co/api/tavus/tools/build-plan");
  return new Request(url, {
    method: "POST",
    headers: { "content-type": "application/json", ...(key === undefined ? {} : { "x-site-key": key }) },
    body: JSON.stringify(body),
  });
}

function rawRequest(body: string | ReadableStream<Uint8Array>, headers: HeadersInit = {}) {
  const url = new URL("https://www.spectrumweb.co/api/tavus/tools/build-plan");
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

describe("POST /api/tavus/tools/build-plan", () => {
  it("rejects a missing or wrong key with an empty 401", async () => {
    for (const req of [call({ plan: "convex-and-supabase" }), call({ plan: "convex-and-supabase" }, "nope")]) {
      const res = await POST(req);
      expect(res.status).toBe(401);
      expect(await res.text()).toBe("");
    }
  });

  it("returns 404 for a missing or unknown plan", async () => {
    const res = await POST(call({ plan: "not-a-plan" }, siteKey("tavus")));
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "unknown_plan" });
    const missing = await POST(call({}, siteKey("tavus")));
    expect(missing.status).toBe(404);
    expect(await missing.json()).toEqual({ error: "unknown_plan" });
    expect(callTool).not.toHaveBeenCalled();
  });

  it("returns the convex-and-supabase plan without conversationId", async () => {
    const res = await POST(call({ plan: "convex-and-supabase" }, siteKey("tavus")));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(BUILD_PLANS["convex-and-supabase"]);
    expect(callTool).not.toHaveBeenCalled();
  });

  it("returns the member-dashboard plan", async () => {
    const res = await POST(call({ plan: "member-dashboard" }, siteKey("tavus")));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(BUILD_PLANS["member-dashboard"]);
    expect(callTool).not.toHaveBeenCalled();
  });

  it("reads plan from a Tavus arguments string", async () => {
    const res = await POST(
      call({ arguments: JSON.stringify({ plan: "convex-and-supabase" }) }, siteKey("tavus")),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(BUILD_PLANS["convex-and-supabase"]);
    expect(callTool).not.toHaveBeenCalled();
  });

  it.each([["agent-substrate", "substrate"], ["agent-swarm", "swarm"]])("resolves legacy plan id %s to %s", async (legacy, canonical) => {
    const res = await POST(call({ plan: legacy }, siteKey("tavus")));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(lookupPlan(canonical));
    expect(callTool).not.toHaveBeenCalled();
  });

  it("persists the canonical id for a legacy plan", async () => {
    callTool.mockResolvedValueOnce({ ok: true });
    const res = await POST(
      call(
        { conversation_id: "conv-123", plan: "agent-swarm" },
        siteKey("tavus"),
      ),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(BUILD_PLANS["swarm"]);
    expect(callTool).toHaveBeenCalledWith("mutation", "draft:setPlan", {
      secret: "route-test-secret",
      conversationId: "conv-123",
      planId: "swarm",
    });
  });

  it("persists plan to Convex when conversation_id is provided", async () => {
    callTool.mockResolvedValueOnce({ ok: true });
    const res = await POST(
      call(
        { conversation_id: "conv-123", plan: "convex-and-supabase" },
        siteKey("tavus"),
      ),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(BUILD_PLANS["convex-and-supabase"]);
    expect(callTool).toHaveBeenCalledWith("mutation", "draft:setPlan", {
      secret: "route-test-secret",
      conversationId: "conv-123",
      planId: "convex-and-supabase",
    });
  });

  it.each(["{", "plan=member-dashboard", "null", "[]", '"member-dashboard"'])("retains unknown_plan for malformed or non-record input %s", async (body) => {
    const res = await POST(rawRequest(body, { "content-type": "application/x-www-form-urlencoded" }));
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "unknown_plan" });
    expect(callTool).not.toHaveBeenCalled();
  });

  it("retains the unknown_plan response on a failed body read", async () => {
    const body = new ReadableStream<Uint8Array>({
      pull(controller) { controller.error(new Error("stream failed")); },
    }, { highWaterMark: 0 });
    const res = await POST(rawRequest(body));
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "unknown_plan" });
    expect(callTool).not.toHaveBeenCalled();
  });
});
