import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  from: vi.fn(),
  insert: vi.fn(),
  eq: vi.fn(),
  update: vi.fn(),
  mailRepoAccess: vi.fn<(email: string | undefined, github: string, note?: string) => Promise<boolean[]>>(),
  recordIntake: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  serverSupabase: async () => ({
    auth: { getUser: mocks.getUser },
    from: mocks.from,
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

const BODY_LIMIT = 65536;

function boundedJson(size: number) {
  const prefix = `{"github":"${GITHUB}","padding":"`;
  return `${prefix}${"x".repeat(size - prefix.length - 2)}"}`;
}

function streamedRequest(body: string, ip: string, declaredLength?: string) {
  const bytes = new TextEncoder().encode(body);
  const cancel = vi.fn();
  let offset = 0;
  const stream = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (offset === bytes.length) return controller.close();
      const end = Math.min(offset + 4096, bytes.length);
      controller.enqueue(bytes.subarray(offset, end));
      offset = end;
    },
    cancel,
  }, { highWaterMark: 0 });
  const headers = new Headers({ "content-type": "application/json", "x-forwarded-for": ip });
  if (declaredLength !== undefined) headers.set("content-length", declaredLength);
  return {
    request: new Request("https://www.spectrumweb.co/api/account/repo-access", {
      method: "POST", headers, body: stream, duplex: "half",
    } as RequestInit),
    cancel,
  };
}

function expectNoRepoWork() {
  expect(mocks.from).not.toHaveBeenCalled();
  expect(mocks.insert).not.toHaveBeenCalled();
  expect(mocks.update).not.toHaveBeenCalled();
  expect(mocks.mailRepoAccess).not.toHaveBeenCalled();
  expect(mocks.recordIntake).not.toHaveBeenCalled();
}

describe("POST /api/account/repo-access", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getUser.mockResolvedValue({ data: { user: USER }, error: null });
    mocks.insert.mockResolvedValue({ error: null });
    mocks.from.mockReturnValue({ insert: mocks.insert, update: mocks.update });
    mocks.eq.mockResolvedValue({ error: null });
    mocks.update.mockReturnValue({ eq: mocks.eq });
    mocks.mailRepoAccess.mockResolvedValue([true, true]);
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

  it("logs the owner-mail hop and answers a failure instead of sent when the owner mail is not delivered", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.mailRepoAccess.mockResolvedValue([false, true]);
    const res = await post({ github: GITHUB, note: NOTE }, address());
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ ok: false, message: account.repos.failed });
    expect(error).toHaveBeenCalledExactlyOnceWith("repo access owner notification failed", { hop: "repo-access-owner-mail" });
    expect(mocks.insert).toHaveBeenCalledTimes(1);
    error.mockRestore();
  });

  it("still answers sent when only the member's receipt fails", async () => {
    mocks.mailRepoAccess.mockResolvedValue([true, false]);
    const res = await post({ github: GITHUB }, address());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, message: account.repos.sent, redirect: "/account#repos" });
  });

  it.each([
    [{ "sec-fetch-site": "cross-site" }],
    [{ origin: "https://attacker.example" }],
  ])("refuses a cross-site POST %j with 403 before auth, body or storage", async (headers) => {
    const res = await POST(new Request("https://www.spectrumweb.co/api/account/repo-access", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": address(), ...headers },
      body: JSON.stringify({ github: GITHUB }),
    }));
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ ok: false, message: "Cross-site request refused." });
    expect(mocks.getUser).not.toHaveBeenCalled();
    expectNoRepoWork();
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

  it("AC-1 refuses an unauthenticated poisonous stream before reading any bytes", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null }, error: null });
    const pull = vi.fn(() => { throw new Error("must not read unauthenticated body"); });
    const request = new Request("https://www.spectrumweb.co/api/account/repo-access", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: new ReadableStream({ pull }, { highWaterMark: 0 }),
      duplex: "half",
    } as RequestInit);
    const response = await POST(request);
    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({ ok: false });
    expect(pull).not.toHaveBeenCalled();
    expect(request.bodyUsed).toBe(false);
    expectNoRepoWork();
  });

  it.each(["{bad json", "null", "[]", '"name"', "42", "true"])(
    "AC-1 rejects malformed or non-record JSON %s without repo/profile/mail/intake work",
    async (body) => {
      const response = await post(body, address());
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({ ok: false, message: account.repos.failed });
      expectNoRepoWork();
    },
  );

  it("AC-1 accepts exactly 64 KiB of streamed JSON and stores only the validated member fields", async () => {
    const { request } = streamedRequest(boundedJson(BODY_LIMIT), address());
    const response = await POST(request);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, message: account.repos.sent, redirect: "/account#repos" });
    expect(mocks.insert).toHaveBeenCalledExactlyOnceWith({ user_id: USER.id, github_username: GITHUB, note: null });
    expect(mocks.update).toHaveBeenCalledExactlyOnceWith({ github_username: GITHUB, updated_at: expect.any(String) });
    expect(mocks.eq).toHaveBeenCalledWith("id", USER.id);
    expect(mocks.mailRepoAccess).toHaveBeenCalledExactlyOnceWith(USER.email, GITHUB, undefined);
    expect(mocks.recordIntake).toHaveBeenCalledExactlyOnceWith("repo-access", { userId: USER.id, github: GITHUB });
  });

  it.each([undefined, "1", String(BODY_LIMIT + 1)])(
    "AC-1 refuses oversized JSON with declared length %s before any domain work and preserves quota",
    async (declaredLength) => {
      const ip = address();
      const { request, cancel } = streamedRequest(boundedJson(BODY_LIMIT + 1), ip, declaredLength);
      const response = await POST(request);
      expect(response.status).toBe(413);
      expect(await response.json()).toEqual({ ok: false, message: account.repos.failed });
      if (declaredLength !== String(BODY_LIMIT + 1)) expect(cancel).toHaveBeenCalledTimes(1);
      expectNoRepoWork();
      for (let i = 0; i < 10; i += 1) {
        expect((await post({ github: GITHUB }, ip)).status).toBe(200);
      }
      expect((await post({ github: GITHUB }, ip)).status).toBe(429);
      expect(mocks.insert).toHaveBeenCalledTimes(10);
    },
  );

  it.each(["urlencoded", "multipart"])(
    "AC-2 preserves native %s parsing, duplicate last-wins and profile/owner notification behavior",
    async (encoding) => {
      const body = encoding === "urlencoded" ? new URLSearchParams() : new FormData();
      body.append("github", "-invalid-first-");
      body.append("github", `@${GITHUB}`);
      body.append("note", "discarded");
      body.append("note", `  ${NOTE}  `);
      if (body instanceof FormData) body.append("attachment", new Blob([new Uint8Array([0, 255, 128])]), "notes.bin");
      const response = await POST(new Request("https://www.spectrumweb.co/api/account/repo-access", {
        method: "POST", headers: { "x-forwarded-for": address() }, body,
      }));
      expect(response.status).toBe(200);
      expect(mocks.insert).toHaveBeenCalledExactlyOnceWith({ user_id: USER.id, github_username: GITHUB, note: NOTE });
      expect(mocks.eq).toHaveBeenCalledWith("id", USER.id);
      expect(mocks.mailRepoAccess).toHaveBeenCalledExactlyOnceWith(USER.email, GITHUB, NOTE);
    },
  );

  it("AC-2 retains failed-request permissions and does not update a profile or send mail when insert fails", async () => {
    mocks.insert.mockResolvedValue({ error: { message: "permission denied" } });
    const response = await post({ github: GITHUB, note: NOTE }, address());
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ ok: false, message: account.repos.failed });
    expect(mocks.from).toHaveBeenCalledExactlyOnceWith("site_repo_requests");
    expect(mocks.update).not.toHaveBeenCalled();
    expect(mocks.mailRepoAccess).not.toHaveBeenCalled();
    expect(mocks.recordIntake).not.toHaveBeenCalled();
  });

  it("AC-1 refuses an oversized native multipart form before repo/profile/mail/intake work", async () => {
    const body = new FormData();
    body.append("github", GITHUB);
    body.append("note", NOTE);
    body.append("attachment", new Blob([new Uint8Array(BODY_LIMIT)]), "large.bin");
    // Finish the native client serializer before the server cancels an oversized body.
    const encoded = new Response(body);
    const bytes = await encoded.arrayBuffer();
    const response = await POST(new Request("https://www.spectrumweb.co/api/account/repo-access", {
      method: "POST",
      headers: { "x-forwarded-for": address(), "content-type": encoded.headers.get("content-type")! },
      body: bytes,
    }));
    expect(response.status).toBe(413);
    expect(await response.json()).toEqual({ ok: false, message: account.repos.failed });
    expectNoRepoWork();
  });

  it("AC-1 treats transport failure as malformed 400 without repo/profile/mail/intake work", async () => {
    const response = await POST(new Request("https://www.spectrumweb.co/api/account/repo-access", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": address() },
      body: new ReadableStream({
        pull() { throw new Error("transport failure"); },
      }, { highWaterMark: 0 }),
      duplex: "half",
    } as RequestInit));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ ok: false, message: account.repos.failed });
    expectNoRepoWork();
  });
});
