import { afterEach, describe, expect, it, vi } from "vitest";
import { must } from "@/lib/must";
import { authMethods, type MethodsEnv } from "./methods";

const ENV: MethodsEnv = { url: "https://project.example.test", key: "pk_test" };

afterEach(() => vi.unstubAllEnvs());
const OFF = { google: false, x: false, email: false, phone: false, wallet: false, relay: false, captcha: false };
const EMAIL_ONLY = { ...OFF, email: true };

type Route = Response | Error | ((init?: RequestInit) => Response | Promise<Response>);

function fakeFetch(routes: Record<string, Route>) {
  return vi.fn(async (url: string, init?: RequestInit) => {
    const hit = Object.entries(routes).find(([path]) => url.includes(path));
    if (!hit) throw new Error(`unexpected request ${url}`);
    const [, route] = hit;
    if (route instanceof Error) throw route;
    return typeof route === "function" ? route(init) : route.clone();
  });
}

const settings = (external: Record<string, boolean>) => Response.json({ external });
const redirect = (location: string, status = 302) => new Response(null, { status, headers: { location } });
const probe = (status: number, body: unknown) => Response.json(body, { status });

describe("authMethods", () => {
  it("is all off when Supabase is not configured, and never calls out", async () => {
    const fetch = fakeFetch({});
    expect(await authMethods({ fetch, env: { url: "", key: "" } })).toEqual(OFF);
    expect(await authMethods({ fetch, env: { url: ENV.url, key: "" } })).toEqual(OFF);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("falls back to email only when settings fail, not ok, or are not JSON", async () => {
    expect(await authMethods({ fetch: fakeFetch({ "/auth/v1/settings": new Response("", { status: 503 }) }), env: ENV })).toEqual(EMAIL_ONLY);
    expect(await authMethods({ fetch: fakeFetch({ "/auth/v1/settings": new TypeError("fetch failed") }), env: ENV })).toEqual(EMAIL_ONLY);
    expect(await authMethods({ fetch: fakeFetch({ "/auth/v1/settings": new Response("<html>", { status: 200 }) }), env: ENV })).toEqual(EMAIL_ONLY);
    expect(await authMethods({ fetch: fakeFetch({ "/auth/v1/settings": new Response("null", { status: 200 }) }), env: ENV })).toMatchObject({ google: false, email: true });
  });

  it("maps settings flags and never probes when settings are decisive", async () => {
    const fetch = fakeFetch({ "/auth/v1/settings": settings({ google: true, email: true, phone: true, twitter: true, web3_ethereum: true, web3_solana: false }) });
    expect(await authMethods({ fetch, env: ENV })).toEqual({ ...OFF, google: true, x: true, email: true, phone: true, wallet: true });
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(must(fetch.mock.calls[0], "fetch call")[1]?.headers).toEqual({ apikey: "pk_test" });
  });

  it("honours explicit off flags, including email off", async () => {
    const fetch = fakeFetch({ "/auth/v1/settings": settings({ google: false, email: false, phone: false, x: false, web3_solana: false }) });
    expect(await authMethods({ fetch, env: ENV })).toEqual(OFF);
  });

  it("reports relay and captcha from the public keys on every path", async () => {
    const keyed: MethodsEnv = { ...ENV, reownProjectId: "reown_test", turnstileSiteKey: "0x4AAA" };
    const fetch = fakeFetch({ "/auth/v1/settings": settings({ google: true, x: false, web3_solana: false }) });
    expect(await authMethods({ fetch, env: keyed })).toEqual({ ...OFF, google: true, email: true, relay: true, captcha: true });
    expect(await authMethods({ fetch: fakeFetch({ "/auth/v1/settings": new TypeError("fetch failed") }), env: keyed })).toEqual({ ...EMAIL_ONLY, relay: true, captcha: true });
    expect(await authMethods({ fetch: fakeFetch({}), env: { ...keyed, url: "" } })).toEqual({ ...OFF, relay: true, captcha: true });
  });

  describe("X precedence", () => {
    const live = redirect("https://x.com/i/oauth2/authorize?client_id=1");
    const cases: { name: string; external: Record<string, boolean>; probeRoute?: Route; x: boolean; probed: boolean }[] = [
      { name: "explicit x:true is on without a probe", external: { x: true }, x: true, probed: false },
      { name: "explicit x:false is off without a probe", external: { x: false }, x: false, probed: false },
      { name: "explicit x:false beats a legacy twitter:false", external: { x: false, twitter: false }, x: false, probed: false },
      { name: "legacy twitter:true is on without a probe", external: { twitter: true }, x: true, probed: false },
      { name: "twitter:false alone defers to the probe: redirect to x.com is on", external: { twitter: false }, probeRoute: live, x: true, probed: true },
      { name: "twitter:false alone defers to the probe: redirect with an error is off", external: { twitter: false }, probeRoute: redirect("https://app.example.test/?error=server_error"), x: false, probed: true },
      { name: "twitter:false alone defers to the probe: 400 is off", external: { twitter: false }, probeRoute: probe(400, {}), x: false, probed: true },
      { name: "twitter:false alone defers to the probe: network failure is off", external: { twitter: false }, probeRoute: new TypeError("fetch failed"), x: false, probed: true },
      { name: "neither key defers to the probe", external: {}, probeRoute: live, x: true, probed: true },
    ];

    it.each(cases)("$name", async ({ external, probeRoute, x, probed }) => {
      const fetch = fakeFetch({
        "/auth/v1/settings": settings({ ...external, web3_solana: false }),
        "provider=x": probeRoute ?? new Error("the probe must not run"),
      });
      expect((await authMethods({ fetch, env: ENV })).x).toBe(x);
      expect(fetch.mock.calls.some(([url]) => url.includes("provider=x"))).toBe(probed);
    });
  });

  it("reads the hosted Supabase settings shape (legacy twitter:false, no x key) as X on when the probe redirects to x.com", async () => {
    const external = {
      anonymous_users: false, apple: false, azure: false, bitbucket: false, discord: false, facebook: false, snapchat: false, figma: false,
      fly: false, github: false, gitlab: false, google: true, keycloak: false, kakao: false, linkedin: false, linkedin_oidc: false,
      notion: false, spotify: false, slack: false, slack_oidc: false, workos: false, twitch: false, twitter: false, email: true, phone: false, zoom: false,
    };
    const fetch = fakeFetch({
      "/auth/v1/settings": settings(external),
      "/auth/v1/authorize?provider=x": redirect("https://x.com/i/oauth2/authorize?client_id=1"),
      "/auth/v1/token?grant_type=web3": probe(400, { code: 400, error_code: "validation_failed", msg: "Signature is invalid" }),
    });
    expect(await authMethods({ fetch, env: ENV })).toEqual({ ...OFF, google: true, x: true, email: true, phone: false, wallet: true });
  });

  it("treats an empty external block as email only, probing both providers", async () => {
    const fetch = fakeFetch({ "/auth/v1/settings": settings({}), "provider=x": probe(400, {}), "grant_type=web3": probe(422, { msg: "disabled" }) });
    expect(await authMethods({ fetch, env: ENV })).toEqual(EMAIL_ONLY);
  });

  it("treats a missing email key as on", async () => {
    const fetch = fakeFetch({ "/auth/v1/settings": settings({ x: false, web3_solana: false }) });
    expect((await authMethods({ fetch, env: ENV })).email).toBe(true);
  });

  describe("X probe (settings list neither x nor twitter)", () => {
    const base = { "/auth/v1/settings": settings({ web3_solana: false }) };

    it("is live on a redirect to the provider", async () => {
      const fetch = fakeFetch({ ...base, "/auth/v1/authorize?provider=x": redirect("https://x.com/i/oauth2/authorize?client_id=1") });
      expect((await authMethods({ fetch, env: ENV })).x).toBe(true);
      expect(fetch.mock.calls.find(([url]) => url.includes("authorize"))?.[1]).toMatchObject({ redirect: "manual" });
    });

    it("is off for a redirect carrying an error, a 400, or a network failure", async () => {
      for (const route of [redirect("https://app.example.test/?error=server_error"), redirect("https://app.example.test/#error=invalid"), probe(400, { error_code: "validation_failed", msg: "Unsupported provider: provider is not enabled" }), probe(200, {}), redirect("/relative"), redirect(""), new TypeError("fetch failed")]) {
        const fetch = fakeFetch({ ...base, "/auth/v1/authorize?provider=x": route });
        expect((await authMethods({ fetch, env: ENV })).x).toBe(false);
      }
    });
  });

  describe("web3 probe (settings list no web3 keys)", () => {
    const base = { "/auth/v1/settings": settings({ google: true, x: true }) };
    const wallet = (route: Route) => authMethods({ fetch: fakeFetch({ ...base, "/auth/v1/token?grant_type=web3": route }), env: ENV }).then((m) => m.wallet);

    it("is live on 400 validation_failed", async () => {
      expect(await wallet(probe(400, { code: 400, error_code: "validation_failed", msg: "Signature is invalid" }))).toBe(true);
    });

    it("is off when the provider answers 422 or says it is disabled", async () => {
      expect(await wallet(probe(422, { error_code: "validation_failed", msg: "Web3 provider is disabled" }))).toBe(false);
      expect(await wallet(probe(400, { error_code: "web3_provider_disabled", msg: "Web3 provider is not enabled" }))).toBe(false);
    });

    it("is off on a network failure, a non-JSON body or a 5xx", async () => {
      expect(await wallet(new TypeError("fetch failed"))).toBe(false);
      expect(await wallet(new Response("gateway", { status: 400 }))).toBe(true);
      expect(await wallet(probe(502, {}))).toBe(false);
    });

    it("posts a bad payload so no valid signature is ever needed", async () => {
      const fetch = fakeFetch({ ...base, "/auth/v1/token?grant_type=web3": probe(400, { error_code: "validation_failed" }) });
      await authMethods({ fetch, env: ENV });
      const call = fetch.mock.calls.find(([url]) => url.includes("grant_type=web3"));
      expect(call?.[1]?.method).toBe("POST");
      expect(JSON.parse(String(call?.[1]?.body))).toMatchObject({ signature: "probe" });
    });
  });

  describe("timeouts", () => {
    const failures = [new DOMException("The operation was aborted due to timeout", "TimeoutError"), new DOMException("This operation was aborted", "AbortError")];

    it("hands every call an AbortSignal so a hung auth server cannot hang the render", async () => {
      const fetch = fakeFetch({
        "/auth/v1/settings": settings({}),
        "/auth/v1/authorize?provider=x": redirect("https://x.com/i/oauth2/authorize?client_id=1"),
        "/auth/v1/token?grant_type=web3": probe(400, { error_code: "validation_failed" }),
      });
      expect(await authMethods({ fetch, env: ENV })).toMatchObject({ x: true, wallet: true });
      expect(fetch).toHaveBeenCalledTimes(3);
      for (const [, init] of fetch.mock.calls) expect(init?.signal).toBeInstanceOf(AbortSignal);
    });

    it("ends a timed-out settings read as any other network failure: email only", async () => {
      for (const error of failures) {
        expect(await authMethods({ fetch: fakeFetch({ "/auth/v1/settings": error }), env: ENV })).toEqual(EMAIL_ONLY);
      }
    });

    it("ends a timed-out X probe or web3 probe as off, leaving the other methods as settings say", async () => {
      for (const error of failures) {
        const fetch = fakeFetch({
          "/auth/v1/settings": settings({ google: true }),
          "/auth/v1/authorize?provider=x": error,
          "/auth/v1/token?grant_type=web3": error,
        });
        expect(await authMethods({ fetch, env: ENV })).toEqual({ ...OFF, google: true, email: true });
      }
    });
  });

  describe("cache window", () => {
    const run = async (deps: { revalidate?: number } = {}) => {
      const fetch = fakeFetch({ "/auth/v1/settings": settings({ google: true, x: true, web3_solana: true }) });
      await authMethods({ fetch, env: ENV, ...deps });
      return must(fetch.mock.calls[0], "fetch call")[1] as { next?: { revalidate?: number } };
    };

    it("is 300 seconds by default", async () => {
      expect((await run()).next?.revalidate).toBe(300);
    });

    it("reads AUTH_SETTINGS_REVALIDATE_SECONDS", async () => {
      vi.stubEnv("AUTH_SETTINGS_REVALIDATE_SECONDS", "45");
      expect((await run()).next?.revalidate).toBe(45);
      vi.stubEnv("AUTH_SETTINGS_REVALIDATE_SECONDS", "0");
      expect((await run()).next?.revalidate).toBe(0);
    });

    it("ignores garbage and negative values", async () => {
      for (const raw of ["abc", "-1", "", "1.5", "12s"]) {
        vi.stubEnv("AUTH_SETTINGS_REVALIDATE_SECONDS", raw);
        expect((await run()).next?.revalidate).toBe(300);
      }
    });

    it("lets deps.revalidate win, and applies the window to the probes too", async () => {
      vi.stubEnv("AUTH_SETTINGS_REVALIDATE_SECONDS", "45");
      expect((await run({ revalidate: 7 })).next?.revalidate).toBe(7);
      const fetch = fakeFetch({ "/auth/v1/settings": settings({}), "provider=x": redirect("https://x.com/i/oauth2/authorize"), "grant_type=web3": probe(400, {}) });
      await authMethods({ fetch, env: ENV, revalidate: 0 });
      expect(fetch).toHaveBeenCalledTimes(3);
      for (const call of fetch.mock.calls) expect((call[1] as { next: { revalidate: number } }).next.revalidate).toBe(0);
    });
  });
});
