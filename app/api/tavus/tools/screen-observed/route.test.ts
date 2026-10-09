import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SAY } from "@/convex/lib/draft";
import { siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "./route";

const callTool = vi.mocked(convexCall);

function call(body: unknown, key?: string) {
  const url = new URL("https://www.spectrumweb.co/api/tavus/tools/screen-observed");
  if (key !== undefined) url.searchParams.set("key", key);
  return new Request(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
}

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
  callTool.mockReset();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("POST /api/tavus/tools/screen-observed", () => {
  it("rejects a missing or wrong key", async () => {
    const payload = { conversation_id: "conv1", kind: "dashboard", summary: "Revenue chart" };
    for (const req of [call(payload), call(payload, "nope")]) {
      const res = await POST(req);
      expect(res.status).toBe(401);
      expect(await res.text()).toBe("");
    }
  });

  it("asks what is on screen for an unknown kind", async () => {
    const body = await (
      await POST(call({ conversation_id: "conv1", kind: "whiteboard", summary: "Boxes" }, siteKey("tavus")))
    ).json();
    expect(body).toEqual({ ok: false, reason: "kind", say: SAY.screenKind });
    expect(callTool).not.toHaveBeenCalled();
    expect(JSON.stringify(body)).not.toContain("@");
  });

  it("stores the kind-prefixed summary and names the kind in reply", async () => {
    callTool.mockResolvedValueOnce({ ok: true });
    const body = await (
      await POST(call({ conversation_id: "conv1", kind: "dashboard", summary: "Revenue chart" }, siteKey("tavus")))
    ).json();
    expect(body).toEqual({ ok: true, kind: "dashboard", say: SAY.screenObserved("dashboard") });
    expect(body.say).toContain("dashboard");
    expect(callTool).toHaveBeenCalledTimes(1);
    expect(callTool.mock.calls[0]?.slice(0, 2)).toEqual(["mutation", "draft:observeScreen"]);
    expect(callTool.mock.calls[0]?.[2]).toMatchObject({ conversationId: "conv1", text: "dashboard: Revenue chart" });
    expect(JSON.stringify(body)).not.toContain("@");
  });
});
