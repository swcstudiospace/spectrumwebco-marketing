import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { GET } from "./route";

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

  it("404s blocked draft content without leaking bytes", async () => {
    call.mockReset();
    call.mockResolvedValue({ ...card, draft: { ...card.draft, goal: "The price is $40" } });
    const res = await get(TOKEN);
    expect(res.status).toBe(404);
    expect(res.headers.get("content-type")).not.toContain("application/pdf");
  });
});
