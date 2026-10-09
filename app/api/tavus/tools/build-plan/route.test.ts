import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BUILD_PLANS } from "@/lib/ming-plans";
import { legacyTavusKey, siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "./route";

const callTool = vi.mocked(convexCall);

function call(body: unknown, key?: string) {
  const url = new URL("https://www.spectrumweb.co/api/tavus/tools/build-plan");
  if (key !== undefined) url.searchParams.set("key", key);
  return new Request(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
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
    const missing = await POST(call({}, legacyTavusKey()));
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
      call({ arguments: JSON.stringify({ plan: "convex-and-supabase" }) }, legacyTavusKey()),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(BUILD_PLANS["convex-and-supabase"]);
    expect(callTool).not.toHaveBeenCalled();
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
});
