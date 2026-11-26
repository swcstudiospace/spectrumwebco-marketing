import { AuthPKCECodeVerifierMissingError } from "@supabase/supabase-js";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authLog } from "@/lib/auth/core/log";
import { ensureMember } from "@/lib/members";
import { serverSupabase } from "@/lib/supabase/server";
import { GET } from "./route";

vi.mock("@/lib/supabase/server", () => ({ serverSupabase: vi.fn() }));
vi.mock("@/lib/members", () => ({ ensureMember: vi.fn() }));
const config = vi.hoisted(() => ({ ready: true }));
vi.mock("@/lib/supabase/config", () => ({
  supabaseUrl: "https://project.test",
  supabaseKey: "dummy-publishable-key",
  get supabaseReady() {
    return config.ready;
  },
}));
vi.mock("@/lib/auth/core/log", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/auth/core/log")>()), authLog: vi.fn() }));

const CODE = "pkce-auth-code-0123456789abcdef-secret";
const USER = { id: "user-1", email: "person@example.com", user_metadata: {} };
const X_USER = { id: "user-2", user_metadata: { preferred_username: "handle", sub: "1234567890" } };

const client = {
  auth: {
    exchangeCodeForSession: vi.fn(),
    getUser: vi.fn(),
  },
};

const call = (query: string, headers: Record<string, string> = {}) => GET(new Request(`https://site.test/auth/callback?${query}`, { headers }));
const loginOf = (res: Response) => new URL(res.headers.get("location") ?? "");
const logged = () => vi.mocked(authLog).mock.calls.map(([event]) => event);

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
  config.ready = true;
  vi.clearAllMocks();
  vi.mocked(serverSupabase).mockResolvedValue(client as never);
  client.auth.exchangeCodeForSession.mockResolvedValue({ data: { user: USER, session: {} }, error: null });
  client.auth.getUser.mockResolvedValue({ data: { user: null }, error: null });
});

describe("GET /auth/callback: provider errors", () => {
  const table: [string, string, string][] = [
    ["cancel or deny", "error=access_denied&error_code=access_denied&error_description=denied", "cancelled"],
    ["access_denied labelled unexpected_failure", "error=access_denied&error_code=unexpected_failure", "cancelled"],
    ["an expired flow", "error=invalid_request&error_code=flow_state_expired", "interrupted_flow"],
    ["sign-ups closed", "error=access_denied&error_code=signup_disabled", "signup_disabled"],
    ["an unverified email", "error=server_error&error_code=provider_email_needs_verification", "email_needs_verification"],
    ["a provider failure", "error=server_error&error_code=unexpected_failure", "provider_error"],
    ["a verifier description", "error=invalid_request&error_description=PKCE+code+verifier+not+found", "interrupted_flow"],
  ];

  it.each(table)("%s lands on /login with the code, a reference and next, and exchanges nothing", async (_name, query, expected) => {
    const res = await call(`next=%2Fguides&provider=google&${query}&code=${CODE}`);
    const login = loginOf(res);
    expect(res.status).toBeGreaterThanOrEqual(300);
    expect(login.pathname).toBe("/login");
    expect(login.searchParams.get("error")).toBe(expected);
    expect(login.searchParams.get("ref")).toMatch(/^[a-z0-9]{6,16}$/);
    expect(login.searchParams.get("next")).toBe("/guides");
    expect(client.auth.exchangeCodeForSession).not.toHaveBeenCalled();
    expect(ensureMember).not.toHaveBeenCalled();
  });
});

describe("GET /auth/callback: the code exchange", () => {
  it("reports a return with neither a code nor an error as callback_invalid", async () => {
    const login = loginOf(await call("provider=google&next=%2Fguides"));
    expect(login.pathname).toBe("/login");
    expect(login.searchParams.get("error")).toBe("callback_invalid");
    expect(login.searchParams.get("next")).toBe("/guides");
    expect(client.auth.exchangeCodeForSession).not.toHaveBeenCalled();
  });

  it("exchanges the code once and continues to next", async () => {
    const res = await call(`code=${CODE}&next=%2Fguides&provider=google`);
    expect(loginOf(res).href).toBe("https://site.test/guides");
    expect(client.auth.exchangeCodeForSession).toHaveBeenCalledTimes(1);
    expect(client.auth.exchangeCodeForSession).toHaveBeenCalledWith(CODE);
    expect(ensureMember).toHaveBeenCalledWith(client, USER);
  });

  it("still works with no provider and no next, as the email link and recovery send it", async () => {
    const res = await call(`code=${CODE}`);
    expect(loginOf(res).href).toBe("https://site.test/account");
    expect(client.auth.exchangeCodeForSession).toHaveBeenCalledTimes(1);
  });

  it("ignores an unsafe next", async () => {
    for (const next of ["//evil.example", "https://evil.example", "/\\evil"]) {
      expect(loginOf(await call(`code=${CODE}&next=${encodeURIComponent(next)}`)).href, next).toBe("https://site.test/account");
    }
  });

  it("signs in an X account that has no email", async () => {
    client.auth.exchangeCodeForSession.mockResolvedValue({ data: { user: X_USER, session: {} }, error: null });
    const res = await call(`code=${CODE}&provider=x`);
    expect(loginOf(res).pathname).toBe("/account");
    expect(ensureMember).toHaveBeenCalledWith(client, X_USER);
  });

  it("is a success, not an error, when a duplicate delivery finds the visitor already signed in", async () => {
    client.auth.exchangeCodeForSession.mockResolvedValue({ data: { user: null, session: null }, error: new AuthPKCECodeVerifierMissingError() });
    client.auth.getUser.mockResolvedValue({ data: { user: USER }, error: null });
    const res = await call(`code=${CODE}&next=%2Fguides`);
    expect(loginOf(res).href).toBe("https://site.test/guides");
    expect(client.auth.exchangeCodeForSession).toHaveBeenCalledTimes(1);
  });

  it("treats a flow state that is gone as a duplicate delivery too", async () => {
    client.auth.exchangeCodeForSession.mockResolvedValue({ data: { user: null, session: null }, error: { name: "AuthApiError", message: "gone", status: 404, code: "flow_state_not_found" } });
    client.auth.getUser.mockResolvedValue({ data: { user: USER }, error: null });
    expect(loginOf(await call(`code=${CODE}&next=%2Fguides`)).href).toBe("https://site.test/guides");
  });

  it("refuses any other failed exchange even when someone is already signed in", async () => {
    client.auth.getUser.mockResolvedValue({ data: { user: USER }, error: null });
    for (const [code, expected] of [["signup_disabled", "signup_disabled"], ["bad_oauth_state", "callback_invalid"], ["flow_state_expired", "interrupted_flow"], ["provider_email_needs_verification", "email_needs_verification"]]) {
      client.auth.exchangeCodeForSession.mockResolvedValue({ data: { user: null, session: null }, error: { name: "AuthApiError", message: "no", status: 400, code } });
      const login = loginOf(await call(`code=${CODE}&provider=google&next=%2Fguides`));
      expect(login.pathname, code).toBe("/login");
      expect(login.searchParams.get("error"), code).toBe(expected);
    }
    expect(client.auth.getUser).not.toHaveBeenCalled();
    expect(ensureMember).not.toHaveBeenCalled();
    expect(logged().every((event) => event.outcome === "failure")).toBe(true);
  });

  it("reports an expired email link, which names no provider, as callback_invalid", async () => {
    const login = loginOf(await call("error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired&next=%2Fguides"));
    expect(login.pathname).toBe("/login");
    expect(login.searchParams.get("error")).toBe("callback_invalid");
    expect(login.searchParams.get("next")).toBe("/guides");
    expect(client.auth.exchangeCodeForSession).not.toHaveBeenCalled();
  });

  it("reports a lost verifier as interrupted_flow when nobody is signed in", async () => {
    client.auth.exchangeCodeForSession.mockResolvedValue({ data: { user: null, session: null }, error: new AuthPKCECodeVerifierMissingError() });
    const login = loginOf(await call(`code=${CODE}&provider=google&next=%2Fguides`));
    expect(login.pathname).toBe("/login");
    expect(login.searchParams.get("error")).toBe("interrupted_flow");
    expect(login.searchParams.get("next")).toBe("/guides");
    expect(ensureMember).not.toHaveBeenCalled();
  });

  it("reports an unmapped exchange error as unexpected without leaking its message", async () => {
    client.auth.exchangeCodeForSession.mockResolvedValue({ data: { user: null, session: null }, error: { name: "AuthApiError", message: "something private", status: 400, code: "weird_code" } });
    const res = await call(`code=${CODE}`);
    expect(res.headers.get("location")).not.toContain("private");
    expect(loginOf(res).searchParams.get("error")).toBe("unexpected");
  });

  it("answers no-store on every outcome", async () => {
    for (const query of [`code=${CODE}`, "error=access_denied", ""]) expect((await call(query)).headers.get("cache-control")).toContain("no-store");
  });

  it("applies the headers Supabase hands over with the session cookies", async () => {
    vi.mocked(serverSupabase).mockImplementation(async (sink?: Headers) => {
      sink?.set("Pragma", "no-cache");
      return client as never;
    });
    expect((await call(`code=${CODE}`)).headers.get("pragma")).toBe("no-cache");
  });
});

describe("GET /auth/callback: logging", () => {
  it("names an allow-listed provider and only that one", async () => {
    await call(`code=${CODE}&provider=google`);
    await call(`code=${CODE}&provider=facebook`);
    await call(`code=${CODE}`);
    expect(logged().map((event) => event.method)).toEqual(["google", undefined, undefined]);
    expect(logged().every((event) => event.event === "callback" && event.outcome === "success")).toBe(true);
  });

  it("logs the reference the visitor sees, and cancel as a cancel", async () => {
    const login = loginOf(await call("error=access_denied&provider=x"));
    expect(logged()).toEqual([expect.objectContaining({ event: "callback", method: "x", outcome: "cancel", code: "cancelled", ref: login.searchParams.get("ref") })]);
  });

  it("never logs the code, the description or any token", async () => {
    await call(`code=${CODE}&provider=google`);
    await call(`error=server_error&error_description=${encodeURIComponent("eyJhbGciOiJIUzI1NiJ9.abcdef.ghijkl person@example.com")}&code=${CODE}`);
    client.auth.exchangeCodeForSession.mockResolvedValue({ data: { user: null, session: null }, error: new AuthPKCECodeVerifierMissingError() });
    await call(`code=${CODE}`);
    const text = JSON.stringify(vi.mocked(authLog).mock.calls);
    expect(text).not.toContain(CODE);
    expect(text).not.toMatch(/eyJ|person@example/);
  });
});

describe("GET /auth/callback: unconfigured and thrown errors", () => {
  it("redirects to /login with not_configured when Supabase is not configured", async () => {
    config.ready = false;
    const res = await call(`code=${CODE}&provider=google&next=%2Fguides`);
    expect(res.status).toBe(303);
    const login = loginOf(res);
    expect(login.pathname).toBe("/login");
    expect(login.searchParams.get("error")).toBe("not_configured");
    expect(login.searchParams.get("ref")).toMatch(/^[a-z0-9]{6,16}$/);
    expect(login.searchParams.get("next")).toBe("/guides");
    expect(serverSupabase).not.toHaveBeenCalled();
    expect(client.auth.exchangeCodeForSession).not.toHaveBeenCalled();
    expect(ensureMember).not.toHaveBeenCalled();
    expect(logged()).toEqual([expect.objectContaining({ event: "callback", method: "google", outcome: "failure", code: "not_configured", ref: login.searchParams.get("ref") })]);
  });

  it("redirects to /login with unexpected when the Supabase client throws", async () => {
    vi.mocked(serverSupabase).mockRejectedValue(new Error("private details of the failure"));
    const res = await call(`code=${CODE}&provider=google&next=%2Fguides`);
    expect(res.status).toBe(303);
    const location = res.headers.get("location") ?? "";
    expect(location).not.toContain("private");
    expect(location).not.toContain(CODE);
    const login = new URL(location);
    expect(login.pathname).toBe("/login");
    expect(login.searchParams.get("error")).toBe("unexpected");
    expect(login.searchParams.get("ref")).toMatch(/^[a-z0-9]{6,16}$/);
    expect(login.searchParams.get("next")).toBe("/guides");
    expect(ensureMember).not.toHaveBeenCalled();
    expect(logged()).toEqual([expect.objectContaining({ event: "callback", method: "google", outcome: "failure", code: "unexpected", ref: login.searchParams.get("ref") })]);
  });

  it("redirects to /login with unexpected when the code exchange throws", async () => {
    client.auth.exchangeCodeForSession.mockRejectedValue(new Error("private details of the failure"));
    const res = await call(`code=${CODE}&provider=google&next=%2Fguides`);
    expect(res.status).toBe(303);
    const location = res.headers.get("location") ?? "";
    expect(location).not.toContain("private");
    expect(location).not.toContain(CODE);
    const login = new URL(location);
    expect(login.pathname).toBe("/login");
    expect(login.searchParams.get("error")).toBe("unexpected");
    expect(login.searchParams.get("ref")).toMatch(/^[a-z0-9]{6,16}$/);
    expect(ensureMember).not.toHaveBeenCalled();
    expect(logged()).toEqual([expect.objectContaining({ event: "callback", method: "google", outcome: "failure", code: "unexpected", ref: login.searchParams.get("ref") })]);
  });
});
