import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SAY } from "@/convex/lib/draft";
import { legacyTavusKey, siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "./route";

const callTool = vi.mocked(convexCall);

function call(body: unknown, key?: string) {
  const url = new URL("https://www.spectrumweb.co/api/tavus/tools/capture-beat");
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

  it("accepts the legacy key", async () => {
    callTool.mockResolvedValue({ ok: true, beat: "goal", text: "Ship it" });
    const res = await POST(call({ conversation_id: "conv1", beat: "goal", text: "Ship it" }, legacyTavusKey()));
    expect(await res.json()).toMatchObject({ ok: true, say: SAY.captured });
  });
});
