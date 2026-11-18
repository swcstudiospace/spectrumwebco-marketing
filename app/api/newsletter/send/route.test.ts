import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as Rpc from "@/lib/supabase/rpc";
import { RpcError } from "@/lib/supabase/rpc";
import { maxDuration, POST } from "./route";
import { must } from "@/lib/must";

const mocks = vi.hoisted(() => ({
  currentUser: vi.fn<() => Promise<{ email: string; email_confirmed_at?: string } | null>>(),
  dbReady: vi.fn<() => boolean>(),
  rpc: vi.fn<(fn: string) => Promise<unknown>>(),
  mailNewsletterIssue: vi.fn<(to: string, props: Record<string, unknown>, idempotencyKey: string) => Promise<boolean>>(),
}));

vi.mock("@/lib/supabase/server", () => ({ currentUser: mocks.currentUser }));
vi.mock("@/lib/mailers", () => ({ mailNewsletterIssue: mocks.mailNewsletterIssue }));
vi.mock("@/lib/supabase/rpc", async (importOriginal) => ({
  ...(await importOriginal<typeof Rpc>()),
  dbReady: mocks.dbReady,
  rpc: mocks.rpc,
}));

const OWNER = "owner@spectrumweb.co";
const VERIFIED = "2026-01-01T00:00:00Z";
const SITE = "https://www.spectrumweb.co";
const ISSUE = {
  title: "Week 42",
  intro: "Three things worth reading.",
  items: [{ title: "Lidar", summary: "A short summary.", url: "https://example.com/lidar" }],
};

const MAX_BODY_BYTES = 128 * 1024;
const encoder = new TextEncoder();

function issueBytes(size: number) {
  const empty = JSON.stringify({ ...ISSUE, padding: "café 😀" });
  return encoder.encode(JSON.stringify({
    ...ISSUE,
    padding: `café 😀${" ".repeat(size - encoder.encode(empty).byteLength)}`,
  }));
}

function streamed(bytes: Uint8Array, length?: string, rejectCancel = false) {
  let offset = 0;
  const cancel = vi.fn(() => rejectCancel ? Promise.reject(new Error("disconnected")) : undefined);
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (offset === bytes.byteLength) {
        controller.close();
        return;
      }
      const end = Math.min(offset + 4096, bytes.byteLength);
      controller.enqueue(bytes.subarray(offset, end));
      offset = end;
    },
    cancel,
  }, { highWaterMark: 0 });
  const request = new Request(`${SITE}/api/newsletter/send`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(length === undefined ? {} : { "content-length": length }),
    },
    body,
    duplex: "half",
  } as RequestInit);
  return { request, body, cancel };
}

const recipients = [
  { email: "ada@example.com", token: "t-ada" },
  { email: "bo@example.com", token: "t-bo" },
];

function post(body: unknown) {
  return POST(
    new Request(`${SITE}/api/newsletter/send`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

function postWith(headers: Record<string, string>) {
  return POST(
    new Request(`${SITE}/api/newsletter/send`, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify(ISSUE),
    }),
  );
}

describe("POST /api/newsletter/send", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", SITE);
    vi.stubEnv("CONTACT_TO_EMAIL", OWNER);
    vi.stubEnv("RESEND_API_KEY", "re_test");
    mocks.currentUser.mockResolvedValue({ email: OWNER, email_confirmed_at: VERIFIED });
    mocks.dbReady.mockReturnValue(true);
    mocks.rpc.mockResolvedValue(recipients);
    mocks.mailNewsletterIssue.mockResolvedValue(true);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetAllMocks();
  });

  it("refuses a visitor who is not signed in and sends nothing", async () => {
    mocks.currentUser.mockResolvedValue(null);

    const res = await post(ISSUE);

    expect(res.status).toBe(401);
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailNewsletterIssue).not.toHaveBeenCalled();
  });

  it("refuses a signed-in user whose email is not the owner address and sends nothing", async () => {
    mocks.currentUser.mockResolvedValue({ email: "reader@example.com" });

    const res = await post(ISSUE);

    expect(res.status).toBe(403);
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailNewsletterIssue).not.toHaveBeenCalled();
  });

  it("refuses the owner address until its email is verified, before any RPC or mail", async () => {
    mocks.currentUser.mockResolvedValue({ email: OWNER });

    const res = await post(ISSUE);

    expect(res.status).toBe(403);
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailNewsletterIssue).not.toHaveBeenCalled();
  });

  it("refuses a cross-site browser submission before reading the session or the body", async () => {
    const res = await postWith({ "sec-fetch-site": "cross-site" });

    expect(res.status).toBe(403);
    expect(mocks.currentUser).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("refuses a browser submission whose Origin is not this site", async () => {
    const res = await postWith({ origin: "https://evil.example" });

    expect(res.status).toBe(403);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("accepts a same-origin browser submission and a server call that sends no origin headers", async () => {
    expect((await postWith({ origin: SITE, "sec-fetch-site": "same-origin" })).status).toBe(200);
    expect((await post(ISSUE)).status).toBe(200);
  });

  it("matches the owner address regardless of letter case", async () => {
    mocks.currentUser.mockResolvedValue({ email: "Owner@SpectrumWeb.co", email_confirmed_at: VERIFIED });

    const res = await post(ISSUE);

    expect(res.status).toBe(200);
    expect(mocks.mailNewsletterIssue).toHaveBeenCalledTimes(recipients.length);
  });

  it("sends the issue once to every recipient the RPC returns and reports success", async () => {
    const many = Array.from({ length: 7 }, (_, i) => ({ email: `reader${i}@example.com`, token: `t${i}` }));
    mocks.rpc.mockResolvedValue(many);

    const res = await post(ISSUE);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toMatchObject({ ok: true, sent: 7, failed: 0, total: 7, failedEmails: [] });
    expect(mocks.rpc).toHaveBeenCalledWith("site_newsletter_recipients");
    expect(mocks.mailNewsletterIssue.mock.calls.map(([to]) => to).sort()).toEqual(many.map((r) => r.email).sort());
  });

  it("gives each recipient their own unsubscribe link and the issue content", async () => {
    await post(ISSUE);

    for (const { email, token } of recipients) {
      const call = mocks.mailNewsletterIssue.mock.calls.find(([to]) => to === email);
      expect(call?.[1]).toEqual({
        title: ISSUE.title,
        intro: ISSUE.intro,
        items: ISSUE.items,
        unsubscribeUrl: `${SITE}/newsletter/unsubscribe?token=${token}`,
      });
    }
  });

  it("reports the recipients whose send failed without claiming overall success", async () => {
    mocks.mailNewsletterIssue.mockImplementation(async (to) => to !== "bo@example.com");

    const body = await (await post(ISSUE)).json();

    expect(body).toMatchObject({ ok: false, sent: 1, failed: 1, total: 2, failedEmails: ["bo@example.com"] });
  });

  it("answers 503 and sends nothing when the recipient RPC is unavailable", async () => {
    mocks.rpc.mockRejectedValue(new RpcError("db_unavailable", "db_unavailable"));

    const res = await post(ISSUE);

    expect(res.status).toBe(503);
    expect(mocks.mailNewsletterIssue).not.toHaveBeenCalled();
  });

  it("answers 503 and sends nothing when the newsletter store is not configured", async () => {
    mocks.dbReady.mockReturnValue(false);

    const res = await post(ISSUE);

    expect(res.status).toBe(503);
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailNewsletterIssue).not.toHaveBeenCalled();
  });

  it("refuses an issue that breaks the item contract (non-http link) and sends nothing", async () => {
    const badLink = { ...ISSUE, items: [{ ...ISSUE.items[0], url: "javascript:alert(1)" }] };

    const res = await post(badLink);

    expect(res.status).toBe(422);
    expect(mocks.mailNewsletterIssue).not.toHaveBeenCalled();
  });

  it("refuses an issue with no items and sends nothing", async () => {
    const res = await post({ ...ISSUE, items: [] });

    expect(res.status).toBe(422);
    expect(mocks.mailNewsletterIssue).not.toHaveBeenCalled();
  });

  it.each(["null", "[]", "[{}]", "true", "42", '"issue"', "", "{bad"])(
    "AC-1/AC-2 rejects non-record or malformed JSON %j before auth and side effects",
    async (body) => {
      mocks.currentUser.mockResolvedValue(null);

      const res = await post(body);

      expect(res.status).toBe(400);
      expect(await res.json()).toMatchObject({ ok: false });
      expect(mocks.currentUser).not.toHaveBeenCalled();
      expect(mocks.dbReady).not.toHaveBeenCalled();
      expect(mocks.rpc).not.toHaveBeenCalled();
      expect(mocks.mailNewsletterIssue).not.toHaveBeenCalled();
    },
  );

  it("AC-1 accepts a valid issue at exactly 128 KiB, including multibyte content", async () => {
    const bytes = issueBytes(MAX_BODY_BYTES);
    expect(bytes.byteLength).toBe(MAX_BODY_BYTES);
    const { request, body, cancel } = streamed(bytes, "1");

    const res = await POST(request);

    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, sent: recipients.length });
    expect(mocks.mailNewsletterIssue).toHaveBeenCalledTimes(recipients.length);
    expect(must(mocks.mailNewsletterIssue.mock.calls[0], "newsletter call")[1]).toMatchObject(ISSUE);
    expect(cancel).not.toHaveBeenCalled();
    expect(body.locked).toBe(false);
  });

  it.each([
    { length: undefined, rejectCancel: false },
    { length: "1", rejectCancel: false },
    { length: undefined, rejectCancel: true },
    { length: "1", rejectCancel: true },
  ])("AC-1/AC-2 rejects byte 131073 with length=$length and cancel failure=$rejectCancel before auth", async ({ length, rejectCancel }) => {
    mocks.currentUser.mockResolvedValue(null);
    const { request, body, cancel } = streamed(issueBytes(MAX_BODY_BYTES + 1), length, rejectCancel);

    const res = await POST(request);

    expect(res.status).toBe(413);
    expect(await res.json()).toMatchObject({ ok: false });
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(body.locked).toBe(false);
    expect(mocks.currentUser).not.toHaveBeenCalled();
    expect(mocks.dbReady).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailNewsletterIssue).not.toHaveBeenCalled();
  });

  it("AC-1 rejects excessive declared length without reading the body or checking the owner", async () => {
    const pull = vi.fn(() => { throw new Error("must not read"); });
    const body = new ReadableStream<Uint8Array>({ pull }, { highWaterMark: 0 });
    const request = new Request(`${SITE}/api/newsletter/send`, {
      method: "POST",
      headers: { "content-type": "application/json", "content-length": String(MAX_BODY_BYTES + 1) },
      body,
      duplex: "half",
    } as RequestInit);

    expect((await POST(request)).status).toBe(413);
    expect(pull).not.toHaveBeenCalled();
    expect(body.locked).toBe(false);
    expect(mocks.currentUser).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailNewsletterIssue).not.toHaveBeenCalled();
  });

  it("AC-1 maps transport failure to 400 before owner, RPC or mail work", async () => {
    const body = new ReadableStream<Uint8Array>({
      pull() { throw new Error("connection lost"); },
    }, { highWaterMark: 0 });
    const request = new Request(`${SITE}/api/newsletter/send`, {
      method: "POST", headers: { "content-type": "application/json" }, body, duplex: "half",
    } as RequestInit);

    expect((await POST(request)).status).toBe(400);
    expect(body.locked).toBe(false);
    expect(mocks.currentUser).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailNewsletterIssue).not.toHaveBeenCalled();
  });

  it.each(["urlencoded", "multipart"])("AC-1 bounds native %s bytes before parsing or owner work", async (format) => {
    const form = new FormData();
    form.set("title", ISSUE.title);
    form.set("padding", "x".repeat(MAX_BODY_BYTES));
    const encoded = new Response(format === "multipart" ? form : new URLSearchParams({
      title: ISSUE.title, padding: "x".repeat(MAX_BODY_BYTES),
    }));
    const contentType = encoded.headers.get("content-type")!;
    const bytes = await encoded.arrayBuffer();
    expect(bytes.byteLength).toBeGreaterThan(MAX_BODY_BYTES);
    const request = new Request(`${SITE}/api/newsletter/send`, {
      method: "POST", headers: { "content-type": contentType, "content-length": "1" }, body: bytes,
    });

    expect((await POST(request)).status).toBe(413);
    expect(mocks.currentUser).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailNewsletterIssue).not.toHaveBeenCalled();
  });

  it.each(["urlencoded", "multipart"])("AC-1 preserves native %s parsing and its existing field-validation response", async (format) => {
    const form = new FormData();
    form.append("title", "old");
    form.append("title", ISSUE.title);
    form.append("intro", ISSUE.intro);
    form.append("attachment", new Blob([Uint8Array.of(0, 255, 128)]), "proof.bin");
    const body = format === "multipart" ? form : new URLSearchParams({
      title: ISSUE.title, intro: ISSUE.intro,
    });

    const res = await POST(new Request(`${SITE}/api/newsletter/send`, { method: "POST", body }));

    expect(res.status).toBe(422);
    expect(mocks.currentUser).toHaveBeenCalledTimes(1);
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailNewsletterIssue).not.toHaveBeenCalled();
  });

  it.each([true, "true"])("AC-1 preserves dry-run %j recipient counts without requiring a sender or sending mail", async (dryRun) => {
    vi.stubEnv("RESEND_API_KEY", "");

    const res = await post({ ...ISSUE, dryRun });

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, dryRun: true, total: recipients.length });
    expect(mocks.rpc).toHaveBeenCalledWith("site_newsletter_recipients");
    expect(mocks.mailNewsletterIssue).not.toHaveBeenCalled();
  });

  it("AC-1 refuses a real send without a sender before fetching recipients", async () => {
    vi.stubEnv("RESEND_API_KEY", "");

    expect((await post(ISSUE)).status).toBe(503);
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailNewsletterIssue).not.toHaveBeenCalled();
  });

  it.each([
    { configured: undefined, expected: SITE },
    { configured: "", expected: SITE },
    { configured: "   ", expected: SITE },
    { configured: "  https://canonical.example:8443/app?q=1#section  ", expected: "https://canonical.example:8443" },
  ])("AC-2 emits every recipient link from canonical configuration $configured", async ({ configured, expected }) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", configured);
    vi.resetModules();
    // Reload the import-time site.url fallback under each environment boundary.
    const { POST: send } = await import("./route");
    const request = new Request("https://request-attacker.test/api/newsletter/send", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        host: "host-attacker.test",
        "x-forwarded-host": "forwarded-attacker.test",
        "x-forwarded-proto": "http",
      },
      body: JSON.stringify(ISSUE),
    });

    const res = await send(request);

    expect(res.status).toBe(200);
    expect(mocks.mailNewsletterIssue).toHaveBeenCalledTimes(recipients.length);
    for (const { email, token } of recipients) {
      const call = mocks.mailNewsletterIssue.mock.calls.find(([to]) => to === email);
      expect(call?.[1]).toEqual({
        ...ISSUE,
        unsubscribeUrl: `${expected}/newsletter/unsubscribe?token=${token}`,
      });
    }
  });

  it("exports a function duration that leaves room for batched broadcasts", () => {
    expect(maxDuration).toBe(300);
  });

  it.each([null, undefined, { email: "ada@example.com" }])("answers JSON 503 and sends nothing when the recipient RPC returns %j", async (rows) => {
    mocks.rpc.mockResolvedValue(rows);

    const res = await post(ISSUE);

    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ ok: false, message: "Recipient list unavailable." });
    expect(mocks.mailNewsletterIssue).not.toHaveBeenCalled();
  });

  it("sends each recipient a distinct idempotency key that is stable across a re-posted issue", async () => {
    const keysOf = () => new Map(mocks.mailNewsletterIssue.mock.calls.map(([to, , key]) => [to, key]));
    await post(ISSUE);
    const first = keysOf();
    expect(first.size).toBe(recipients.length);
    expect(new Set(first.values()).size).toBe(recipients.length);
    for (const key of first.values()) expect(key).toMatch(/^newsletter-issue\/[0-9a-f]{64}$/);

    mocks.mailNewsletterIssue.mockClear();
    await post(ISSUE);
    expect(keysOf()).toEqual(first);

    mocks.mailNewsletterIssue.mockClear();
    await post({ ...ISSUE, intro: "A different intro." });
    for (const [to, key] of keysOf()) expect(key).not.toBe(first.get(to));
  });
});
