import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SAY } from "@/convex/lib/draft";
import { siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "./route";

const callTool = vi.mocked(convexCall);

function call(body: unknown) {
  const url = new URL("https://www.spectrumweb.co/api/tavus/tools/voice-followup");
  url.searchParams.set("key", siteKey("tavus"));
  return new Request(url, { method: "POST", body: JSON.stringify(body) });
}

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
  callTool.mockReset();
});

afterEach(() => vi.unstubAllEnvs());

describe("POST /api/tavus/tools/voice-followup", () => {
  it("does not return the room URL", async () => {
    callTool.mockImplementation(async (kind) => (kind === "query" ? { id: "meet1" } : { ok: true, url: "https://tavus.daily.co/secret-room" }));
    const res = await POST(call({ conversation_id: "conv1" }));
    const body = await res.json();
    expect(body).toEqual({ ok: true, say: SAY.voiceReady });
    expect(body.url).toBeUndefined();
    expect(JSON.stringify(body)).not.toContain("http");
  });

  it("says the card is missing when no meeting matches the conversation", async () => {
    callTool.mockResolvedValue(null);
    const res = await POST(call({ conversation_id: "unknown" }));
    expect(await res.json()).toEqual({ ok: false, reason: "missing", say: SAY.missing });
    expect(callTool).toHaveBeenCalledTimes(1);
  });

  it("says the link is already on the card without repeating the URL", async () => {
    callTool.mockImplementation(async (kind) =>
      kind === "query" ? { id: "meet1" } : { ok: true, url: "https://tavus.daily.co/secret-room", duplicate: true },
    );
    const res = await POST(call({ conversation_id: "conv1" }));
    const body = await res.json();
    expect(body).toEqual({ ok: true, duplicate: true, say: SAY.voiceDuplicate });
    expect(JSON.stringify(body)).not.toContain("http");
  });

  it("says the room is on its way when another request already claimed it", async () => {
    callTool.mockImplementation(async (kind) => (kind === "query" ? { id: "meet1" } : { ok: true, pending: true }));
    const res = await POST(call({ conversation_id: "conv1" }));
    expect(await res.json()).toEqual({ ok: true, pending: true, say: SAY.voicePending });
  });
});
