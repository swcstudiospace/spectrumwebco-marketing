import { expect, test, type Page } from "@playwright/test";
import { authMessages } from "@/lib/auth/core/catalog";
import { must } from "@/lib/must";
import { WAIT_TIMEOUT, fake, guardHermetic, key, openLogin, press, stubAccount, waitForRequest } from "./support/login";

// Text sign-in on a phone-sized screen against the fake Supabase (e2e/support/fake-supabase.mjs): the number and
// code steps, the resend and expiry clocks, rate limits, a provider that is off, and the 320 px fit. Elements are
// found by id, role and data-auth attributes, never by copy.

const STATUS = "p.auth__status";
const SUBMIT = "form.auth__panel button[type=submit]";
const PHONE = "#auth-phone";
const CODE = "#auth-code";
const RESEND = '[data-auth="resend"]';
const OTP = "/auth/v1/otp";
const VERIFY = "/auth/v1/verify";
const NUMBER = "0412 345 678";
const E164 = "+61412345678";

const RATE_LIMITED = (message: string) => ({
  status: 429,
  body: { code: 429, error_code: "over_sms_send_rate_limit", msg: message },
  once: true,
});

test.describe.configure({ timeout: 120_000 });
// Sign-in does not depend on the 3D stage; without WebGL it takes its CSS fallback (see e2e/login.spec.ts).
test.use({ launchOptions: { args: ["--disable-3d-apis"] } });

// A clock that only moves when the test moves it, so a cooldown is exact on a loaded machine. It is paused well
// after the start: the page keeps real time until then, and a slow machine can take a while to hydrate.
const START = new Date("2026-10-28T10:00:00Z");
const PAUSE_AFTER_MS = 5 * 60 * 1000;

async function openPhone(page: Page, options: { clock?: boolean } = {}) {
  await fake.config({ settings: { external: { phone: true } } });
  await stubAccount(page);
  if (options.clock) await page.clock.install({ time: START });
  await openLogin(page);
  if (options.clock) {
    // The entry veil arms its reveal guard on a timer. Pausing the clock before the page has revealed strands the
    // veil over the keys, so wait for the reveal on the running clock first.
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const veil = document.querySelector<HTMLElement>("[data-veil]");
            return !veil || veil.style.visibility === "hidden" || getComputedStyle(veil).display === "none";
          }),
        { timeout: WAIT_TIMEOUT },
      )
      .toBe(true);
    await page.clock.pauseAt(new Date(START.getTime() + PAUSE_AFTER_MS));
  }
  await press(key(page, "phone"), page);
  await expect(page.locator(PHONE)).toBeVisible();
}

const sendNumber = async (page: Page, value = NUMBER) => {
  await page.locator(PHONE).fill(value);
  await press(page.locator(SUBMIT), page);
};

const otpRequests = () => fake.requests({ method: "POST", path: OTP });
const verifyRequests = () => fake.requests({ method: "POST", path: VERIFY });

for (const size of [
  { name: "390x844", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
  { name: "320x640", use: { viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
] as const) {
  test.describe(`text sign-in, ${size.name}`, () => {
    test.use(size.use);

    let leaks: () => string[];
    let challengeRequests: string[];
    let pageErrors: string[];

    test.beforeEach(async ({ page }) => {
      await fake.reset();
      ({ leaks } = guardHermetic(page));
      challengeRequests = [];
      pageErrors = [];
      page.on("request", (req) => {
        if (new URL(req.url()).hostname === "challenges.cloudflare.com") challengeRequests.push(req.url());
      });
      page.on("pageerror", (err) => pageErrors.push(err.message));
    });

    test.afterEach(async () => {
      expect(leaks(), "requests that left for another host").toEqual([]);
      expect(challengeRequests, "no Turnstile request without a site key").toEqual([]);
      expect(await fake.unhandled(), "requests the fake does not implement").toEqual([]);
      expect(pageErrors, "page errors").toEqual([]);
    });

    test("every element of the open panel fits the screen", async ({ page }) => {
      await openPhone(page);
      const overflow = () =>
        page.evaluate(() => [...document.querySelectorAll(".auth-phone, .auth-phone *")].map((el) => el.getBoundingClientRect()).filter((r) => r.width > 0 && (r.right > window.innerWidth + 0.5 || r.left < -0.5)).length);
      expect(await overflow(), "entry step").toBe(0);
      await sendNumber(page);
      await expect(page.locator(CODE)).toBeVisible({ timeout: WAIT_TIMEOUT });
      await expect(page.locator(RESEND)).toBeVisible();
      expect(await overflow(), "code step").toBe(0);
    });

    // The cases below only differ by size in the fit check above, so they run once, on the larger screen.
    if (size.name !== "390x844") return;

    test("the key is a disabled Soon key while the provider is off and opens nothing", async ({ page }) => {
      await openLogin(page);
      await expect(key(page, "phone")).toBeDisabled();
      await expect(key(page, "phone").locator(".auth-key__soon")).toHaveCount(1);
      await key(page, "phone").scrollIntoViewIfNeeded();
      await key(page, "phone").tap({ force: true });
      await expect(page.locator(PHONE)).toHaveCount(0);
      await expect.poll(() => otpRequests()).toEqual([]);
    });

    test("sends an E.164 number, shows it masked and verifies a pasted code", async ({ page }) => {
      await fake.config({ otpCode: "482915" });
      await openPhone(page);
      await expect(page.locator(PHONE)).toBeFocused();

      const size16 = (selector: string) => page.locator(selector).evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(await size16(PHONE)).toBeGreaterThanOrEqual(16);
      await expect(page.locator(PHONE)).toHaveAttribute("autocomplete", "tel");
      await expect(page.locator(".auth-phone__hint").first()).toBeVisible();

      await sendNumber(page);
      const otp = await waitForRequest("POST", OTP);
      expect(otp.body?.phone).toBe(E164);

      const masked = page.locator('[data-auth="masked-phone"]');
      await expect(masked).toBeVisible();
      const shown = (await masked.textContent()) ?? "";
      expect(shown).not.toContain("412 345 678");
      expect(shown.replace(/\D/g, "")).not.toContain("61412345678");
      // Masking invariant: the country code and the last three digits show, and the middle of the number does not.
      const digits = shown.replace(/\D/g, "");
      expect(digits.startsWith("61") && digits.endsWith("678"), `shows the country code and last three digits: ${shown}`).toBe(true);
      expect(digits, "middle digits hidden").not.toContain("2345");

      await expect(page.locator(CODE)).toBeFocused();
      await expect(page.locator(CODE)).toHaveAttribute("inputmode", "numeric");
      await expect(page.locator(CODE)).toHaveAttribute("autocomplete", "one-time-code");
      expect(await size16(CODE)).toBeGreaterThanOrEqual(16);
      await expect(page.locator(SUBMIT)).toBeDisabled();
      await page.locator(CODE).fill("482 915");
      await expect(page.locator(CODE)).toHaveValue("482915");

      await press(page.locator(SUBMIT), page);
      await expect.poll(async () => (await verifyRequests()).length, { timeout: WAIT_TIMEOUT }).toBe(1);
      expect(must((await verifyRequests())[0], "verify request").body).toMatchObject({ type: "sms", phone: E164, token: "482915" });
      await expect(page).toHaveURL(/\/account$/, { timeout: WAIT_TIMEOUT });
    });

    test("closing and reopening the key after Edit number shows the number step, not a code nobody sent", async ({ page }) => {
      await openPhone(page);
      await sendNumber(page);
      await expect(page.locator(CODE)).toBeVisible({ timeout: WAIT_TIMEOUT });
      await press(page.locator('[data-auth="edit-number"]'), page);
      await expect(page.locator(PHONE)).toBeVisible();

      await press(key(page, "phone"), page);
      await expect(page.locator(PHONE)).toHaveCount(0);
      await press(key(page, "phone"), page);
      await expect(page.locator(PHONE)).toBeVisible();
      await expect(page.locator(CODE)).toHaveCount(0);
      expect(await otpRequests()).toHaveLength(1);
    });

    test("edit number returns to the entry step with the number kept", async ({ page }) => {
      await openPhone(page);
      await sendNumber(page);
      await expect(page.locator(CODE)).toBeVisible({ timeout: WAIT_TIMEOUT });
      await press(page.locator('[data-auth="edit-number"]'), page);
      await expect(page.locator(PHONE)).toHaveValue(NUMBER);
      await expect(page.locator(CODE)).toHaveCount(0);
    });

    test("the resend and expiry clocks follow the real configuration", async ({ page }) => {
      await openPhone(page, { clock: true });
      await sendNumber(page);
      await expect(page.locator(CODE)).toBeVisible({ timeout: WAIT_TIMEOUT });
      await expect(page.locator(RESEND)).toBeDisabled();

      await page.clock.fastForward(59_000);
      await expect(page.locator(RESEND)).toBeDisabled();
      await page.clock.fastForward(1000);
      await expect(page.locator(RESEND)).toBeEnabled();

      await press(page.locator(RESEND), page);
      await expect.poll(async () => (await otpRequests()).length, { timeout: WAIT_TIMEOUT }).toBe(2);
      await expect(page.locator(RESEND)).toBeDisabled();

      await page.locator(CODE).fill("123456");
      await expect(page.locator(SUBMIT)).toBeEnabled();
      await page.clock.fastForward(299_000);
      await expect(page.locator('[data-auth="expiry"]')).toHaveAttribute("data-expired", "false");
      await page.clock.fastForward(1000);
      await expect(page.locator('[data-auth="expiry"]')).toHaveAttribute("data-expired", "true");
      await expect(page.locator(SUBMIT)).toBeDisabled();
      await expect(page.locator(RESEND)).toBeEnabled();
    });

    for (const [name, message, seconds] of [
      ["takes the wait from the rate-limit message", "For security purposes, you can only request this after 42 seconds.", 42],
      ["falls back to a minute when the message has no number", "Too many requests", 60],
    ] as const) {
      test(`a rate limit ${name}`, async ({ page }) => {
        await fake.config({ overrides: { [`POST ${OTP}`]: RATE_LIMITED(message) } });
        await openPhone(page, { clock: true });
        await sendNumber(page);

        await expect(page.locator(STATUS)).toHaveClass(/auth__status--error/);
        await expect(page.locator(STATUS)).not.toBeEmpty();
        await expect(page.locator(PHONE)).toBeVisible();
        await expect(page.locator('[data-auth="cooldown"]')).toBeVisible();
        await expect(page.locator(SUBMIT)).toBeDisabled();

        await page.clock.fastForward((seconds - 1) * 1000);
        await expect(page.locator(SUBMIT)).toBeDisabled();
        await page.clock.fastForward(1000);
        await expect(page.locator(SUBMIT)).toBeEnabled();

        await press(page.locator(SUBMIT), page);
        await expect(page.locator(CODE)).toBeVisible({ timeout: WAIT_TIMEOUT });
        expect(await otpRequests()).toHaveLength(2);
      });
    }

    test("a provider that refuses ends in a message, never a dead end", async ({ page }) => {
      await fake.config({ overrides: { [`POST ${OTP}`]: { status: 400, body: { code: 400, error_code: "phone_provider_disabled", msg: "Unsupported phone provider" } } } });
      await openPhone(page);
      await sendNumber(page);

      await expect(page.locator(STATUS)).toHaveClass(/auth__status--error/);
      await expect(page.locator(STATUS)).toHaveText(authMessages.sms_unavailable.text);
      for (const id of ["google", "x", "email", "wallet"] as const) await expect(key(page, id)).toBeEnabled();
      await expect(page.locator(SUBMIT)).toBeEnabled();
      expect(await otpRequests()).toHaveLength(1);
    });

    for (const number of ["12345", "+1 415 555 0123", "+44 7700 900123", "02 9123 4567"]) {
      test(`refuses ${number} before any request`, async ({ page }) => {
        await openPhone(page);
        await sendNumber(page, number);
        await expect(page.locator(STATUS)).toHaveClass(/auth__status--error/);
        await expect(page.locator(STATUS)).not.toBeEmpty();
        await expect.poll(() => otpRequests()).toEqual([]);
      });
    }

    test("five wrong codes lock the field and a new code unlocks it", async ({ page }) => {
      await fake.config({ otpCode: "654321" });
      await openPhone(page, { clock: true });
      await sendNumber(page);
      await expect(page.locator(CODE)).toBeVisible({ timeout: WAIT_TIMEOUT });
      await page.locator(CODE).fill("123456");

      for (let n = 1; n <= 5; n += 1) {
        await expect(page.locator(SUBMIT)).toBeEnabled();
        await press(page.locator(SUBMIT), page);
        await expect.poll(async () => (await verifyRequests()).length, { timeout: WAIT_TIMEOUT }).toBe(n);
        await expect(page.locator('[data-auth="attempts"]')).toBeVisible();
        await expect(page.locator(STATUS)).toHaveClass(/auth__status--error/);
        if (n === 1) {
          // The fake answers a wrong code with otp_expired, like GoTrue: the step stays open with the digits editable.
          await expect(page.locator(STATUS)).toHaveText(authMessages.otp_invalid.text);
          await expect(page.locator(CODE)).toBeEnabled();
          await expect(page.locator(CODE)).toHaveValue("123456");
          await page.locator(CODE).fill("123 457");
          await expect(page.locator(CODE)).toHaveValue("123457");
        }
      }

      await expect(page.locator(STATUS)).toHaveText(authMessages.otp_attempts_exceeded.text);
      await expect(page.locator(CODE)).toBeDisabled();
      await expect(page.locator(SUBMIT)).toBeDisabled();

      await page.clock.fastForward(60_000);
      await expect(page.locator(RESEND)).toBeEnabled();
      await press(page.locator(RESEND), page);
      await expect.poll(async () => (await otpRequests()).length, { timeout: WAIT_TIMEOUT }).toBe(2);
      await expect(page.locator(CODE)).toBeEnabled();
      await expect(page.locator('[data-auth="attempts"]')).toHaveCount(0);
    });
  });
}
