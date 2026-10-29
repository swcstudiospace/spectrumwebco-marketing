import { cookies } from "next/headers";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authLog } from "@/lib/auth/core/log";
import { GET } from "./route";

const config = vi.hoisted(() => ({ ready: true }));
vi.mock("next/headers", () => ({ cookies: vi.fn() }));
vi.mock("@/lib/supabase/config", () => ({
  supabaseUrl: "https://project.test",
  supabaseKey: "dummy-publishable-key",
  get supabaseReady() {
    return config.ready;
  },
}));
vi.mock("@/lib/auth/core/log", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/auth/core/log")>()), authLog: vi.fn() }));

const INSTAGRAM_IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/21C62 Instagram 315.0.0.29.109 (iPhone14,5; iOS 17_2; en_AU; en-AU; scale=3.00; 1170x2532; 538002345)";
const FACEBOOK_ANDROID = "Mozilla/5.0 (Linux; Android 12; SM-G991B Build/SP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.6099.144 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/443.0.0.30.109;]";

let jar: Map<string, string>;

const call = (provider: string, query = "", headers: Record<string, string> = {}) =>
  GET(new Request(`https://site.test/auth/start/${provider}${query}`, { headers }), { params: Promise.resolve({ provider }) } as Parameters<typeof GET>[1]);

const logged = () => vi.mocked(authLog).mock.calls.map(([event]) => event);

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
  config.ready = true;
  jar = new Map();
  vi.mocked(authLog).mockClear();
  vi.mocked(cookies).mockResolvedValue({
    getAll: () => [...jar].map(([name, value]) => ({ name, value })),
    set: (name: string, value: string) => void jar.set(name, value),
  } as never);
});

describe("GET /auth/start/[provider]", () => {
  it("starts Google with PKCE, the account chooser and a callback that names the provider", async () => {
    const res = await call("google", "?next=%2Faccount%3Ftab%3D1");
    expect(res.status).toBe(302);
    const location = new URL(res.headers.get("location") ?? "");
    expect(location.origin + location.pathname).toBe("https://project.test/auth/v1/authorize");
    expect(location.searchParams.get("provider")).toBe("google");
    expect(location.searchParams.get("code_challenge_method")).toMatch(/^s256$/i);
    expect(location.searchParams.get("code_challenge")).toBeTruthy();
    expect(location.searchParams.get("prompt")).toBe("select_account");
    expect(location.searchParams.has("skip_http_redirect")).toBe(false);
    const redirect = new URL(location.searchParams.get("redirect_to") ?? "");
    expect(redirect.origin + redirect.pathname).toBe("https://site.test/auth/callback");
    expect(redirect.searchParams.get("next")).toBe("/account?tab=1");
    expect(redirect.searchParams.get("provider")).toBe("google");
  });

  it("writes the PKCE verifier cookie and answers no-store", async () => {
    const res = await call("google");
    expect([...jar.keys()].some((name) => name.endsWith("-code-verifier"))).toBe(true);
    expect(res.headers.get("cache-control")).toContain("no-store");
  });

  it("starts X without a prompt", async () => {
    const location = new URL((await call("x")).headers.get("location") ?? "");
    expect(location.searchParams.get("provider")).toBe("x");
    expect(location.searchParams.has("prompt")).toBe(false);
    expect(location.searchParams.get("code_challenge")).toBeTruthy();
  });

  it("falls back to /account for an unsafe next", async () => {
    for (const next of ["//evil.example", "/\\evil", "https://evil.example", "javascript:alert(1)"]) {
      const location = new URL((await call("google", `?next=${encodeURIComponent(next)}`)).headers.get("location") ?? "");
      expect(new URL(location.searchParams.get("redirect_to") ?? "").searchParams.get("next"), next).toBe("/account");
    }
  });

  it("answers 404 for any other provider, before touching cookies or Supabase", async () => {
    for (const provider of ["facebook", "GOOGLE", "email", "x%2F"]) {
      const res = await call(provider);
      expect(res.status, provider).toBe(404);
      expect(res.headers.get("location")).toBeNull();
    }
    expect(jar.size).toBe(0);
    expect(logged()).toEqual([]);
  });

  it("sends the visitor back to /login with a code and a reference when Supabase is not configured", async () => {
    config.ready = false;
    const res = await call("google", "?next=%2Fguides");
    expect(res.status).toBe(303);
    const login = new URL(res.headers.get("location") ?? "");
    expect(login.pathname).toBe("/login");
    expect(login.searchParams.get("error")).toBe("not_configured");
    expect(login.searchParams.get("ref")).toMatch(/^[a-z0-9]{6,16}$/);
    expect(login.searchParams.get("next")).toBe("/guides");
    expect(jar.size).toBe(0);
  });

  it("does the same, without the cause in the URL, when the client throws", async () => {
    vi.mocked(cookies).mockRejectedValueOnce(new Error("private details of the failure"));
    const res = await call("x");
    expect(res.status).toBe(303);
    const location = res.headers.get("location") ?? "";
    expect(location).not.toContain("private");
    const login = new URL(location);
    expect(login.pathname).toBe("/login");
    expect(login.searchParams.get("error")).toBe("unexpected");
    expect(login.searchParams.get("ref")).toBeTruthy();
    expect(jar.size).toBe(0);
  });

  it("never gates on the user agent", async () => {
    for (const agent of [INSTAGRAM_IOS, FACEBOOK_ANDROID, ""]) {
      const res = await call("google", "", { "user-agent": agent });
      expect(res.status, agent).toBe(302);
      expect(res.headers.get("location")).toContain("https://project.test/auth/v1/authorize");
    }
  });

  it("logs the same reference the visitor sees and nothing from the PKCE flow", async () => {
    config.ready = false;
    const login = new URL((await call("google")).headers.get("location") ?? "");
    expect(logged()).toHaveLength(1);
    expect(logged()[0]).toMatchObject({ event: "sign_in", method: "google", outcome: "failure", code: "not_configured", ref: login.searchParams.get("ref"), status: 303 });

    config.ready = true;
    vi.mocked(authLog).mockClear();
    const location = new URL((await call("google", "", { "user-agent": INSTAGRAM_IOS })).headers.get("location") ?? "");
    expect(logged()).toEqual([expect.objectContaining({ event: "sign_in", method: "google", outcome: "start", status: 302, uaClass: "ios-instagram" })]);
    const text = JSON.stringify(vi.mocked(authLog).mock.calls);
    for (const secret of [location.searchParams.get("code_challenge") ?? "", ...jar.values()]) {
      expect(secret.length).toBeGreaterThan(8);
      expect(text).not.toContain(secret);
    }
  });
});
