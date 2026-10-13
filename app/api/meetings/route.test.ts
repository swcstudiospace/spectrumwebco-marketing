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
vi.mock("@/lib/sms", () => ({
  sendSms: vi.fn(),
  smsConfig: vi.fn(() => ({ username: "u", password: "p", sender: "SpectrumWeb" })),
  smsFitsBudget: vi.fn(() => true),
  smsIdempotencyKey: vi.fn((kind: string, id: string) => `swc-sms-${kind}-${id}`),
  smsInviteText: vi.fn((url: string) => `Your Spectrum Web Co meeting is booked: ${url}{optout}`),
  expandOptOutToken: vi.fn((text: string) => text.replace("{optout}", "XXXXXXXXXXXXXXXXXXXX")),
  smsQuietHours: vi.fn(() => false),
}));

import { convexCall } from "@/lib/convex/server";
import { booking } from "@/lib/content";
import { bookingStatus, openSlots } from "@/lib/meetings";
import { mailMeeting } from "@/lib/mailers";
import { expandOptOutToken, sendSms, smsInviteText } from "@/lib/sms";
import { POST } from "./route";

const call = vi.mocked(convexCall);
const mail = vi.mocked(mailMeeting);
const sms = vi.mocked(sendSms);
const slots = vi.mocked(openSlots);
const status = vi.mocked(bookingStatus);

const CARD_TOKEN = "a".repeat(32);

const consent = { phone: "61412345678", consentedAt: 1, kinds: ["invite"], stopped: false };

type CallMock = { mockImplementation: (fn: (kind: string, name: string, args: unknown) => Promise<unknown>) => unknown };

function installCalls(opts: { consentFor?: unknown; recordConsentFails?: boolean } = {}) {
  (call as unknown as CallMock).mockImplementation(async (_kind, name: string) => {
    if (name === "meetings:book") {
      return { ok: true, id: "m1", status: "requested", cardToken: CARD_TOKEN, error: "" };
    }
    if (name === "sms:recordConsent") {
      if (opts.recordConsentFails) throw new Error("convex down");
      return { ok: true };
    }
    if (name === "sms:consentFor") {
      return opts.consentFor !== undefined ? opts.consentFor : consent;
    }
    if (name === "sms:recordInviteSms") return { ok: true, duplicate: false };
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
  sms.mockReset();
  sms.mockResolvedValue({ ok: true, id: "msg1" });
  vi.mocked(smsInviteText).mockReset();
  vi.mocked(smsInviteText).mockImplementation((url: string) => `Your Spectrum Web Co meeting is booked: ${url}{optout}`);
  vi.mocked(expandOptOutToken).mockReset();
  vi.mocked(expandOptOutToken).mockImplementation((text: string) => text.replace("{optout}", "XXXXXXXXXXXXXXXXXXXX"));
  slots.mockReset();
  slots.mockResolvedValue([]);
  status.mockResolvedValue({ db: true, now: true, tavus: true, voice: false });
  installCalls();
});

describe("POST /api/meetings sms opt-in", () => {
  it("records the invite consent and sends the text when the checkbox is checked", async () => {
    const res = await POST(request({ ...base, smsOptIn: true }));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true });
    expect(names()).toContain("sms:recordConsent");
    expect(call.mock.calls.find(([, n]) => n === "sms:recordConsent")?.[2]).toMatchObject({
      phone: "61412345678",
      kinds: ["invite", "plan"],
    });
    // Consent is written before the invite gate reads it.
    expect(names().indexOf("sms:recordConsent")).toBeLessThan(names().indexOf("sms:consentFor"));
    expect(sms).toHaveBeenCalledTimes(1);
    expect(sms.mock.calls[0]?.[0]).toBe("61412345678");
    expect(sms.mock.calls[0]?.[1]).toContain("https://www.spectrumweb.co");
    expect(sms.mock.calls[0]?.[1]).not.toMatch(/reply stop/i);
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

  it("texts the /meeting/<token> link shape with the token tail on opt-in", async () => {
    const res = await POST(request({ ...base, smsOptIn: true }));
    expect(res.status).toBe(200);
    expect(sms).toHaveBeenCalledTimes(1);
    const text = sms.mock.calls[0]?.[1] as string;
    expect(text).toMatch(/\/meeting\/[a-f0-9]{32}/);
    expect(text).not.toMatch(/reply stop/i);
    expect(text).not.toMatch(/\/meetings\//);
    expect(expandOptOutToken).toHaveBeenCalled();
  });

  it("budgets the expanded form before claiming the invite key", async () => {
    const res = await POST(request({ ...base, smsOptIn: true }));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true });
    expect(sms).toHaveBeenCalledTimes(1);
    expect(names()).toContain("sms:recordInviteSms");
  });

  it("never writes consent nor sends a text when the box is left unchecked", async () => {
    installCalls({ consentFor: null });
    for (const body of [{ ...base, smsOptIn: false }, base]) {
      const res = await POST(request(body));
      expect(res.status).toBe(200);
      expect(await res.json()).toMatchObject({ ok: true });
    }
    expect(names()).not.toContain("sms:recordConsent");
    expect(sms).not.toHaveBeenCalled();
  });

  it("does not record consent for a checked box without a valid AU mobile", async () => {
    const res = await POST(request({ ...base, smsOptIn: true, phone: "0298765432" }));
    expect(res.status).toBe(200);
    expect(names()).not.toContain("sms:recordConsent");
    expect(names()).not.toContain("sms:consentFor");
    expect(sms).not.toHaveBeenCalled();
  });

  it("does not re-enable anything when the checked phone is not an AU mobile but consent already exists", async () => {
    installCalls({ consentFor: { ...consent, phone: "61412345678" } });
    const res = await POST(request({ ...base, smsOptIn: true, phone: "+441234567890" }));
    expect(res.status).toBe(200);
    expect(names()).not.toContain("sms:recordConsent");
    expect(sms).not.toHaveBeenCalled();
  });

  it("a failed consent write never blocks the booking", async () => {
    installCalls({ recordConsentFails: true, consentFor: null });
    const res = await POST(request({ ...base, smsOptIn: true }));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, status: "requested" });
    expect(names()).toContain("meetings:book");
    expect(sms).not.toHaveBeenCalled();
  });

  it("does not text a later unchecked booking even though invite consent is saved", async () => {
    const first = await POST(request({ ...base, smsOptIn: true }));
    expect(first.status).toBe(200);
    expect(sms).toHaveBeenCalledTimes(1);
    // A new meeting for the same number with the box unchecked: the stored
    // consent alone must not text it — the checkbox gates every send.
    const second = await POST(request({ ...base, smsOptIn: false }));
    expect(second.status).toBe(200);
    expect(await second.json()).toMatchObject({ ok: true });
    expect(sms).toHaveBeenCalledTimes(1);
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

  it("carries the owner issue whenever the booking result has an error", async () => {
    (call as unknown as CallMock).mockImplementation(async (_kind, name: string) => {
      if (name === "meetings:book")
        return { ok: true, id: "m1", status: "live", cardToken: CARD_TOKEN, error: "tavus_not_configured" };
      if (name === "sms:consentFor") return consent;
      if (name === "sms:recordInviteSms") return { ok: true, duplicate: false };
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

  it("returns recoverable 503 without booking, email, SMS or consent effects after failed inventory", async () => {
    slots.mockRejectedValueOnce(new Error("private occupancy provider details"));
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const res = await POST(request(scheduled));
      expect(res.status).toBe(503);
      expect(await res.json()).toEqual({ ok: false, message: booking.states.failed });
      expect(call).not.toHaveBeenCalled();
      expect(mail).not.toHaveBeenCalled();
      expect(sms).not.toHaveBeenCalled();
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
    expect(sms).not.toHaveBeenCalled();
  });

  it("rejects a missing slot even when another slot remains open", async () => {
    slots.mockResolvedValueOnce([new Date(start.getTime() + 30 * 60_000)]);
    const res = await POST(request(scheduled));
    expect(res.status).toBe(409);
    expect(call).not.toHaveBeenCalled();
    expect(mail).not.toHaveBeenCalled();
    expect(sms).not.toHaveBeenCalled();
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
    expect(names()).toContain("sms:recordConsent");
    expect(mail).toHaveBeenCalledTimes(1);
    expect(sms).toHaveBeenCalledTimes(1);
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
    expect(sms).not.toHaveBeenCalled();
  });
});
