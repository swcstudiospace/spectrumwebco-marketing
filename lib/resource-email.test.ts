import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SAY } from "@/convex/lib/draft";
import { siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "@/app/api/tavus/tools/send-resource/route";
import { mailBuildPlanPdf, mailNewsletterWelcome, mailWelcome } from "./mailers";
import { BUILD_PLANS } from "./ming-plans";

const callTool = vi.mocked(convexCall);
const TOKEN = "ab".repeat(16);
const seedContact = {
  id: "canonical-meeting-1", name: "Ada Lovelace", email: "ada@example.test", phone: "0412345678",
  cardToken: TOKEN, siteUrl: "https://example.test", draft: { goal: "Ship the intake" },
};
let contact = { ...seedContact };
let ledger: string[];
let failedMark: "throw" | "false" | undefined;
let providerFailure: number | undefined;
let accepted: number;
let requests: { key: string; body: string }[];
let retained: Map<string, { body: string; at: number; id: string }>;
const RETENTION_MS = 24 * 60 * 60_000;

function toolRequest(body: Record<string, unknown>) {
  return new Request("https://example.test/api/tavus/tools/send-resource", {
    method: "POST", headers: { "content-type": "application/json", "x-site-key": siteKey("tavus") },
    body: JSON.stringify(body),
  });
}
function send(kind: string | undefined, conversationId = "conv1", extra: Record<string, unknown> = {}) {
  return POST(toolRequest({ conversation_id: conversationId, kind, plan: "video-intake", ...extra }));
}
function marks() {
  return callTool.mock.calls.filter(([, name]) => name === "draft:markResourceSent");
}
function pdfAttachment(body: string, planId = "video-intake") {
  const value: unknown = JSON.parse(body);
  if (!value || typeof value !== "object" || !("attachments" in value) || !Array.isArray(value.attachments)) {
    throw new Error("missing actual PDF attachment");
  }
  const attachment: unknown = value.attachments[0];
  if (!attachment || typeof attachment !== "object" || !("content" in attachment) || typeof attachment.content !== "string") {
    throw new Error("invalid actual PDF attachment");
  }
  expect(attachment).toMatchObject({ filename: `${planId}-build-plan.pdf` });
  return Buffer.from(attachment.content, "base64");
}

beforeEach(() => {
  contact = { ...seedContact };
  ledger = [];
  failedMark = undefined;
  providerFailure = undefined;
  accepted = 0;
  requests = [];
  retained = new Map();
  vi.stubEnv("SITE_SERVER_SECRET", "isolated-route-secret");
  vi.stubEnv("RESEND_API_KEY", "isolated-provider-key");
  vi.stubEnv("EMAIL_FROM", "Spectrum <sender@example.test>");
  vi.stubEnv("CONTACT_TO_EMAIL", "owner@example.test");
  callTool.mockReset();
  callTool.mockImplementation(async (kind, name, args) => {
    if (kind === "query" && name === "draft:contactForResource") return { ...contact, resourcesSent: [...ledger] };
    if (kind !== "mutation" || name !== "draft:markResourceSent") throw new Error("unexpected Convex boundary");
    if (failedMark === "throw") { failedMark = undefined; throw new Error("isolated ledger failure"); }
    if (failedMark === "false") { failedMark = undefined; return { ok: false, reason: "missing" }; }
    if (!args || typeof args !== "object" || !("plan" in args) || typeof args.plan !== "string") throw new Error("invalid mark");
    ledger = [...new Set([...ledger, args.plan])];
    return { ok: true };
  });
  // Simulates documented 24-hour Resend semantics; never performs provider I/O.
  vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit) => {
    const request = new Request(url, init);
    expect(request.url).toBe("https://api.resend.com/emails");
    expect(request.method).toBe("POST");
    expect(request.headers.get("Authorization")).toBe("Bearer isolated-provider-key");
    const key = request.headers.get("Idempotency-Key");
    if (!key) throw new Error("resource request must have a provider key");
    const body = await request.text();
    requests.push({ key, body });
    if (providerFailure) return Response.json({ name: "isolated_failure" }, { status: providerFailure });
    const previous = retained.get(key);
    if (previous && Date.now() - previous.at < RETENTION_MS) {
      return previous.body === body
        ? Response.json({ id: previous.id })
        : Response.json({ name: "invalid_idempotent_request" }, { status: 409 });
    }
    accepted++;
    const id = `simulated-email-${accepted}`;
    retained.set(key, { body, at: Date.now(), id });
    return Response.json({ id });
  }));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const resources = [
  { kind: "plan-deck", resource: "video-intake", success: SAY.resourceSent },
  { kind: "overview", resource: "overview:how-we-build", success: SAY.overviewSent },
  { kind: "card", resource: "card", success: SAY.cardSent },
  { kind: "plan-pdf", resource: "pdf:video-intake", success: SAY.pdfSent },
];

describe("real resource route → mailer → render → isolated HTTP transport", () => {
  it.each(Object.values(BUILD_PLANS))("renders and transports the actual guarded catalogue PDF for $id", async (plan) => {
    const response = await (await send("plan-pdf", "conv1", { plan: plan.id })).json();
    expect(response).toEqual({ ok: true, say: SAY.pdfSent });
    expect(requests).toHaveLength(1);
    expect(accepted).toBe(1);
    expect(ledger).toEqual([`pdf:${plan.id}`]);
    expect(marks()).toHaveLength(1);
    expect(requests[0].key).toMatch(/^swc-resource-[a-f0-9]{64}$/);
    const payload: unknown = JSON.parse(requests[0].body);
    expect(payload).toMatchObject({
      to: [contact.email], subject: `Your ${plan.title} chapter deck`,
      text: expect.stringContaining(plan.title),
      bcc: ["owner@example.test"],
    });
    const pdf = pdfAttachment(requests[0].body, plan.id);
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    expect(pdf.toString("latin1")).toMatch(/%%EOF\s*$/);
  });

  it.each(resources)("replays $kind after failed marking with identical full payload and no second modeled send", async ({ kind, resource, success }) => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-10-10T01:00:00Z"));
    failedMark = "throw";
    expect(await (await send(kind)).json()).toEqual({ ok: false, reason: "missing", say: SAY.missing });
    expect(ledger).toEqual([]);
    expect(accepted).toBe(1);
    vi.setSystemTime(new Date("2026-10-10T12:00:00Z"));
    const replay = await (await send(kind, "voice1")).json();
    expect(replay).toEqual({ ok: true, say: success });
    expect(requests).toHaveLength(2);
    expect(requests[1]).toEqual(requests[0]);
    expect(accepted).toBe(1);
    expect(ledger).toEqual([resource]);
    expect(marks()).toHaveLength(2);
    expect(requests[0].key).toMatch(/^swc-resource-[a-f0-9]{64}$/);
    expect(requests[0].key.length).toBeLessThanOrEqual(256);
    for (const privateValue of [contact.email, contact.name, contact.phone, TOKEN, contact.id, "isolated-route-secret"]) {
      expect(requests[0].key).not.toContain(privateValue);
      expect(JSON.stringify(replay)).not.toContain(privateValue);
    }
    const payload: unknown = JSON.parse(requests[0].body);
    expect(payload).toMatchObject({
      from: "Spectrum <sender@example.test>", to: [contact.email], reply_to: "owner@example.test",
      subject: expect.any(String), html: expect.stringContaining(`/meeting/${TOKEN}`),
      text: expect.stringContaining("draft"),
    });
    expect(requests[0].body).not.toContain(requests[0].key);
    expect(requests[0].body).not.toContain("idempotencyKey");
    if (kind === "plan-pdf") {
      expect(payload).toMatchObject({ bcc: ["owner@example.test"] });
      const pdf = pdfAttachment(requests[0].body);
      expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
      expect(pdf.toString("latin1")).toMatch(/%%EOF\s*$/);
      expect(pdfAttachment(requests[1].body)).toEqual(pdf);
    } else {
      expect(payload).not.toHaveProperty("bcc");
    }
    expect(await (await send(kind)).json()).toMatchObject({ ok: true, duplicate: true });
    expect(requests).toHaveLength(2);
    expect(marks()).toHaveLength(2);
  });

  it.each(resources)("overlapping $kind calls reuse the key and complete one ledger identity", async ({ kind, resource }) => {
    const results = await Promise.all([send(kind), send(kind, "voice1")]);
    for (const result of results) expect(await result.json()).toMatchObject({ ok: true });
    expect(requests).toHaveLength(2);
    expect(requests[0]).toEqual(requests[1]);
    expect(accepted).toBe(1);
    expect(ledger).toEqual([resource]);
  });

  it("canonicalizes missing/template chapter kinds and the pdf alias without combining distinct resources or meetings", async () => {
    for (const kind of [undefined, "{kind}", "plan-deck"]) {
      ledger = [];
      await send(kind);
    }
    expect(requests[0]).toEqual(requests[1]);
    expect(requests[0]).toEqual(requests[2]);
    for (const kind of ["plan-pdf", "pdf"]) {
      ledger = [];
      await send(kind, "voice1");
    }
    expect(requests[3]).toEqual(requests[4]);
    expect(requests[0].key).not.toBe(requests[3].key);
    for (const kind of ["overview", "card"]) { ledger = []; await send(kind); }
    expect(new Set([requests[0].key, requests[3].key, requests[5].key, requests[6].key]).size).toBe(4);
    ledger = [];
    contact = { ...contact, id: "canonical-meeting-2" };
    await send("plan-deck", "conv2", { idempotencyKey: "caller-selected-key" });
    expect(requests[7].key).not.toBe(requests[0].key);
    expect(requests[7].key).not.toBe("caller-selected-key");
    expect(requests[7].body).toBe(requests[0].body);
    ledger = [];
    await send("plan-deck", "conv2", { plan: "convex-and-supabase" });
    expect(requests[8].key).not.toBe(requests[7].key);
  });

  it("keeps a returned false ledger mark incomplete and safely repairs it on explicit replay", async () => {
    failedMark = "false";
    expect(await (await send("card")).json()).toMatchObject({ ok: false, reason: "missing" });
    expect(ledger).toEqual([]);
    expect(await (await send("card", "voice1")).json()).toEqual({ ok: true, say: SAY.cardSent });
    expect(requests[0]).toEqual(requests[1]);
    expect(accepted).toBe(1);
    expect(ledger).toEqual(["card"]);
  });

  it("does not change identity or mark success when an edited real PDF conflicts with an accepted payload", async () => {
    failedMark = "false";
    await send("plan-pdf");
    const original = pdfAttachment(requests[0].body);
    contact = { ...contact, draft: { goal: "Replace the intake form" } };
    expect(await (await send("pdf", "voice1")).json()).toEqual({ ok: false, reason: "mail", say: SAY.pdfFailed });
    expect(requests[1].key).toBe(requests[0].key);
    expect(requests[1].body).not.toBe(requests[0].body);
    expect(pdfAttachment(requests[1].body)).not.toEqual(original);
    expect(accepted).toBe(1);
    expect(marks()).toHaveLength(1);
    expect(ledger).toEqual([]);
  });

  it.each([400, 409, 429, 500, 503])("does not mark or retry an HTTP %i provider failure", async (status) => {
    providerFailure = status;
    expect(await (await send("overview")).json()).toEqual({ ok: false, reason: "mail", say: SAY.overviewFailed });
    expect(marks()).toHaveLength(0);
    expect(ledger).toEqual([]);
    expect(requests).toHaveLength(1);
    expect(accepted).toBe(0);
  });

  it("does not derive a fresh key from changed contact PII or card tokens after an incomplete mark", async () => {
    failedMark = "false";
    await send("card");
    contact = {
      ...contact, name: "Grace Hopper", email: "grace@example.test", phone: "0499999999", cardToken: "cd".repeat(16),
    };
    expect(await (await send("card", "voice1")).json()).toEqual({ ok: false, reason: "mail", say: SAY.cardFailed });
    expect(requests[1].key).toBe(requests[0].key);
    expect(requests[1].body).not.toBe(requests[0].body);
    expect(accepted).toBe(1);
    expect(ledger).toEqual([]);
    expect(marks()).toHaveLength(1);
    for (const privateValue of [contact.email, contact.name, contact.phone, contact.cardToken]) {
      expect(requests[1].key).not.toContain(privateValue);
    }
  });

  it("refuses a matching in-progress request without marking, then permits an explicit completed replay", async () => {
    let release!: () => void;
    let entered!: () => void;
    const held = new Promise<void>((resolve) => { release = resolve; });
    const reachedProvider = new Promise<void>((resolve) => { entered = resolve; });
    const baseFetch = fetch;
    let busy = false;
    const attempts: { key: string | null; body: string }[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit) => {
      const request = new Request(url, init);
      attempts.push({ key: request.headers.get("Idempotency-Key"), body: await request.text() });
      if (busy) return Response.json({ name: "concurrent_idempotent_requests" }, { status: 409 });
      busy = true;
      entered();
      await held;
      const result = await baseFetch(url, init);
      busy = false;
      return result;
    }));
    const first = send("overview");
    await reachedProvider;
    expect(await (await send("overview", "voice1")).json()).toEqual({ ok: false, reason: "mail", say: SAY.overviewFailed });
    expect(marks()).toHaveLength(0);
    expect(ledger).toEqual([]);
    expect(attempts).toHaveLength(2);
    expect(attempts[1]).toEqual(attempts[0]);
    release();
    expect(await (await first).json()).toEqual({ ok: true, say: SAY.overviewSent });
    expect(ledger).toEqual(["overview:how-we-build"]);
    ledger = []; // Simulate lost ledger state while provider acceptance remains retained.
    expect(await (await send("overview", "voice1")).json()).toEqual({ ok: true, say: SAY.overviewSent });
    expect(accepted).toBe(1);
    expect(requests[1]).toEqual(requests[0]);
    expect(attempts[2]).toEqual(attempts[0]);
  });

  it("refuses missing mail configuration, thrown transport, blocked draft, and unknown PDF plan without marking", async () => {
    const blockedFetch = vi.fn(async () => { throw new Error("outbound denied"); });
    vi.stubGlobal("fetch", blockedFetch);
    vi.stubEnv("RESEND_API_KEY", "");
    expect(await (await send("card")).json()).toMatchObject({ ok: false, reason: "mail" });
    expect(blockedFetch).not.toHaveBeenCalled();
    vi.stubEnv("RESEND_API_KEY", "isolated-provider-key");
    expect(await (await send("card")).json()).toMatchObject({ ok: false, reason: "mail" });
    expect(blockedFetch).toHaveBeenCalledTimes(1);
    blockedFetch.mockClear();
    contact = { ...contact, draft: { goal: "The price is $100" } };
    expect(await (await send("plan-pdf")).json()).toEqual({ ok: false, reason: "mail", say: SAY.pdfFailed });
    expect(await mailBuildPlanPdf({ name: contact.name, email: contact.email, planId: "unknown-plan", deckUrl: "https://example.test/deck", idempotencyKey: "same-key" })).toBe(false);
    expect(blockedFetch).not.toHaveBeenCalled();
    expect(marks()).toHaveLength(0);
  });

  it("models only bounded retention: a missing ledger after 24 hours can result in a fresh send", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-10-10T01:00:00Z"));
    failedMark = "false";
    await send("card");
    vi.setSystemTime(new Date("2026-10-11T01:00:01Z"));
    expect(await (await send("card")).json()).toEqual({ ok: true, say: SAY.cardSent });
    expect(requests[0]).toEqual(requests[1]);
    expect(accepted).toBe(2);
  });

  it("preserves ordinary welcome and newsletter HTTP/MIME semantics without resource keys", async () => {
    const ordinary: Request[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit) => {
      ordinary.push(new Request(url, init));
      return Response.json({ id: "ordinary-email" });
    }));
    expect(await mailWelcome(contact.email, contact.name)).toBe(true);
    expect(await mailNewsletterWelcome(contact.email, "https://example.test/unsubscribe")).toBe(true);
    for (const request of ordinary) expect(request.headers.has("Idempotency-Key")).toBe(false);
    expect(await ordinary[1].json()).toMatchObject({ headers: {
      "List-Unsubscribe": "<https://example.test/unsubscribe>", "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    } });
    expect(marks()).toHaveLength(0);
  });
});
