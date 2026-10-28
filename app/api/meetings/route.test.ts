import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/convex/server", () => ({
  convexCall: vi.fn(),
  ConvexUnavailable: class ConvexUnavailable extends Error {},
}));
vi.mock("@/lib/mailers", () => ({ mailMeeting: vi.fn() }));
vi.mock("@/lib/meetings", () => ({
  serverSecret: () => "meetings-test-secret",
  clientHash: vi.fn(() => "ip-hash"),
  bookingStatus: vi.fn(async () => ({ db: true, now: true })),
  openSlots: vi.fn(async () => []),
}));

import { convexCall } from "@/lib/convex/server";
import { booking } from "@/lib/content";
import { bookingStatus, openSlots } from "@/lib/meetings";
import { mailMeeting } from "@/lib/mailers";
import { TAVUS_REQUEST_MS } from "@/convex/lib/tavus";
import { maxDuration, POST } from "./route";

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
      if (opts.requestOptinFails) throw new Error("convex down");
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
  call.mockReset();
  mail.mockReset();
  mail.mockResolvedValue([true, true]);
  slots.mockReset();
  slots.mockResolvedValue([]);
  status.mockResolvedValue({ db: true, now: true, tavus: true, voice: false });
  installCalls();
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
        expect.objectContaining({ hop: "sms-optin", id: "m1" }),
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
    expect(mail.mock.calls[0][0]).toMatchObject({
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
    expect(mail.mock.calls[0][0]).toMatchObject({
      email: "priya@example.com",
      cardUrl: `https://www.spectrumweb.co/meeting/${CARD_TOKEN}#k=${EMAIL_KEY}`,
    });
    expect(JSON.stringify(mail.mock.calls[0][1])).not.toContain(EMAIL_KEY);
  });

  it("keeps the ICS description and url plain on a scheduled booking", async () => {
    const start = new Date("2026-10-12T00:00:00.000Z");
    slots.mockResolvedValueOnce([start]);
    const res = await POST(request({ ...base, mode: "scheduled", starts_at: start.toISOString() }));
    expect(res.status).toBe(200);
    const visitor = mail.mock.calls[0][0] as { cardUrl: string; ics: { content: string } };
    expect(visitor.cardUrl).toBe(`https://www.spectrumweb.co/meeting/${CARD_TOKEN}#k=${EMAIL_KEY}`);
    expect(visitor.ics.content).not.toContain(EMAIL_KEY);
    expect(visitor.ics.content).not.toContain("#k=");
  });

  it("mails the plain link for a legacy result without a key and for a malformed key", async () => {
    installCalls({ emailKey: null });
    await POST(request(base));
    expect(mail.mock.calls[0][0]).toMatchObject({ cardUrl: `https://www.spectrumweb.co/meeting/${CARD_TOKEN}` });
    expect(String(mail.mock.calls[0][0].cardUrl)).not.toContain("#");
    mail.mockClear();
    installCalls({ emailKey: "XYZ" });
    await POST(request(base));
    expect(mail.mock.calls[0][0]).toMatchObject({ cardUrl: `https://www.spectrumweb.co/meeting/${CARD_TOKEN}` });
    expect(String(mail.mock.calls[0][0].cardUrl)).not.toContain("#");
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
    expect(mail.mock.calls[0][1]).toMatchObject({ issue: "tavus_not_configured" });
  });

  it("carries no owner issue when the booking result has no error", async () => {
    const res = await POST(request(base));
    expect(res.status).toBe(200);
    expect(mail).toHaveBeenCalledTimes(1);
    expect(mail.mock.calls[0][1]).not.toHaveProperty("roomUrl");
    expect(mail.mock.calls[0][1].issue).toBeUndefined();
    expect(mail.mock.calls[0][0]).not.toHaveProperty("roomUrl");
  });

  it("attaches the ICS invite to every scheduled booking", async () => {
    const start = new Date("2026-10-12T00:00:00.000Z");
    slots.mockResolvedValueOnce([start]);
    const res = await POST(request({ ...base, mode: "scheduled", starts_at: start.toISOString() }));
    expect(res.status).toBe(200);
    const visitor = mail.mock.calls[0][0] as { ics?: { filename: string; content: string } };
    expect(visitor.ics?.filename).toBe("intro-call.ics");
    expect(typeof visitor.ics?.content).toBe("string");
  });
});

describe("POST /api/meetings scheduled availability", () => {
  const start = new Date("2026-10-12T00:00:00.000Z");
  const scheduled = { ...base, mode: "scheduled", starts_at: start.toISOString(), smsOptIn: true };

  it("returns recoverable 503 without booking, email or opt-in effects after failed inventory", async () => {
    slots.mockRejectedValueOnce(new Error("private occupancy provider details"));
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const res = await POST(request(scheduled));
      expect(res.status).toBe(503);
      expect(await res.json()).toEqual({ ok: false, message: booking.states.failed });
      expect(call).not.toHaveBeenCalled();
      expect(mail).not.toHaveBeenCalled();
      // The cause stays server-side: reason string only, never the response.
      expect(logged).toHaveBeenCalledWith("meetings slots failed", { reason: "private occupancy provider details" });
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
    const res = await POST(request(scheduled));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ ok: false, message: booking.states.failed });
    expect(slots).not.toHaveBeenCalled();
    expect(call).not.toHaveBeenCalled();
    expect(mail).not.toHaveBeenCalled();
  });
});
