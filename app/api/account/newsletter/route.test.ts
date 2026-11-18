import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  from: vi.fn(),
  update: vi.fn(),
  eq: vi.fn(),
  dbReady: vi.fn(),
  rpc: vi.fn(),
  emailReady: vi.fn(),
  mailNewsletterConfirm: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  serverSupabase: async () => ({ auth: { getUser: mocks.getUser }, from: mocks.from }),
}));
vi.mock("@/lib/supabase/rpc", () => ({ dbReady: mocks.dbReady, rpc: mocks.rpc }));
vi.mock("@/lib/email", () => ({ emailReady: mocks.emailReady }));
vi.mock("@/lib/mailers", () => ({ mailNewsletterConfirm: mocks.mailNewsletterConfirm }));

import { account, newsletterPage, site } from "@/lib/content";
import { POST } from "./route";

const USER = { id: "5f1d2c3b-0a9e-4b8f-9c7d-1e2f3a4b5c6d", email: "priya@harbourlogistics.com.au" };
const TOKEN = "3f1c2a9e-8d4b-4c7a-9e2f-1b6d5a7c8e90";
const BODY_LIMIT = 65536;
const REQUEST_URL = "https://hostile.example/api/account/newsletter";

function post(body: string) {
  return POST(new Request(REQUEST_URL, {
    method: "POST", headers: { "content-type": "application/json" }, body,
  }));
}

function boundedJson(size: number) {
  const prefix = '{"action":"subscribe","padding":"';
  return `${prefix}${"x".repeat(size - prefix.length - 2)}"}`;
}

function streamedRequest(body: string, declaredLength?: string) {
  const bytes = new TextEncoder().encode(body);
  const cancel = vi.fn();
  let offset = 0;
  const stream = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (offset === bytes.length) return controller.close();
      const end = Math.min(offset + 4096, bytes.length);
      controller.enqueue(bytes.subarray(offset, end));
      offset = end;
    },
    cancel,
  }, { highWaterMark: 0 });
  const headers = new Headers({ "content-type": "application/json" });
  if (declaredLength !== undefined) headers.set("content-length", declaredLength);
  return {
    request: new Request(REQUEST_URL, { method: "POST", headers, body: stream, duplex: "half" } as RequestInit),
    cancel,
  };
}

function poisonousRequest() {
  const pull = vi.fn(() => { throw new Error("body must not be read"); });
  return {
    request: new Request(REQUEST_URL, {
      method: "POST", headers: { "content-type": "application/json" },
      body: new ReadableStream({ pull }, { highWaterMark: 0 }), duplex: "half",
    } as RequestInit),
    pull,
  };
}

function expectNoNewsletterWork() {
  expect(mocks.rpc).not.toHaveBeenCalled();
  expect(mocks.from).not.toHaveBeenCalled();
  expect(mocks.update).not.toHaveBeenCalled();
  expect(mocks.mailNewsletterConfirm).not.toHaveBeenCalled();
}

function expectProfile(newsletter: boolean) {
  expect(mocks.from).toHaveBeenCalledExactlyOnceWith("site_profiles");
  expect(mocks.update).toHaveBeenCalledExactlyOnceWith({ newsletter, updated_at: expect.any(String) });
  expect(mocks.eq).toHaveBeenCalledExactlyOnceWith("id", USER.id);
}

describe("POST /api/account/newsletter", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.spectrumweb.co");
    mocks.getUser.mockResolvedValue({ data: { user: USER }, error: null });
    mocks.dbReady.mockReturnValue(true);
    mocks.emailReady.mockReturnValue(true);
    mocks.rpc.mockResolvedValue({ status: "pending", token: TOKEN });
    mocks.from.mockReturnValue({ update: mocks.update });
    mocks.update.mockReturnValue({ eq: mocks.eq });
    mocks.eq.mockResolvedValue({ error: null });
    mocks.mailNewsletterConfirm.mockResolvedValue(true);
  });

  afterEach(() => vi.unstubAllEnvs());

  it.each([
    [{ "sec-fetch-site": "cross-site" }],
    [{ origin: "https://attacker.example" }],
  ])("refuses a cross-site POST %j with 403 before auth, body or storage", async (headers) => {
    const pull = vi.fn(() => { throw new Error("body must not be read"); });
    const response = await POST(new Request(REQUEST_URL, {
      method: "POST", headers: { "content-type": "application/json", ...headers },
      body: new ReadableStream({ pull }, { highWaterMark: 0 }), duplex: "half",
    } as RequestInit));
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ ok: false, message: "Cross-site request refused." });
    expect(pull).not.toHaveBeenCalled();
    expect(mocks.getUser).not.toHaveBeenCalled();
    expect(mocks.dbReady).not.toHaveBeenCalled();
    expectNoNewsletterWork();
  });

  it("AC-1 returns 401 before reading a poisonous body or consulting newsletter storage", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null }, error: null });
    const { request, pull } = poisonousRequest();
    const response = await POST(request);
    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({ ok: false });
    expect(pull).not.toHaveBeenCalled();
    expect(request.bodyUsed).toBe(false);
    expect(mocks.dbReady).not.toHaveBeenCalled();
    expectNoNewsletterWork();
  });

  it("AC-1 retains email 422 ahead of storage 503 and body parsing", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: USER.id } }, error: null });
    mocks.dbReady.mockReturnValue(false);
    const { request, pull } = poisonousRequest();
    const response = await POST(request);
    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({ ok: false, message: account.newsletter.needsEmail });
    expect(pull).not.toHaveBeenCalled();
    expect(request.bodyUsed).toBe(false);
    expect(mocks.dbReady).not.toHaveBeenCalled();
    expectNoNewsletterWork();
  });

  it("AC-1 retains storage 503 ahead of parsing an authenticated body", async () => {
    mocks.dbReady.mockReturnValue(false);
    const { request, pull } = poisonousRequest();
    const response = await POST(request);
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ ok: false, message: newsletterPage.states.failed });
    expect(pull).not.toHaveBeenCalled();
    expect(request.bodyUsed).toBe(false);
    expectNoNewsletterWork();
  });

  it.each(["{bad json", "null", "[]", '"subscribe"', "42", "true"])(
    "AC-1 rejects malformed or non-record JSON %s without lookup/subscription/profile/mail",
    async (body) => {
      const response = await post(body);
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({ ok: false, message: newsletterPage.states.failed });
      expectNoNewsletterWork();
    },
  );

  it("AC-1 maps a transport read error to malformed 400, not size 413", async () => {
    const { request } = poisonousRequest();
    const response = await POST(request);
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ ok: false, message: newsletterPage.states.failed });
    expectNoNewsletterWork();
  });

  it("AC-1 accepts exactly 64 KiB of streamed JSON and sends the actual confirmation link", async () => {
    const { request } = streamedRequest(boundedJson(BODY_LIMIT));
    const response = await POST(request);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, message: newsletterPage.states.pending, redirect: "/account#newsletter" });
    expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith("site_subscribe", { p_email: USER.email, p_source: "account" });
    expect(mocks.mailNewsletterConfirm).toHaveBeenCalledExactlyOnceWith(USER.email, `https://www.spectrumweb.co/newsletter/confirm?token=${TOKEN}`);
    expectProfile(false);
  });

  it.each([undefined, "1", String(BODY_LIMIT + 1)])(
    "AC-1 refuses oversized subscribe JSON with declared length %s before domain work",
    async (declaredLength) => {
      const { request, cancel } = streamedRequest(boundedJson(BODY_LIMIT + 1), declaredLength);
      const response = await POST(request);
      expect(response.status).toBe(413);
      expect(await response.json()).toEqual({ ok: false, message: newsletterPage.states.failed });
      if (declaredLength !== String(BODY_LIMIT + 1)) expect(cancel).toHaveBeenCalledTimes(1);
      expectNoNewsletterWork();
    },
  );

  it("AC-1 refuses an oversized unsubscribe before token lookup or profile changes", async () => {
    const body = new URLSearchParams({ action: "unsubscribe", padding: "x".repeat(BODY_LIMIT) });
    const response = await POST(new Request(REQUEST_URL, { method: "POST", body }));
    expect(response.status).toBe(413);
    expect(await response.json()).toEqual({ ok: false, message: newsletterPage.states.failed });
    expectNoNewsletterWork();
  });

  it.each([undefined, "", "   ", " https://canonical.example:8443/base?query=ignored#fragment "])(
    "AC-2 emits a canonical confirmation link with site configuration %s, never request authority",
    async (configured) => {
      vi.stubEnv("NEXT_PUBLIC_SITE_URL", configured);
      const response = await POST(new Request(REQUEST_URL, {
        method: "POST",
        headers: {
          "content-type": "application/json", host: "hostile.example", origin: "https://forwarded.attacker.example",
          "x-forwarded-host": "forwarded.attacker.example", "x-forwarded-proto": "http",
        },
        body: JSON.stringify({ action: "subscribe", email: "attacker@example.com" }),
      }));
      expect(response.status).toBe(200);
      const base = configured?.trim() ? "https://canonical.example:8443" : new URL(site.url).origin;
      expect(mocks.mailNewsletterConfirm).toHaveBeenCalledExactlyOnceWith(USER.email, `${base}/newsletter/confirm?token=${TOKEN}`);
      expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith("site_subscribe", { p_email: USER.email, p_source: "account" });
      expectProfile(false);
    },
  );

  it.each(["not a URL", "javascript:alert(1)"])(
    "AC-2 fails closed for invalid canonical configuration %s without subscribing or mailing",
    async (configured) => {
      vi.stubEnv("NEXT_PUBLIC_SITE_URL", configured);
      const response = await post('{"action":"subscribe"}');
      expect(response.status).toBe(500);
      expect(await response.json()).toEqual({ ok: false, message: newsletterPage.states.failed });
      expectNoNewsletterWork();
    },
  );

  it.each(["urlencoded", "multipart"])(
    "AC-2 preserves %s native duplicate last-wins unsubscribe and signed-in email/token selection",
    async (encoding) => {
      mocks.rpc.mockImplementation(async (name: string) => name === "site_newsletter_lookup"
        ? { status: "confirmed", token: TOKEN }
        : { status: "unsubscribed" });
      const body = encoding === "urlencoded" ? new URLSearchParams() : new FormData();
      body.append("action", "subscribe");
      body.append("action", "unsubscribe");
      body.append("email", "attacker@example.com");
      body.append("token", "attacker-token");
      if (body instanceof FormData) body.append("attachment", new Blob([new Uint8Array([0, 255, 128])]), "notes.bin");
      const response = await POST(new Request(REQUEST_URL, { method: "POST", body }));
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ ok: true, message: newsletterPage.states.unsubscribed, redirect: "/account#newsletter" });
      expect(mocks.rpc.mock.calls).toEqual([
        ["site_newsletter_lookup", { p_email: USER.email }],
        ["site_newsletter_unsubscribe", { p_token: TOKEN }],
      ]);
      expect(mocks.mailNewsletterConfirm).not.toHaveBeenCalled();
      expectProfile(false);
    },
  );

  it("AC-2 preserves unsubscribe without a token and does not require canonical mail configuration", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "invalid-mail-base");
    mocks.rpc.mockResolvedValue({ status: "none" });
    const response = await post('{"action":"unsubscribe"}');
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, message: newsletterPage.states.unsubscribed, redirect: "/account#newsletter" });
    expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith("site_newsletter_lookup", { p_email: USER.email });
    expect(mocks.mailNewsletterConfirm).not.toHaveBeenCalled();
    expectProfile(false);
  });

  it.each([["already", true], ["saved", false]] as const)("AC-2 answers %s and sets the profile flag to the confirmed state (%s)", async (status, confirmed) => {
    if (status === "already") mocks.rpc.mockResolvedValue({ status: "confirmed", token: TOKEN });
    else mocks.emailReady.mockReturnValue(false);
    const response = await post("{}");
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, message: newsletterPage.states[status], redirect: "/account#newsletter" });
    expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith("site_subscribe", { p_email: USER.email, p_source: "account" });
    expect(mocks.mailNewsletterConfirm).not.toHaveBeenCalled();
    expectProfile(confirmed);
  });

  it("AC-2 retains the 500 failure envelope and avoids profile/mail work when token lookup fails", async () => {
    mocks.rpc.mockRejectedValue(new Error("storage unavailable"));
    const response = await post('{"action":"unsubscribe"}');
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ ok: false, message: newsletterPage.states.failed });
    expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith("site_newsletter_lookup", { p_email: USER.email });
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.mailNewsletterConfirm).not.toHaveBeenCalled();
  });
});
