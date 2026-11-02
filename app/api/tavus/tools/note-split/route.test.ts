import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SAY } from "@/convex/lib/draft";
import { siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "./route";

const callTool = vi.mocked(convexCall);

function call(body: unknown) {
  const url = new URL("https://www.spectrumweb.co/api/tavus/tools/note-split");
  url.searchParams.set("key", siteKey("tavus"));
  return new Request(url, { method: "POST", body: JSON.stringify(body) });
}

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
  callTool.mockReset();
});

afterEach(() => vi.unstubAllEnvs());

describe("POST /api/tavus/tools/note-split", () => {
  it.each(["{", "positionA=Ship&positionB=Wait"])("acknowledges malformed input %s without recording a split", async (body) => {
    const url = new URL("https://www.spectrumweb.co/api/tavus/tools/note-split");
    url.searchParams.set("key", siteKey("tavus"));
    const res = await POST(new Request(url, { method: "POST", body }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: false, reason: "missing", say: SAY.missing });
    expect(callTool).not.toHaveBeenCalled();
  });

  it("keeps the missing acknowledgement when the request stream fails", async () => {
    const url = new URL("https://www.spectrumweb.co/api/tavus/tools/note-split");
    url.searchParams.set("key", siteKey("tavus"));
    const body = new ReadableStream<Uint8Array>({
      pull() { throw new Error("transport failed"); },
    }, { highWaterMark: 0 });
    const res = await POST(new Request(url, { method: "POST", body, duplex: "half" } as RequestInit));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: false, reason: "missing", say: SAY.missing });
    expect(callTool).not.toHaveBeenCalled();
  });

  it.each([
    { positionA: " \n ", positionB: "Wait for Ove" },
    { positionA: "Ship the form", positionB: " \n " },
  ])("refuses a blank position before recording a split: %j", async (positions) => {
    const res = await POST(call({ conversation_id: "conv1", ...positions }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: false, reason: "empty", say: SAY.splitMissing });
    expect(callTool).not.toHaveBeenCalled();
  });

  it("records nested snake-case positions and the next speaker", async () => {
    callTool.mockResolvedValueOnce({ ok: true });
    const res = await POST(call({
      conversation_id: "conv1",
      arguments: { ask_next: "Sam", position_a: "Ship the form", position_b: "Wait for Ove" },
    }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, say: SAY.split });
    expect(callTool).toHaveBeenCalledTimes(1);
    expect(callTool).toHaveBeenCalledWith("mutation", "draft:noteSplit", {
      secret: "route-test-secret",
      conversationId: "conv1",
      askNext: "Sam",
      positionA: "Ship the form",
      positionB: "Wait for Ove",
    });
  });

  it("preserves a blocked split response from the domain mutation", async () => {
    callTool.mockResolvedValueOnce({ ok: false, reason: "blocked" });
    const res = await POST(call({ conversation_id: "conv1", positionA: "Ship the form", positionB: "Wait for Ove" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: false, reason: "blocked", say: SAY.blocked });
    expect(callTool).toHaveBeenCalledTimes(1);
  });

  it("stores both positions", async () => {
    callTool.mockResolvedValue({ ok: true });
    const res = await POST(call({ conversation_id: "conv1", askNext: "Sam", positionA: "Ship the form", positionB: "Wait for Ove" }));
    expect(await res.json()).toEqual({ ok: true, say: SAY.split });
  });
});
