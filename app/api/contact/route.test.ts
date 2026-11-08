import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
  mailContact: vi.fn<(props: { email: string }) => Promise<{ owner: boolean; sender: boolean }>>(),
  recordIntake: vi.fn(),
  forward: vi.fn(),
}));

vi.mock("@/lib/supabase/rpc", () => ({ dbReady: () => true, rpc: mocks.rpc }));
vi.mock("@/lib/mailers", () => ({ mailContact: mocks.mailContact }));
vi.mock("@/lib/convex/server", () => ({ recordIntake: mocks.recordIntake }));

import { POST } from "./route";

const VALID = {
  name: "Priya Shah",
  email: "priya@harbourlogistics.com.au",
  need: "other",
  message: "We would like a quote for a rebuild.",
};

// The limiter is module-scoped and survives across tests, so each test gets its own client address.
let client = 0;
const address = () => `198.51.100.${++client}`;

function post(body: unknown, ip: string) {
  return POST(
    new Request("https://www.spectrumweb.co/api/contact", {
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
  const request = new Request("https://www.spectrumweb.co/api/contact", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip, ...headers },
    body: stream,
    duplex: "half",
  } as RequestInit);
  return { request, stream, cancel };
}

describe("POST /api/contact", () => {
  beforeEach(() => {
    vi.stubEnv("CONTACT_WEBHOOK_URL", "");
    vi.clearAllMocks();
    vi.stubGlobal("fetch", mocks.forward);
    mocks.forward.mockResolvedValue(new Response(null, { status: 204 }));
    mocks.rpc.mockResolvedValue(undefined);
    mocks.mailContact.mockResolvedValue({ owner: true, sender: true });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("stores and mails a valid request once and answers ok", async () => {
    const res = await post(VALID, address());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(mocks.rpc).toHaveBeenCalledTimes(1);
    expect(mocks.rpc).toHaveBeenCalledWith("site_contact_create", expect.anything());
    expect(mocks.mailContact).toHaveBeenCalledTimes(1);
    expect(mocks.mailContact).toHaveBeenCalledWith(expect.objectContaining({ email: VALID.email }));
  });

  it("answers 503 not_delivered when the store, the owner mailbox and the webhook all miss the lead", async () => {
    mocks.rpc.mockRejectedValue(new Error("db down"));
    mocks.mailContact.mockResolvedValue({ owner: false, sender: true });

    const res = await post(VALID, address());

    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ ok: false, error: "not_delivered" });
    expect(mocks.recordIntake).not.toHaveBeenCalled();
  });

  it("logs a failed owner notification and still answers ok when the store kept the lead", async () => {
    mocks.mailContact.mockResolvedValue({ owner: false, sender: true });
    const log = vi.spyOn(console, "error").mockImplementation(() => {});

    const res = await post(VALID, address());

    expect(res.status).toBe(200);
    expect(log).toHaveBeenCalledWith("contact owner notification failed", { hop: "contact-owner-mail" });
    log.mockRestore();
  });

  it("answers ok when only the webhook kept the lead", async () => {
    vi.stubEnv("CONTACT_WEBHOOK_URL", "https://hooks.example.test/contact");
    mocks.rpc.mockRejectedValue(new Error("db down"));
    mocks.mailContact.mockResolvedValue({ owner: false, sender: false });
    const log = vi.spyOn(console, "error").mockImplementation(() => {});

    expect((await post(VALID, address())).status).toBe(200);
    expect(mocks.forward).toHaveBeenCalledTimes(1);
    log.mockRestore();
  });

  it("answers 429 with a fixed body after 5 valid requests from one client, and sends nothing more", async () => {
    const ip = address();
    const statuses: number[] = [];
    for (let i = 0; i < 5; i += 1) statuses.push((await post(VALID, ip)).status);
    expect(statuses).toEqual([200, 200, 200, 200, 200]);

    const refused = await post(VALID, ip);
    expect(refused.status).toBe(429);
    const refusedText = await refused.text();
    expect(JSON.parse(refusedText)).toEqual({ ok: false, error: "rate_limited" });
    expect(refusedText).not.toContain(VALID.email);

    expect(mocks.rpc).toHaveBeenCalledTimes(5);
    expect(mocks.mailContact).toHaveBeenCalledTimes(5);
    // Another client is unaffected by the first one's quota.
    expect((await post(VALID, address())).status).toBe(200);
  });

  it("does not count invalid bodies against the quota, and keeps their current errors", async () => {
    const ip = address();
    for (let i = 0; i < 10; i += 1) {
      const res = await post({ ...VALID, email: "not-an-address" }, ip);
      expect(res.status).toBe(422);
      expect(await res.json()).toEqual({ ok: false, error: "invalid_fields" });
    }
    const malformed = await post("{not json", ip);
    expect(malformed.status).toBe(400);
    expect(await malformed.json()).toEqual({ ok: false, error: "invalid_body" });
    expect(mocks.mailContact).not.toHaveBeenCalled();

    const statuses: number[] = [];
    for (let i = 0; i < 6; i += 1) statuses.push((await post(VALID, ip)).status);
    expect(statuses).toEqual([200, 200, 200, 200, 200, 429]);
    expect(mocks.mailContact).toHaveBeenCalledTimes(5);
  });

  it("answers the honeypot with ok and neither stores nor mails", async () => {
    const res = await post({ ...VALID, company: "Acme" }, address());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailContact).not.toHaveBeenCalled();
  });

  it("AC-1 rejects malformed and non-record JSON before quota or delivery", async () => {
    vi.stubEnv("CONTACT_WEBHOOK_URL", "https://delivery.example.test/contact");
    const ip = address();
    for (const body of ["{bad", "", "null", "[]", "[{}]", "true", "42", '"text"']) {
      const res = await post(body, ip);
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ ok: false, error: "invalid_body" });
    }
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailContact).not.toHaveBeenCalled();
    expect(mocks.forward).not.toHaveBeenCalled();
    expect(mocks.recordIntake).not.toHaveBeenCalled();
    for (let i = 0; i < 5; i += 1) expect((await post(VALID, ip)).status).toBe(200);
    expect((await post(VALID, ip)).status).toBe(429);
  });

  it("AC-1 accepts exactly 64KiB of JSON and refuses the next streamed byte", async () => {
    const raw = JSON.stringify(VALID);
    const exact = raw + " ".repeat(65536 - new TextEncoder().encode(raw).byteLength);
    const ip = address();
    expect((await POST(streamed(exact, ip).request)).status).toBe(200);
    expect(mocks.rpc).toHaveBeenCalledTimes(1);
    expect(mocks.mailContact).toHaveBeenCalledTimes(1);
    const over = streamed(`${exact} `, ip);
    const refused = await POST(over.request);
    expect(refused.status).toBe(413);
    expect(await refused.json()).toEqual({ ok: false, error: "too_large" });
    expect(over.cancel).toHaveBeenCalledOnce();
    expect(over.stream.locked).toBe(false);
    expect(mocks.rpc).toHaveBeenCalledTimes(1);
    expect(mocks.mailContact).toHaveBeenCalledTimes(1);
    expect(mocks.recordIntake).toHaveBeenCalledTimes(1);
  });

  it.each(["json", "chunked", "understated", "utf8", "urlencoded", "multipart"])(
    "AC-1 refuses oversized %s before quota, storage, mail or forwarding",
    async (kind) => {
      vi.stubEnv("CONTACT_WEBHOOK_URL", "https://delivery.example.test/contact");
      const ip = address();
      const oversized = { ...VALID, company: "bot", padding: "x".repeat(65536) };
      let request: Request;
      if (kind === "chunked" || kind === "understated") {
        request = streamed(JSON.stringify(oversized), ip, kind === "understated" ? { "content-length": "1" } : {}).request;
      } else if (kind === "multipart") {
        const form = new FormData();
        for (const [key, value] of Object.entries(VALID)) form.append(key, value);
        form.append("company", "bot");
        form.append("attachment", new Blob([new Uint8Array(65536)]), "large.bin");
        const encoded = new Response(form);
        const bytes = await encoded.arrayBuffer();
        request = new Request("https://www.spectrumweb.co/api/contact", {
          method: "POST", headers: { "x-forwarded-for": ip, "content-type": encoded.headers.get("content-type")! }, body: bytes,
        });
      } else {
        const isForm = kind === "urlencoded";
        const body = isForm ? new URLSearchParams(oversized) : JSON.stringify({
          ...oversized, padding: kind === "utf8" ? "é".repeat(32768) : oversized.padding,
        });
        request = new Request("https://www.spectrumweb.co/api/contact", {
          method: "POST",
          headers: { "x-forwarded-for": ip, "content-type": isForm ? "application/x-www-form-urlencoded" : "application/json" },
          body,
        });
      }
      const res = await POST(request);
      expect(res.status).toBe(413);
      expect(await res.json()).toEqual({ ok: false, error: "too_large" });
      expect(mocks.rpc).not.toHaveBeenCalled();
      expect(mocks.mailContact).not.toHaveBeenCalled();
      expect(mocks.forward).not.toHaveBeenCalled();
      expect(mocks.recordIntake).not.toHaveBeenCalled();
      for (let i = 0; i < 5; i += 1) expect((await post(VALID, ip)).status).toBe(200);
      expect((await post(VALID, ip)).status).toBe(429);
    },
  );

  it("AC-1 rejects declared oversize without acquiring the incoming stream", async () => {
    const pull = vi.fn(() => { throw new Error("must not read"); });
    const stream = new ReadableStream<Uint8Array>({ pull }, { highWaterMark: 0 });
    const res = await POST(new Request("https://www.spectrumweb.co/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json", "content-length": "65537", "x-forwarded-for": address() },
      body: stream, duplex: "half",
    } as RequestInit));
    expect(res.status).toBe(413);
    expect(pull).not.toHaveBeenCalled();
    expect(stream.locked).toBe(false);
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailContact).not.toHaveBeenCalled();
    expect(mocks.recordIntake).not.toHaveBeenCalled();
  });

  it("AC-1 maps a transport failure to 400 without delivery", async () => {
    const stream = new ReadableStream<Uint8Array>({
      pull() { throw new Error("connection lost"); },
    }, { highWaterMark: 0 });
    const res = await POST(new Request("https://www.spectrumweb.co/api/contact", {
      method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": address() },
      body: stream, duplex: "half",
    } as RequestInit));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ ok: false, error: "invalid_body" });
    expect(stream.locked).toBe(false);
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailContact).not.toHaveBeenCalled();
    expect(mocks.recordIntake).not.toHaveBeenCalled();
  });

  it.each(["json", "urlencoded", "multipart"])("AC-1 preserves native %s fields and delivery", async (kind) => {
    const expected = { ...VALID, name: "Zoë 😀", message: "A café site + booking", phone: "" };
    let body: string | URLSearchParams | FormData = JSON.stringify(expected);
    const headers: Record<string, string> = { "x-forwarded-for": address() };
    if (kind === "json") {
      headers["content-type"] = "application/json; charset=utf-8";
    } else if (kind === "urlencoded") {
      body = new URLSearchParams({ ...expected, email: "old@example.test" });
      body.append("email", VALID.email);
    } else {
      body = new FormData();
      for (const [key, value] of Object.entries(expected)) body.append(key, value);
      body.append("email", "old@example.test");
      body.append("email", VALID.email);
      body.append("phone", new Blob([Uint8Array.of(0, 255, 128, 13, 10)]), "proof.bin");
    }
    const res = await POST(new Request("https://www.spectrumweb.co/api/contact", { method: "POST", headers, body }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(mocks.rpc).toHaveBeenCalledWith("site_contact_create", { p: expect.objectContaining({
      name: expected.name, email: expected.email, message: expected.message, phone: expected.phone,
    }) });
    expect(mocks.mailContact).toHaveBeenCalledWith(expect.objectContaining({
      name: expected.name, email: expected.email, message: expected.message, phone: undefined,
    }));
    expect(mocks.recordIntake).toHaveBeenCalledOnce();
  });
});
