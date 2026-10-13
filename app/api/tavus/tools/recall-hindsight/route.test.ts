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
    callTool.mockReset();
    callTool.mockResolvedValue({ tag: "swc-fixture-tag" });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    fetchMock.mockReset();
  });

  it("says it does not have the note when Hindsight is not configured", async () => {
    vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
    vi.stubGlobal("fetch", fetchMock);
    const res = await POST(call({ conversation_id: "conv1", bank: "swc-solutions-architect", query: "default stack" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: false, say: expect.stringContaining("Ove will confirm") });
    expect(fetchMock).not.toHaveBeenCalled();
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
    fetchMock.mockResolvedValueOnce(Response.json({ results: [{ text: "Next.js on Vercel, with Supabase for accounts." }] }));
    const res = await POST(call({ conversation_id: "conv1", arguments: { bank: "swc-solutions-architect", query: "stack" } }));
    expect(await res.json()).toMatchObject({ ok: true, say: expect.stringContaining("Next.js on Vercel") });
    expect(fetchMock.mock.calls[0]?.[0]).toBe("https://hindsight.example/v1/default/banks/swc-solutions-architect/memories/recall");
    const sent = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
    expect(sent).toMatchObject({ tags: ["swc-fixture-tag"], tags_match: "any_strict" });
    expect(String(fetchMock.mock.calls[0]?.[1]?.body)).not.toContain("@");

    fetchMock.mockResolvedValueOnce(Response.json({ results: [{ text: "The price was agreed on the call." }] }));
    const blocked = await POST(call({ conversation_id: "conv1", bank: "swc-customer-communication", query: "budget" }));
    expect(await blocked.json()).toMatchObject({ ok: false, reason: "blocked" });
  });

  it("asks Hindsight only for the tag this conversation's visitor resolves to", async () => {
    vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("HINDSIGHT_API_URL", "https://hindsight.example");
    vi.stubEnv("HINDSIGHT_API_KEY", "test-key");
    callTool.mockReset();
    const tags: Record<string, string> = { "voice-ada": "swc-ada-tag", "conv-grace": "swc-grace-tag" };
    callTool.mockImplementation(async (_kind, _name, args) => {
      const tag = typeof args.conversationId === "string" ? tags[args.conversationId] : undefined;
      return tag ? { tag } : null;
    });
    fetchMock.mockImplementation(async () => Response.json({ results: [{ text: "Next.js on Vercel." }] }));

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
});
