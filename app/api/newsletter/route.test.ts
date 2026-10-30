import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
  mailNewsletterConfirm: vi.fn<(to: string, confirmUrl: string) => Promise<boolean>>(),
  recordIntake: vi.fn(),
}));

vi.mock("@/lib/supabase/rpc", () => ({ dbReady: () => true, rpc: mocks.rpc }));
vi.mock("@/lib/email", () => ({ emailReady: () => true }));
vi.mock("@/lib/mailers", () => ({ mailNewsletterConfirm: mocks.mailNewsletterConfirm }));
vi.mock("@/lib/convex/server", () => ({ recordIntake: mocks.recordIntake }));

import { newsletterPage } from "@/lib/content";
import { POST } from "./route";

const EMAIL = "priya@harbourlogistics.com.au";

// The limiter is module-scoped and survives across tests, so each test gets its own client address.
let client = 0;
const address = () => `198.51.100.${++client}`;

function post(body: unknown, ip: string) {
  return POST(
    new Request("https://www.spectrumweb.co/api/newsletter", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": ip },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

describe("POST /api/newsletter", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.rpc.mockResolvedValue({ status: "pending", token: "3f1c2a9e-8d4b-4c7a-9e2f-1b6d5a7c8e90" });
    mocks.mailNewsletterConfirm.mockResolvedValue(true);
  });

  it("subscribes and sends the confirmation mail once for a valid address", async () => {
    const res = await post({ email: EMAIL }, address());
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, status: "pending" });
    expect(mocks.rpc).toHaveBeenCalledTimes(1);
    expect(mocks.rpc).toHaveBeenCalledWith("site_subscribe", expect.objectContaining({ p_email: EMAIL }));
    expect(mocks.mailNewsletterConfirm).toHaveBeenCalledTimes(1);
    expect(mocks.mailNewsletterConfirm).toHaveBeenCalledWith(EMAIL, expect.stringContaining("/newsletter/confirm?token="));
  });

  it("answers 429 with a fixed body after 5 valid requests from one client, and sends nothing more", async () => {
    const ip = address();
    const statuses: number[] = [];
    for (let i = 0; i < 5; i += 1) statuses.push((await post({ email: EMAIL }, ip)).status);
    expect(statuses).toEqual([200, 200, 200, 200, 200]);

    const refused = await post({ email: EMAIL }, ip);
    expect(refused.status).toBe(429);
    const refusedText = await refused.text();
    expect(JSON.parse(refusedText)).toEqual({ ok: false, message: newsletterPage.states.failed });
    expect(refusedText).not.toContain(EMAIL);

    expect(mocks.rpc).toHaveBeenCalledTimes(5);
    expect(mocks.mailNewsletterConfirm).toHaveBeenCalledTimes(5);
    // Another client is unaffected by the first one's quota.
    expect((await post({ email: EMAIL }, address())).status).toBe(200);
  });

  it("does not count invalid bodies against the quota, and keeps their current errors", async () => {
    const ip = address();
    for (let i = 0; i < 10; i += 1) {
      const res = await post({ email: "not-an-address" }, ip);
      expect(res.status).toBe(422);
      expect(await res.json()).toEqual({ ok: false, message: newsletterPage.states.failed });
    }
    const malformed = await post("{not json", ip);
    expect(malformed.status).toBe(400);
    expect(await malformed.json()).toEqual({ ok: false, message: newsletterPage.states.failed });
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailNewsletterConfirm).not.toHaveBeenCalled();

    const statuses: number[] = [];
    for (let i = 0; i < 6; i += 1) statuses.push((await post({ email: EMAIL }, ip)).status);
    expect(statuses).toEqual([200, 200, 200, 200, 200, 429]);
    expect(mocks.mailNewsletterConfirm).toHaveBeenCalledTimes(5);
  });

  it("answers the honeypot with ok and neither subscribes nor mails", async () => {
    const res = await post({ email: EMAIL, company: "Acme" }, address());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, message: newsletterPage.states.pending });
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailNewsletterConfirm).not.toHaveBeenCalled();
  });
});
