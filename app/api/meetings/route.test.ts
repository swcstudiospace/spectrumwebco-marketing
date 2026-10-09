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
  smsInviteText: vi.fn((url: string) => `Your Spectrum Web Co meeting room is ready: ${url} Reply STOP to end.`),
  smsQuietHours: vi.fn(() => false),
}));

import { convexCall } from "@/lib/convex/server";
import { mailMeeting } from "@/lib/mailers";
import { sendSms } from "@/lib/sms";
import { POST } from "./route";

const call = vi.mocked(convexCall);
const mail = vi.mocked(mailMeeting);
const sms = vi.mocked(sendSms);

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
      kinds: ["invite"],
    });
    // Consent is written before the invite gate reads it.
    expect(names().indexOf("sms:recordConsent")).toBeLessThan(names().indexOf("sms:consentFor"));
    expect(sms).toHaveBeenCalledTimes(1);
    expect(sms.mock.calls[0]?.[0]).toBe("61412345678");
    expect(sms.mock.calls[0]?.[1]).toContain("https://www.spectrumweb.co");
    expect(sms.mock.calls[0]?.[1]).toContain("Reply STOP to end");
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
