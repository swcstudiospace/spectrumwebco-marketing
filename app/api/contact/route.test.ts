import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
  mailContact: vi.fn<(props: { email: string }) => Promise<boolean>>(),
  recordIntake: vi.fn(),
}));

vi.mock("@/lib/supabase/rpc", () => ({ dbReady: () => true, rpc: mocks.rpc }));
vi.mock("@/lib/mailers", () => ({ mailContact: mocks.mailContact }));
vi.mock("@/lib/convex/server", () => ({ recordIntake: mocks.recordIntake }));

import { POST } from "./route";

const VALID = {
  name: "Priya Shah",
  email: "priya@harbourlogistics.com.au",
  need: "other",
  message: "We would like a quote for a rebuild.",
};

// The limiter is module-scoped and survives across tests, so each test gets its own client address.
let client = 0;
const address = () => `198.51.100.${++client}`;

function post(body: unknown, ip: string) {
  return POST(
    new Request("https://www.spectrumweb.co/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": ip },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

describe("POST /api/contact", () => {
  beforeEach(() => {
    vi.stubEnv("CONTACT_WEBHOOK_URL", "");
    vi.clearAllMocks();
    mocks.rpc.mockResolvedValue(undefined);
    mocks.mailContact.mockResolvedValue(true);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("stores and mails a valid request once and answers ok", async () => {
    const res = await post(VALID, address());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(mocks.rpc).toHaveBeenCalledTimes(1);
    expect(mocks.rpc).toHaveBeenCalledWith("site_contact_create", expect.anything());
    expect(mocks.mailContact).toHaveBeenCalledTimes(1);
    expect(mocks.mailContact).toHaveBeenCalledWith(expect.objectContaining({ email: VALID.email }));
  });

  it("answers 429 with a fixed body after 5 valid requests from one client, and sends nothing more", async () => {
    const ip = address();
    const statuses: number[] = [];
    for (let i = 0; i < 5; i += 1) statuses.push((await post(VALID, ip)).status);
    expect(statuses).toEqual([200, 200, 200, 200, 200]);

    const refused = await post(VALID, ip);
    expect(refused.status).toBe(429);
    const refusedText = await refused.text();
    expect(JSON.parse(refusedText)).toEqual({ ok: false, error: "rate_limited" });
    expect(refusedText).not.toContain(VALID.email);

    expect(mocks.rpc).toHaveBeenCalledTimes(5);
    expect(mocks.mailContact).toHaveBeenCalledTimes(5);
    // Another client is unaffected by the first one's quota.
    expect((await post(VALID, address())).status).toBe(200);
  });

  it("does not count invalid bodies against the quota, and keeps their current errors", async () => {
    const ip = address();
    for (let i = 0; i < 10; i += 1) {
      const res = await post({ ...VALID, email: "not-an-address" }, ip);
      expect(res.status).toBe(422);
      expect(await res.json()).toEqual({ ok: false, error: "invalid_fields" });
    }
    const malformed = await post("{not json", ip);
    expect(malformed.status).toBe(400);
    expect(await malformed.json()).toEqual({ ok: false, error: "invalid_body" });
    expect(mocks.mailContact).not.toHaveBeenCalled();

    const statuses: number[] = [];
    for (let i = 0; i < 6; i += 1) statuses.push((await post(VALID, ip)).status);
    expect(statuses).toEqual([200, 200, 200, 200, 200, 429]);
    expect(mocks.mailContact).toHaveBeenCalledTimes(5);
  });

  it("answers the honeypot with ok and neither stores nor mails", async () => {
    const res = await post({ ...VALID, company: "Acme" }, address());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailContact).not.toHaveBeenCalled();
  });
});
