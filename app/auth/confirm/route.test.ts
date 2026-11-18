import { beforeEach, describe, expect, it, vi } from "vitest";
import { ensureMember } from "@/lib/members";
import { serverSupabase } from "@/lib/supabase/server";
import { GET } from "./route";

vi.mock("@/lib/supabase/server", () => ({ serverSupabase: vi.fn() }));
vi.mock("@/lib/members", () => ({ ensureMember: vi.fn() }));

const TOKEN_HASH = "pkce_7d5b7b1964cf5d388340a7f04f1dbb5e";
const USER = { id: "user-1", email: "person@example.com", user_metadata: {} };

const client = { auth: { verifyOtp: vi.fn() } };

const call = (query: string) => GET(new Request(`https://site.test/auth/confirm?${query}`));
const location = (res: Response) => res.headers.get("location");

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
  vi.clearAllMocks();
  vi.mocked(serverSupabase).mockResolvedValue(client as never);
  client.auth.verifyOtp.mockResolvedValue({ data: { user: USER, session: {} }, error: null });
});

describe("GET /auth/confirm", () => {
  it("verifies the token hash, ensures the member and continues to next", async () => {
    const res = await call(`token_hash=${TOKEN_HASH}&type=signup&next=%2Fguides`);
    expect(client.auth.verifyOtp).toHaveBeenCalledTimes(1);
    expect(client.auth.verifyOtp).toHaveBeenCalledWith({ token_hash: TOKEN_HASH, type: "signup" });
    expect(ensureMember).toHaveBeenCalledWith(client, USER);
    expect(location(res)).toBe("https://site.test/guides");
  });

  it("redirects to login with the error and next when verification fails, and creates no member", async () => {
    client.auth.verifyOtp.mockResolvedValue({ data: { user: null }, error: { message: "Token has expired or is invalid" } });
    const res = await call(`token_hash=${TOKEN_HASH}&type=recovery&next=%2Fguides`);
    expect(location(res)).toBe("https://site.test/login?error=confirm&next=%2Fguides");
    expect(ensureMember).not.toHaveBeenCalled();
  });

  it("redirects to login without verifying when the token hash is missing", async () => {
    const res = await call("type=signup&next=%2Fguides");
    expect(location(res)).toBe("https://site.test/login?error=confirm");
    expect(client.auth.verifyOtp).not.toHaveBeenCalled();
    expect(ensureMember).not.toHaveBeenCalled();
  });

  it("defaults the type to email when none is given", async () => {
    await call(`token_hash=${TOKEN_HASH}`);
    expect(client.auth.verifyOtp).toHaveBeenCalledWith({ token_hash: TOKEN_HASH, type: "email" });
  });

  it.each(["email", "magiclink", "recovery", "email_change", "signup", "invite"])("accepts the allow-listed type %s", async (type) => {
    await call(`token_hash=${TOKEN_HASH}&type=${type}`);
    expect(client.auth.verifyOtp).toHaveBeenCalledWith({ token_hash: TOKEN_HASH, type });
  });

  it.each(["sms", "phone_change", "reauthentication", "EMAIL", "", "bogus"])("refuses the type %j before verification", async (type) => {
    const res = await call(`token_hash=${TOKEN_HASH}&type=${encodeURIComponent(type)}`);
    expect(location(res)).toBe("https://site.test/login?error=confirm");
    expect(client.auth.verifyOtp).not.toHaveBeenCalled();
    expect(ensureMember).not.toHaveBeenCalled();
  });

  it("falls back to /account when next is an external or protocol-relative path", async () => {
    const res = await call(`token_hash=${TOKEN_HASH}&type=signup&next=%2F%2Fevil.example`);
    expect(location(res)).toBe("https://site.test/account");
  });
});

describe("GET /auth/confirm: caching and cookie headers", () => {
  it("hands serverSupabase a sink and copies what @supabase/ssr writes to it onto the success redirect", async () => {
    vi.mocked(serverSupabase).mockImplementation(async (sink?: Headers) => {
      sink?.set("Expires", "0");
      sink?.set("Pragma", "no-cache");
      return client as never;
    });
    const res = await call(`token_hash=${TOKEN_HASH}&type=recovery&next=%2Faccount`);
    expect(vi.mocked(serverSupabase).mock.calls[0]?.[0]).toBeInstanceOf(Headers);
    expect(location(res)).toBe("https://site.test/account");
    expect(res.headers.get("expires")).toBe("0");
    expect(res.headers.get("pragma")).toBe("no-cache");
    expect(res.headers.get("cache-control")).toBe("private, no-store");
  });

  it.each([
    ["a failed verification", `token_hash=${TOKEN_HASH}&type=recovery`],
    ["a missing token hash", "type=recovery"],
    ["a refused type", `token_hash=${TOKEN_HASH}&type=sms`],
  ])("marks the redirect after %s private and no-store", async (_name, query) => {
    client.auth.verifyOtp.mockResolvedValue({ data: { user: null }, error: { message: "invalid" } });
    const res = await call(query);
    expect(location(res)).toMatch(/^https:\/\/site\.test\/login\?error=confirm/);
    expect(res.headers.get("cache-control")).toBe("private, no-store");
  });
});
