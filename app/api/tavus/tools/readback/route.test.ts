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
});
