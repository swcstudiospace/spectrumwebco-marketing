import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/convex/server", () => {
  class ConvexUnavailable extends Error {
    constructor(message = "convex_unavailable") {
      super(message);
    }
  }
  class ConvexTimeout extends Error {
    constructor(message = "convex_timeout") {
      super(message);
      this.name = "ConvexTimeout";
    }
  }
  function convexErrorName(err: unknown): string {
    if (err instanceof ConvexTimeout) return "ConvexTimeout";
    if (err instanceof ConvexUnavailable) return "ConvexUnavailable";
    if (err instanceof Error) return err.name;
    return "Unknown";
  }
  return { convexCall: vi.fn(), ConvexUnavailable, ConvexTimeout, convexErrorName };
});
vi.mock("@/lib/mailers", () => ({ mailMeeting: vi.fn() }));
vi.mock("@/lib/meetings", () => ({
  serverSecret: () => "meetings-test-secret",
  clientHash: vi.fn(() => "ip-hash"),
  bookingStatus: vi.fn(async () => ({ db: true, now: true })),
  openSlots: vi.fn(async () => []),
}));
import { convexCall, convexErrorName, ConvexTimeout, ConvexUnavailable } from "@/lib/convex/server";
import { booking, site } from "@/lib/content";
import { bookingStatus, openSlots } from "@/lib/meetings";
import { mailMeeting } from "@/lib/mailers";
import { TAVUS_REQUEST_MS } from "@/convex/lib/tavus";
import { maxDuration, POST } from "./route";
import { must } from "@/lib/must";

const call = vi.mocked(convexCall);
const mail = vi.mocked(mailMeeting);
const slots = vi.mocked(openSlots);
const status = vi.mocked(bookingStatus);

const CARD_TOKEN = "a".repeat(32);
const EMAIL_KEY = "b".repeat(32);

type CallMock = { mockImplementation: (fn: (kind: string, name: string, args: unknown) => Promise<unknown>) => unknown };

function installCalls(opts: { existing?: boolean; requestOptinFails?: boolean; emailKey?: string | null } = {}) {
  (call as unknown as CallMock).mockImplementation(async (_kind, name: string) => {
    if (name === "meetings:book") {
      return {
        ok: true,
        id: "m1",
        status: "requested",
        cardToken: CARD_TOKEN,
        // A null opt models a legacy book result with no key; the default
        // models a fresh keyed booking.
        ...(opts.emailKey === null ? {} : { emailKey: opts.emailKey ?? EMAIL_KEY }),
        error: "",
        ...(opts.existing ? { existing: true } : {}),
      };
    }
    if (name === "sms:requestOptin") {
      if (opts.requestOptinFails) throw new ConvexUnavailable();
      return { action: "request" };
    }
    return { ok: true };
  });
}

function request(body: Record<string, unknown>) {
  return new Request("https://www.spectrumweb.co/api/meetings", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

const base = {
  name: "Priya Raman",
  email: "priya@example.com",
  phone: "0412 345 678",
  mode: "now",
  consent: "yes",
};

const names = () => call.mock.calls.map(([, name]) => name as string);

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.spectrumweb.co");
  call.mockReset();
  mail.mockReset();
  mail.mockResolvedValue([true, true]);
  slots.mockReset();
  slots.mockResolvedValue([]);
  status.mockReset();
  status.mockResolvedValue({ db: true, now: true, tavus: true, voice: false });
  installCalls();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("POST /api/meetings sms opt-in", () => {
  it("calls sms:requestOptin once with only the meeting id when the checkbox is checked", async () => {
    const res = await POST(request({ ...base, smsOptIn: true }));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true });
    expect(names().filter((name) => name === "sms:requestOptin")).toHaveLength(1);
    const args = call.mock.calls.find(([, n]) => n === "sms:requestOptin")?.[2] as Record<string, unknown>;
    expect(args).toEqual({ secret: "meetings-test-secret", meetingId: "m1" });
    expect(args).not.toHaveProperty("phone");
  });

  it("forwards the checkbox as an explicit boolean into meetings:book", async () => {
    await POST(request({ ...base, smsOptIn: true }));
    expect(call.mock.calls.find(([, n]) => n === "meetings:book")?.[2]).toMatchObject({ smsOptIn: true });
    call.mockClear();
    installCalls();
    await POST(request({ ...base, smsOptIn: false }));
    expect(call.mock.calls.find(([, n]) => n === "meetings:book")?.[2]).toMatchObject({ smsOptIn: false });
    call.mockClear();
    installCalls();
    await POST(request(base));
    expect(call.mock.calls.find(([, n]) => n === "meetings:book")?.[2]).toMatchObject({ smsOptIn: false });
  });

  it("never calls sms:requestOptin when the box is left unchecked", async () => {
    for (const body of [{ ...base, smsOptIn: false }, base]) {
      const res = await POST(request(body));
      expect(res.status).toBe(200);
      expect(await res.json()).toMatchObject({ ok: true });
    }
    expect(names()).not.toContain("sms:requestOptin");
  });

  it("keeps the booking reply when the opt-in call fails, logging without a number", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      installCalls({ requestOptinFails: true });
      const res = await POST(request({ ...base, smsOptIn: true }));
      expect(res.status).toBe(200);
      const body = await res.json();
      call.mockClear();
      installCalls();
      const clean = await POST(request({ ...base, smsOptIn: true }));
      expect(clean.status).toBe(200);
      expect(body).toEqual(await clean.json());
      expect(logged).toHaveBeenCalledWith(
        "sms optin request failed",
        { hop: "sms-optin", id: "m1", error: convexErrorName(new ConvexUnavailable()) },
      );
      expect(JSON.stringify(logged.mock.calls)).not.toContain("0412");
      expect(JSON.stringify(logged.mock.calls)).not.toContain("61412345678");
    } finally {
      logged.mockRestore();
    }
  });
});

describe("POST /api/meetings booking contract", () => {
  it("replies with the card URL and no dead room contract", async () => {
    const res = await POST(request(base));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({ ok: true, cardUrl: `https://www.spectrumweb.co/meeting/${CARD_TOKEN}` });
    expect(body).not.toHaveProperty("roomUrl");
    expect(body).not.toHaveProperty("meetUrl");
  });

  it("gives meetings:book room for a Tavus lookup and a create in a row", async () => {
    const res = await POST(request(base));
    expect(res.status).toBe(200);
    const options = call.mock.calls.find(([, n]) => n === "meetings:book")?.[3] as { timeoutMs: number };
    // Start-now retry on an uncertain room: findRoom then startRoom, each
    // bounded by TAVUS_REQUEST_MS, must both fit before the route gives up.
    expect(options.timeoutMs).toBeGreaterThan(2 * TAVUS_REQUEST_MS);
    // The function itself must outlive that deadline.
    expect(maxDuration * 1000).toBeGreaterThan(options.timeoutMs);
  });

  it("withholds the card link on a repeat booking but still emails it to the booking address", async () => {
    installCalls({ existing: true });
    const res = await POST(request({ ...base, email: "Priya@Example.COM", smsOptIn: true }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).not.toHaveProperty("cardUrl");
    expect(JSON.stringify(body)).not.toMatch(/[a-f0-9]{32}/);
    expect(JSON.stringify(body)).not.toMatch(/\/meeting\//);
    // A repeat is indistinguishable from the honeypot path: the same body
    // a probe gets without any booking, so existence leaks no bit.
    const honeypot = await POST(request({ ...base, website: "https://example.test" }));
    expect(honeypot.status).toBe(200);
    expect(body).toEqual(await honeypot.json());
    expect(body).toEqual({ ok: true, message: booking.states.pending });
    expect(mail).toHaveBeenCalledTimes(1);
    expect(must(mail.mock.calls[0], "mail call")[0]).toMatchObject({
      email: "priya@example.com",
      cardUrl: `https://www.spectrumweb.co/meeting/${CARD_TOKEN}#k=${EMAIL_KEY}`,
    });
    // The confirmation still flows through the stored meeting, not the reply.
    expect(names()).toContain("sms:requestOptin");
  });

  it("keys the visitor mail while the reply and owner mail stay plain", async () => {
    const res = await POST(request(base));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({ ok: true, cardUrl: `https://www.spectrumweb.co/meeting/${CARD_TOKEN}` });
    expect(JSON.stringify(body)).not.toContain(EMAIL_KEY);
    expect(JSON.stringify(body)).not.toContain("#k=");
    expect(must(mail.mock.calls[0], "mail call")[0]).toMatchObject({
      email: "priya@example.com",
      cardUrl: `https://www.spectrumweb.co/meeting/${CARD_TOKEN}#k=${EMAIL_KEY}`,
    });
    expect(JSON.stringify(must(mail.mock.calls[0], "mail call")[1])).not.toContain(EMAIL_KEY);
  });

  it("keeps the ICS description and url plain on a scheduled booking", async () => {
    const start = new Date("2026-10-12T00:00:00.000Z");
    slots.mockResolvedValueOnce([start]);
    const res = await POST(request({ ...base, mode: "scheduled", starts_at: start.toISOString() }));
    expect(res.status).toBe(200);
    const visitor = must(mail.mock.calls[0], "mail call")[0] as { cardUrl: string; ics: { content: string } };
    expect(visitor.cardUrl).toBe(`https://www.spectrumweb.co/meeting/${CARD_TOKEN}#k=${EMAIL_KEY}`);
    expect(visitor.ics.content).not.toContain(EMAIL_KEY);
    expect(visitor.ics.content).not.toContain("#k=");
  });

  it("mails the plain link for a legacy result without a key and for a malformed key", async () => {
    installCalls({ emailKey: null });
    await POST(request(base));
    expect(must(mail.mock.calls[0], "mail call")[0]).toMatchObject({ cardUrl: `https://www.spectrumweb.co/meeting/${CARD_TOKEN}` });
    expect(String(must(mail.mock.calls[0], "mail call")[0].cardUrl)).not.toContain("#");
    mail.mockClear();
    installCalls({ emailKey: "XYZ" });
    await POST(request(base));
    expect(must(mail.mock.calls[0], "mail call")[0]).toMatchObject({ cardUrl: `https://www.spectrumweb.co/meeting/${CARD_TOKEN}` });
    expect(String(must(mail.mock.calls[0], "mail call")[0].cardUrl)).not.toContain("#");
  });

  it("logs no key on the error path", async () => {
    (call as unknown as CallMock).mockImplementation(async (_kind, name: string) => {
      if (name === "meetings:book")
        return { ok: true, id: "m1", status: "live", cardToken: CARD_TOKEN, emailKey: EMAIL_KEY, error: "tavus_not_configured" };
      return { ok: true };
    });
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      await POST(request(base));
      expect(JSON.stringify(logged.mock.calls)).not.toContain(EMAIL_KEY);
    } finally {
      logged.mockRestore();
    }
  });

  it("carries the owner issue whenever the booking result has an error", async () => {
    (call as unknown as CallMock).mockImplementation(async (_kind, name: string) => {
      if (name === "meetings:book")
        return { ok: true, id: "m1", status: "live", cardToken: CARD_TOKEN, error: "tavus_not_configured" };
      return { ok: true };
    });
    const res = await POST(request(base));
    expect(res.status).toBe(200);
    expect(must(mail.mock.calls[0], "mail call")[1]).toMatchObject({ issue: "tavus_not_configured" });
  });

  it("carries no owner issue when the booking result has no error", async () => {
    const res = await POST(request(base));
    expect(res.status).toBe(200);
    expect(mail).toHaveBeenCalledTimes(1);
    expect(must(mail.mock.calls[0], "mail call")[1]).not.toHaveProperty("roomUrl");
    expect(must(mail.mock.calls[0], "mail call")[1].issue).toBeUndefined();
    expect(must(mail.mock.calls[0], "mail call")[0]).not.toHaveProperty("roomUrl");
  });

  it("attaches the ICS invite to every scheduled booking", async () => {
    const start = new Date("2026-10-12T00:00:00.000Z");
    slots.mockResolvedValueOnce([start]);
    const res = await POST(request({ ...base, mode: "scheduled", starts_at: start.toISOString() }));
    expect(res.status).toBe(200);
    const visitor = must(mail.mock.calls[0], "mail call")[0] as { ics?: { filename: string; content: string } };
    expect(visitor.ics?.filename).toBe("intro-call.ics");
    expect(typeof visitor.ics?.content).toBe("string");
  });
});

describe("POST /api/meetings scheduled availability", () => {
  const start = new Date("2026-10-12T00:00:00.000Z");
  const scheduled = { ...base, mode: "scheduled", starts_at: start.toISOString(), smsOptIn: true };

  it("returns recoverable 503 without booking, email or opt-in effects after failed inventory", async () => {
    slots.mockRejectedValueOnce(new ConvexUnavailable());
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const res = await POST(request(scheduled));
      expect(res.status).toBe(503);
      expect(await res.json()).toEqual({ ok: false, message: booking.states.failed });
      expect(call).not.toHaveBeenCalled();
      expect(mail).not.toHaveBeenCalled();
      // The cause stays server-side: error name only, never the response.
      expect(logged).toHaveBeenCalledWith("meetings slots failed", { hop: "convex", error: "ConvexUnavailable" });
    } finally {
      logged.mockRestore();
    }
  });

  it("keeps genuine empty inventory a 409 conflict without side effects", async () => {
    const res = await POST(request(scheduled));
    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ ok: false, message: booking.states.taken });
    expect(call).not.toHaveBeenCalled();
    expect(mail).not.toHaveBeenCalled();
  });

  it("rejects a missing slot even when another slot remains open", async () => {
    slots.mockResolvedValueOnce([new Date(start.getTime() + 30 * 60_000)]);
    const res = await POST(request(scheduled));
    expect(res.status).toBe(409);
    expect(call).not.toHaveBeenCalled();
    expect(mail).not.toHaveBeenCalled();
  });

  it("books the exact requested instant after a successful inventory retry", async () => {
    slots.mockRejectedValueOnce(new Error("occupancy unavailable")).mockResolvedValueOnce([start]);
    expect((await POST(request(scheduled))).status).toBe(503);
    expect(call).not.toHaveBeenCalled();
    const res = await POST(request(scheduled));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, status: "requested" });
    expect(call.mock.calls.find(([, name]) => name === "meetings:book")?.[2]).toMatchObject({
      mode: "scheduled",
      startsAt: start.getTime(),
      endsAt: start.getTime() + 30 * 60_000,
    });
    expect(names()).toContain("sms:requestOptin");
    expect(mail).toHaveBeenCalledTimes(1);
  });

  it("does not query scheduled inventory for an immediate booking", async () => {
    slots.mockRejectedValueOnce(new Error("scheduled inventory unavailable"));
    const res = await POST(request({ ...base, smsOptIn: false }));
    expect(res.status).toBe(200);
    expect(slots).not.toHaveBeenCalled();
    expect(names()).toContain("meetings:book");
    expect(mail).toHaveBeenCalledTimes(1);
  });

  it("retains the unconfigured database failure before inventory or booking effects", async () => {
    status.mockResolvedValueOnce({ db: false, now: false, tavus: false, voice: false });
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const res = await POST(request(scheduled));
      expect(res.status).toBe(503);
      expect(await res.json()).toEqual({ ok: false, message: booking.states.failed });
      expect(slots).not.toHaveBeenCalled();
      expect(call).not.toHaveBeenCalled();
      expect(mail).not.toHaveBeenCalled();
      expect(logged).toHaveBeenCalledWith("meetings booking status unavailable", { hop: "convex", error: "ConvexUnavailable" });
      expect(JSON.stringify(logged.mock.calls)).not.toContain("priya@example.com");
      expect(JSON.stringify(logged.mock.calls)).not.toContain("0412");
    } finally {
      logged.mockRestore();
    }
  });
});

describe("POST /api/meetings bounded input (AC-1/AC-3)", () => {
  const limit = 65_536;
  const encoder = new TextEncoder();
  const scheduled = { ...base, mode: "scheduled", starts_at: "2026-10-12T00:00:00.000Z", smsOptIn: true };

  function raw(body: BodyInit, headers: Record<string, string> = {}) {
    return new Request("https://www.spectrumweb.co/api/meetings", {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body,
      ...(body instanceof ReadableStream ? { duplex: "half" } : {}),
    } as RequestInit);
  }

  function expectNoBookingWork() {
    expect(status).not.toHaveBeenCalled();
    expect(slots).not.toHaveBeenCalled();
    expect(call).not.toHaveBeenCalled();
    expect(mail).not.toHaveBeenCalled();
  }

  it.each(["", "{bad", "null", "[]", "[{}]", "true", "42", '"text"'])(
    "returns 400 for malformed or non-record JSON %j before any booking work",
    async (body) => {
      const res = await POST(raw(body));
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ ok: false, message: booking.states.failed });
      expectNoBookingWork();
    },
  );

  it("rejects declared oversize before acquiring a poisonous body stream", async () => {
    const pull = vi.fn(() => { throw new Error("must not read"); });
    const stream = new ReadableStream<Uint8Array>({ pull }, { highWaterMark: 0 });
    const res = await POST(raw(stream, { "content-length": String(limit + 1) }));
    expect(res.status).toBe(413);
    expect(await res.json()).toEqual({ ok: false, message: booking.states.failed });
    expect(pull).not.toHaveBeenCalled();
    expect(stream.locked).toBe(false);
    expectNoBookingWork();
  });

  it.each([undefined, "1"])(
    "rejects actual streamed bytes above 64KiB with content-length %s and cancels before later chunks",
    async (declared) => {
      const json = JSON.stringify({ ...scheduled, website: "bot.example", notes: "café 😀" });
      const bytes = encoder.encode(json + " ".repeat(limit + 1 - encoder.encode(json).byteLength));
      const chunks = [bytes.subarray(0, 257), bytes.subarray(257, limit), bytes.subarray(limit)];
      let index = 0;
      const cancel = vi.fn();
      const stream = new ReadableStream<Uint8Array>({
        pull(controller) {
          if (index < chunks.length) controller.enqueue(chunks[index++]);
          else throw new Error("must cancel after the first excess byte");
        },
        cancel,
      }, { highWaterMark: 0 });
      const res = await POST(raw(stream, declared === undefined ? {} : { "content-length": declared }));
      expect(res.status).toBe(413);
      expect(await res.json()).toEqual({ ok: false, message: booking.states.failed });
      expect(cancel).toHaveBeenCalledTimes(1);
      expect(stream.locked).toBe(false);
      expectNoBookingWork();
    },
  );

  it("maps an ordinary body transport failure to 400, not 413", async () => {
    const stream = new ReadableStream<Uint8Array>({
      pull() { throw new Error("connection lost"); },
    }, { highWaterMark: 0 });
    const res = await POST(raw(stream));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ ok: false, message: booking.states.failed });
    expectNoBookingWork();
  });

  it("books an exact 64KiB UTF-8 JSON record without losing consent or invitation behavior", async () => {
    const start = new Date(scheduled.starts_at);
    slots.mockResolvedValueOnce([start]);
    const json = JSON.stringify({ ...scheduled, name: "Priya café 😀", email: "Priya@Example.COM" });
    const body = json + " ".repeat(limit - encoder.encode(json).byteLength);
    const res = await POST(raw(body, { "content-length": String(limit) }));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, cardUrl: `https://www.spectrumweb.co/meeting/${CARD_TOKEN}` });
    expect(call.mock.calls.find(([, name]) => name === "meetings:book")?.[2]).toMatchObject({
      name: "Priya café 😀",
      email: "priya@example.com",
      mode: "scheduled",
      startsAt: start.getTime(),
      smsOptIn: true,
    });
    expect(names()).toEqual(["meetings:book", "sms:requestOptin"]);
    expect(mail).toHaveBeenCalledTimes(1);
    expect(must(mail.mock.calls[0], "mail call")[0].cardUrl).toBe(`https://www.spectrumweb.co/meeting/${CARD_TOKEN}#k=${EMAIL_KEY}`);
  });

  it.each(["urlencoded", "multipart"])("keeps native %s fields, duplicate last-wins and checked SMS consent", async (encoding) => {
    const form = new FormData();
    form.append("name", "first value");
    form.append("name", "Priya café 😀");
    form.append("email", "Priya@Example.COM");
    form.append("phone", base.phone);
    form.append("mode", "now");
    form.append("consent", "on");
    form.append("smsOptIn", "false");
    form.append("smsOptIn", "on");
    let req: Request;
    if (encoding === "multipart") {
      form.append("company", new Blob([new Uint8Array([0, 255, 128])]), "binary.dat");
      req = new Request("https://www.spectrumweb.co/api/meetings", { method: "POST", body: form });
    } else {
      const params = new URLSearchParams();
      for (const [key, value] of form) params.append(key, String(value));
      req = new Request("https://www.spectrumweb.co/api/meetings", { method: "POST", body: params });
    }
    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, status: "requested" });
    const args = call.mock.calls.find(([, name]) => name === "meetings:book")?.[2];
    expect(args).toMatchObject({ name: "Priya café 😀", email: "priya@example.com", smsOptIn: true });
    expect(args).not.toHaveProperty("company");
    expect(names()).toEqual(["meetings:book", "sms:requestOptin"]);
    expect(mail).toHaveBeenCalledTimes(1);
  });

  it.each(["urlencoded", "multipart"])("rejects oversized native %s before field truncation, availability or SMS", async (encoding) => {
    const fields = { ...base, smsOptIn: "on", notes: "x".repeat(limit) };
    let req: Request;
    if (encoding === "multipart") {
      const form = new FormData();
      for (const [key, value] of Object.entries(fields)) form.append(key, value);
      // Finish native multipart serialization before exercising server-side cancellation.
      const encoded = new Response(form);
      const bytes = await encoded.arrayBuffer();
      req = new Request("https://www.spectrumweb.co/api/meetings", {
        method: "POST", headers: encoded.headers, body: bytes,
      });
    } else {
      req = new Request("https://www.spectrumweb.co/api/meetings", {
        method: "POST", body: new URLSearchParams(fields),
      });
    }
    const res = await POST(req);
    expect(res.status).toBe(413);
    expect(await res.json()).toEqual({ ok: false, message: booking.states.failed });
    expectNoBookingWork();
  });

  it("keeps malformed native multipart at 400 before booking work", async () => {
    const res = await POST(raw("not multipart", { "content-type": "multipart/form-data; boundary=missing" }));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ ok: false, message: booking.states.failed });
    expectNoBookingWork();
  });

  it("keeps a valid record with missing consent at 422 before availability or side effects", async () => {
    const res = await POST(request({ ...base, consent: "" }));
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({ ok: false, message: booking.states.failed });
    expectNoBookingWork();
  });

  it("keeps a small honeypot response indistinguishable from pending with no work", async () => {
    const res = await POST(request({ ...scheduled, website: "bot.example" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, message: booking.states.pending });
    expectNoBookingWork();
  });

  it.each([
    { reason: "slot_taken", status: 409 },
    { reason: "rate_limited", status: 429 },
    { reason: "busy", status: 503 },
  ])("preserves the $reason domain refusal and suppresses mail and SMS", async ({ reason, status: code }) => {
    call.mockResolvedValueOnce({ ok: false, reason });
    const res = await POST(request({ ...base, smsOptIn: true }));
    expect(res.status).toBe(code);
    expect(await res.json()).toMatchObject({ ok: false, reason });
    expect(names()).toEqual(["meetings:book"]);
    expect(mail).not.toHaveBeenCalled();
  });
});

describe("POST /api/meetings canonical invitations (AC-2/AC-3)", () => {
  it.each([
    { configured: undefined, expected: new URL(site.url).origin },
    { configured: "   ", expected: new URL(site.url).origin },
    { configured: " https://bookings.example.test/nested?campaign=one#fragment ", expected: "https://bookings.example.test" },
  ])("uses configured canonical authority $configured instead of request or forwarded authority", async ({ configured, expected }) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", configured);
    const start = new Date("2026-10-12T00:00:00.000Z");
    slots.mockResolvedValueOnce([start]);
    const res = await POST(new Request("https://attacker.example/api/meetings", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        host: "host.attacker.example",
        origin: "https://origin.attacker.example",
        "x-forwarded-host": "forwarded.attacker.example",
        "x-forwarded-proto": "http",
      },
      body: JSON.stringify({ ...base, mode: "scheduled", starts_at: start.toISOString() }),
    }));
    expect(res.status).toBe(200);
    const body = await res.json();
    const cardUrl = `${expected}/meeting/${CARD_TOKEN}`;
    expect(body).toMatchObject({ ok: true, cardUrl });
    expect(JSON.stringify(body)).not.toContain(EMAIL_KEY);
    expect(call.mock.calls.find(([, name]) => name === "meetings:book")?.[2]).toMatchObject({ siteUrl: expected });
    expect(mail).toHaveBeenCalledTimes(1);
    const [visitor, owner] = must(mail.mock.calls[0], "mail call");
    expect(visitor.cardUrl).toBe(`${cardUrl}#k=${EMAIL_KEY}`);
    const ics = visitor.ics?.content.replace(/\r\n /g, "");
    expect(ics).toContain(`URL:${cardUrl}\r\n`);
    expect(ics).toContain(`LOCATION:${cardUrl}\r\n`);
    expect(ics).not.toContain(EMAIL_KEY);
    expect(JSON.stringify(owner)).not.toContain(EMAIL_KEY);
    expect(JSON.stringify([body, call.mock.calls, mail.mock.calls])).not.toContain("attacker.example");
  });
});

describe("POST /api/meetings validation (EC-04/REG-04)", () => {
  function expectNoBookingWork() {
    expect(status).not.toHaveBeenCalled();
    expect(slots).not.toHaveBeenCalled();
    expect(call).not.toHaveBeenCalled();
    expect(mail).not.toHaveBeenCalled();
  }

  it("rejects a missing email at 422 before any booking work", async () => {
    const res = await POST(request({ ...base, email: "" }));
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({ ok: false, message: booking.states.failed });
    expectNoBookingWork();
  });

  it("rejects a malformed email at 422 before any booking work", async () => {
    const res = await POST(request({ ...base, email: "not-an-email" }));
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({ ok: false, message: booking.states.failed });
    expectNoBookingWork();
  });

  it("rejects a malformed phone, when one is supplied, at 422 before any booking work", async () => {
    const res = await POST(request({ ...base, phone: "call me maybe" }));
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({ ok: false, message: booking.states.failed });
    expectNoBookingWork();
  });

  it("books with no phone: the field is optional", async () => {
    const res = await POST(request({ ...base, phone: "" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true });
    expect(call.mock.calls.find(([, name]) => name === "meetings:book")?.[2]).not.toHaveProperty("phone");
    expect(mail).toHaveBeenCalledTimes(1);
  });

  it("logs only hop plus error name, with no email or phone, on a validation failure", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const res = await POST(request({ ...base, email: "not-an-email" }));
      expect(res.status).toBe(422);
      expect(logged).toHaveBeenCalledWith("meetings validation failed", { hop: "meetings-validate", error: "ValidationError" });
      expect(JSON.stringify(logged.mock.calls)).not.toContain("priya@example.com");
      expect(JSON.stringify(logged.mock.calls)).not.toContain("0412");
    } finally {
      logged.mockRestore();
    }
  });
});

describe("POST /api/meetings convex availability (EC-19/20, REG-18/19)", () => {
  it("maps ConvexUnavailable to 503 with a name-only log and no mail", async () => {
    call.mockRejectedValueOnce(new ConvexUnavailable());
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const res = await POST(request(base));
      expect(res.status).toBe(503);
      expect(await res.json()).toEqual({ ok: false, message: booking.states.failed });
      expect(logged).toHaveBeenCalledWith("meeting book failed", { hop: "convex", error: "ConvexUnavailable" });
      expect(JSON.stringify(logged.mock.calls)).not.toContain("priya@example.com");
      expect(JSON.stringify(logged.mock.calls)).not.toContain("0412");
      expect(mail).not.toHaveBeenCalled();
      expect(names()).toEqual(["meetings:book"]);
    } finally {
      logged.mockRestore();
    }
  });

  it("maps ConvexTimeout to 503 with a name-only log and no mail", async () => {
    call.mockRejectedValueOnce(new ConvexTimeout());
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const res = await POST(request(base));
      expect(res.status).toBe(503);
      expect(await res.json()).toEqual({ ok: false, message: booking.states.failed });
      expect(logged).toHaveBeenCalledWith("meeting book failed", { hop: "convex", error: "ConvexTimeout" });
      expect(mail).not.toHaveBeenCalled();
    } finally {
      logged.mockRestore();
    }
  });

  it("maps an ordinary Convex failure to 500 with the error name only", async () => {
    call.mockRejectedValueOnce(new Error("private provider detail"));
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const res = await POST(request(base));
      expect(res.status).toBe(500);
      expect(await res.json()).toEqual({ ok: false, message: booking.states.failed });
      expect(logged).toHaveBeenCalledWith("meeting book failed", { hop: "convex", error: "Error" });
      expect(JSON.stringify(logged.mock.calls)).not.toContain("private provider detail");
      expect(mail).not.toHaveBeenCalled();
    } finally {
      logged.mockRestore();
    }
  });
});

describe("POST /api/meetings mail failure (EC-23/REG-22)", () => {
  it("persists the booking and reports emailed:false when the visitor mail fails, with no email-sent claim", async () => {
    mail.mockResolvedValue([true, false]);
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const res = await POST(request(base));
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body).toMatchObject({ ok: true, emailed: false, cardUrl: `https://www.spectrumweb.co/meeting/${CARD_TOKEN}` });
      expect(String(body.message)).not.toMatch(/emailed|sent/i);
      expect(call.mock.calls.find(([, n]) => n === "meetings:book")?.[2]).toMatchObject({ email: "priya@example.com" });
      expect(logged).toHaveBeenCalledWith("meeting mail failed", { hop: "mail", error: "MailSendFailed" });
      expect(JSON.stringify(logged.mock.calls)).not.toContain("priya@example.com");
      expect(JSON.stringify(logged.mock.calls)).not.toContain("0412");
    } finally {
      logged.mockRestore();
    }
  });

  it("reports emailed:true when both mail legs succeed", async () => {
    mail.mockResolvedValue([true, true]);
    const res = await POST(request(base));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, emailed: true });
  });
});
