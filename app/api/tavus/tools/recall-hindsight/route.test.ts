import { afterEach, describe, expect, it, vi } from "vitest";
import { siteKey } from "@/lib/tavus";
import { POST } from "./route";

const fetchMock = vi.fn();

function call(body: unknown, key = siteKey("tavus")) {
  return new Request("https://www.spectrumweb.co/api/tavus/tools/recall-hindsight", {
    method: "POST",
    headers: { "content-type": "application/json", "x-site-key": key },
    body: JSON.stringify(body),
  });
}

describe("recall-hindsight", () => {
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

  it("speaks a recalled note and refuses a price", async () => {
    vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("HINDSIGHT_API_URL", "https://hindsight.example");
    vi.stubEnv("HINDSIGHT_API_KEY", "test-key");
    fetchMock.mockResolvedValueOnce(Response.json({ results: [{ text: "Next.js on Vercel, with Supabase for accounts." }] }));
    const res = await POST(call({ conversation_id: "conv1", arguments: { bank: "swc-solutions-architect", query: "stack" } }));
    expect(await res.json()).toMatchObject({ ok: true, say: expect.stringContaining("Next.js on Vercel") });
    expect(fetchMock.mock.calls[0]?.[0]).toBe("https://hindsight.example/v1/default/banks/swc-solutions-architect/memories/recall");

    fetchMock.mockResolvedValueOnce(Response.json({ results: [{ text: "The price was agreed on the call." }] }));
    const blocked = await POST(call({ conversation_id: "conv1", bank: "swc-customer-communication", query: "budget" }));
    expect(await blocked.json()).toMatchObject({ ok: false, reason: "blocked" });
  });
});
