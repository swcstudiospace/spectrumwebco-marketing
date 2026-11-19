import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { POST as NewsletterPost } from "./route";

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
  mailNewsletterConfirm: vi.fn<(to: string, confirmUrl: string) => Promise<boolean>>(),
  recordIntake: vi.fn(),
  dbReady: vi.fn(),
  emailReady: vi.fn(() => true),
}));

vi.mock("@/lib/supabase/rpc", () => ({ dbReady: mocks.dbReady, rpc: mocks.rpc }));
vi.mock("@/lib/email", () => ({ emailReady: mocks.emailReady }));
vi.mock("@/lib/mailers", () => ({ mailNewsletterConfirm: mocks.mailNewsletterConfirm }));
vi.mock("@/lib/convex/server", () => ({ recordIntake: mocks.recordIntake }));

import { newsletterPage } from "@/lib/content";
let POST: typeof NewsletterPost;

const EMAIL = "priya@harbourlogistics.com.au";

// The limiter is module-scoped and survives across tests, so each test gets its own client address.
let client = 0;
const address = () => `198.51.100.${++client}`;

function post(body: unknown, ip: string) {
  return POST(
    new Request("https://www.spectrumweb.co/api/newsletter", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": ip },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

function streamed(body: string, ip: string, headers: Record<string, string> = {}) {
  const bytes = new TextEncoder().encode(body);
  let offset = 0;
  const cancel = vi.fn();
  const stream = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (offset === bytes.length) return controller.close();
      const end = Math.min(offset + 1024, bytes.length);
      controller.enqueue(bytes.subarray(offset, end));
      offset = end;
    },
    cancel,
  }, { highWaterMark: 0 });
  const request = new Request("https://www.spectrumweb.co/api/newsletter", {
    method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": ip, ...headers },
    body: stream, duplex: "half",
  } as RequestInit);
  return { request, stream, cancel };
}

describe("POST /api/newsletter", () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", undefined);
    // Reload the import-time site.url boundary with unset configuration; a static import could retain ambient configuration.
    vi.resetModules();
    ({ POST } = await import("./route"));
    mocks.dbReady.mockReturnValue(true);
    mocks.rpc.mockResolvedValue({ status: "pending", token: "3f1c2a9e-8d4b-4c7a-9e2f-1b6d5a7c8e90" });
    mocks.emailReady.mockReturnValue(true);
    mocks.mailNewsletterConfirm.mockResolvedValue(true);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("subscribes and sends the confirmation mail once for a valid address", async () => {
    const res = await post({ email: EMAIL }, address());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, message: newsletterPage.states.pending });
    expect(mocks.rpc).toHaveBeenCalledTimes(1);
    expect(mocks.rpc).toHaveBeenCalledWith("site_subscribe", expect.objectContaining({ p_email: EMAIL }));
    expect(mocks.mailNewsletterConfirm).toHaveBeenCalledTimes(1);
    expect(mocks.mailNewsletterConfirm).toHaveBeenCalledWith(EMAIL, expect.stringContaining("/newsletter/confirm?token="));
  });

  it("answers 429 with a fixed body after 5 valid requests from one client, and sends nothing more", async () => {
    const ip = address();
    const statuses: number[] = [];
    for (let i = 0; i < 5; i += 1) statuses.push((await post({ email: EMAIL }, ip)).status);
    expect(statuses).toEqual([200, 200, 200, 200, 200]);

    const refused = await post({ email: EMAIL }, ip);
    expect(refused.status).toBe(429);
    const refusedText = await refused.text();
    expect(JSON.parse(refusedText)).toEqual({ ok: false, message: newsletterPage.states.failed });
    expect(refusedText).not.toContain(EMAIL);

    expect(mocks.rpc).toHaveBeenCalledTimes(5);
    expect(mocks.mailNewsletterConfirm).toHaveBeenCalledTimes(5);
    // Another client is unaffected by the first one's quota.
    expect((await post({ email: EMAIL }, address())).status).toBe(200);
  });

  it("does not count invalid bodies against the quota, and keeps their current errors", async () => {
    const ip = address();
    for (let i = 0; i < 10; i += 1) {
      const res = await post({ email: "not-an-address" }, ip);
      expect(res.status).toBe(422);
      expect(await res.json()).toEqual({ ok: false, message: newsletterPage.states.failed });
    }
    const malformed = await post("{not json", ip);
    expect(malformed.status).toBe(400);
    expect(await malformed.json()).toEqual({ ok: false, message: newsletterPage.states.failed });
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailNewsletterConfirm).not.toHaveBeenCalled();

    const statuses: number[] = [];
    for (let i = 0; i < 6; i += 1) statuses.push((await post({ email: EMAIL }, ip)).status);
    expect(statuses).toEqual([200, 200, 200, 200, 200, 429]);
    expect(mocks.mailNewsletterConfirm).toHaveBeenCalledTimes(5);
  });

  it("answers the honeypot with ok and neither subscribes nor mails", async () => {
    const res = await post({ email: EMAIL, company: "Acme" }, address());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, message: newsletterPage.states.pending });
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailNewsletterConfirm).not.toHaveBeenCalled();
  });

  it.each([
    [undefined, "https://www.spectrumweb.co"],
    ["", "https://www.spectrumweb.co"],
    ["   ", "https://www.spectrumweb.co"],
    ["  HTTPS://NEWS.EXAMPLE.TEST:443/path/?q=ignored#fragment  ", "https://news.example.test"],
  ])("AC-2 emits canonical confirmation links with site configuration %j despite hostile authority", async (configured, expected) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", configured);
    const res = await POST(new Request("https://attacker.test/api/newsletter", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": address(),
        host: "host-attacker.test",
        origin: "https://origin-attacker.test",
        "x-forwarded-host": "proxy-attacker.test",
        "x-forwarded-proto": "http",
      },
      body: JSON.stringify({ email: EMAIL, source: "footer" }),
    }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, message: newsletterPage.states.pending });
    expect(mocks.rpc).toHaveBeenCalledWith("site_subscribe", { p_email: EMAIL, p_source: "footer" });
    expect(mocks.mailNewsletterConfirm).toHaveBeenCalledWith(
      EMAIL, `${expected}/newsletter/confirm?token=3f1c2a9e-8d4b-4c7a-9e2f-1b6d5a7c8e90`,
    );
    expect(mocks.recordIntake).toHaveBeenCalledWith("newsletter", { email: EMAIL, source: "footer", status: "pending" });
  });

  it("AC-2 refuses invalid canonical configuration instead of emailing a request-derived link", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "javascript:alert(1)");
    const res = await post({ email: EMAIL }, address());
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ ok: false, message: newsletterPage.states.failed });
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailNewsletterConfirm).not.toHaveBeenCalled();
    expect(mocks.recordIntake).not.toHaveBeenCalled();
  });

  it("AC-1 rejects malformed and non-record JSON without consuming quota or touching the store", async () => {
    const ip = address();
    for (const body of ["{bad", "", "null", "[]", "[{}]", "true", "42", '"text"']) {
      const res = await post(body, ip);
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ ok: false, message: newsletterPage.states.failed });
    }
    expect(mocks.dbReady).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailNewsletterConfirm).not.toHaveBeenCalled();
    expect(mocks.recordIntake).not.toHaveBeenCalled();
    for (let i = 0; i < 5; i += 1) expect((await post({ email: EMAIL }, ip)).status).toBe(200);
    expect((await post({ email: EMAIL }, ip)).status).toBe(429);
  });

  it("AC-1 accepts exactly 64KiB and refuses the next byte without another subscription", async () => {
    const raw = JSON.stringify({ email: EMAIL });
    const exact = raw + " ".repeat(65536 - new TextEncoder().encode(raw).byteLength);
    const ip = address();
    expect((await POST(streamed(exact, ip).request)).status).toBe(200);
    const over = streamed(`${exact} `, ip);
    const res = await POST(over.request);
    expect(res.status).toBe(413);
    expect(await res.json()).toEqual({ ok: false, message: newsletterPage.states.failed });
    expect(over.cancel).toHaveBeenCalledOnce();
    expect(over.stream.locked).toBe(false);
    expect(mocks.dbReady).toHaveBeenCalledTimes(1);
    expect(mocks.rpc).toHaveBeenCalledTimes(1);
    expect(mocks.mailNewsletterConfirm).toHaveBeenCalledTimes(1);
    expect(mocks.recordIntake).toHaveBeenCalledTimes(1);
  });

  it.each(["chunked", "understated", "urlencoded", "multipart"])(
    "AC-1 rejects oversized %s before honeypot, quota, store or email",
    async (kind) => {
      const ip = address();
      const oversized = { email: EMAIL, company: "bot", padding: "x".repeat(65536) };
      let request: Request;
      if (kind === "chunked" || kind === "understated") {
        request = streamed(JSON.stringify(oversized), ip, kind === "understated" ? { "content-length": "1" } : {}).request;
      } else {
        const form = kind === "multipart" ? new FormData() : new URLSearchParams();
        for (const [key, value] of Object.entries(oversized)) form.append(key, value);
        const headers: Record<string, string> = { "x-forwarded-for": ip };
        let body: BodyInit = form;
        if (form instanceof FormData) {
          const encoded = new Response(form);
          headers["content-type"] = encoded.headers.get("content-type")!;
          body = await encoded.arrayBuffer();
        }
        request = new Request("https://www.spectrumweb.co/api/newsletter", {
          method: "POST", headers, body,
        });
      }
      const res = await POST(request);
      expect(res.status).toBe(413);
      expect(await res.json()).toEqual({ ok: false, message: newsletterPage.states.failed });
      expect(mocks.dbReady).not.toHaveBeenCalled();
      expect(mocks.rpc).not.toHaveBeenCalled();
      expect(mocks.mailNewsletterConfirm).not.toHaveBeenCalled();
      expect(mocks.recordIntake).not.toHaveBeenCalled();
      for (let i = 0; i < 5; i += 1) expect((await post({ email: EMAIL }, ip)).status).toBe(200);
      expect((await post({ email: EMAIL }, ip)).status).toBe(429);
    },
  );

  it.each(["json", "urlencoded", "multipart"])("AC-1 preserves native %s subscription fields", async (kind) => {
    let body: string | URLSearchParams | FormData = JSON.stringify({ email: EMAIL, source: "café + footer" });
    const headers: Record<string, string> = { "x-forwarded-for": address() };
    if (kind === "json") {
      headers["content-type"] = "application/json; charset=utf-8";
    } else {
      body = kind === "multipart" ? new FormData() : new URLSearchParams();
      body.append("email", "old@example.test");
      body.append("email", EMAIL);
      body.append("source", "café + footer");
      if (body instanceof FormData) {
        body.append("attachment", new Blob([Uint8Array.of(0, 255, 128, 13, 10)]), "proof.bin");
      }
    }
    const res = await POST(new Request("https://www.spectrumweb.co/api/newsletter", { method: "POST", headers, body }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, message: newsletterPage.states.pending });
    expect(mocks.rpc).toHaveBeenCalledWith("site_subscribe", { p_email: EMAIL, p_source: "café + footer" });
    expect(mocks.mailNewsletterConfirm).toHaveBeenCalledOnce();
    expect(mocks.recordIntake).toHaveBeenCalledOnce();
  });

  it("answers an already-confirmed address with the exact body a new pending address gets", async () => {
    const pending = await (await post({ email: EMAIL }, address())).json();
    mocks.mailNewsletterConfirm.mockClear();
    mocks.rpc.mockResolvedValue({ status: "confirmed" });
    const res = await post({ email: EMAIL }, address());
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual(pending);
    expect(body).toEqual({ ok: true, message: newsletterPage.states.pending });
    expect(body).not.toHaveProperty("status");
    expect(mocks.mailNewsletterConfirm).not.toHaveBeenCalled();
    expect(mocks.recordIntake).toHaveBeenLastCalledWith("newsletter", { email: EMAIL, source: "site", status: "already" });
  });

  it("answers an already-confirmed address like an unconfirmed one when the sender is not configured", async () => {
    mocks.emailReady.mockReturnValue(false);
    const unconfirmed = await (await post({ email: EMAIL }, address())).json();
    expect(unconfirmed).toEqual({ ok: true, message: newsletterPage.states.saved });
    mocks.rpc.mockResolvedValue({ status: "confirmed" });
    expect(await (await post({ email: EMAIL }, address())).json()).toEqual(unconfirmed);
    expect(mocks.mailNewsletterConfirm).not.toHaveBeenCalled();
  });

  it("AC-2 preserves saved subscriptions when confirmation delivery fails", async () => {
    mocks.mailNewsletterConfirm.mockResolvedValue(false);
    const res = await post({ email: EMAIL }, address());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, message: newsletterPage.states.saved });
    expect(mocks.recordIntake).toHaveBeenCalledWith("newsletter", { email: EMAIL, source: "site", status: "saved" });
  });

  it("AC-2 preserves store-unavailable handling before quota", async () => {
    const ip = address();
    mocks.dbReady.mockReturnValue(false);
    const res = await post({ email: EMAIL }, ip);
    expect(res.status).toBe(503);
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailNewsletterConfirm).not.toHaveBeenCalled();
    expect(mocks.recordIntake).not.toHaveBeenCalled();
    mocks.dbReady.mockReturnValue(true);
    for (let i = 0; i < 5; i += 1) expect((await post({ email: EMAIL }, ip)).status).toBe(200);
    expect((await post({ email: EMAIL }, ip)).status).toBe(429);
  });
});
