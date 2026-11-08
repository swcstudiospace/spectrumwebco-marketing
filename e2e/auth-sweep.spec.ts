import { expect, test, type Page } from "@playwright/test";
import { authMessages } from "@/lib/auth/core/catalog";
import { describe as describeFailure, failure, type AuthErrorCode } from "@/lib/auth/core/errors";
import { auth } from "@/lib/content";
import { must } from "@/lib/must";
import { APP_ORIGIN, NAVIGATION_TIMEOUT, SWEEP_PROFILES, WAIT_TIMEOUT, fake, guardHermetic, key, mockEthereum, mockSolana, openLogin, press, stubAccount, waitForRequest } from "./support/login";

// Phase 57: the cross-method sweep of the /login screen. Each method has its own spec for detail (auth-oauth,
// auth-phone, auth-wallet); this one owns what the methods share: availability, key order, the single live region,
// failure landing and focus, the support details, busy and stuck states, touch sizes and overflow, and one profile
// per member. Hermetic by rule: the app and the fake Supabase are the only hosts any request may name, and every
// test ends by asserting that, plus no page error and no request the fake does not implement.

const STATUS = ".auth [role=status]";
const LIVE = ".auth [role=status], .auth [role=alert], .auth [aria-live]";
const SUBMIT = "form.auth__panel button[type=submit]";
const REF = "abcd2345";
const KEYS = ["google", "x", "email", "phone", "wallet"] as const;
type KeyId = (typeof KEYS)[number];

test.describe.configure({ timeout: 180_000 });
// The 3D stage starves the page under software WebGL; without it the page takes its CSS fallback (see e2e/login.spec.ts).
// The app opens on APP_ORIGIN (support/login.ts) because a Google or X round trip lands on the origin the e2e servers pin.
test.use({ baseURL: APP_ORIGIN, launchOptions: { args: ["--disable-3d-apis"] } });

const status = (page: Page) => page.locator(STATUS);
const isPhone = (name: string) => name !== "desktop";

// The keys are rendered and React owns them: a page reached without openLogin (back navigation, a callback).
async function hydrated(page: Page) {
  await expect(page.locator(".auth__keys .auth-key")).toHaveCount(5, { timeout: NAVIGATION_TIMEOUT });
  await page.waitForFunction(() => Object.keys(document.querySelector(".auth__keys .auth-key") ?? {}).some((k) => k.startsWith("__reactProps")), undefined, { timeout: NAVIGATION_TIMEOUT });
}

async function enabled(page: Page, id: KeyId) {
  const element = key(page, id);
  return (await element.isEnabled()) && (await element.getAttribute("aria-disabled")) !== "true";
}

// A hand-off that never leaves the page: the click is recorded by the app, then the navigation is cancelled.
function keepOnPage(page: Page) {
  return page.addInitScript(() =>
    document.addEventListener("click", (event) => {
      if (event.target instanceof Element && event.target.closest("a[data-wallet], a.auth-key")) event.preventDefault();
    }),
  );
}

type Shape = { id: string; email?: string | null; phone?: string | null; user_metadata?: Record<string, unknown> };

for (const profile of SWEEP_PROFILES) {
  test.describe(`auth sweep, ${profile.name}`, () => {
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
    });

    // 1 and 2: availability, order and the one live region, in every state the settings can put the screen in.
    const STATES: { name: string; config: Parameters<typeof fake.config>[0]; usable: readonly KeyId[] }[] = [
      { name: "every method on", config: { settings: { external: { phone: true } } }, usable: KEYS },
      { name: "text sign-in off", config: {}, usable: ["google", "x", "email", "wallet"] },
      { name: "settings unreachable", config: { overrides: { "GET /auth/v1/settings": { status: 500, body: { code: 500, msg: "down" } } } }, usable: ["email"] },
      { name: "everything off", config: { settings: { external: { email: false, google: false, x: false, phone: false, web3_ethereum: false, web3_solana: false } } }, usable: [] },
    ];

    for (const state of STATES) {
      test(`availability and order: ${state.name}`, async ({ page }) => {
        await fake.config(state.config);
        await openLogin(page);

        await expect(page.locator(".auth__keys .auth-key .auth-key__label")).toHaveText([auth.methods.google, auth.methods.x, auth.methods.email, auth.methods.phone, auth.methods.wallet]);
        for (const id of KEYS) {
          const on = state.usable.includes(id);
          expect(await enabled(page, id), `${id} usable`).toBe(on);
          // A switched-off key says so in its own text: never a dead end.
          await expect(key(page, id).locator(".auth-key__soon")).toHaveCount(on ? 0 : 1);
        }
        await expect(page.locator(LIVE)).toHaveCount(1);
        if (state.usable.length === 0) {
          await expect(status(page)).toHaveText(auth.states.keyless);
          await expect(status(page)).not.toHaveClass(/auth__status--(error|ok)/);
        } else {
          await expect(status(page)).toBeEmpty();
        }
      });
    }

    test("one live region stays the only one while panels open", async ({ page }) => {
      await fake.config({ settings: { external: { phone: true } } });
      await openLogin(page);
      for (const id of ["email", "phone"] as const) {
        await press(key(page, id), page);
        await expect(key(page, id)).toHaveAttribute("aria-expanded", "true");
        await expect(page.locator(LIVE)).toHaveCount(1);
      }
      await press(page.locator(".auth__trouble"), page);
      await expect(page.locator(LIVE)).toHaveCount(1);
    });

    // 3: Google and X.
    for (const provider of ["google", "x"] as const) {
      test(`${provider} starts a PKCE flow, never sends email, and comes back usable`, async ({ page }) => {
        await openLogin(page);
        await press(key(page, provider), page);

        const authorize = await waitForRequest("GET", "/auth/v1/authorize", "browser");
        expect(authorize.query.provider).toBe(provider);
        expect(authorize.query.code_challenge_method).toMatch(/^s256$/i);
        await expect(page.locator('[data-testid="fake-idp"]')).toBeVisible({ timeout: NAVIGATION_TIMEOUT });
        expect(await fake.requests({ path: "/auth/v1/otp" })).toEqual([]);

        await page.goBack({ timeout: NAVIGATION_TIMEOUT, waitUntil: "domcontentloaded" });
        await hydrated(page);
        for (const id of KEYS.filter((k) => k !== "phone")) expect(await enabled(page, id), `${id} usable after Back`).toBe(true);
      });
    }

    // 4: a failure that arrives in the URL: message, reference, support details, no PII, no stolen focus.
    test("a failure in the URL shows its message, reference and support details without personal data", async ({ page }) => {
      const beacons: string[] = [];
      await page.route((url) => url.pathname === "/api/auth/event", (route) => {
        beacons.push(route.request().postData() ?? "");
        return route.fulfill({ status: 204 });
      });
      const codes: AuthErrorCode[] = ["cancelled", "interrupted_flow", "provider_error", "callback_invalid", "rate_limited"];

      for (const code of codes) {
        await openLogin(page, `?error=${code}&ref=${REF}`);
        const message = authMessages[code];
        await expect(status(page)).toHaveText(message.text);
        if (message.tone === "error") await expect(status(page)).toHaveClass(/auth__status--error/);
        else await expect(status(page)).not.toHaveClass(/auth__status--error/);
        await expect(page.locator(".auth__ref code")).toHaveText(REF);
        await expect(page.locator(LIVE)).toHaveCount(1);

        const support = page.locator("details.auth__support");
        await expect(support).toHaveCount(1);
        // The failure names no method, so nothing is focused for the visitor.
        expect(await page.evaluate(() => Boolean(document.activeElement?.closest(".auth")))).toBe(false);
        await press(support.locator("summary"), page);
        await expect(support).toContainText(REF);
        await expect(support).toContainText(code);

        const shown = await support.innerText();
        const userAgent = await page.evaluate(() => navigator.userAgent);
        expect(shown).not.toContain("@");
        expect(shown).not.toMatch(/0x[0-9a-f]{40}/i);
        expect(shown).not.toContain(userAgent);
        expect(shown).not.toMatch(/Mozilla|AppleWebKit|\d+\.\d+\.\d+\.\d+/);
      }

      await openLogin(page, `?error=not-a-code&ref=${REF}`);
      await expect(status(page)).toHaveText(authMessages.unexpected.text);

      await expect.poll(() => beacons.some((body) => JSON.parse(body).event === "support"), { timeout: WAIT_TIMEOUT }).toBe(true);
      const userAgent = await page.evaluate(() => navigator.userAgent);
      for (const body of beacons) {
        expect(body.length, "beacon size").toBeLessThanOrEqual(1024);
        expect(body).not.toContain("@");
        expect(body).not.toMatch(/0x[0-9a-f]{40}/i);
        expect(body).not.toContain(userAgent);
        expect(body).not.toMatch(/Mozilla|AppleWebKit/);
      }
    });

    // 5: email, with the failure kept on the panel.
    test("email: a rate limit lands on the panel with its support details, and a retry succeeds", async ({ page }) => {
      await openLogin(page);
      await press(key(page, "email"), page);
      await expect(page.locator("#auth-email")).toBeFocused();
      await page.locator("#auth-email").fill("person@example.com");
      await fake.config({ overrides: { "POST /auth/v1/otp": { status: 429, body: { code: 429, error_code: "over_email_send_rate_limit", msg: "email rate limit exceeded" } } } });
      await press(page.locator(SUBMIT), page);

      await expect(status(page)).toHaveClass(/auth__status--error/);
      const rateLimited = describeFailure(failure("rate_limited", "email"));
      if (!rateLimited) throw new Error("the rate_limited copy is synchronous");
      await expect(status(page)).toHaveText(rateLimited.text);
      const reference = await status(page).getAttribute("data-ref");
      expect(reference).toMatch(/^[a-z0-9]{6,16}$/);
      await expect(page.locator(".auth__ref code")).toHaveText(reference ?? "");
      await expect(page.locator("details.auth__support")).toHaveCount(1);
      await expect(page.locator('[data-auth-slot="email"] button[type=submit]')).toBeFocused();

      await fake.config({ overrides: { "POST /auth/v1/otp": null } });
      await press(page.locator(SUBMIT), page);
      await expect(status(page)).toHaveClass(/auth__status--ok/);
      await expect(status(page)).toHaveText(auth.states.emailSent);
      await expect(page.locator("details.auth__support")).toHaveCount(0);
      const sent = await fake.requests({ method: "POST", path: "/auth/v1/otp" });
      expect(sent.at(-1)?.body?.email).toBe("person@example.com");
    });

    // 6: text sign-in.
    test("phone: an Australian number becomes E.164, the code is verified, and a refusing provider ends in a message", async ({ page }) => {
      await fake.config({ settings: { external: { phone: true } } });
      await stubAccount(page);
      await openLogin(page);
      await press(key(page, "phone"), page);
      await page.locator("#auth-phone").fill("0412 345 678");
      await press(page.locator(SUBMIT), page);
      const otp = await waitForRequest("POST", "/auth/v1/otp");
      expect(otp.body?.phone).toBe("+61412345678");
      await page.locator("#auth-code").fill("123456");
      await press(page.locator(SUBMIT), page);
      const verify = await waitForRequest("POST", "/auth/v1/verify");
      expect(verify.body).toMatchObject({ type: "sms", phone: "+61412345678", token: "123456" });
      await expect(page).toHaveURL(/\/account$/, { timeout: WAIT_TIMEOUT });
    });

    test("phone: a provider that is switched off gets the same explanation as its disabled key", async ({ page }) => {
      await fake.config({ settings: { external: { phone: true } }, overrides: { "POST /auth/v1/otp": { status: 400, body: { code: 400, error_code: "phone_provider_disabled", msg: "Unsupported phone provider" } } } });
      await openLogin(page);
      await press(key(page, "phone"), page);
      await page.locator("#auth-phone").fill("0412 345 678");
      await press(page.locator(SUBMIT), page);
      await expect(status(page)).toHaveText(authMessages.sms_unavailable.text);
      await expect(status(page)).toHaveClass(/auth__status--error/);
      await expect(page.locator("details.auth__support")).toHaveCount(1);
    });

    // 7: wallets.
    test("wallet: with no wallet on the page and ?wallet=1 the panel opens and offers wallet apps", async ({ page }) => {
      await openLogin(page, "?wallet=1");
      const sheet = page.getByRole("dialog");
      await expect(sheet).toBeVisible({ timeout: NAVIGATION_TIMEOUT });
      expect(await sheet.locator("a[data-wallet]").count()).toBeGreaterThan(0);
      for (const href of await sheet.locator("a[data-wallet]").evaluateAll((anchors) => anchors.map((a) => a.getAttribute("href") ?? ""))) expect(href).toMatch(/^https:\/\//);
      expect(await fake.requests({ path: "/auth/v1/token" })).toEqual([]);
    });

    test("wallet: an Ethereum wallet signs in through the web3 grant and is only asked to connect and sign", async ({ page }) => {
      const calls = await mockEthereum(page);
      await stubAccount(page);
      await openLogin(page, "?wallet=1");
      await press(page.getByRole("button", { name: /^Continue with / }), page);
      const grant = await waitForRequest("POST", "/auth/v1/token", "browser");
      expect(grant.query.grant_type).toBe("web3");
      expect(grant.body?.chain).toBe("ethereum");
      await expect(page).toHaveURL(/\/account$/, { timeout: WAIT_TIMEOUT });
      expect(calls.length).toBeGreaterThan(0);
      for (const method of calls) expect(["eth_requestAccounts", "eth_chainId", "personal_sign"], `${method} is not a transaction, approval or chain switch`).toContain(method);
    });

    test("wallet: a Solana wallet signs in through the web3 grant and is only asked to connect and sign in", async ({ page }) => {
      const calls = await mockSolana(page);
      await stubAccount(page);
      await openLogin(page, "?wallet=1");
      await press(page.getByRole("button", { name: /^Continue with / }), page);
      const grant = await waitForRequest("POST", "/auth/v1/token", "browser");
      expect(grant.query.grant_type).toBe("web3");
      expect(grant.body?.chain).toBe("solana");
      await expect(page).toHaveURL(/\/account$/, { timeout: WAIT_TIMEOUT });
      expect(calls.length).toBeGreaterThan(0);
      for (const method of calls) expect(["connect", "signIn"], `${method} is not a transaction`).toContain(method);
    });

    // 8: busy and stuck.
    test("busy: every key is locked while a request is in flight and released when it fails", async ({ page }) => {
      await fake.config({ overrides: { "POST /auth/v1/otp": { status: 500, body: { code: 500, error_code: "unexpected_failure", msg: "boom" }, delayMs: 4000, once: true } } });
      await openLogin(page);
      await press(key(page, "email"), page);
      await page.locator("#auth-email").fill("person@example.com");
      await press(page.locator(SUBMIT), page);

      await expect(status(page)).toHaveText(auth.states.working);
      for (const id of ["google", "x"] as const) await expect(key(page, id)).toHaveAttribute("aria-disabled", "true");
      for (const id of ["email", "wallet"] as const) await expect(key(page, id)).toBeDisabled();
      await expect(page.locator(LIVE)).toHaveCount(1);

      await expect(status(page)).toHaveClass(/auth__status--error/, { timeout: WAIT_TIMEOUT });
      for (const id of ["google", "x", "email", "wallet"] as const) expect(await enabled(page, id), `${id} usable again`).toBe(true);
    });

    test("stuck: a wallet hand-off with nothing left to resume it ends in a failure, not a permanent busy screen", async ({ page }) => {
      await keepOnPage(page);
      await openLogin(page, "?wallet=1");
      const link = page.getByRole("dialog").locator("a[data-wallet]").first();
      await expect(link).toBeVisible({ timeout: NAVIGATION_TIMEOUT });
      await press(link, page);
      await expect(key(page, "google")).toHaveAttribute("aria-disabled", "true");

      await page.evaluate(() => {
        localStorage.removeItem("auth.flow.v1");
        sessionStorage.removeItem("auth.flow.v1");
        document.dispatchEvent(new Event("visibilitychange"));
      });
      await expect(status(page)).toHaveText(authMessages.connection_timeout.text, { timeout: WAIT_TIMEOUT });
      await expect(key(page, "google")).not.toHaveAttribute("aria-disabled", "true");
    });

    // 9: touch sizes, text size, overflow and motion, on the phones.
    if (isPhone(profile.name)) {
      const measure = (page: Page) =>
        page.evaluate(() => {
          const root = document.querySelector(".auth");
          if (!root) return { small: ["no .auth element"], wide: [], zoom: [] };
          const label = (el: Element) => `${el.tagName.toLowerCase()}.${String(el.getAttribute("class") ?? "").split(" ")[0]}`;
          const small: string[] = [];
          for (const el of root.querySelectorAll("button, a[href], input:not([type=hidden]), summary, select, textarea")) {
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0 || el.closest("p")) continue;
            if (rect.width < 43.5 || rect.height < 43.5) small.push(`${label(el)} ${Math.round(rect.width)}x${Math.round(rect.height)}`);
          }
          const wide: string[] = [];
          for (const el of root.querySelectorAll("*")) {
            const rect = el.getBoundingClientRect();
            if (rect.width > 0 && (rect.left < -0.5 || rect.right > window.innerWidth + 0.5)) wide.push(`${label(el)} ${Math.round(rect.left)}..${Math.round(rect.right)} of ${window.innerWidth}`);
          }
          const zoom = [...root.querySelectorAll("input:not([type=hidden])")].filter((el) => parseFloat(getComputedStyle(el).fontSize) < 16).map(label);
          return { small, wide, zoom };
        });

      test("sizes: 44 px controls, 16 px inputs and nothing past the edge, in every panel", async ({ page }) => {
        await fake.config({ settings: { external: { phone: true } } });
        await openLogin(page);
        expect(await measure(page), "closed").toEqual({ small: [], wide: [], zoom: [] });
        for (const id of ["email", "phone"] as const) {
          await press(key(page, id), page);
          await expect(key(page, id)).toHaveAttribute("aria-expanded", "true");
          expect(await measure(page), id).toEqual({ small: [], wide: [], zoom: [] });
        }
        await press(page.locator(".auth__trouble"), page);
        await expect(page.locator("#auth-recovery-email")).toBeVisible();
        expect(await measure(page), "recovery").toEqual({ small: [], wide: [], zoom: [] });

        await openLogin(page, `?error=provider_error&ref=${REF}`);
        await press(page.locator("details.auth__support summary"), page);
        expect(await measure(page), "support details").toEqual({ small: [], wide: [], zoom: [] });
      });
    }

    // 11: no toast.
    test("a recovery request is confirmed in the status region and raises no toast", async ({ page }) => {
      await page.route((url) => url.pathname === "/api/auth/recovery", (route) => route.fulfill({ status: 200, contentType: "application/json", body: "{}" }));
      await openLogin(page);
      await press(page.locator(".auth__trouble"), page);
      await page.locator("#auth-recovery-email").fill("person@example.com");
      // Every swc:toast dispatched from here on is counted on <html>, so the check below reads a count, not a timer.
      await page.evaluate(() => {
        document.documentElement.dataset.toasts = "0";
        window.addEventListener("swc:toast", () => {
          document.documentElement.dataset.toasts = String(Number(document.documentElement.dataset.toasts) + 1);
        });
      });
      await press(page.locator(SUBMIT), page);
      await expect(status(page)).toHaveClass(/auth__status--ok/, { timeout: WAIT_TIMEOUT });
      await expect(status(page)).not.toBeEmpty();
      // The status settles with the response, and React commits what that response raised; two frames later every
      // toast it dispatched has been counted.
      await page.evaluate(() => {
        const { promise, resolve } = Promise.withResolvers<void>();
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
        return promise;
      });
      await expect(page.locator("html"), "toasts raised by the request").toHaveAttribute("data-toasts", "0");
      await expect(page.locator(".swc-toast")).toHaveCount(0);
    });

    // 12: hostile next.
    for (const next of ["//evil.example", "https://evil.example/x", "/\\evil.example"]) {
      test(`a hostile next (${next}) reaches no link`, async ({ page }) => {
        await openLogin(page, `?wallet=1&next=${encodeURIComponent(next)}`);
        await expect(page.getByRole("dialog")).toBeVisible({ timeout: NAVIGATION_TIMEOUT });
        const hrefs = await page.locator("a[href]").evaluateAll((anchors) => anchors.map((a) => a.getAttribute("href") ?? ""));
        expect(hrefs.length).toBeGreaterThan(0);
        expect(hrefs.filter((href) => href.includes("evil.example"))).toEqual([]);
        expect(await page.locator('a[href^="/auth/start/"]').first().getAttribute("href")).toContain(encodeURIComponent("/account"));
      });
    }
  });
}

// 10: one profile per member, whichever method made the session; the label the account page shows; a clean sign-out.
test.describe("auth sweep: identity", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  const SHAPES: { name: string; user: Shape; label: string; signIn: (page: Page) => Promise<void> }[] = [
    {
      name: "Google (email)",
      user: { id: "00000000-0000-4000-8000-000000000001", email: "member@e2e.invalid", user_metadata: { full_name: "Member One" } },
      label: "member@e2e.invalid",
      signIn: async (page) => {
        await openLogin(page);
        await press(key(page, "google"), page);
        await press(page.locator("#idp-approve"), page);
      },
    },
    {
      name: "X (no email)",
      user: { id: "00000000-0000-4000-8000-000000000002", email: null, user_metadata: { user_name: "spectrumweb", sub: "1234567890" } },
      label: "@spectrumweb",
      signIn: async (page) => {
        await openLogin(page);
        await press(key(page, "x"), page);
        await press(page.locator("#idp-approve"), page);
      },
    },
    {
      name: "text message",
      user: { id: "00000000-0000-4000-8000-000000000003" },
      label: "+61412345678",
      signIn: async (page) => {
        await openLogin(page);
        await press(key(page, "phone"), page);
        await page.locator("#auth-phone").fill("0412 345 678");
        await press(page.locator(SUBMIT), page);
        await page.locator("#auth-code").fill("123456");
        await press(page.locator(SUBMIT), page);
      },
    },
    {
      name: "Ethereum wallet",
      user: { id: "00000000-0000-4000-8000-000000000004" },
      label: `Ethereum 0x${"1".repeat(4)}…${"1".repeat(4)}`,
      signIn: async (page) => {
        await openLogin(page, "?wallet=1");
        await press(page.getByRole("button", { name: /^Continue with / }), page);
      },
    },
  ];

  let leaks: () => string[];
  let pageErrors: string[];

  test.beforeEach(async ({ page }) => {
    await fake.reset();
    await fake.config({ settings: { external: { phone: true } } });
    ({ leaks } = guardHermetic(page));
    pageErrors = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));
  });

  test.afterEach(async () => {
    expect(leaks(), "requests that left for another host").toEqual([]);
    expect(await fake.unhandled(), "requests the fake does not implement").toEqual([]);
    expect(pageErrors, "page errors").toEqual([]);
  });

  for (const shape of SHAPES) {
    test(`${shape.name}: one profile however often the member signs in, a readable label, a clean sign-out`, async ({ page }) => {
      await mockEthereum(page);
      await fake.config({ user: shape.user });

      for (const round of [1, 2]) {
        await shape.signIn(page);
        await expect(page).toHaveURL(/\/account$/, { timeout: NAVIGATION_TIMEOUT });
        await expect(page.locator("p.lede strong")).toHaveText(shape.label);
        expect((await fake.profiles()).filter((row) => row.id === shape.user.id), `profile rows after sign-in ${round}`).toHaveLength(1);

        if (shape.name === "Google (email)" || shape.name === "X (no email)") {
          // The server finished the sign-in, so the record the tap saved is still in storage on the member's way out.
          expect(await page.evaluate(() => localStorage.getItem("auth.flow.v1")), "leftover pending record").not.toBeNull();
        }

        await press(page.locator('form[action="/auth/signout"] button'), page);
        await expect(page).toHaveURL(`${APP_ORIGIN}/`, { timeout: NAVIGATION_TIMEOUT });
        await page.goto("/account", { timeout: NAVIGATION_TIMEOUT, waitUntil: "domcontentloaded" });
        await expect(page).toHaveURL(/\/login/, { timeout: NAVIGATION_TIMEOUT });
        await hydrated(page);
        // A fresh visit after signing out is not a return from a provider: no hint, and the leftover is gone.
        await expect(page.locator(".oauth-hint")).toHaveCount(0);
        expect(await page.evaluate(() => localStorage.getItem("auth.flow.v1")), "pending record after a fresh visit").toBeNull();
      }
      expect((await fake.profiles()).filter((row) => row.id === shape.user.id)).toHaveLength(1);
    });
  }

  // A refused sign-in redirects to /login?error=..., and the page used to send anyone already signed in straight on to `next`.
  test("a refused sign-in while someone is signed in says so instead of opening the old account", async ({ page }) => {
    const existing = must(SHAPES[0], "first sign-in shape");
    await fake.config({ user: existing.user });
    await existing.signIn(page);
    await expect(page).toHaveURL(/\/account$/, { timeout: NAVIGATION_TIMEOUT });

    await page.goto("/auth/callback?error=access_denied&next=%2Faccount", { timeout: NAVIGATION_TIMEOUT, waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/login\?error=cancelled&ref=[a-z0-9]+&next=%2Faccount$/, { timeout: NAVIGATION_TIMEOUT });
    const ref = new URL(page.url()).searchParams.get("ref") ?? "";
    await expect(status(page)).toHaveText(authMessages.cancelled.text, { timeout: NAVIGATION_TIMEOUT });
    await expect(page.locator(".auth__ref code")).toHaveText(ref);
    await expect(page.locator(".auth__keys .auth-key")).toHaveCount(5);

    // The email link's own refusal takes the same road.
    await page.goto("/auth/confirm?next=%2Faccount", { timeout: NAVIGATION_TIMEOUT, waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/login\?error=confirm$/, { timeout: NAVIGATION_TIMEOUT });
    await expect(status(page)).toHaveText(authMessages.callback_invalid.text, { timeout: NAVIGATION_TIMEOUT });

    // With nothing to explain, a signed-in visitor still goes straight on.
    await page.goto("/login?next=%2Faccount", { timeout: NAVIGATION_TIMEOUT, waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/account$/, { timeout: NAVIGATION_TIMEOUT });
  });
});

// The anchors the server sends, before any script runs: what a phone whose JavaScript never starts still has.
test.describe("auth sweep: server markup without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test("the provider keys and the open-in-wallet links are plain anchors, and a hostile next reaches none of them", async ({ page }) => {
    await fake.reset();
    const { leaks } = guardHermetic(page);
    await page.goto("/login?wallet=1&next=%2F%2Fevil.example", { timeout: NAVIGATION_TIMEOUT, waitUntil: "domcontentloaded" });
    await expect(page.locator('a.auth-key[href^="/auth/start/"]')).toHaveCount(2);
    const wallets = page.locator(".auth__wallet-links a[data-wallet]");
    expect(await wallets.count()).toBeGreaterThan(0);
    const hrefs = await page.locator("a[href]").evaluateAll((anchors) => anchors.map((a) => a.getAttribute("href") ?? ""));
    expect(hrefs.filter((href) => href.includes("evil.example"))).toEqual([]);
    expect(leaks()).toEqual([]);
  });
});
