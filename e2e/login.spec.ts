import { expect, test } from "@playwright/test";
import { auth } from "@/lib/content";
import { must } from "@/lib/must";
import { PROFILES, WAIT_TIMEOUT, fake, guardHermetic, key, openLogin, press, stubAccount, waitForRequest } from "./support/login";

// Baseline for the /login sign-in screen at a desktop and a phone viewport. The app is built against the fake
// Supabase in e2e/support/fake-supabase.mjs, so every provider answers deterministically and nothing leaves the
// machine. Elements are found by structure and shown text is compared with the constants in lib/content.ts.

const STATUS = "p.auth__status";
const SUBMIT = "form.auth__panel button[type=submit]";

test.describe.configure({ timeout: 120_000 });
// Sign-in does not depend on the 3D stage, and software WebGL starves the page's own frames on a shared machine,
// so no WebGL context exists here and the stage takes its CSS fallback.
test.use({ launchOptions: { args: ["--disable-3d-apis"] } });

for (const profile of PROFILES) {
  test.describe(`login, ${profile.name}`, () => {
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

    test("keys follow the settings", async ({ page }) => {
      await openLogin(page);
      for (const id of ["google", "x", "email", "wallet"] as const) await expect(key(page, id)).toBeEnabled();
      await expect(key(page, "phone")).toBeDisabled();
      await expect(key(page, "phone").locator(".auth-key__soon")).toHaveCount(1);
      await expect(page.locator(".auth-key__soon")).toHaveCount(1);
      for (const id of ["email", "phone", "wallet"] as const) await expect(key(page, id)).toHaveAttribute("aria-expanded", /.+/);
      for (const id of ["google", "x"] as const) await expect(key(page, id)).not.toHaveAttribute("aria-expanded");

      await fake.config({ settings: { external: { phone: true, x: false } } });
      await openLogin(page);
      await expect(key(page, "phone")).toBeEnabled();
      await expect(key(page, "phone").locator(".auth-key__soon")).toHaveCount(0);
      await expect(key(page, "x")).toBeDisabled();
      await expect(key(page, "x").locator(".auth-key__soon")).toHaveCount(1);
    });

    for (const provider of ["google", "x"] as const) {
      test(`${provider} starts a PKCE redirect and never falls back to email`, async ({ page, context }) => {
        await openLogin(page);
        await press(key(page, provider), page);

        const authorize = await waitForRequest("GET", "/auth/v1/authorize", "browser");
        expect(authorize.query.provider).toBe(provider);
        expect(authorize.query.code_challenge, "PKCE challenge").toBeTruthy();
        expect(authorize.query.code_challenge_method).toMatch(/^s256$/i);
        const redirect = new URL(must(authorize.query.redirect_to, "redirect_to"));
        expect(redirect.pathname).toBe("/auth/callback");
        expect(redirect.searchParams.get("next")).toBe("/account");
        await expect.poll(async () => (await context.cookies()).some((c) => c.name.endsWith("-code-verifier")), { timeout: WAIT_TIMEOUT, message: "PKCE verifier cookie" }).toBe(true);
        expect(await fake.requests({ path: "/auth/v1/otp" })).toEqual([]);
      });
    }

    test("email sends a magic link and reports every failure kind", async ({ page }) => {
      await openLogin(page);
      await press(key(page, "email"), page);
      await expect(key(page, "email")).toHaveAttribute("aria-expanded", "true");
      await expect(page.locator("form.auth__panel")).toBeVisible();

      await page.locator("#auth-email").fill("person@example.com");
      await press(page.locator(SUBMIT), page);
      const otp = await waitForRequest("POST", "/auth/v1/otp");
      expect(otp.body?.email).toBe("person@example.com");
      expect(new URL(must(otp.query.redirect_to, "redirect_to")).pathname).toBe("/auth/callback");
      await expect(page.locator(STATUS)).toHaveClass(/auth__status--ok/);
      await expect(page.locator(STATUS)).toHaveText(auth.states.emailSent);

      await fake.config({ overrides: { "POST /auth/v1/otp": { status: 400, body: { code: 400, error_code: "email_provider_disabled", msg: "Email logins are disabled" } } } });
      await press(page.locator(SUBMIT), page);
      await expect(page.locator(STATUS)).toHaveClass(/auth__status--error/);
      await expect(page.locator(STATUS)).toHaveText(auth.states.unavailable);

      await fake.config({ overrides: { "POST /auth/v1/otp": { status: 500, body: { code: 500, error_code: "unexpected_failure", msg: "boom" } } } });
      await press(page.locator(SUBMIT), page);
      await expect(page.locator(STATUS)).toHaveText(auth.states.failed);
      await expect(page.locator(STATUS)).toHaveClass(/auth__status--error/);
    });

    test("text sign-in validates the number, sends an E.164 code and verifies it", async ({ page }) => {
      await fake.config({ settings: { external: { phone: true } } });
      await stubAccount(page);
      await openLogin(page);
      await press(key(page, "phone"), page);
      await expect(key(page, "phone")).toHaveAttribute("aria-expanded", "true");

      await page.locator("#auth-phone").fill("123");
      await press(page.locator(SUBMIT), page);
      await expect(page.locator(STATUS)).toHaveClass(/auth__status--error/);
      await expect(page.locator(STATUS)).toHaveText(auth.states.phoneFormat);
      expect(await fake.requests({ path: "/auth/v1/otp" })).toEqual([]);

      await page.locator("#auth-phone").fill("0412 345 678");
      await press(page.locator(SUBMIT), page);
      const otp = await waitForRequest("POST", "/auth/v1/otp");
      expect(otp.body?.phone).toBe("+61412345678");
      await expect(page.locator("#auth-code")).toBeVisible();
      await expect(page.locator(STATUS)).toHaveText(auth.states.codeSent);

      await fake.config({ otpCode: "654321" });
      await page.locator("#auth-code").fill("123456");
      await press(page.locator(SUBMIT), page);
      await expect(page.locator(STATUS)).toHaveClass(/auth__status--error/);
      await expect(page.locator(STATUS)).toHaveText("That code didn’t match, or it has expired. Check the digits, or ask for a new code.");

      await fake.config({ otpCode: "123456" });
      await press(page.locator(SUBMIT), page);
      await expect.poll(async () => (await fake.requests({ method: "POST", path: "/auth/v1/verify" })).length, { timeout: WAIT_TIMEOUT }).toBe(2);
      const verify = (await fake.requests({ method: "POST", path: "/auth/v1/verify" })).at(-1);
      expect(verify?.body).toMatchObject({ type: "sms", phone: "+61412345678", token: "123456" });
      await expect(page).toHaveURL(/\/account$/, { timeout: WAIT_TIMEOUT });
    });

    test("the legacy error parameters show their mapped failure message on load", async ({ page }) => {
      const legacy = { callback: "That didn’t work. Try again or pick another method.", confirm: "That sign-in link didn’t check out. Start again from this page." } as const;
      for (const [error, message] of Object.entries(legacy)) {
        await openLogin(page, `?error=${error}`);
        await expect(page.locator(STATUS)).toHaveClass(/auth__status--error/);
        await expect(page.locator(STATUS)).toHaveText(message);
      }
    });

    test("the server page and the browser both talk to the fake and never to the live project", async ({ page }) => {
      await openLogin(page);
      await expect.poll(async () => (await fake.requests({ method: "GET", path: "/auth/v1/settings", source: "server" })).length, { timeout: WAIT_TIMEOUT }).toBeGreaterThan(0);
      expect(await page.content()).not.toContain("xpfoidcvbwmpbwodjvqb");
      expect(leaks()).toEqual([]);
    });
  });
}
