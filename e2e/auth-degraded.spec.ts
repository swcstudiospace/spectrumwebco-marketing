import { expect, test } from "@playwright/test";
import { NAVIGATION_TIMEOUT, PROFILES, fake, guardHermetic, key, openLogin, press } from "./support/login";

// The sign-in screen when something is wrong with the phone or the network: scripts that never start (an old
// browser, a dead connection), a wallet chunk that will not load, and the feedback between a tap and a navigation.
// Chromium here is modern; the old-phone cases are simulated by blocking the requests that case would lose.

// SwiftShader is slow and none of this needs the 3D stage (see e2e/login.spec.ts).
test.use({ launchOptions: { args: ["--disable-3d-apis"] } });

const CLIENT_CHUNK = (url: URL) => /\/_next\/static\/chunks\/.+\.js$/.test(url.pathname);
const SHEET = '[role="dialog"][aria-modal="true"]';

let leaks: () => string[];

test.beforeEach(async ({ page }) => {
  await fake.reset();
  ({ leaks } = guardHermetic(page));
});

test.afterEach(() => {
  expect(leaks(), "requests that left for another host").toEqual([]);
});

test.describe("scripts never start", () => {
  test.use(PROFILES[1].use);

  test("one visible line explains it, and Google, X and the wallet links still work", async ({ page }) => {
    await page.route(CLIENT_CHUNK, (route) => route.abort());
    await page.goto("/login", { waitUntil: "domcontentloaded", timeout: NAVIGATION_TIMEOUT });

    const pending = page.locator(".auth__pending");
    await expect(pending).toBeVisible();
    await expect(pending).toContainText("Google");

    // The form is never faded out by the reveal logic while it waits for scripts.
    await expect(page.locator(".auth")).toHaveCSS("opacity", "1");

    for (const provider of ["google", "x"]) {
      const anchor = page.locator(`a.auth-key[href^="/auth/start/${provider}?next="]`);
      await expect(anchor).toBeVisible();
    }

    const links = page.locator("details.auth__wallet-links");
    await expect(links).toHaveJSProperty("open", true);
    const wallets = links.locator("a.wallet-item");
    expect(await wallets.count()).toBeGreaterThanOrEqual(4);
    await expect(wallets.first()).toBeVisible();
    for (const href of await wallets.evaluateAll((anchors) => anchors.map((a) => a.getAttribute("href")))) expect(href).toMatch(/^https:\/\//);

    // The summary is display:flex, which drops the native marker: a drawn chevron has to stand in for it.
    const chevron = await links.locator("summary").evaluate((summary) => getComputedStyle(summary, "::after").content);
    expect(chevron).not.toBe("none");
  });

  test("the jump link needs no script and lands on the sign-in block", async ({ page }) => {
    await page.route(CLIENT_CHUNK, (route) => route.abort());
    await page.goto("/login", { waitUntil: "domcontentloaded", timeout: NAVIGATION_TIMEOUT });
    const jump = page.locator('a[href="#sign-in"]');
    await expect(jump).toBeVisible();
    await jump.click();
    await expect(page.locator("#sign-in")).toBeInViewport();
  });
});

test.describe("the wallet chunk does not load", () => {
  test.use(PROFILES[1].use);

  test("the sign-in screen stays, says what failed, and Try again loads the sheet once the network is back", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await openLogin(page);
    // Everything the page needs to run is already in; only what a tap fetches afterwards is refused.
    await page.route(CLIENT_CHUNK, (route) => route.abort());

    await press(key(page, "wallet"), page);
    const retry = page.locator('[data-auth-slot="wallet"]').getByRole("button", { name: "Try again" });
    await expect(retry).toBeVisible({ timeout: NAVIGATION_TIMEOUT });

    // Still the sign-in screen, with the other methods usable, and one status line that carries the failure.
    await expect(page.locator(".auth")).toBeVisible();
    await expect(page.locator('a.auth-key[href^="/auth/start/google"]')).toBeVisible();
    await expect(page.locator('a.auth-key[href^="/auth/start/x"]')).toBeVisible();
    await expect(page.locator("p.auth__status")).not.toBeEmpty();
    await expect(page.locator("text=This page couldn’t load")).toHaveCount(0);
    expect(await page.evaluate(() => document.body.innerText)).not.toMatch(/Application error/i);

    // The email key still opens its panel while the wallet one is down; the wallet key can be tried again, and fails again.
    await press(key(page, "email"), page);
    await expect(page.locator('[data-auth-slot="email"] input[type="email"]')).toBeVisible();
    await press(key(page, "wallet"), page);
    const again = page.locator('[data-auth-slot="wallet"]').getByRole("button", { name: "Try again" });
    await expect(again).toBeVisible({ timeout: NAVIGATION_TIMEOUT });

    await page.unroute(CLIENT_CHUNK);
    await press(again, page);
    await expect(page.locator(SHEET)).toBeVisible({ timeout: NAVIGATION_TIMEOUT });
    expect(errors, "uncaught errors").toEqual([]);
  });
});

test.describe("tap feedback and semantics", () => {
  test.use(PROFILES[1].use);

  test("the status line says Opening Google while the browser leaves", async ({ page }) => {
    await openLogin(page);

    // An aborted navigation leaves the browser on this page, so the status stays readable.
    await page.route("**/auth/start/google**", (route) => route.abort("aborted"));
    await press(key(page, "google"), page);
    await expect(page.locator("p.auth__status")).toContainText("Google");
  });

  test("an open panel is named by its key, and the page behind the wallet sheet is hidden from assistive tech", async ({ page }) => {
    await openLogin(page);

    await press(key(page, "email"), page);
    const controls = await key(page, "email").getAttribute("aria-controls");
    expect(controls).toBeTruthy();
    await expect(page.locator(`#${controls}`)).toBeVisible();
    await press(key(page, "email"), page);
    await expect(key(page, "email")).not.toHaveAttribute("aria-controls");

    await press(key(page, "wallet"), page);
    await expect(page.locator(SHEET)).toBeVisible({ timeout: NAVIGATION_TIMEOUT });
    await expect(page.locator("main#main")).toHaveAttribute("aria-hidden", "true");
    await page.keyboard.press("Escape");
    await expect(page.locator(SHEET)).toHaveCount(0);
    await expect(page.locator("main#main")).not.toHaveAttribute("aria-hidden");
  });
});
