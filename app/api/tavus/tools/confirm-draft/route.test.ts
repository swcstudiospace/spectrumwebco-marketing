import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SAY } from "@/convex/lib/draft";
import { siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "./route";

const callTool = vi.mocked(convexCall);

function call(body: unknown, key?: string) {
  const url = new URL("https://www.spectrumweb.co/api/tavus/tools/confirm-draft");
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

describe("POST /api/tavus/tools/confirm-draft", () => {
  it("rejects a missing or wrong key", async () => {
    const payload = { conversation_id: "conv1", text: "Yes, that draft looks right" };
    for (const req of [call(payload), call(payload, "nope")]) {
      const res = await POST(req);
      expect(res.status).toBe(401);
      expect(await res.text()).toBe("");
    }
  });

  it("returns SAY.missing with no Convex call when conversation_id is absent", async () => {
    const body = await (
      await POST(call({ text: "Yes, that draft looks right" }, siteKey("tavus")))
    ).json();
    expect(body).toEqual({ ok: false, reason: "missing", say: SAY.missing });
    expect(callTool).not.toHaveBeenCalled();
    expect(JSON.stringify(body)).not.toContain("@");
  });

  it("returns SAY.empty when the mutation answers empty", async () => {
    callTool.mockResolvedValueOnce({ ok: false, reason: "empty" });
    const body = await (
      await POST(call({ conversation_id: "conv1", text: "" }, siteKey("tavus")))
    ).json();
    expect(body).toEqual({ ok: false, reason: "empty", say: SAY.empty });
    expect(JSON.stringify(body)).not.toContain("@");
  });

  it("returns SAY.blocked when the mutation answers blocked", async () => {
    callTool.mockResolvedValueOnce({ ok: false, reason: "blocked" });
    const body = await (
      await POST(call({ conversation_id: "conv1", text: "Yes, that looks right" }, siteKey("tavus")))
    ).json();
    expect(body).toEqual({ ok: false, reason: "blocked", say: SAY.blocked });
    expect(JSON.stringify(body)).not.toContain("@");
  });

  it("confirms through draft:confirmCard", async () => {
    callTool.mockResolvedValueOnce({ ok: true });
    const body = await (
      await POST(call({ conversation_id: "conv1", text: "Yes, that draft looks right" }, siteKey("tavus")))
    ).json();
    expect(body).toEqual({ ok: true, say: SAY.confirmed });
    expect(callTool).toHaveBeenCalledTimes(1);
    expect(callTool.mock.calls[0]?.slice(0, 2)).toEqual(["mutation", "draft:confirmCard"]);
    expect(callTool.mock.calls[0]?.[2]).toMatchObject({
      secret: "route-test-secret",
      conversationId: "conv1",
      text: "Yes, that draft looks right",
    });
    expect(JSON.stringify(body)).not.toContain("@");
  });
});
