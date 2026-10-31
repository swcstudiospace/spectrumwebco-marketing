import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "./route";

const fetchMock = vi.fn();
const callTool = vi.mocked(convexCall);

function call(body: unknown, key = siteKey("tavus")) {
  return new Request("https://www.spectrumweb.co/api/tavus/tools/recall-hindsight", {
    method: "POST",
    headers: { "content-type": "application/json", "x-site-key": key },
    body: JSON.stringify(body),
  });
}

describe("recall-hindsight", () => {
  beforeEach(() => {
    vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
    callTool.mockReset();
    callTool.mockResolvedValue({ tag: "swc-fixture-tag", id: "meet1" });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    fetchMock.mockReset();
  });

  it("keeps malformed input on the spoken missing-note path without looking up a visitor", async () => {
    vi.stubGlobal("fetch", fetchMock);
    const request = new Request(call(null), {
      body: '{"conversation_id":"conv1","bank":"swc-solutions-architect","query":',
    });

    const res = await POST(request);

    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: false, reason: "missing" });
    expect(callTool).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("keeps a failed body read on the spoken missing-note path without a recall", async () => {
    vi.stubGlobal("fetch", fetchMock);
    const request = new Request(call(null), {
      body: new ReadableStream<Uint8Array>({
        start(controller) {
          controller.error(new Error("body transport failed"));
        },
      }),
      duplex: "half",
    } as RequestInit);

    const res = await POST(request);

    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: false, reason: "missing" });
    expect(callTool).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    { conversation_id: "", bank: "swc-solutions-architect", query: "stack" },
    { conversation_id: "conv1", bank: "swc-solutions-architect", query: "" },
    { conversation_id: "conv1", bank: "unapproved-bank", query: "stack" },
  ])("refuses invalid recall fields before visitor lookup: %j", async (payload) => {
    vi.stubGlobal("fetch", fetchMock);
    const res = await POST(call(payload));

    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: false, reason: "missing" });
    expect(callTool).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("says it does not have the note when Hindsight is not configured, and logs nothing", async () => {
    vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("HINDSIGHT_API_URL", "");
    vi.stubEnv("HINDSIGHT_API_KEY", "");
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const res = await POST(call({ conversation_id: "conv1", bank: "swc-solutions-architect", query: "default stack" }));
      expect(res.status).toBe(200);
      expect(await res.json()).toMatchObject({ ok: false, say: expect.stringContaining("Ove will confirm") });
      expect(fetchMock).not.toHaveBeenCalled();
      expect(logged).not.toHaveBeenCalled();
    } finally {
      logged.mockRestore();
    }
  });

  it("returns no note without calling Hindsight when no visitor resolves", async () => {
    vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("HINDSIGHT_API_URL", "https://hindsight.example");
    vi.stubEnv("HINDSIGHT_API_KEY", "test-key");
    callTool.mockResolvedValueOnce(null);
    const res = await POST(call({ conversation_id: "unknown", bank: "swc-solutions-architect", query: "stack" }));
    expect(await res.json()).toMatchObject({ ok: false, reason: "missing", say: expect.stringContaining("Ove will confirm") });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("speaks a recalled note and refuses a price", async () => {
    vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("HINDSIGHT_API_URL", "https://hindsight.example");
    vi.stubEnv("HINDSIGHT_API_KEY", "test-key");
    fetchMock.mockResolvedValueOnce(Response.json({ results: [{ text: "Next.js on Vercel, with Supabase for accounts.", tags: ["swc-fixture-tag"] }] }));
    const res = await POST(call({ conversation_id: "conv1", arguments: { bank: "swc-solutions-architect", query: "stack" } }));
    expect(await res.json()).toMatchObject({ ok: true, say: expect.stringContaining("Next.js on Vercel") });
    expect(fetchMock.mock.calls[0]?.[0]).toBe("https://hindsight.example/v1/default/banks/swc-solutions-architect/memories/recall");
    const sent = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
    expect(sent).toMatchObject({ tags: ["swc-fixture-tag"], tags_match: "any_strict" });
    expect(String(fetchMock.mock.calls[0]?.[1]?.body)).not.toContain("@");

    fetchMock.mockResolvedValueOnce(Response.json({ results: [{ text: "The price was agreed on the call.", tags: ["swc-fixture-tag"] }] }));
    const blocked = await POST(call({ conversation_id: "conv1", bank: "swc-customer-communication", query: "budget" }));
    expect(await blocked.json()).toMatchObject({ ok: false, reason: "blocked" });
  });

  it("asks Hindsight only for the tag this conversation's visitor resolves to", async () => {
    vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("HINDSIGHT_API_URL", "https://hindsight.example");
    vi.stubEnv("HINDSIGHT_API_KEY", "test-key");
    callTool.mockReset();
    const tags: Record<string, { tag: string; id: string }> = { "voice-ada": { tag: "swc-ada-tag", id: "meet-ada" }, "conv-grace": { tag: "swc-grace-tag", id: "meet-grace" } };
    callTool.mockImplementation(async (_kind, _name, args) => {
      const found = typeof args.conversationId === "string" ? tags[args.conversationId] : undefined;
      return found ?? null;
    });
    fetchMock.mockImplementation(async () => Response.json({ results: [{ text: "Next.js on Vercel.", tags: ["swc-ada-tag", "swc-grace-tag"] }] }));

    await POST(call({ conversation_id: "voice-ada", bank: "swc-solutions-architect", query: "stack" }));
    await POST(call({ conversation_id: "conv-grace", bank: "swc-solutions-architect", query: "stack" }));

    expect(callTool.mock.calls.map((args) => args.slice(0, 2))).toEqual([
      ["query", "draft:visitorTag"],
      ["query", "draft:visitorTag"],
    ]);
    expect(callTool.mock.calls.map((args) => args[2])).toEqual([
      { secret: "route-test-secret", conversationId: "voice-ada" },
      { secret: "route-test-secret", conversationId: "conv-grace" },
    ]);
    const sent = fetchMock.mock.calls.map((args) => JSON.parse(String(args[1]?.body)));
    expect(sent.map((body) => body.tags)).toEqual([["swc-ada-tag"], ["swc-grace-tag"]]);
    expect(sent.every((body) => body.tags_match === "any_strict")).toBe(true);
  });

  it("fails closed without calling Hindsight when the visitor lookup errors", async () => {
    vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("HINDSIGHT_API_URL", "https://hindsight.example");
    vi.stubEnv("HINDSIGHT_API_KEY", "test-key");
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      callTool.mockRejectedValueOnce(new Error("convex down"));
      const res = await POST(call({ conversation_id: "conv1", bank: "swc-solutions-architect", query: "stack" }));
      expect(await res.json()).toMatchObject({ ok: false, say: expect.stringContaining("Ove will confirm") });
      expect(fetchMock).not.toHaveBeenCalled();
    } finally {
      logged.mockRestore();
    }
  });
  it("logs a recall 500 with the meeting id while the visitor still hears FAIL", async () => {
    vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("HINDSIGHT_API_URL", "https://hindsight.example");
    vi.stubEnv("HINDSIGHT_API_KEY", "test-key");
    fetchMock.mockResolvedValueOnce(new Response("nope", { status: 500 }));
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const res = await POST(call({ conversation_id: "conv1", bank: "swc-solutions-architect", query: "stack" }));
      expect(await res.json()).toMatchObject({ ok: false, say: expect.stringContaining("Ove will confirm") });
      expect(logged).toHaveBeenCalledWith("hindsight recall failed", { id: "meet1", reason: "status_500" });
      expect(logged).toHaveBeenCalledTimes(1);
      expect(JSON.stringify(logged.mock.calls)).not.toContain("swc-fixture-tag");
      expect(JSON.stringify(logged.mock.calls)).not.toContain("stack");
    } finally {
      logged.mockRestore();
    }
  });

  it("maps an aborted recall to timeout and bad JSON to bad_response", async () => {
    vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("HINDSIGHT_API_URL", "https://hindsight.example");
    vi.stubEnv("HINDSIGHT_API_KEY", "test-key");
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const aborted = new Error("aborted");
      aborted.name = "AbortError";
      fetchMock.mockRejectedValueOnce(aborted);
      expect(await (await POST(call({ conversation_id: "conv1", bank: "swc-solutions-architect", query: "stack" }))).json()).toMatchObject({
        ok: false,
        say: expect.stringContaining("Ove will confirm"),
      });
      expect(logged).toHaveBeenCalledWith("hindsight recall failed", { id: "meet1", reason: "timeout" });

      fetchMock.mockResolvedValueOnce(new Response("not json", { status: 200 }));
      expect(await (await POST(call({ conversation_id: "conv1", bank: "swc-solutions-architect", query: "stack" }))).json()).toMatchObject({
        ok: false,
        say: expect.stringContaining("Ove will confirm"),
      });
      expect(logged).toHaveBeenCalledWith("hindsight recall failed", { id: "meet1", reason: "bad_response" });
    } finally {
      logged.mockRestore();
    }
  });

  it("never speaks another visitor's note or an untagged one, and logs nothing on silent paths", async () => {
    vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("HINDSIGHT_API_URL", "https://hindsight.example");
    vi.stubEnv("HINDSIGHT_API_KEY", "test-key");
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      fetchMock.mockResolvedValueOnce(Response.json({ results: [{ text: "Grace rebuilt the dashboard.", tags: ["swc-other-tag"] }] }));
      const wrong = await POST(call({ conversation_id: "conv1", bank: "swc-customer-communication", query: "dashboard" }));
      expect(await wrong.json()).toMatchObject({ ok: false, say: expect.stringContaining("Ove will confirm") });

      fetchMock.mockResolvedValueOnce(Response.json({ results: [{ text: "A note with no tags." }] }));
      const untagged = await POST(call({ conversation_id: "conv1", bank: "swc-customer-communication", query: "dashboard" }));
      expect(await untagged.json()).toMatchObject({ ok: false, say: expect.stringContaining("Ove will confirm") });

      fetchMock.mockResolvedValueOnce(Response.json({ results: [] }));
      const empty = await POST(call({ conversation_id: "conv1", bank: "swc-customer-communication", query: "dashboard" }));
      expect(await empty.json()).toMatchObject({ ok: false, reason: "empty" });
      expect(logged).not.toHaveBeenCalled();
      expect(JSON.stringify(logged.mock.calls)).not.toContain("dashboard");
    } finally {
      logged.mockRestore();
    }

    callTool.mockResolvedValueOnce(null);
    const silent = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const res = await POST(call({ conversation_id: "unknown", bank: "swc-customer-communication", query: "dashboard" }));
      expect(await res.json()).toMatchObject({ ok: false, reason: "missing" });
      expect(fetchMock).toHaveBeenCalledTimes(3);
      expect(silent).not.toHaveBeenCalled();
    } finally {
      silent.mockRestore();
    }
  });
});
