import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { mailBuildPlanPdf } from "@/lib/mailers";
import { convexCall } from "@/lib/convex/server";
import { must } from "@/lib/must";
import { GET } from "./route";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
const call = vi.mocked(convexCall);
const TOKEN = "ab".repeat(16);

function request(token: string) {
  return new Request(`https://www.spectrumweb.co/meeting/${token}/plan.pdf`);
}

function get(token: string) {
  return GET(request(token), { params: Promise.resolve({ token }) });
}

const card = {
  name: "Ada Lovelace",
  planId: "video-intake",
  draft: { planId: "video-intake", goal: "Shape the intake flow", constraints: "One shared calendar" },
  siteUrl: "https://example.test",
};

describe("GET /meeting/[token]/plan.pdf", () => {
  it("serves the scene PDF with privacy headers for a valid token", async () => {
    call.mockReset();
    call.mockResolvedValue(card);
    const res = await get(TOKEN);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/pdf");
    expect(res.headers.get("content-disposition")).toContain('inline; filename="video-intake-build-plan.pdf"');
    expect(res.headers.get("x-robots-tag")).toBe("noindex");
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect((await res.arrayBuffer().then((buf) => Buffer.from(buf))).subarray(0, 5).toString()).toBe("%PDF-");
    expect(call).toHaveBeenCalledWith("query", "meetings:buildPlanForToken", { token: TOKEN });
  });

  it("404s a malformed token without calling Convex", async () => {
    call.mockReset();
    const res = await get("not-a-token");
    expect(res.status).toBe(404);
    expect(call).not.toHaveBeenCalled();
  });

  it("404s an unknown token", async () => {
    call.mockReset();
    call.mockResolvedValue(null);
    expect((await get(TOKEN)).status).toBe(404);
  });

  it("404s a draft without a plan", async () => {
    call.mockReset();
    call.mockResolvedValue({ ...card, planId: undefined, draft: { goal: "Shape the intake flow" } });
    expect((await get(TOKEN)).status).toBe(404);
  });

  it("serves a draft stored under a pre-rename plan id", async () => {
    call.mockReset();
    call.mockResolvedValue({ ...card, planId: "agent-swarm", draft: { ...card.draft, planId: "agent-swarm" } });
    const res = await get(TOKEN);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-disposition")).toContain('filename="swarm-build-plan.pdf"');
  });

  it("404s blocked draft content without leaking bytes", async () => {
    call.mockReset();
    call.mockResolvedValue({ ...card, draft: { ...card.draft, goal: "The price is $40" } });
    const res = await get(TOKEN);
    expect(res.status).toBe(404);
    expect(res.headers.get("content-type")).not.toContain("application/pdf");
  });

  it("answers a Convex outage with a logged, uncached 503, never 404", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    call.mockReset();
    call.mockRejectedValue(new Error("connect ECONNREFUSED"));
    const res = await get(TOKEN);
    expect(res.status).toBe(503);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(log).toHaveBeenCalledWith("plan pdf lookup failed", { hop: "convex", reason: "Error" });
    log.mockRestore();
  });

  it("serves bytes equal to the emailed PDF for the same draft", async () => {
    call.mockReset();
    call.mockResolvedValue(card);
    let sent: Record<string, unknown> = {};
    vi.stubEnv("RESEND_API_KEY", "isolated-test-key");
    vi.stubEnv("EMAIL_FROM", "Spectrum <sender@example.test>");
    vi.stubEnv("CONTACT_TO_EMAIL", "owner@example.test");
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init: RequestInit) => {
        sent = JSON.parse(await new Request(url, init).text()) as Record<string, unknown>;
        return Response.json({ id: "isolated-email-parity" });
      }),
    );
    const cardUrl = `https://example.test/meeting/${TOKEN}`;
    expect(
      await mailBuildPlanPdf({
        name: card.name,
        email: "ada@example.test",
        planId: "video-intake",
        deckUrl: "https://example.test/ming/presentations/video-intake.pdf",
        draft: card.draft,
        cardUrl,
        idempotencyKey: "plan-pdf-parity-key",
      }),
    ).toBe(true);
    const attachments = sent.attachments as { filename: string; content: string }[];
    const emailed = Buffer.from(must(attachments[0], "mail attachment").content, "base64");
    const served = Buffer.from(await (await get(TOKEN)).arrayBuffer());
    expect(served.equals(emailed)).toBe(true);
  });
});
