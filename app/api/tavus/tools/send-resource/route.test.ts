import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SAY } from "@/convex/lib/draft";
import { siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));
vi.mock("@/lib/mailers", () => ({ mailResource: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { mailResource } from "@/lib/mailers";
import { POST } from "./route";

const callTool = vi.mocked(convexCall);
const mail = vi.mocked(mailResource);

const TOKEN = "ab".repeat(16);
const contact = {
  id: "meet1",
  name: "Ada Lovelace",
  email: "ada@example.com",
  cardToken: TOKEN,
  resourcesSent: [] as string[],
  siteUrl: "https://example.test",
};

function call(body: unknown, key?: string) {
  const url = new URL("https://www.spectrumweb.co/api/tavus/tools/send-resource");
  if (key !== undefined) url.searchParams.set("key", key);
  return new Request(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
}

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
  callTool.mockReset();
  mail.mockReset();
  mail.mockResolvedValue(true);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("POST /api/tavus/tools/send-resource", () => {
  it("rejects a missing or wrong key", async () => {
    for (const req of [call({ conversation_id: "conv1", plan: "video-intake" }), call({ conversation_id: "conv1", plan: "video-intake" }, "nope")]) {
      const res = await POST(req);
      expect(res.status).toBe(401);
      expect(await res.text()).toBe("");
    }
  });

  it("refuses an unknown plan without touching Convex or mail", async () => {
    const res = await POST(call({ conversation_id: "conv1", plan: "nope" }, siteKey("tavus")));
    expect(await res.json()).toMatchObject({ ok: false, reason: "plan" });
    expect(callTool).not.toHaveBeenCalled();
    expect(mail).not.toHaveBeenCalled();
  });

  it("answers missing when no meeting backs the conversation", async () => {
    callTool.mockResolvedValueOnce(null);
    const body = await (await POST(call({ conversation_id: "conv1", plan: "video-intake" }, siteKey("tavus")))).json();
    expect(body).toEqual({ ok: false, reason: "missing", say: SAY.missing });
    expect(JSON.stringify(body)).not.toContain("@");
  });

  it("refuses a second send of the same plan without emailing", async () => {
    callTool.mockResolvedValueOnce({ ...contact, resourcesSent: ["video-intake"] });
    const body = await (
      await POST(call({ conversation_id: "conv1", plan: "video-intake" }, siteKey("tavus")))
    ).json();
    expect(body).toEqual({ ok: true, duplicate: true, say: SAY.resourceDuplicate });
    expect(mail).not.toHaveBeenCalled();
    expect(JSON.stringify(body)).not.toContain("@");
  });

  it("emails the deck and card link, marks the plan sent, and never leaks the address", async () => {
    callTool.mockImplementation(async (_kind, name) => {
      if (name === "draft:contactForResource") return contact;
      return { ok: true };
    });
    const body = await (
      await POST(call({ conversation_id: "conv1", plan: "video-intake" }, siteKey("tavus")))
    ).json();
    expect(body).toEqual({ ok: true, say: SAY.resourceSent });
    expect(mail).toHaveBeenCalledTimes(1);
    expect(mail.mock.calls[0][0]).toMatchObject({
      name: "Ada Lovelace",
      email: "ada@example.com",
      planId: "video-intake",
    });
    const { deckUrl, cardUrl } = mail.mock.calls[0][0];
    expect(deckUrl.endsWith("/ming/presentations/video-intake.pdf")).toBe(true);
    expect(cardUrl).toContain("/meetings/");
    expect(JSON.stringify(body)).not.toContain("@");
    expect(callTool.mock.calls.some(([, name]) => name === "draft:markResourceSent")).toBe(true);
  });

  it("answers mail when the send fails", async () => {
    callTool.mockResolvedValueOnce(contact);
    mail.mockResolvedValueOnce(false);
    const body = await (
      await POST(call({ conversation_id: "conv1", plan: "video-intake" }, siteKey("tavus")))
    ).json();
    expect(body).toEqual({ ok: false, reason: "mail", say: SAY.resourceFailed });
    expect(JSON.stringify(body)).not.toContain("@");
  });
});
