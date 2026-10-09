import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SAY } from "@/convex/lib/draft";
import { siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "./route";

const callTool = vi.mocked(convexCall);

function call(body: unknown, key?: string) {
  const url = new URL("https://www.spectrumweb.co/api/tavus/tools/followup-preference");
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

describe("POST /api/tavus/tools/followup-preference", () => {
  it("rejects a missing or wrong key", async () => {
    const payload = { conversation_id: "conv1", channel: "email", windows: "Tuesday afternoon" };
    for (const req of [call(payload), call(payload, "nope")]) {
      const res = await POST(req);
      expect(res.status).toBe(401);
      expect(await res.text()).toBe("");
    }
  });

  it("refuses a channel outside email, phone and video", async () => {
    const body = await (
      await POST(call({ conversation_id: "conv1", channel: "sms", windows: "Tuesday afternoon" }, siteKey("tavus")))
    ).json();
    expect(body).toMatchObject({ ok: false, reason: "channel" });
    expect(callTool).not.toHaveBeenCalled();
    expect(JSON.stringify(body)).not.toContain("@");
  });

  it("refuses an ISO date or an effort phrase with the blocked line", async () => {
    for (const windows of ["2026-11-15", "about four weeks"]) {
      const body = await (
        await POST(call({ conversation_id: "conv1", channel: "email", windows }, siteKey("tavus")))
      ).json();
      expect(body).toEqual({ ok: false, reason: "blocked", say: SAY.blocked });
      expect(JSON.stringify(body)).not.toContain("@");
    }
    expect(callTool).not.toHaveBeenCalled();
  });

  it("stores a plain window through draft:notePreference", async () => {
    callTool.mockResolvedValueOnce({ ok: true });
    const body = await (
      await POST(
        call({ conversation_id: "conv1", channel: "email", windows: "Tuesday or Thursday afternoon, Sydney time" }, siteKey("tavus")),
      )
    ).json();
    expect(body).toEqual({ ok: true, say: SAY.preferenceNoted });
    expect(callTool).toHaveBeenCalledTimes(1);
    expect(callTool.mock.calls[0]?.slice(0, 2)).toEqual(["mutation", "draft:notePreference"]);
    expect(callTool.mock.calls[0]?.[2]).toMatchObject({
      conversationId: "conv1",
      channel: "email",
      windows: "Tuesday or Thursday afternoon, Sydney time",
    });
    expect(JSON.stringify(body)).not.toContain("@");
  });
});
