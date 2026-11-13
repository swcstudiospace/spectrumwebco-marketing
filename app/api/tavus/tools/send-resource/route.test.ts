import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SAY } from "@/convex/lib/draft";
import { must } from "@/lib/must";
import { siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));
vi.mock("@/lib/mailers", () => ({
  mailResource: vi.fn(), mailResourceOverview: vi.fn(), mailCardLink: vi.fn(), mailBuildPlanPdf: vi.fn(),
}));

import { SMS_OPTOUT_SUFFIX } from "@/lib/sms";
import { convexCall } from "@/lib/convex/server";
import { mailBuildPlanPdf, mailCardLink, mailResource, mailResourceOverview } from "@/lib/mailers";
import { POST } from "./route";

const callTool = vi.mocked(convexCall);
const mail = vi.mocked(mailResource);
const mailOverview = vi.mocked(mailResourceOverview);
const mailCard = vi.mocked(mailCardLink);
const mailPdf = vi.mocked(mailBuildPlanPdf);

const TOKEN = "ab".repeat(16);
const KEY = "c".repeat(32);
const contact = {
  id: "meet1",
  name: "Ada Lovelace",
  email: "ada@example.com",
  cardToken: TOKEN,
  emailKey: KEY,
  resourcesSent: [] as string[],
  siteUrl: "https://example.test",
};

function call(body: unknown, key?: string) {
  const url = new URL("https://www.spectrumweb.co/api/tavus/tools/send-resource");
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (key !== undefined) headers["x-site-key"] = key;
  return new Request(url, { method: "POST", headers, body: JSON.stringify(body) });
}

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
  callTool.mockReset();
  mail.mockReset();
  mail.mockResolvedValue(true);
  mailOverview.mockReset();
  mailOverview.mockResolvedValue(true);
  mailCard.mockReset();
  mailCard.mockResolvedValue(true);
  mailPdf.mockReset();
  mailPdf.mockResolvedValue(true);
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

  it.each(["malformed JSON", "failed body read"])("acknowledges %s as missing without lookup or delivery", async (failure) => {
    const fetcher = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("unexpected delivery"));
    try {
      const body = failure === "malformed JSON" ? "{malformed" : new ReadableStream<Uint8Array>({
        pull() { throw new Error("transport failed"); },
      }, { highWaterMark: 0 });
      const res = await POST(new Request(call(null, siteKey("tavus")), {
        method: "POST", body, duplex: "half",
      } as RequestInit));
      expect(res.status).toBe(200);
      expect(await res.json()).toMatchObject({ ok: false, reason: "missing" });
      expect(callTool).not.toHaveBeenCalled();
      for (const mailer of [mail, mailOverview, mailCard, mailPdf]) expect(mailer).not.toHaveBeenCalled();
      expect(fetcher).not.toHaveBeenCalled();
    } finally {
      fetcher.mockRestore();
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
    expect(must(mail.mock.calls[0], "mail call")[0]).toMatchObject({
      name: "Ada Lovelace",
      email: "ada@example.com",
      planId: "video-intake",
    });
    const { deckUrl, cardUrl } = must(mail.mock.calls[0], "mail call")[0];
    expect(deckUrl.endsWith("/ming/presentations/video-intake.pdf")).toBe(true);
    expect(cardUrl).toContain("/meeting/");
    expect(JSON.stringify(body)).not.toContain("@");
    expect(callTool.mock.calls.some(([, name]) => name === "draft:markResourceSent")).toBe(true);
  });

  it("treats an unresolved kind template as the chapter deck", async () => {
    callTool.mockImplementation(async (_kind, name) => {
      if (name === "draft:contactForResource") return contact;
      return { ok: true };
    });
    const body = await (
      await POST(call({ conversation_id: "conv1", plan: "video-intake", kind: "{kind}" }, siteKey("tavus")))
    ).json();
    expect(body).toEqual({ ok: true, say: SAY.resourceSent });
    expect(mail).toHaveBeenCalledTimes(1);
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

  it("refuses an unknown kind without touching Convex or mail", async () => {
    const body = await (
      await POST(call({ conversation_id: "conv1", kind: "carrier-pigeon" }, siteKey("tavus")))
    ).json();
    expect(body).toEqual({ ok: false, reason: "kind", say: SAY.sendUnknown });
    expect(callTool).not.toHaveBeenCalled();
    expect(mailOverview).not.toHaveBeenCalled();
  });
  it("refuses a whiteboard kind: no shared canvas is implemented", async () => {
    const body = await (
      await POST(call({ conversation_id: "conv1", kind: "whiteboard" }, siteKey("tavus")))
    ).json();
    expect(body).toEqual({ ok: false, reason: "kind", say: SAY.sendUnknown });
    expect(callTool).not.toHaveBeenCalled();
    expect(mail).not.toHaveBeenCalled();
  });

  it("emails the overview deck once, then refuses the duplicate without resending", async () => {
    callTool.mockImplementation(async (_kind, name) => {
      if (name === "draft:contactForResource") return contact;
      return { ok: true };
    });
    const first = await (
      await POST(call({ conversation_id: "conv1", kind: "overview" }, siteKey("tavus")))
    ).json();
    expect(first).toEqual({ ok: true, say: SAY.overviewSent });
    expect(mailOverview).toHaveBeenCalledTimes(1);
    expect(must(mailOverview.mock.calls[0], "overview call")[0].deckUrl.endsWith("/ming/presentations/how-we-build.pdf")).toBe(true);
    expect(JSON.stringify(first)).not.toContain("@");

    callTool.mockImplementation(async (_kind, name) => {
      if (name === "draft:contactForResource") return { ...contact, resourcesSent: ["overview:how-we-build"] };
      return { ok: true };
    });
    const second = await (
      await POST(call({ conversation_id: "conv1", kind: "overview" }, siteKey("tavus")))
    ).json();
    expect(second).toEqual({ ok: true, duplicate: true, say: SAY.overviewDuplicate });
    expect(mailOverview).toHaveBeenCalledTimes(1);
  });

  it("emails the draft notes link, and fails when no card link exists", async () => {
    callTool.mockImplementation(async (_kind, name) => {
      if (name === "draft:contactForResource") return contact;
      return { ok: true };
    });
    const sent = await (
      await POST(call({ conversation_id: "conv1", kind: "card" }, siteKey("tavus")))
    ).json();
    expect(sent).toEqual({ ok: true, say: SAY.cardSent });
    expect(mailCard).toHaveBeenCalledTimes(1);
    expect(must(mailCard.mock.calls[0], "card call")[0].cardUrl).toContain("/meeting/");
    expect(String(must(mailCard.mock.calls[0], "card call")[0].cardUrl)).not.toContain("#");
    expect(JSON.stringify(must(mailCard.mock.calls[0], "card call")[0])).not.toContain(KEY);
    expect(JSON.stringify(sent)).not.toContain("@");

    callTool.mockReset();
    callTool.mockImplementation(async (_kind, name) => {
      if (name === "draft:contactForResource") return { ...contact, cardToken: undefined };
      return { ok: true };
    });
    const missing = await (
      await POST(call({ conversation_id: "conv1", kind: "card" }, siteKey("tavus")))
    ).json();
    expect(missing).toEqual({ ok: false, reason: "mail", say: SAY.cardFailed });
    expect(mailCard).toHaveBeenCalledTimes(1);
  });

  it("keeps every in-call mail link plain even when the contact carries a key", async () => {
    callTool.mockImplementation(async (_kind, name) => (name === "draft:contactForResource" ? contact : { ok: true }));
    const payloads = [
      await (await POST(call({ conversation_id: "conv1", plan: "video-intake" }, siteKey("tavus")))).json(),
      await (await POST(call({ conversation_id: "conv1", kind: "overview" }, siteKey("tavus")))).json(),
      await (await POST(call({ conversation_id: "conv1", kind: "card" }, siteKey("tavus")))).json(),
      await (await POST(call({ conversation_id: "conv1", kind: "plan-pdf", plan: "video-intake" }, siteKey("tavus")))).json(),
    ];
    expect(mail).toHaveBeenCalledTimes(1);
    expect(mailOverview).toHaveBeenCalledTimes(1);
    expect(mailCard).toHaveBeenCalledTimes(1);
    expect(mailPdf).toHaveBeenCalledTimes(1);
    for (const mailer of [mail, mailOverview, mailCard, mailPdf]) {
      for (const args of mailer.mock.calls) {
        expect(JSON.stringify(args)).not.toContain("#");
        expect(JSON.stringify(args)).not.toContain(KEY);
      }
    }
    expect(JSON.stringify(payloads)).not.toContain(KEY);
  });

  it.each(["plan-pdf", "pdf"])("dispatches a plan-PDF request for %s and records its distinct resource identity", async (kind) => {
    callTool.mockImplementation(async (_kind, name) => name === "draft:contactForResource" ? contact : { ok: true });
    const body = await (await POST(call({ conversation_id: "conv1", kind, plan: "video-intake" }, siteKey("tavus")))).json();
    expect(body).toEqual({ ok: true, say: SAY.pdfSent });
    expect(mailPdf).toHaveBeenCalledWith({
      name: contact.name, email: contact.email, planId: "video-intake",
      deckUrl: "https://example.test/ming/presentations/video-intake.pdf",
      cardUrl: `https://example.test/meeting/${TOKEN}`, draft: undefined,
      idempotencyKey: expect.stringMatching(/^swc-resource-[a-f0-9]{64}$/),
    });
    expect(mail).not.toHaveBeenCalled();
    expect(callTool).toHaveBeenLastCalledWith("mutation", "draft:markResourceSent", {
      secret: "route-test-secret", conversationId: "conv1", plan: "pdf:video-intake",
    });
    for (const privateValue of [contact.email, TOKEN, contact.id, "route-test-secret"]) {
      expect(JSON.stringify(body)).not.toContain(privateValue);
    }
  });

  it.each([
    { kind: "plan-deck", plan: "video-intake", ledger: "video-intake", say: SAY.resourceDuplicate },
    { kind: "overview", plan: undefined, ledger: "overview:how-we-build", say: SAY.overviewDuplicate },
    { kind: "card", plan: undefined, ledger: "card", say: SAY.cardDuplicate },
    { kind: "plan-pdf", plan: "video-intake", ledger: "pdf:video-intake", say: SAY.pdfDuplicate },
    { kind: "pdf", plan: "video-intake", ledger: "pdf:video-intake", say: SAY.pdfDuplicate },
  ])("skips all mail and marking for recorded $kind", async ({ kind, plan, ledger, say }) => {
    callTool.mockResolvedValueOnce({ ...contact, resourcesSent: [ledger] });
    expect(await (await POST(call({ conversation_id: "voice1", kind, plan }, siteKey("tavus")))).json())
      .toEqual({ ok: true, duplicate: true, say });
    for (const mailer of [mail, mailOverview, mailCard, mailPdf]) expect(mailer).not.toHaveBeenCalled();
    expect(callTool).toHaveBeenCalledTimes(1);
  });

  it.each([
    { kind: "plan-deck", mailer: mail, say: SAY.resourceFailed },
    { kind: "overview", mailer: mailOverview, say: SAY.overviewFailed },
    { kind: "card", mailer: mailCard, say: SAY.cardFailed },
    { kind: "plan-pdf", mailer: mailPdf, say: SAY.pdfFailed },
  ])("never marks when $kind mail rejects or throws", async ({ kind, mailer, say }) => {
    callTool.mockResolvedValue(contact);
    mailer.mockResolvedValueOnce(false).mockRejectedValueOnce(new Error("provider unavailable"));
    for (let attempt = 0; attempt < 2; attempt++) {
      expect(await (await POST(call({ conversation_id: "conv1", kind, plan: "video-intake" }, siteKey("tavus")))).json())
        .toEqual({ ok: false, reason: "mail", say });
    }
    expect(callTool.mock.calls.every(([type]) => type === "query")).toBe(true);
  });

});

describe("POST /api/tavus/tools/send-resource sms kinds", () => {
  const smsContact = { ...contact, phone: "0412 345 678", resourcesSent: [] as string[], draft: { planId: "video-intake" } };
  const consent: { phone: string; consentedAt: number; confirmedAt?: number; kinds: string[]; stopped: boolean } = {
    phone: "61412345678",
    consentedAt: Date.now(),
    confirmedAt: Date.now(),
    kinds: ["plan"],
    stopped: false,
  };
  function mockSms(overrides: { contact?: Omit<typeof smsContact, "draft"> & { draft?: { planId?: string } }; consent?: typeof consent | null; claim?: unknown; stored?: { smsOptIn?: boolean } } = {}) {
    callTool.mockImplementation(async (_kind, name) => {
      if (name === "draft:contactForResource") return overrides.contact ?? smsContact;
      if (name === "sms:consentFor") return overrides.consent !== undefined ? overrides.consent : consent;
      // D-03: the in-call sms-plan reads this booking's checkbox through
      // meetings:get; pre-change rows carry no field.
      if (name === "meetings:get") return overrides.stored !== undefined ? overrides.stored : { smsOptIn: true };
      if (name === "sms:recordInviteSms") return overrides.claim ?? { ok: true, duplicate: false };
      return { ok: true };
    });
  }

  function smsFetch() {
    const fetcher = vi.fn().mockResolvedValue(
      Response.json({ sid: "SM1", status: "queued" }, { status: 201 }),
    );
    vi.stubGlobal("fetch", fetcher);
    return fetcher;
  }

  beforeEach(() => {
    vi.stubEnv("TWILIO_ACCOUNT_SID", "ACtest");
    vi.stubEnv("TWILIO_AUTH_TOKEN", "api-pass");
    vi.stubEnv("TWILIO_FROM", "0412000000");
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("refuses a non-Australian mobile without texting", async () => {
    mockSms({ contact: { ...smsContact, phone: "+1 415 555 0123" } });
    const fetcher = smsFetch();
    const body = await (
      await POST(call({ conversation_id: "conv1", kind: "sms-plan" }, siteKey("tavus")))
    ).json();
    expect(body).toEqual({ ok: false, reason: "phone", say: SAY.smsNoPhone });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("refuses without a stored opt-in and never texts", async () => {
    mockSms({ consent: null });
    const fetcher = smsFetch();
    const body = await (
      await POST(call({ conversation_id: "conv1", kind: "sms-plan" }, siteKey("tavus")))
    ).json();
    expect(body).toEqual({ ok: false, reason: "consent", say: SAY.smsConsent });
    expect(fetcher).not.toHaveBeenCalled();
    expect(JSON.stringify(body)).not.toContain("61412345678");
  });

  it("respects STOP without texting", async () => {
    mockSms({ consent: { ...consent, stopped: true } });
    const fetcher = smsFetch();
    const body = await (
      await POST(call({ conversation_id: "conv1", kind: "sms-plan" }, siteKey("tavus")))
    ).json();
    expect(body).toEqual({ ok: false, reason: "stopped", say: SAY.smsStopped });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("holds texts during quiet hours without texting", async () => {
    mockSms();
    const fetcher = smsFetch();
    vi.setSystemTime(new Date("2026-10-09T12:00:00Z"));
    const body = await (
      await POST(call({ conversation_id: "conv1", kind: "sms-plan" }, siteKey("tavus")))
    ).json();
    expect(body).toEqual({ ok: false, reason: "quiet", say: SAY.smsQuiet });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("refuses sms-plan without this booking's opt-in and never claims", async () => {
    const planConsent = { phone: "61412345678", consentedAt: Date.now(), confirmedAt: Date.now(), kinds: ["plan"], stopped: false };
    const fetcher = smsFetch();
    // An unchecked box stores false; a pre-change row carries no field.
    for (const stored of [{ smsOptIn: false }, {}]) {
      mockSms({ consent: planConsent, stored });
      expect(await (await POST(call({ conversation_id: "conv1", kind: "sms-plan" }, siteKey("tavus")))).json()).toEqual({
        ok: false,
        reason: "consent",
        say: SAY.smsConsent,
      });
    }
    expect(fetcher).not.toHaveBeenCalled();
    expect(callTool.mock.calls.some(([, name]) => name === "sms:recordInviteSms")).toBe(false);
    expect(callTool.mock.calls.some(([, name]) => name === "draft:markResourceSent")).toBe(false);
  });

  it("texts the link once with a per-kind idempotency key, then refuses the duplicate", async () => {
    mockSms();
    const fetcher = smsFetch();
    const first = await (
      await POST(call({ conversation_id: "conv1", kind: "sms-plan" }, siteKey("tavus")))
    ).json();
    expect(first).toEqual({ ok: true, say: SAY.smsSent });
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(must(fetcher.mock.calls[0], "sms fetch call")[1].headers["idempotency-key"]).toBe("swc-sms-sms-plan-conv1");
    expect(JSON.stringify(first)).not.toContain("61412345678");
    const markedSms = callTool.mock.calls.some(([, name, args]) => {
      if (name !== "draft:markResourceSent" || !args || typeof args !== "object" || !("plan" in args)) return false;
      return args.plan === "sms:plan";
    });
    expect(markedSms).toBe(true);

    mockSms({ contact: { ...smsContact, resourcesSent: ["sms:plan"] } });
    const second = await (
      await POST(call({ conversation_id: "conv1", kind: "sms-plan" }, siteKey("tavus")))
    ).json();
    expect(second).toEqual({ ok: true, duplicate: true, say: SAY.smsDuplicate });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("answers provider failures with a speak line", async () => {
    mockSms();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ results: [{ status: "error", error: "Invalid sender" }] })));
    const body = await (
      await POST(call({ conversation_id: "conv1", kind: "sms-plan" }, siteKey("tavus")))
    ).json();
    expect(body).toEqual({ ok: false, reason: "sms", say: SAY.smsFailed });
  });

  it("texts the plan PDF link once for sms-plan, then refuses the duplicate", async () => {
    mockSms({ consent: { phone: "61412345678", consentedAt: Date.now(), confirmedAt: Date.now(), kinds: ["plan"], stopped: false } });
    const fetcher = smsFetch();
    const first = await (
      await POST(call({ conversation_id: "conv1", kind: "sms-plan" }, siteKey("tavus")))
    ).json();
    expect(first).toEqual({ ok: true, say: SAY.smsSent });
    expect(fetcher).toHaveBeenCalledTimes(1);
    const sent = new URLSearchParams(String(must(fetcher.mock.calls[0], "sms fetch call")[1].body));
    expect(sent.get("To")).toBe("+61412345678");
    expect(sent.get("Body")).toContain(`/meeting/${TOKEN}/plan.pdf`);
    expect(sent.get("Body")).not.toContain(KEY);
    expect(sent.get("Body")?.endsWith(SMS_OPTOUT_SUFFIX)).toBe(true);
    expect(JSON.stringify(first)).not.toContain("61412345678");

    mockSms({
      contact: { ...smsContact, resourcesSent: ["sms:plan"] },
      consent: { phone: "61412345678", consentedAt: Date.now(), confirmedAt: Date.now(), kinds: ["plan"], stopped: false },
    });
    const second = await (
      await POST(call({ conversation_id: "conv1", kind: "sms-plan" }, siteKey("tavus")))
    ).json();
    expect(second).toEqual({ ok: true, duplicate: true, say: SAY.smsDuplicate });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("gates sms-plan on the plan consent kind, STOP, quiet hours and budget", async () => {
    const planConsent = { phone: "61412345678", consentedAt: Date.now(), confirmedAt: Date.now(), kinds: ["plan"], stopped: false };
    const fetcher = smsFetch();
    mockSms({ consent: { ...consent, kinds: ["card"] } });
    expect(await (await POST(call({ conversation_id: "conv1", kind: "sms-plan" }, siteKey("tavus")))).json()).toEqual({
      ok: false,
      reason: "consent",
      say: SAY.smsConsent,
    });
    mockSms({ consent: { ...planConsent, stopped: true } });
    expect(await (await POST(call({ conversation_id: "conv1", kind: "sms-plan" }, siteKey("tavus")))).json()).toEqual({
      ok: false,
      reason: "stopped",
      say: SAY.smsStopped,
    });
    mockSms({ consent: planConsent });
    vi.setSystemTime(new Date("2026-10-09T12:00:00Z"));
    expect(await (await POST(call({ conversation_id: "conv1", kind: "sms-plan" }, siteKey("tavus")))).json()).toEqual({
      ok: false,
      reason: "quiet",
      say: SAY.smsQuiet,
    });
    vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
    // The per-call budget counts any sms:-prefixed entry, whatever its kind.
    mockSms({ contact: { ...smsContact, resourcesSent: ["sms:x", "sms:y"] }, consent: planConsent });
    expect(await (await POST(call({ conversation_id: "conv1", kind: "sms-plan" }, siteKey("tavus")))).json()).toEqual({
      ok: false,
      reason: "limited",
      say: SAY.smsLimit,
    });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("refuses sms-plan for a legacy row with kinds but no confirmedAt", async () => {
    const fetcher = smsFetch();
    mockSms({ consent: { ...consent, confirmedAt: undefined } });
    expect(await (await POST(call({ conversation_id: "conv1", kind: "sms-plan" }, siteKey("tavus")))).json()).toEqual({
      ok: false,
      reason: "consent",
      say: SAY.smsConsent,
    });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("refuses sms-plan over one segment and without a card link", async () => {
    const planConsent = { phone: "61412345678", consentedAt: Date.now(), confirmedAt: Date.now(), kinds: ["plan"], stopped: false };
    const fetcher = smsFetch();
    mockSms({
      contact: { ...smsContact, siteUrl: `https://example.test/${"a".repeat(120)}` },
      consent: planConsent,
    });
    expect(await (await POST(call({ conversation_id: "conv1", kind: "sms-plan" }, siteKey("tavus")))).json()).toEqual({
      ok: false,
      reason: "sms",
      say: SAY.smsFailed,
    });
    mockSms({ contact: { ...smsContact, cardToken: "" }, consent: planConsent });
    expect(await (await POST(call({ conversation_id: "conv1", kind: "sms-plan" }, siteKey("tavus")))).json()).toEqual({
      ok: false,
      reason: "sms",
      say: SAY.smsFailed,
    });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("shares the plan claim with the automatic text: confirm on send, duplicate without texting", async () => {
    const planConsent = { phone: "61412345678", consentedAt: Date.now(), confirmedAt: Date.now(), kinds: ["plan"], stopped: false };
    mockSms({ consent: planConsent });
    const fetcher = smsFetch();
    expect(await (await POST(call({ conversation_id: "conv1", kind: "sms-plan" }, siteKey("tavus")))).json()).toEqual({
      ok: true,
      say: SAY.smsSent,
    });
    expect(callTool).toHaveBeenCalledWith("mutation", "sms:confirmInviteSms", {
      secret: "route-test-secret",
      meetingId: "meet1:plan-pdf",
    });

    mockSms({ consent: planConsent, claim: { ok: true, duplicate: true } });
    expect(await (await POST(call({ conversation_id: "conv1", kind: "sms-plan" }, siteKey("tavus")))).json()).toEqual({
      ok: true,
      duplicate: true,
      say: SAY.smsDuplicate,
    });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("releases the shared plan claim when the in-call text fails", async () => {
    const planConsent = { phone: "61412345678", consentedAt: Date.now(), confirmedAt: Date.now(), kinds: ["plan"], stopped: false };
    mockSms({ consent: planConsent });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ code: 21211, message: "No route" }, { status: 400 })));
    expect(await (await POST(call({ conversation_id: "conv1", kind: "sms-plan" }, siteKey("tavus")))).json()).toEqual({
      ok: false,
      reason: "sms",
      say: SAY.smsFailed,
    });
    expect(callTool).toHaveBeenCalledWith("mutation", "sms:releaseInviteSms", {
      secret: "route-test-secret",
      meetingId: "meet1:plan-pdf",
    });
    expect(callTool.mock.calls.some(([, name]) => name === "draft:markResourceSent")).toBe(false);
  });

  it("records STOP when the provider blocks the in-call text, still answering failure", async () => {
    const planConsent = { phone: "61412345678", consentedAt: Date.now(), confirmedAt: Date.now(), kinds: ["plan"], stopped: false };
    mockSms({ consent: planConsent });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ code: 21610, message: "unsubscribed" }, { status: 400 })));
    expect(await (await POST(call({ conversation_id: "conv1", kind: "sms-plan" }, siteKey("tavus")))).json()).toEqual({
      ok: false,
      reason: "sms",
      say: SAY.smsFailed,
    });
    expect(callTool).toHaveBeenCalledWith("mutation", "sms:recordStop", {
      secret: "route-test-secret",
      phone: "61412345678",
    });
    expect(callTool.mock.calls.some(([, name]) => name === "draft:markResourceSent")).toBe(false);
  });

  it("refuses sms-plan without a stored, supported plan and never claims", async () => {
    const planConsent = { phone: "61412345678", consentedAt: Date.now(), confirmedAt: Date.now(), kinds: ["plan"], stopped: false };
    const fetcher = smsFetch();
    for (const draft of [undefined, {}, { planId: "not-a-plan" }]) {
      mockSms({ contact: { ...smsContact, draft }, consent: planConsent });
      expect(await (await POST(call({ conversation_id: "conv1", kind: "sms-plan" }, siteKey("tavus")))).json()).toEqual({
        ok: false,
        reason: "plan",
        say: SAY.smsPlanMissing,
      });
    }
    expect(SAY.smsPlanMissing).toContain("build plan");
    expect(fetcher).not.toHaveBeenCalled();
    expect(callTool.mock.calls.some(([, name]) => name === "sms:recordInviteSms")).toBe(false);
    expect(callTool.mock.calls.some(([, name]) => name === "draft:markResourceSent")).toBe(false);
  });

  it("answers the missing plan before the quiet-hours hold, so Ming learns the real blocker", async () => {
    const planConsent = { phone: "61412345678", consentedAt: Date.now(), confirmedAt: Date.now(), kinds: ["plan"], stopped: false };
    const fetcher = smsFetch();
    mockSms({ contact: { ...smsContact, draft: undefined }, consent: planConsent });
    vi.setSystemTime(new Date("2026-10-09T12:00:00Z"));
    expect(await (await POST(call({ conversation_id: "conv1", kind: "sms-plan" }, siteKey("tavus")))).json()).toEqual({
      ok: false,
      reason: "plan",
      say: SAY.smsPlanMissing,
    });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("answers a failed plan claim with the failure line, not the duplicate success", async () => {
    const planConsent = { phone: "61412345678", consentedAt: Date.now(), confirmedAt: Date.now(), kinds: ["plan"], stopped: false };
    const fetcher = smsFetch();
    mockSms({ consent: planConsent, claim: { ok: false, duplicate: false } });
    expect(await (await POST(call({ conversation_id: "conv1", kind: "sms-plan" }, siteKey("tavus")))).json()).toEqual({
      ok: false,
      reason: "sms",
      say: SAY.smsFailed,
    });
    expect(fetcher).not.toHaveBeenCalled();
    expect(callTool.mock.calls.some(([, name]) => name === "draft:markResourceSent")).toBe(false);
  });

  it("answers the removed sms-card and sms-deck kinds on the unknown-kind path", async () => {
    mockSms();
    const fetcher = smsFetch();
    for (const kind of ["sms-card", "sms-deck"]) {
      expect(await (await POST(call({ conversation_id: "conv1", kind }, siteKey("tavus")))).json()).toEqual({
        ok: false,
        reason: "kind",
        say: SAY.sendUnknown,
      });
    }
    expect(fetcher).not.toHaveBeenCalled();
    expect(callTool.mock.calls.some(([, name]) => name === "draft:markResourceSent")).toBe(false);
  });
});
