import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  mailBuildPlanPdf,
  mailCardLink,
  mailMeetingRecap,
  mailResource,
  mailResourceOverview,
} from "./mailers";
import { must } from "./must";

const bodies: string[] = [];
const keys: (string | null)[] = [];

beforeEach(() => {
  bodies.length = 0;
  keys.length = 0;
  vi.stubEnv("RESEND_API_KEY", "isolated-test-key");
  vi.stubEnv("EMAIL_FROM", "Spectrum <sender@example.test>");
  vi.stubEnv("CONTACT_TO_EMAIL", "owner@example.test");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      const request = new Request(url, init);
      expect(request.url).toBe("https://api.resend.com/emails");
      keys.push(request.headers.get("Idempotency-Key"));
      bodies.push(await request.text());
      return Response.json({ id: `isolated-email-${bodies.length}` });
    }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const planPdfVisitor = {
  name: "Ada Lovelace",
  email: "ada@example.test",
  planId: "video-intake",
  deckUrl: "https://example.test/deck",
  idempotencyKey: "plan-pdf-key",
};

function parsed(index: number): Record<string, unknown> {
  return JSON.parse(must(bodies[index], "request body")) as Record<string, unknown>;
}

describe("mailBuildPlanPdf bcc matrix (isolated provider, no real mail)", () => {
  it("blind-copies the owner on the plan-pdf send with attachment and key unchanged", async () => {
    expect(await mailBuildPlanPdf({ ...planPdfVisitor })).toBe(true);
    expect(bodies).toHaveLength(1);
    expect(keys[0]).toBe("plan-pdf-key");
    const body = parsed(0);
    expect(body.bcc).toEqual(["owner@example.test"]);
    expect(body.to).toEqual(["ada@example.test"]);
    const attachments = body.attachments as { filename: string; content: string }[];
    expect(attachments).toHaveLength(1);
    expect(must(attachments[0], "attachment").filename).toBe("video-intake-build-plan.pdf");
    const pdf = Buffer.from(must(attachments[0], "attachment").content, "base64");
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
  });

  it("carries no bcc on deck, overview, card-link and recap sends", async () => {
    expect(
      await mailResource({
        name: "Ada Lovelace",
        email: "ada@example.test",
        planId: "video-intake",
        deckUrl: "https://example.test/deck",
        idempotencyKey: "deck-key",
      }),
    ).toBe(true);
    expect(
      await mailResourceOverview({
        name: "Ada Lovelace",
        email: "ada@example.test",
        deckUrl: "https://example.test/deck",
        idempotencyKey: "overview-key",
      }),
    ).toBe(true);
    expect(
      await mailCardLink({
        name: "Ada Lovelace",
        email: "ada@example.test",
        cardUrl: "https://example.test/meeting/token",
        idempotencyKey: "card-key",
      }),
    ).toBe(true);
    expect(
      await mailMeetingRecap({
        name: "Ada Lovelace",
        email: "ada@example.test",
        topic: "Intro call",
        when: "2026-10-11",
        transcript: [],
      }),
    ).toBe(true);
    expect(bodies).toHaveLength(4);
    expect(keys).toEqual(["deck-key", "overview-key", "card-key", null]);
    for (const body of bodies.map((_, i) => parsed(i))) {
      expect("bcc" in body).toBe(false);
    }
  });

  it("skips bcc when the recipient equals the owner address case-insensitively", async () => {
    vi.stubEnv("CONTACT_TO_EMAIL", "ADA@EXAMPLE.TEST");
    expect(await mailBuildPlanPdf({ ...planPdfVisitor, idempotencyKey: "owner-self-key" })).toBe(true);
    expect(bodies).toHaveLength(1);
    expect(keys[0]).toBe("owner-self-key");
    const body = parsed(0);
    expect("bcc" in body).toBe(false);
    expect(body.to).toEqual(["ada@example.test"]);
    const attachments = body.attachments as { filename: string; content: string }[];
    expect(must(attachments[0], "attachment").filename).toBe("video-intake-build-plan.pdf");
  });

  it("falls back to the site owner address when no owner address is configured", async () => {
    vi.stubEnv("CONTACT_TO_EMAIL", "");
    expect(await mailBuildPlanPdf({ ...planPdfVisitor, idempotencyKey: "no-owner-key" })).toBe(true);
    expect(bodies).toHaveLength(1);
    const body = parsed(0);
    expect(body.bcc).toEqual(["ove@spectrumweb.co"]);
    expect(body.to).toEqual(["ada@example.test"]);
  });

  it("trims whitespace before the owner-equals-recipient check and falls back to the site owner for a whitespace-only owner, never bccing a blank address", async () => {
    vi.stubEnv("CONTACT_TO_EMAIL", "  ADA@EXAMPLE.TEST  ");
    expect(await mailBuildPlanPdf({ ...planPdfVisitor, idempotencyKey: "padded-self-key" })).toBe(true);
    expect(bodies).toHaveLength(1);
    expect("bcc" in parsed(0)).toBe(false);
    bodies.length = 0;
    keys.length = 0;
    vi.stubEnv("CONTACT_TO_EMAIL", "   ");
    expect(await mailBuildPlanPdf({ ...planPdfVisitor, idempotencyKey: "blank-owner-key" })).toBe(true);
    expect(bodies).toHaveLength(1);
    expect(parsed(0).bcc).toEqual(["ove@spectrumweb.co"]);
    expect(parsed(0).to).toEqual(["ada@example.test"]);
  });
});
