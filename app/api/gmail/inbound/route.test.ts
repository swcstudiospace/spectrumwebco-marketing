import type { ConvexHttpClient } from "convex/browser";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/convex/server", () => ({ convexClient: vi.fn() }));
vi.mock("@/lib/gmail", () => ({ gmailReady: vi.fn(), listUnread: vi.fn(), getMessage: vi.fn() }));

import { convexClient } from "@/lib/convex/server";
import { getMessage, gmailReady, listUnread, type GmailMessage } from "@/lib/gmail";
import { must } from "@/lib/must";
import { GET } from "./route";

const SITE_SECRET = "route-site-secret";
const CRON = "cron-test-secret-value";

const mutation = vi.fn();
const client = vi.mocked(convexClient);
const ready = vi.mocked(gmailReady);
const list = vi.mocked(listUnread);
const fetchMessage = vi.mocked(getMessage);

const request = (auth?: string) =>
  new Request("https://example.test/api/gmail/inbound", auth === undefined ? {} : { headers: { authorization: auth } });

const message = (over: Partial<GmailMessage> = {}): GmailMessage => ({
  messageId: "m-1",
  threadId: "t-1",
  from: "Ada Lovelace <ada@example.com>",
  subject: "Hello there",
  snippet: "a snippet",
  receivedAt: "Tue, 20 Oct 2026 10:00:00 +0000",
  rfcMessageId: "<m-1@example.com>",
  references: "",
  ...over,
});

beforeEach(() => {
  vi.stubEnv("CRON_SECRET", CRON);
  vi.stubEnv("SITE_SERVER_SECRET", SITE_SECRET);
  mutation.mockReset();
  mutation.mockResolvedValue(null);
  client.mockReturnValue({ mutation } as unknown as ConvexHttpClient);
  ready.mockReturnValue(true);
  list.mockReset();
  list.mockResolvedValue([{ id: "g-1", threadId: "t-1" }]);
  fetchMessage.mockReset();
  fetchMessage.mockResolvedValue(message());
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("GET /api/gmail/inbound bearer check", () => {
  it("rejects a missing header without touching Gmail", async () => {
    const res = await GET(request());
    expect(res.status).toBe(401);
    expect(list).not.toHaveBeenCalled();
  });

  it("rejects a wrong token of equal length", async () => {
    const wrong = "X".repeat(CRON.length);
    const res = await GET(request(`Bearer ${wrong}`));
    expect(res.status).toBe(401);
    expect(list).not.toHaveBeenCalled();
  });

  it("rejects a token of a different length", async () => {
    const res = await GET(request(`Bearer ${CRON}-longer`));
    expect(res.status).toBe(401);
    expect(list).not.toHaveBeenCalled();
    const short = await GET(request("Bearer x"));
    expect(short.status).toBe(401);
  });

  it("rejects everything when CRON_SECRET is unset", async () => {
    vi.stubEnv("CRON_SECRET", "");
    const res = await GET(request("Bearer "));
    expect(res.status).toBe(401);
  });

  it("accepts the exact bearer token", async () => {
    const res = await GET(request(`Bearer ${CRON}`));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, stored: 1 });
  });
});

describe("GET /api/gmail/inbound recordInbound call", () => {
  it("sends the server secret and a numeric receivedAt", async () => {
    await GET(request(`Bearer ${CRON}`));
    expect(mutation).toHaveBeenCalledTimes(1);
    const [, args] = must(mutation.mock.calls[0], "mutation call");
    expect(args).toMatchObject({
      secret: SITE_SECRET,
      messageId: "m-1",
      threadId: "t-1",
      receivedAt: Date.parse("Tue, 20 Oct 2026 10:00:00 +0000"),
    });
    expect(typeof args.receivedAt).toBe("number");
  });

  it("skips an unparsable receivedAt without sending or throwing", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    list.mockResolvedValue([{ id: "g-bad", threadId: "t-bad" }, { id: "g-ok", threadId: "t-1" }]);
    fetchMessage
      .mockResolvedValueOnce(message({ messageId: "m-bad", receivedAt: "not a date", from: "private@example.com", subject: "secret subject" }))
      .mockResolvedValueOnce(message({ messageId: "m-ok" }));

    const res = await GET(request(`Bearer ${CRON}`));

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, stored: 1 });
    expect(mutation).toHaveBeenCalledTimes(1);
    expect(must(mutation.mock.calls[0], "mutation call")[1]).toMatchObject({ messageId: "m-ok" });
    expect(warn).toHaveBeenCalledTimes(1);
    const logged = JSON.stringify(warn.mock.calls[0]);
    expect(logged).not.toContain("private@example.com");
    expect(logged).not.toContain("secret subject");
    expect(logged).not.toContain("m-bad");
  });

  it("returns 503 store_not_configured before reading mail when SITE_SERVER_SECRET is unset", async () => {
    vi.stubEnv("SITE_SERVER_SECRET", "");
    const res = await GET(request(`Bearer ${CRON}`));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ ok: false, reason: "store_not_configured" });
    expect(list).not.toHaveBeenCalled();
    expect(fetchMessage).not.toHaveBeenCalled();
    expect(mutation).not.toHaveBeenCalled();
  });
});

describe("GET /api/gmail/inbound failure statuses", () => {
  it("answers 503 gmail_not_configured without reading mail", async () => {
    ready.mockReturnValue(false);
    const res = await GET(request(`Bearer ${CRON}`));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ ok: false, error: "gmail_not_configured" });
    expect(list).not.toHaveBeenCalled();
  });

  it("answers 503 store_not_configured when there is no Convex client", async () => {
    client.mockReturnValue(null as unknown as ConvexHttpClient);
    const res = await GET(request(`Bearer ${CRON}`));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ ok: false, error: "store_not_configured" });
    expect(list).not.toHaveBeenCalled();
  });

  it("answers 500 poll_failed when listing unread mail throws", async () => {
    list.mockRejectedValue(new Error("gmail down"));
    const res = await GET(request(`Bearer ${CRON}`));
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ ok: false, error: "poll_failed" });
  });

  it("logs each failed message with the hop and error name only, and keeps storing the rest", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    list.mockResolvedValue([{ id: "g-1", threadId: "t-1" }, { id: "g-2", threadId: "t-2" }, { id: "g-3", threadId: "t-3" }]);
    class GmailFetchError extends Error {
      override name = "GmailFetchError";
    }
    fetchMessage
      .mockRejectedValueOnce(new GmailFetchError("could not read ada@example.com: secret subject"))
      .mockResolvedValueOnce(message({ messageId: "m-2", from: "private@example.com", subject: "secret subject" }))
      .mockResolvedValueOnce(message({ messageId: "m-3" }));
    mutation.mockResolvedValueOnce(null).mockRejectedValueOnce(new TypeError("convex said private@example.com"));

    const res = await GET(request(`Bearer ${CRON}`));

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, stored: 1 });
    expect(error.mock.calls).toEqual([
      ["gmail inbound message failed", { hop: "gmail-inbound-message", reason: "GmailFetchError" }],
      ["gmail inbound message failed", { hop: "gmail-inbound-message", reason: "TypeError" }],
    ]);
    const logged = JSON.stringify(error.mock.calls);
    expect(logged).not.toContain("example.com");
    expect(logged).not.toContain("secret subject");
  });
});
