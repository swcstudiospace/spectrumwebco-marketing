import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  insert: vi.fn(),
  eq: vi.fn(),
  update: vi.fn(),
  mailRepoAccess: vi.fn<(email: string | undefined, github: string, note?: string) => Promise<unknown>>(),
  recordIntake: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  serverSupabase: async () => ({
    auth: { getUser: mocks.getUser },
    from: () => ({ insert: mocks.insert, update: mocks.update }),
  }),
}));
vi.mock("@/lib/mailers", () => ({ mailRepoAccess: mocks.mailRepoAccess }));
vi.mock("@/lib/convex/server", () => ({ recordIntake: mocks.recordIntake }));

import { account } from "@/lib/content";
import { POST } from "./route";

const USER = { id: "5f1d2c3b-0a9e-4b8f-9c7d-1e2f3a4b5c6d", email: "priya@harbourlogistics.com.au" };
const GITHUB = "priya-shah";
const NOTE = "Need access to the design system repo.";

// The limiter is module-scoped and survives across tests, so each test gets its own client address.
let client = 0;
const address = () => `198.51.100.${++client}`;

function post(body: unknown, ip: string) {
  return POST(
    new Request("https://www.spectrumweb.co/api/account/repo-access", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": ip },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

describe("POST /api/account/repo-access", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getUser.mockResolvedValue({ data: { user: USER }, error: null });
    mocks.insert.mockResolvedValue({ error: null });
    mocks.eq.mockResolvedValue({ error: null });
    mocks.update.mockReturnValue({ eq: mocks.eq });
    mocks.mailRepoAccess.mockResolvedValue(true);
  });

  it("stores the request and mails the owner once for a signed-in request, and answers the success body", async () => {
    const res = await post({ github: GITHUB, note: NOTE }, address());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, message: account.repos.sent, redirect: "/account#repos" });
    expect(mocks.insert).toHaveBeenCalledTimes(1);
    expect(mocks.insert).toHaveBeenCalledWith({ user_id: USER.id, github_username: GITHUB, note: NOTE });
    expect(mocks.mailRepoAccess).toHaveBeenCalledTimes(1);
    expect(mocks.mailRepoAccess).toHaveBeenCalledWith(USER.email, GITHUB, NOTE);
  });

  it("answers 429 with the failed copy on the eleventh valid request from one client, and writes nothing more; another client still succeeds", async () => {
    const ip = address();
    const statuses: number[] = [];
    for (let i = 0; i < 10; i += 1) statuses.push((await post({ github: GITHUB }, ip)).status);
    expect(statuses).toEqual(Array(10).fill(200));

    const refused = await post({ github: GITHUB }, ip);
    expect(refused.status).toBe(429);
    const refusedText = await refused.text();
    expect(JSON.parse(refusedText)).toEqual({ ok: false, message: account.repos.failed });
    expect(refusedText).not.toContain(USER.email);

    expect(mocks.insert).toHaveBeenCalledTimes(10);
    expect(mocks.mailRepoAccess).toHaveBeenCalledTimes(10);
    // Another client is unaffected by the first one's quota.
    expect((await post({ github: GITHUB }, address())).status).toBe(200);
    expect(mocks.insert).toHaveBeenCalledTimes(11);
  });

  it("answers 422 for a GitHub name that fails validation and 400 for an unreadable body, without using the quota", async () => {
    const ip = address();
    for (let i = 0; i < 10; i += 1) {
      const res = await post({ github: "-not-a-valid-name-" }, ip);
      expect(res.status).toBe(422);
      expect(await res.json()).toEqual({ ok: false, message: account.repos.failed });
    }
    const malformed = await post("{not json", ip);
    expect(malformed.status).toBe(400);
    expect(await malformed.json()).toEqual({ ok: false, message: account.repos.failed });
    expect(mocks.insert).not.toHaveBeenCalled();
    expect(mocks.mailRepoAccess).not.toHaveBeenCalled();

    const statuses: number[] = [];
    for (let i = 0; i < 10; i += 1) statuses.push((await post({ github: GITHUB }, ip)).status);
    expect(statuses).toEqual(Array(10).fill(200));
    expect(mocks.insert).toHaveBeenCalledTimes(10);
  });

  it("answers 401 without a signed-in user, writes nothing, and does not use the quota", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null }, error: null });
    const ip = address();
    for (let i = 0; i < 10; i += 1) {
      const res = await post({ github: GITHUB }, ip);
      expect(res.status).toBe(401);
      expect(await res.json()).toEqual({ ok: false, message: "Sign in first." });
    }
    expect(mocks.insert).not.toHaveBeenCalled();
    expect(mocks.mailRepoAccess).not.toHaveBeenCalled();

    mocks.getUser.mockResolvedValue({ data: { user: USER }, error: null });
    const statuses: number[] = [];
    for (let i = 0; i < 10; i += 1) statuses.push((await post({ github: GITHUB }, ip)).status);
    expect(statuses).toEqual(Array(10).fill(200));
    expect((await post({ github: GITHUB }, ip)).status).toBe(429);
  });
});
