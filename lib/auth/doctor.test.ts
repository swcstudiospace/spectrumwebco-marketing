import { describe, expect, it } from "vitest";
import { EMAIL_RATE_FLOOR, SMS_RATE_CEILING, exitCode, readConfig, renderResults, runDoctor, type DoctorConfig, type DoctorConfigError, type DoctorResult } from "./doctor";

const SUPABASE = "https://abcdefghij.supabase.co";
const SITE = "https://www.example.test";
const MGMT = "https://api.supabase.com/v1/projects/abcdefghij/config/auth";
const KEY = "KEY-SENTINEL-publishable-0001";
const TOKEN = "TOKEN-SENTINEL-sbp-0002";

type Handler = Response | Error | (() => Response | Promise<Response>);
type Call = { method: string; url: string; headers: Record<string, string> };

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const redirect = (location: string, status = 302) => new Response(null, { status, headers: { location } });
const text = (status: number, body = "") => new Response(status === 204 ? null : body, { status });

const healthySettings = { external: { google: true, x: true, email: true, phone: true, web3_ethereum: true, web3_solana: true } };

const healthyManagement = {
  external_phone_enabled: true,
  hook_send_sms_enabled: true,
  hook_send_email_enabled: true,
  rate_limit_email_sent: 30,
  rate_limit_sms_sent: 10,
  external_x_email_optional: true,
  security_captcha_enabled: false,
  site_url: SITE,
  uri_allow_list: `${SITE}/**,https://*.vercel.app/**`,
  external_web3_ethereum_enabled: true,
  external_web3_solana_enabled: true,
  // Present in the real listing; must never reach a result.
  hook_send_sms_secrets: "SECRET-SENTINEL-hook-0003",
};

function baseRoutes(): Record<string, Handler> {
  return {
    [`GET ${SUPABASE}/auth/v1/settings`]: () => json(healthySettings),
    [`GET ${SUPABASE}/auth/v1/authorize?provider=google`]: () => redirect("https://accounts.google.com/o/oauth2/v2/auth?client_id=CLIENT-SENTINEL"),
    [`GET ${SUPABASE}/auth/v1/authorize?provider=x`]: () => redirect("https://x.com/i/oauth2/authorize?client_id=CLIENT-SENTINEL"),
    [`GET ${SUPABASE}/auth/v1/.well-known/jwks.json`]: () => json({ keys: [{ alg: "ES256", kty: "EC", crv: "P-256" }] }),
    [`GET ${SITE}/login`]: () => text(200),
    [`POST ${SITE}/api/auth/email-hook`]: () => json({ error: { http_code: 401 } }, 401),
    [`POST ${SITE}/api/auth/sms-hook`]: () => json({ error: { http_code: 401 } }, 401),
    [`POST ${SUPABASE}/auth/v1/token?grant_type=web3`]: () => json({ error_code: "validation_failed", msg: "bad payload" }, 400),
  };
}

const baseEnv = { NEXT_PUBLIC_SUPABASE_URL: SUPABASE, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: KEY };

async function run(overrides: Record<string, Handler> = {}, env: Record<string, string | undefined> = {}) {
  const routes = { ...baseRoutes(), ...overrides };
  const calls: Call[] = [];
  const fetchFn = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    const method = init?.method ?? "GET";
    calls.push({ method, url, headers: Object.fromEntries(Object.entries((init?.headers as Record<string, string>) ?? {})) });
    const prefix = Object.keys(routes)
      .filter((k) => k.startsWith(`${method} `) && url.startsWith(k.slice(method.length + 1)))
      .sort((a, b) => b.length - a.length)[0];
    if (!prefix) throw new Error(`unrouted ${method} ${url}`);
    const handler = routes[prefix];
    if (handler instanceof Error) throw handler;
    return typeof handler === "function" ? handler() : handler;
  }) as typeof fetch;
  const results = await runDoctor({ fetch: fetchFn, env: { ...baseEnv, ...env }, site: SITE });
  return { results, calls };
}

const get = (results: DoctorResult[], id: string) => results.find((r) => r.id === id);
const line = (results: DoctorResult[], id: string) => {
  const r = get(results, id);
  return r ? `${r.level} ${r.reason}` : "missing";
};

describe("doctor, public checks", () => {
  it("passes every public check on a healthy project without a token", async () => {
    const { results } = await run();
    expect(results.filter((r) => r.level !== "PASS").map((r) => `${r.id} ${r.level} ${r.reason}`)).toEqual(["config.management WARN skipped_no_token"]);
    for (const id of ["settings.reachable", "google.enabled", "x.enabled", "email.enabled", "phone.enabled", "wallet.enabled", "google.redirect", "x.redirect", "jwt.jwks", "site.login", "email.hook", "sms.hook"]) {
      expect(line(results, id), id).toBe("PASS ok");
    }
  });

  it("fails reachability on a non-2xx, a bad payload and a network error", async () => {
    expect(line((await run({ [`GET ${SUPABASE}/auth/v1/settings`]: () => text(500) })).results, "settings.reachable")).toBe("FAIL http_status");
    expect(line((await run({ [`GET ${SUPABASE}/auth/v1/settings`]: () => text(200, "<html>") })).results, "settings.reachable")).toBe("FAIL bad_payload");
    expect(line((await run({ [`GET ${SUPABASE}/auth/v1/settings`]: new TypeError("fetch failed") })).results, "settings.reachable")).toBe("FAIL network");
  });

  it("reports provider flags: off is FAIL for core methods, WARN for phone, and absent keys are field_not_reported", async () => {
    const off = await run({ [`GET ${SUPABASE}/auth/v1/settings`]: () => json({ external: { google: false, email: false, phone: false, x: true } }) });
    expect(line(off.results, "google.enabled")).toBe("FAIL provider_off");
    expect(line(off.results, "email.enabled")).toBe("FAIL provider_off");
    expect(line(off.results, "phone.enabled")).toBe("WARN provider_off");
    const absent = await run({ [`GET ${SUPABASE}/auth/v1/settings`]: () => json({ external: {} }) });
    expect(line(absent.results, "google.enabled")).toBe("WARN field_not_reported");
    expect(line(absent.results, "x.enabled")).toBe("WARN field_not_reported");
    expect(line(absent.results, "phone.enabled")).toBe("WARN field_not_reported");
  });

  it("reads X from either the x or the legacy twitter key and flags a settings view that says off", async () => {
    const legacy = await run({ [`GET ${SUPABASE}/auth/v1/settings`]: () => json({ external: { ...healthySettings.external, x: undefined, twitter: true } }) });
    expect(line(legacy.results, "x.enabled")).toBe("PASS ok");
    const off = await run({ [`GET ${SUPABASE}/auth/v1/settings`]: () => json({ external: { ...healthySettings.external, x: undefined, twitter: false } }) });
    expect(line(off.results, "x.enabled")).toBe("WARN settings_report_off");
  });

  it("accepts a provider redirect only to the provider's own host", async () => {
    const wrong = await run({
      [`GET ${SUPABASE}/auth/v1/authorize?provider=google`]: () => redirect("https://evil.example/o/oauth2"),
      [`GET ${SUPABASE}/auth/v1/authorize?provider=x`]: () => redirect("https://accounts.google.com.evil.example/x"),
    });
    expect(line(wrong.results, "google.redirect")).toBe("FAIL no_provider_redirect");
    expect(line(wrong.results, "x.redirect")).toBe("FAIL no_provider_redirect");
    const twitter = await run({ [`GET ${SUPABASE}/auth/v1/authorize?provider=x`]: () => redirect("https://twitter.com/i/oauth2/authorize", 303) });
    expect(line(twitter.results, "x.redirect")).toBe("PASS ok");
    const notRedirect = await run({ [`GET ${SUPABASE}/auth/v1/authorize?provider=google`]: () => json({ msg: "provider is not enabled" }, 400) });
    expect(line(notRedirect.results, "google.redirect")).toBe("FAIL no_provider_redirect");
  });

  it("checks the JWKS for an ES256 key", async () => {
    expect(line((await run({ [`GET ${SUPABASE}/auth/v1/.well-known/jwks.json`]: () => json({ keys: [{ alg: "RS256" }] }) })).results, "jwt.jwks")).toBe("WARN no_es256_key");
    expect(line((await run({ [`GET ${SUPABASE}/auth/v1/.well-known/jwks.json`]: () => text(404) })).results, "jwt.jwks")).toBe("FAIL http_status");
  });

  it("checks the login page without following redirects into a failure", async () => {
    expect(line((await run({ [`GET ${SITE}/login`]: () => redirect(`${SITE}/account`, 307) })).results, "site.login")).toBe("PASS ok");
    expect(line((await run({ [`GET ${SITE}/login`]: () => text(502) })).results, "site.login")).toBe("FAIL http_status");
  });

  it("expects 401 from the unsigned hook calls: 404 is not deployed, 2xx accepts unsigned, anything else warns", async () => {
    const path = (name: string) => `POST ${SITE}/api/auth/${name}`;
    const status = async (s: number) => (await run({ [path("email-hook")]: () => text(s), [path("sms-hook")]: () => text(s) })).results;
    expect(line(await status(401), "email.hook")).toBe("PASS ok");
    expect(line(await status(404), "email.hook")).toBe("FAIL not_deployed");
    expect(line(await status(404), "sms.hook")).toBe("FAIL not_deployed");
    expect(line(await status(200), "sms.hook")).toBe("FAIL accepts_unsigned");
    expect(line(await status(204), "email.hook")).toBe("FAIL accepts_unsigned");
    expect(line(await status(500), "sms.hook")).toBe("WARN unexpected_status");
  });

  it("turns a thrown fetch and an aborted request into network and timeout, never an uncaught error", async () => {
    const timeout = Object.assign(new Error("aborted"), { name: "TimeoutError" });
    const { results } = await run({ [`GET ${SITE}/login`]: new TypeError("fetch failed"), [`POST ${SITE}/api/auth/sms-hook`]: timeout });
    expect(line(results, "site.login")).toBe("FAIL network");
    expect(line(results, "sms.hook")).toBe("FAIL timeout");
  });
});

describe("doctor, Web3 probe", () => {
  const settingsWithout = { [`GET ${SUPABASE}/auth/v1/settings`]: () => json({ external: { google: true, email: true } }) };
  const probes = (calls: Call[]) => calls.filter((c) => c.method === "POST" && c.url.includes("grant_type=web3"));

  it("issues exactly one probe when neither settings nor a token answer, and reads the answer", async () => {
    const on = await run(settingsWithout);
    expect(probes(on.calls)).toHaveLength(1);
    expect(line(on.results, "wallet.enabled")).toBe("PASS ok");
    const off = await run({ ...settingsWithout, [`POST ${SUPABASE}/auth/v1/token?grant_type=web3`]: () => json({ error_code: "web3_provider_disabled", msg: "Web3 provider is disabled" }, 400) });
    expect(line(off.results, "wallet.enabled")).toBe("WARN provider_off");
  });

  it("does not probe when settings carry web3 keys", async () => {
    const { calls, results } = await run();
    expect(probes(calls)).toHaveLength(0);
    expect(line(results, "wallet.enabled")).toBe("PASS ok");
    const off = await run({ [`GET ${SUPABASE}/auth/v1/settings`]: () => json({ external: { web3_ethereum: false, web3_solana: false } }) });
    expect(line(off.results, "wallet.enabled")).toBe("WARN provider_off");
  });

  it("does not probe when a Management token answers", async () => {
    const { calls, results } = await run({ ...settingsWithout, [`GET ${MGMT}`]: () => json(healthyManagement) }, { SUPABASE_ACCESS_TOKEN: TOKEN });
    expect(probes(calls)).toHaveLength(0);
    expect(line(results, "wallet.enabled")).toBe("PASS ok");
  });

  it("probes when the Management API denies the token", async () => {
    const { calls } = await run({ ...settingsWithout, [`GET ${MGMT}`]: () => text(403) }, { SUPABASE_ACCESS_TOKEN: TOKEN });
    expect(probes(calls)).toHaveLength(1);
  });
});

describe("doctor, Management API checks", () => {
  const withManagement = (patch: Record<string, unknown> = {}, env: Record<string, string | undefined> = {}) =>
    run({ [`GET ${MGMT}`]: () => json({ ...healthyManagement, ...patch }) }, { SUPABASE_ACCESS_TOKEN: TOKEN, ...env });

  it("is skipped without a token with one line and no request", async () => {
    const { results, calls } = await run();
    expect(results.filter((r) => r.id.startsWith("config."))).toEqual([{ level: "WARN", id: "config.management", reason: "skipped_no_token" }]);
    expect(calls.some((c) => c.url.includes("api.supabase.com"))).toBe(false);
  });

  it("is skipped when the project ref cannot be read from the URL", async () => {
    const { results } = await run({}, { SUPABASE_ACCESS_TOKEN: TOKEN, NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:3481", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: KEY });
    expect(line(results, "config.management")).toBe("WARN no_project_ref");
  });

  it("reports management_denied on 401 or 403 and keeps the public checks", async () => {
    for (const status of [401, 403]) {
      const { results } = await run({ [`GET ${MGMT}`]: () => text(status) }, { SUPABASE_ACCESS_TOKEN: TOKEN });
      expect(line(results, "config.management")).toBe("WARN management_denied");
      expect(line(results, "settings.reachable")).toBe("PASS ok");
      expect(results.some((r) => r.id === "config.phone_hook")).toBe(false);
    }
  });

  it("passes every config check on the healthy project", async () => {
    const { results } = await withManagement();
    expect(results.filter((r) => r.id.startsWith("config.") && r.level !== "PASS")).toEqual([]);
    expect(results.filter((r) => r.id.startsWith("config.")).map((r) => r.id)).toEqual([
      "config.management", "config.phone_hook", "config.email_rate", "config.sms_rate", "config.x_email_optional",
      "config.captcha", "config.site_url", "config.redirects", "config.web3", "config.hooks",
    ]);
  });

  it("covers the phone and hook combinations, including the live state of 2026-10-28", async () => {
    expect(line((await withManagement({ external_phone_enabled: false })).results, "config.phone_hook")).toBe("WARN phone_off_hook_on");
    expect(line((await withManagement({ hook_send_sms_enabled: false })).results, "config.phone_hook")).toBe("WARN phone_on_hook_off");
    expect(line((await withManagement({ external_phone_enabled: false, hook_send_sms_enabled: false })).results, "config.phone_hook")).toBe("WARN phone_off_hook_off");
  });

  it("applies the named rate thresholds", async () => {
    expect(line((await withManagement({ rate_limit_email_sent: EMAIL_RATE_FLOOR - 1 })).results, "config.email_rate")).toBe("WARN below_floor");
    expect(line((await withManagement({ rate_limit_email_sent: EMAIL_RATE_FLOOR })).results, "config.email_rate")).toBe("PASS ok");
    expect(line((await withManagement({ rate_limit_sms_sent: SMS_RATE_CEILING + 1 })).results, "config.sms_rate")).toBe("WARN above_ceiling");
    expect(line((await withManagement({ rate_limit_sms_sent: SMS_RATE_CEILING })).results, "config.sms_rate")).toBe("PASS ok");
  });

  it("flags X without optional email, and CAPTCHA in Supabase as a failure whatever the site key says", async () => {
    expect(line((await withManagement({ external_x_email_optional: false })).results, "config.x_email_optional")).toBe("WARN x_users_without_email_fail");
    // Email and wallet sign-in send no token, so CAPTCHA on breaks them with or without a site key.
    expect(line((await withManagement({ security_captcha_enabled: true })).results, "config.captcha")).toBe("FAIL captcha_on_email_wallet_no_token");
    expect(line((await withManagement({ security_captcha_enabled: true }, { NEXT_PUBLIC_TURNSTILE_SITE_KEY: "KEY" })).results, "config.captcha")).toBe("FAIL captcha_on_email_wallet_no_token");
    expect(line((await withManagement({}, { NEXT_PUBLIC_TURNSTILE_SITE_KEY: "KEY" })).results, "config.captcha")).toBe("WARN site_key_set_captcha_off");
  });

  it("requires the canonical host in the site URL", async () => {
    const { results } = await withManagement({ site_url: "https://other.example", uri_allow_list: `${SITE}/**` });
    expect(line(results, "config.site_url")).toBe("FAIL canonical_host_missing");
  });

  describe("redirect allow-list", () => {
    const redirects = async (settings: Record<string, unknown>) => line((await withManagement(settings)).results, "config.redirects");
    const OTHER = "https://other.example";

    it("passes when the Site URL is the canonical origin, whatever the list holds", async () => {
      expect(await redirects({ uri_allow_list: "" })).toBe("PASS ok");
      expect(await redirects({ uri_allow_list: `${SITE}/account` })).toBe("PASS ok");
    });

    it("passes when entries cover the callback (with its query) and the confirm URL", async () => {
      expect(await redirects({ site_url: OTHER, uri_allow_list: `${SITE}/**` })).toBe("PASS ok");
      expect(await redirects({ site_url: OTHER, uri_allow_list: `${SITE}/auth/callback*,${SITE}/auth/confirm` })).toBe("PASS ok");
    });

    it("fails a list whose only entry on the site is /account, naming both return URLs", async () => {
      expect(await redirects({ site_url: OTHER, uri_allow_list: `${SITE}/account` })).toBe("FAIL return_urls_not_allowed");
    });

    it("names the callback when only the confirm URL is covered, and treats a missing query pattern as uncovered", async () => {
      expect(await redirects({ site_url: OTHER, uri_allow_list: `${SITE}/auth/confirm` })).toBe("FAIL callback_url_not_allowed");
      expect(await redirects({ site_url: OTHER, uri_allow_list: `${SITE}/auth/callback,${SITE}/auth/confirm` })).toBe("FAIL callback_url_not_allowed");
    });

    it("warns, naming the confirm URL, when only the callback is covered", async () => {
      expect(await redirects({ site_url: OTHER, uri_allow_list: `${SITE}/auth/callback*` })).toBe("WARN confirm_url_not_allowed");
    });

    it("does not count preview-host wildcards as the canonical site", async () => {
      expect(await redirects({ site_url: OTHER, uri_allow_list: "https://*.vercel.app/**" })).toBe("FAIL return_urls_not_allowed");
    });
  });

  it("reports the Web3 chains and the email hook", async () => {
    expect(line((await withManagement({ external_web3_solana_enabled: false })).results, "config.web3")).toBe("WARN chain_off");
    expect(line((await withManagement({ external_web3_solana_enabled: false, external_web3_ethereum_enabled: false })).results, "config.web3")).toBe("WARN provider_off");
    expect(line((await withManagement({ hook_send_email_enabled: false })).results, "config.hooks")).toBe("WARN email_hook_off");
    expect(line((await withManagement({ hook_send_sms_enabled: false })).results, "config.hooks")).toBe("WARN sms_hook_off");
  });

  it("never guesses a field: an absent name is field_not_reported", async () => {
    const { results } = await run({ [`GET ${MGMT}`]: () => json({}) }, { SUPABASE_ACCESS_TOKEN: TOKEN });
    for (const id of ["config.phone_hook", "config.email_rate", "config.sms_rate", "config.x_email_optional", "config.captcha", "config.site_url", "config.redirects", "config.web3", "config.hooks"]) {
      expect(line(results, id), id).toBe("WARN field_not_reported");
    }
  });
});

describe("doctor, exit codes and config", () => {
  const r = (level: DoctorResult["level"], id = "x.y"): DoctorResult => ({ level, id, reason: "ok" });

  it("exits 0 without a FAIL, 1 with one, and 1 on a WARN only under strict", () => {
    expect(exitCode([r("PASS")], { strict: false })).toBe(0);
    expect(exitCode([r("PASS"), r("WARN")], { strict: false })).toBe(0);
    expect(exitCode([r("PASS"), r("WARN")], { strict: true })).toBe(1);
    expect(exitCode([r("PASS"), r("FAIL")], { strict: false })).toBe(1);
  });

  it("cannot run without Supabase config, and says only the reason code", async () => {
    for (const [env, reason] of [
      [{}, "missing_supabase_url"],
      [{ NEXT_PUBLIC_SUPABASE_URL: SUPABASE }, "missing_supabase_key"],
      [{ NEXT_PUBLIC_SUPABASE_URL: "not a url", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: KEY }, "invalid_supabase_url"],
    ] as const) {
      const results = await runDoctor({ fetch: (() => Promise.reject(new Error("no network expected"))) as typeof fetch, env });
      expect(results).toEqual([{ level: "FAIL", id: "config.env", reason }]);
      expect(exitCode(results, { strict: false })).toBe(2);
    }
  });

  it("maps a doctor runner throw to FAIL config.env internal_error with exit 2", () => {
    const results = [{ level: "FAIL", id: "config.env", reason: "internal_error" }] as const;
    expect(exitCode([...results], { strict: false })).toBe(2);
    expect(renderResults([...results])[0]).toMatch(/^FAIL\s+config\.env\s+internal_error$/);
  });

  it("takes the site from the flag, then the environment, then the default", () => {
    const base = { NEXT_PUBLIC_SUPABASE_URL: SUPABASE, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: KEY };
    const site = (cfg: DoctorConfig | DoctorConfigError) => ("error" in cfg ? cfg.error : cfg.site);
    expect(site(readConfig({ ...base, NEXT_PUBLIC_SITE_URL: "https://env.example/" }, "https://flag.example/path"))).toBe("https://flag.example");
    expect(site(readConfig({ ...base, NEXT_PUBLIC_SITE_URL: "https://env.example/" }))).toBe("https://env.example");
    expect(site(readConfig(base))).toBe("https://www.spectrumweb.co");
    expect(site(readConfig(base, "nonsense"))).toBe("invalid_site_url");
  });
});

describe("doctor, read-only and secrecy", () => {
  it("sends only GET, plus POST to the two hook paths and the single Web3 probe, and the token only to the Management API by GET", async () => {
    const { calls } = await run(
      { [`GET ${SUPABASE}/auth/v1/settings`]: () => json({ external: { google: true } }), [`GET ${MGMT}`]: () => text(403) },
      { SUPABASE_ACCESS_TOKEN: TOKEN },
    );
    const posts = calls.filter((c) => c.method === "POST").map((c) => c.url);
    expect(calls.every((c) => c.method === "GET" || c.method === "POST")).toBe(true);
    expect(posts.sort()).toEqual([`${SITE}/api/auth/email-hook`, `${SITE}/api/auth/sms-hook`, `${SUPABASE}/auth/v1/token?grant_type=web3`].sort());
    const withToken = calls.filter((c) => Object.keys(c.headers).some((h) => h.toLowerCase() === "authorization"));
    expect(withToken.map((c) => `${c.method} ${c.url}`)).toEqual([`GET ${MGMT}`]);
    const hosts = new Set(calls.map((c) => new URL(c.url).host));
    expect([...hosts].sort()).toEqual(["abcdefghij.supabase.co", "api.supabase.com", "www.example.test"]);
    for (const c of calls.filter((c) => c.method === "POST" && c.url.startsWith(SITE))) expect(Object.keys(c.headers).map((h) => h.toLowerCase())).not.toContain("authorization");
  });

  it("never puts an environment value or response text into a rendered line", async () => {
    const hostile = (label: string) => `${label}-1058675582183-hvvrr35m6sth9s3jmlb4nmjsh3nfot5i.apps.googleusercontent.com eyJhbGciOiJFUzI1NiJ9.payload sbp_0123456789abcdef`;
    const { results } = await run(
      {
        [`GET ${SUPABASE}/auth/v1/settings`]: () => json({ external: { google: true, email: true, phone: false, hostile: hostile("SETTINGS-SENTINEL") }, note: hostile("NOTE-SENTINEL") }),
        [`GET ${SUPABASE}/auth/v1/.well-known/jwks.json`]: () => json({ keys: [{ alg: "ES256", x: hostile("JWKS-SENTINEL") }] }),
        [`POST ${SITE}/api/auth/sms-hook`]: () => text(500, hostile("BODY-SENTINEL")),
        [`GET ${SUPABASE}/auth/v1/authorize?provider=google`]: () => redirect(`https://accounts.google.com/?client_id=${hostile("LOC-SENTINEL")}`),
        [`GET ${MGMT}`]: () => json({ ...healthyManagement, external_google_client_id: hostile("CLIENT-ID-SENTINEL"), site_url: "https://other.example/SITEURL-SENTINEL" }),
      },
      { SUPABASE_ACCESS_TOKEN: TOKEN, NEXT_PUBLIC_TURNSTILE_SITE_KEY: "TURNSTILE-SENTINEL" },
    );
    const output = renderResults(results).join("\n") + JSON.stringify(results);
    for (const sentinel of [KEY, TOKEN, "SECRET-SENTINEL", "SETTINGS-SENTINEL", "NOTE-SENTINEL", "JWKS-SENTINEL", "BODY-SENTINEL", "LOC-SENTINEL", "CLIENT-ID-SENTINEL", "SITEURL-SENTINEL", "TURNSTILE-SENTINEL", "googleusercontent", "eyJ", "sbp_", SUPABASE, "abcdefghij", "example.test"]) {
      expect(output, sentinel).not.toContain(sentinel);
    }
  });

  it("renders PASS, WARN and FAIL lines of id and reason code plus a count summary", () => {
    const lines = renderResults([
      { level: "PASS", id: "a.b", reason: "ok" },
      { level: "WARN", id: "c.d", reason: "provider_off" },
      { level: "FAIL", id: "e.f", reason: "network" },
    ]);
    expect(lines).toHaveLength(4);
    expect(lines[0]).toMatch(/^PASS +a\.b +ok$/);
    expect(lines[1]).toMatch(/^WARN +c\.d +provider_off$/);
    expect(lines[2]).toMatch(/^FAIL +e\.f +network$/);
    expect(lines[3]).toBe("summary  pass=1 warn=1 fail=1");
  });
});
