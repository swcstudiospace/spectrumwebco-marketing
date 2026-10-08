import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SAY } from "@/convex/lib/draft";
import { siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "./route";

const callTool = vi.mocked(convexCall);

function call(body: unknown) {
  const url = new URL("https://www.spectrumweb.co/api/tavus/tools/compare-shapes");
  url.searchParams.set("key", siteKey("tavus"));
  return new Request(url, { method: "POST", body: JSON.stringify(body) });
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
});
