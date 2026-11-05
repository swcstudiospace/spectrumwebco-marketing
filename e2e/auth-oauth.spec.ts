import { expect, test, type Page } from "@playwright/test";
import { auth } from "@/lib/content";
import { must } from "@/lib/must";
import { FAKE_PORT, NAVIGATION_TIMEOUT, PROFILES, WAIT_TIMEOUT, WEB_PORT, fake, key, openLogin, press, stubAccount, waitForRequest } from "./support/login";

// Google and X sign-in from /login at a desktop and a phone viewport. The keys are same-tab links to the server
// start route, so the assertions are on what the fake Supabase records and on where the browser ends up, never on
// how the navigation began.

const STATUS = "p.auth__status";
const PROVIDERS = [
  { id: "google", label: auth.methods.google },
  { id: "x", label: auth.methods.x },
] as const;
type Provider = (typeof PROVIDERS)[number];

const INSTAGRAM_IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/21C62 Instagram 315.0.0.29.109 (iPhone14,5; iOS 17_2; en_AU; en-AU; scale=3.00; 1170x2532; 538002345)";
const FACEBOOK_ANDROID = "Mozilla/5.0 (Linux; Android 12; SM-G991B Build/SP1A.210812.016; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.6099.144 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/443.0.0.30.109;]";
const UNKNOWN_AGENT = "SomeNewBrowser/9.9 (Unknown OS 1.0)";

// The e2e servers pin NEXT_PUBLIC_SITE_URL to this origin (e2e/support/env.mjs), so the redirects and the callback come
// back to it. The PKCE verifier cookie belongs to one host, so the page is opened on that same origin.
const APP = `http://127.0.0.1:${WEB_PORT}`;

test.describe.configure({ timeout: 120_000 });
test.use({ baseURL: APP });
// Sign-in does not depend on the 3D stage: without WebGL the page takes its CSS fallback instead of starving the page (see e2e/login.spec.ts).
test.use({ launchOptions: { args: ["--disable-3d-apis"] } });

// Same rule as guardHermetic in support/login.ts: only the app origin and the fake Supabase are admitted.
function guardHermetic(page: Page) {
  const allowed = new Set([`127.0.0.1:${WEB_PORT}`, `127.0.0.1:${FAKE_PORT}`]);
  const leaked: string[] = [];
  void page.route(
    (url) => /^https?:$/.test(url.protocol) && !allowed.has(url.host),
    (route) => {
      leaked.push(route.request().url());
      return route.abort();
    },
  );
  return { leaks: () => leaked };
}

const link = (page: Page, provider: Provider) => page.locator(".auth-key", { hasText: provider.label });
const startLinks = (page: Page) => page.locator('a[href^="/auth/start"]');

// Same wait as openLogin for a page reached without page.goto("/login"): the keys are rendered and React owns them.
async function hydrated(page: Page) {
  const keys = page.locator(".auth__keys .auth-key");
  await expect(keys).toHaveCount(5, { timeout: NAVIGATION_TIMEOUT });
  await page.waitForFunction(() => Object.keys(document.querySelector(".auth__keys .auth-key") ?? {}).some((k) => k.startsWith("__reactProps")), undefined, { timeout: NAVIGATION_TIMEOUT });
}

// The notice replaces two keys, so the usual five-key wait does not apply.
async function openLoginInApp(page: Page) {
  await page.goto("/login", { timeout: NAVIGATION_TIMEOUT, waitUntil: "domcontentloaded" });
  await expect(page.locator(".oauth-notice")).toBeVisible({ timeout: NAVIGATION_TIMEOUT });
}

// Main-frame hops with query values redacted, to record the chain the browser really followed.
function trackChain(page: Page) {
  const hosts = new Map([
    [`127.0.0.1:${WEB_PORT}`, "app"],
    [`127.0.0.1:${FAKE_PORT}`, "fake-supabase"],
  ]);
  const chain: string[] = [];
  page.on("response", (res) => {
    if (!res.request().isNavigationRequest()) return;
    const url = new URL(res.url());
    const query = [...url.searchParams.keys()].map((name) => `${name}=…`).join("&");
    chain.push(`${res.status()} ${hosts.get(url.host) ?? url.host}${url.pathname}${query ? `?${query}` : ""}`);
  });
  return chain;
}

const chainPaths = (chain: string[]) => chain.map((hop) => hop.replace(/\?.*$/, ""));

async function authorizeCount() {
  return (await fake.requests({ method: "GET", path: "/auth/v1/authorize" })).length;
}

for (const profile of PROFILES) {
  test.describe(`google and x sign-in, ${profile.name}`, () => {
    test.use(profile.use);

    let leaks: () => string[];
    let pageErrors: string[];

    test.beforeEach(async ({ page }) => {
      await fake.reset();
      ({ leaks } = guardHermetic(page));
      pageErrors = [];
      page.on("pageerror", (err) => pageErrors.push(err.message));
    });

    test.afterEach(async () => {
      expect(leaks(), "requests that left for another host").toEqual([]);
      expect(await fake.unhandled(), "requests the fake does not implement").toEqual([]);
      expect(pageErrors, "page errors").toEqual([]);
      expect(await fake.requests({ path: "/auth/v1/otp" }), "no sign-in path may send a code or a link").toEqual([]);
    });

    for (const provider of PROVIDERS) {
      test(`${provider.id}: the first request after the tap is the provider's authorize request`, async ({ page, context }, testInfo) => {
        await openLogin(page);
        await expect(link(page, provider)).toHaveAttribute("href", new RegExp(`^/auth/start/${provider.id}\\?next=`));
        const chain = trackChain(page);
        const before = (await fake.requests()).length;

        await press(link(page, provider), page);
        await waitForRequest("GET", "/auth/v1/authorize", "browser");
        await expect(page.locator('[data-testid="fake-idp"]')).toBeVisible({ timeout: NAVIGATION_TIMEOUT });

        const slice = (await fake.requests()).slice(before);
        expect(`${slice[0]?.method} ${slice[0]?.path}`).toBe("GET /auth/v1/authorize");
        const { query } = must(slice[0], "authorize request");
        expect(query.provider).toBe(provider.id);
        expect(query.code_challenge, "PKCE challenge").toBeTruthy();
        expect(query.code_challenge_method).toMatch(/^s256$/i);
        if (provider.id === "google") expect(query.prompt).toBe("select_account");
        else expect(query).not.toHaveProperty("prompt");
        const redirect = new URL(must(query.redirect_to, "redirect_to"));
        expect(redirect.pathname).toBe("/auth/callback");
        expect(redirect.searchParams.get("provider")).toBe(provider.id);
        expect(redirect.searchParams.get("next")).toBe("/account");
        expect(slice.filter((r) => r.path === "/auth/v1/otp")).toEqual([]);

        const cookies = await context.cookies(APP);
        expect(cookies.some((c) => c.name.endsWith("-code-verifier")), "PKCE verifier cookie set on the redirect").toBe(true);

        expect(chainPaths(chain)).toEqual([`302 app/auth/start/${provider.id}`, "302 fake-supabase/auth/v1/authorize", "200 fake-supabase/__idp"]);
        testInfo.annotations.push({ type: "redirect chain", description: chain.join(" -> ") });
        console.log(`REDIRECT_CHAIN ${provider.id} ${profile.name}: ${chain.join(" -> ")}`);
      });
    }

    // Hosted Supabase lists only the legacy `twitter` key (false) while X OAuth2 is on, so the app asks the authorize endpoint.
    test("hosted settings shape (twitter false, no x key): X is decided by the authorize probe and stays enabled", async ({ page }) => {
      await fake.config({
        settings: { external: { twitter: false, x: null, google: true } },
        overrides: { "GET /auth/v1/authorize": { status: 302, headers: { location: "https://x.com/i/oauth2/authorize?client_id=1" } } },
      });
      await openLogin(page);
      await expect(key(page, "x")).toBeEnabled();
      await expect(key(page, "x").locator(".auth-key__soon")).toHaveCount(0);
      await expect(key(page, "google")).toBeEnabled();
      await expect(key(page, "google").locator(".auth-key__soon")).toHaveCount(0);
      await expect(key(page, "phone")).toBeDisabled();
      await expect(key(page, "phone").locator(".auth-key__soon")).toHaveCount(1);
      expect((await fake.requests({ method: "GET", path: "/auth/v1/authorize" })).some((r) => r.query.provider === "x" && r.source === "server")).toBe(true);
    });

    test.describe("without JavaScript", () => {
      test.use({ javaScriptEnabled: false });

      for (const provider of PROVIDERS) {
        test(`${provider.id} still reaches the provider`, async ({ page }) => {
          await page.goto("/login", { timeout: NAVIGATION_TIMEOUT, waitUntil: "domcontentloaded" });
          await expect(startLinks(page)).toHaveCount(2);
          await link(page, provider).click({ timeout: NAVIGATION_TIMEOUT });
          const authorize = await waitForRequest("GET", "/auth/v1/authorize", "browser");
          expect(authorize.query.provider).toBe(provider.id);
        });
      }
    });

    test("Back from the provider resets the keys, shows the return hint and allows a second start", async ({ page }) => {
      await openLogin(page);
      await press(link(page, PROVIDERS[0]), page);
      await expect(page.locator('[data-testid="fake-idp"]')).toBeVisible({ timeout: NAVIGATION_TIMEOUT });
      await page.goBack({ timeout: NAVIGATION_TIMEOUT, waitUntil: "domcontentloaded" });
      await hydrated(page);

      await expect(page.locator(".oauth-hint")).toBeVisible();
      for (const provider of PROVIDERS) await expect(link(page, provider)).not.toHaveAttribute("aria-disabled", "true");
      expect(await authorizeCount()).toBe(1);
      await press(link(page, PROVIDERS[0]), page);
      await expect.poll(authorizeCount, { timeout: NAVIGATION_TIMEOUT }).toBe(2);
    });

    test("a busy key blocks every other key and a bfcache return releases it", async ({ page }) => {
      await openLogin(page);
      // Keep the page on screen after the tap so the busy state can be observed. React has already handled the click
      // when it reaches the document, so defaultPrevented records whether the component refused it.
      await page.evaluate(() => {
        const seen: boolean[] = [];
        Object.defineProperty(window, "__clicks", { value: seen });
        document.addEventListener("click", (event) => {
          if (!(event.target instanceof Element) || !event.target.closest("a.auth-key")) return;
          seen.push(event.defaultPrevented);
          event.preventDefault();
        });
      });

      await press(link(page, PROVIDERS[0]), page);
      await expect(link(page, PROVIDERS[0])).toHaveAttribute("aria-busy", "true");
      await expect(link(page, PROVIDERS[1])).toHaveAttribute("aria-disabled", "true");
      await expect(page.locator("button.auth-key").first()).toBeDisabled();

      // A second tap while busy is refused. Playwright's own tap would wait for an enabled element, so the click is dispatched.
      await link(page, PROVIDERS[1]).dispatchEvent("click");
      await expect(link(page, PROVIDERS[0])).toHaveAttribute("aria-busy", "true");
      expect(await page.evaluate(() => Reflect.get(window, "__clicks"))).toEqual([false, true]);

      await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));
      for (const provider of PROVIDERS) {
        await expect(link(page, provider)).not.toHaveAttribute("aria-disabled", "true");
        await expect(link(page, provider)).not.toHaveAttribute("aria-busy", "true");
      }
      await expect(page.locator("button.auth-key").first()).toBeEnabled();
    });

    test("a return that skipped the callback shows the hint for that provider once", async ({ page }) => {
      await openLogin(page);
      await page.evaluate(() => {
        const now = Date.now();
        localStorage.setItem("auth.flow.v1", JSON.stringify({ v: 1, flowId: "abcdefghijklmnop", method: "x", phase: "handoff", startedAt: now, expiresAt: now + 300_000, returnTo: "/account", data: { provider: "x" } }));
      });
      await page.reload({ waitUntil: "domcontentloaded" });
      await hydrated(page);
      await expect(page.locator(".oauth-hint")).toBeVisible();
      expect(await page.evaluate(() => localStorage.getItem("auth.flow.v1"))).toBeNull();

      await page.reload({ waitUntil: "domcontentloaded" });
      await hydrated(page);
      await expect(page.locator(".oauth-hint")).toHaveCount(0);
    });

    test.describe("returns to /auth/callback", () => {
      const RETURNS: [name: string, query: string, expected: string][] = [
        ["cancel or deny", "error=access_denied&error_code=access_denied&error_description=denied", "cancelled"],
        ["an expired flow", "error=invalid_request&error_code=flow_state_expired", "interrupted_flow"],
        ["sign-ups closed", "error=access_denied&error_code=signup_disabled", "signup_disabled"],
        ["an unverified provider email", "error=server_error&error_code=provider_email_needs_verification", "email_needs_verification"],
        ["a provider error", "error=server_error&error_code=unexpected_failure&error_description=Error+getting+user+profile", "provider_error"],
        ["a code with no verifier cookie", "code=not-a-real-code", "interrupted_flow"],
      ];

      for (const [name, query, expected] of RETURNS) {
        test(`${name} ends on /login with a message and a reference`, async ({ page }) => {
          await page.goto(`/auth/callback?provider=google&next=%2Fguides&${query}`, { timeout: NAVIGATION_TIMEOUT, waitUntil: "domcontentloaded" });
          await hydrated(page);

          const url = new URL(page.url());
          expect(url.pathname).toBe("/login");
          expect(url.searchParams.get("error")).toBe(expected);
          expect(url.searchParams.get("ref")).toMatch(/^[a-z0-9]{6,16}$/);
          expect(url.searchParams.get("next")).toBe("/guides");
          expect(url.search).not.toContain("not-a-real-code");
          await expect(page.locator(STATUS)).not.toBeEmpty();
          await expect(page.locator(STATUS)).toHaveAttribute("data-ref", url.searchParams.get("ref") ?? "");
          for (const provider of PROVIDERS) await expect(link(page, provider)).not.toHaveAttribute("aria-disabled", "true");

          await press(link(page, PROVIDERS[0]), page);
          await expect.poll(authorizeCount, { timeout: NAVIGATION_TIMEOUT }).toBe(1);
        });
      }

      test("the callback never echoes the code or the provider's description", async ({ request }) => {
        const res = await request.get("/auth/callback?code=SECRETCODE0123456789&error=server_error&error_description=PRIVATE-DESCRIPTION", { maxRedirects: 0 });
        expect(res.status()).toBeGreaterThanOrEqual(300);
        const location = res.headers().location ?? "";
        expect(location).toContain("/login?error=provider_error");
        expect(location).not.toMatch(/SECRETCODE|PRIVATE-DESCRIPTION/);
        expect(await res.text()).not.toMatch(/SECRETCODE|PRIVATE-DESCRIPTION/);
        expect(res.headers()["cache-control"]).toContain("no-store");
      });

      test("an email-link style return with no provider still exchanges the code and follows a safe next", async ({ page, context }) => {
        // The member lookup after a successful exchange is a REST call the fake does not implement.
        await fake.config({ overrides: { "GET /rest/v1/site_profiles": { status: 200, body: { id: "existing-member" } } } });
        await stubAccount(page);
        // A verifier cookie is what the flow's own start leaves behind; the fake accepts any code that comes with one.
        await page.request.get("/auth/start/google", { maxRedirects: 0 });
        expect((await context.cookies()).some((c) => c.name.endsWith("-code-verifier"))).toBe(true);

        const res = await page.request.get("/auth/callback?code=fake-auth-code&next=%2Faccount", { maxRedirects: 0 });
        expect(res.status()).toBeGreaterThanOrEqual(300);
        expect(new URL(res.headers().location ?? "").pathname).toBe("/account");
        const grants = await fake.requests({ method: "POST", path: "/auth/v1/token" });
        expect(grants.map((g) => g.query.grant_type)).toEqual(["pkce"]);

        const unsafe = await page.request.get("/auth/callback?code=fake-auth-code&next=%2F%2Fevil.example", { maxRedirects: 0 });
        expect(new URL(unsafe.headers().location ?? "", "http://x.invalid").host).not.toBe("evil.example");
      });
    });

    test("the start route answers 404 for any other provider", async ({ request }) => {
      const res = await request.get("/auth/start/facebook", { maxRedirects: 0 });
      expect(res.status()).toBe(404);
      expect(await fake.requests({ path: "/auth/v1/authorize" })).toEqual([]);
    });

    test.describe("in-app browsers", () => {
      for (const [name, userAgent, android] of [
        ["Instagram on iOS", INSTAGRAM_IOS, false],
        ["Facebook on Android", FACEBOOK_ANDROID, true],
      ] as const) {
        test.describe(name, () => {
          test.use({ userAgent });

          test.beforeEach(async () => {
            await fake.config({ settings: { external: { phone: true } } });
          });

          test("shows the notice instead of the Google and X keys and keeps the other methods", async ({ page }) => {
            await openLoginInApp(page);
            await expect(startLinks(page)).toHaveCount(0);
            const keys = page.locator(".auth__keys button.auth-key");
            await expect(keys).toHaveCount(3);
            for (let n = 0; n < 3; n += 1) await expect(keys.nth(n)).toBeEnabled();
            // This origin is http, and an intent is only ever built for an https page.
            await expect(page.locator('a[href^="intent://"]')).toHaveCount(0);
          });

          if (android) {
            test("offers Open in Chrome as an intent that falls back to the https page", async ({ page }) => {
              // Serve the app under an https origin without leaving the machine: the route answers every request.
              await page.route("https://swc.test/**", async (route) => route.fulfill({ response: await route.fetch({ url: route.request().url().replace("https://swc.test", APP) }) }));
              try {
                await page.goto("https://swc.test/login", { timeout: NAVIGATION_TIMEOUT, waitUntil: "domcontentloaded" });
                await expect(page.locator(".oauth-notice")).toBeVisible({ timeout: NAVIGATION_TIMEOUT });
                const href = (await page.locator('a[href^="intent://"]').getAttribute("href", { timeout: WAIT_TIMEOUT })) ?? "";
                expect(href).toMatch(/^intent:\/\/swc\.test\/login\?next=%2Faccount#Intent;scheme=https;package=com\.android\.chrome;S\.browser_fallback_url=/);
                expect(decodeURIComponent(must(href.split("S.browser_fallback_url=")[1], "fallback URL").replace(/;end$/, ""))).toBe("https://swc.test/login?next=%2Faccount");
              } finally {
                // Next's prefetches (e.g. /blog?_rsc) can still be inside the handler after the last assertion; let them finish before the test ends.
                await page.unrouteAll({ behavior: "ignoreErrors" });
              }
            });
          }

          test("Show the keys anyway restores both links", async ({ page }) => {
            await openLoginInApp(page);
            await page.locator(".oauth-notice__override").click({ timeout: NAVIGATION_TIMEOUT });
            await expect(page.locator(".oauth-notice")).toHaveCount(0);
            await expect(startLinks(page)).toHaveCount(2);
          });

          test("the server never gates on the user agent", async ({ request }) => {
            const res = await request.get("/auth/start/google", { maxRedirects: 0, headers: { "user-agent": userAgent } });
            expect(res.status()).toBe(302);
            expect(res.headers().location).toContain("/auth/v1/authorize");
          });

          test("Copy link puts the login URL on the clipboard", async ({ page, context }) => {
            await context.grantPermissions(["clipboard-read", "clipboard-write"]);
            await openLoginInApp(page);
            await page.locator(".oauth-notice .btn--secondary").click({ timeout: NAVIGATION_TIMEOUT });
            await expect.poll(() => page.evaluate(() => navigator.clipboard.readText()), { timeout: WAIT_TIMEOUT }).toBe(`${APP}/login?next=%2Faccount`);
            // The confirmation goes through the auth status, the one live region on the surface; no toast is raised beside it.
            await expect(page.locator(".auth__status")).toHaveText("Link copied. Paste it into your browser.");
            await expect(page.locator(".auth [role=status]")).toHaveCount(1);
            await expect(page.locator(".swc-toast")).toHaveCount(0);
            await expect(page.locator(".oauth-notice__link")).toHaveCount(0);
          });

          test("without the Clipboard API the link is shown selected and copied by the old command", async ({ page }) => {
            await page.addInitScript(() => {
              Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined });
              const commands: string[] = [];
              Object.defineProperty(window, "__commands", { value: commands });
              document.execCommand = (command: string) => {
                commands.push(command);
                return true;
              };
            });
            await openLoginInApp(page);
            await page.locator(".oauth-notice .btn--secondary").click({ timeout: NAVIGATION_TIMEOUT });
            const field = page.locator(".oauth-notice__link");
            await expect(field).toBeVisible();
            await expect(field).toHaveValue(`${APP}/login?next=%2Faccount`);
            const selected = await field.evaluate((input: HTMLInputElement) => input.selectionStart === 0 && input.selectionEnd === input.value.length);
            expect(selected).toBe(true);
            expect(await page.evaluate(() => Reflect.get(window, "__commands"))).toEqual(["copy"]);
            await expect(page.locator(".auth__status")).toHaveText("Link copied. Paste it into your browser.");
            await expect(page.locator(".auth [role=status]")).toHaveCount(1);
            await expect(page.locator(".swc-toast")).toHaveCount(0);
          });
        });
      }
    });

    test.describe("an unrecognised browser", () => {
      test.use({ userAgent: UNKNOWN_AGENT });

      test("is never blocked", async ({ page }) => {
        await openLogin(page);
        await expect(startLinks(page)).toHaveCount(2);
        await expect(page.locator(".oauth-notice")).toHaveCount(0);
      });
    });
  });
}
