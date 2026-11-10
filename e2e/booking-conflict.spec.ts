import { expect, test, type Page } from "@playwright/test";
import { FAKE_PORT, NAVIGATION_TIMEOUT, guardHermetic } from "./support/login";

// Exercise the real booking form, fetch responses and inventory reducer. Neither
// booking endpoint is allowed through to the app's provider-backed handlers.
test.use({ locale: "en-US", timezoneId: "UTC" });
test.setTimeout(90_000);

const OLD_SLOT = "2031-06-10T09:00:00.000Z";
const NEW_SLOT = "2031-06-10T10:00:00.000Z";
const CARD_PATH = "/meeting/0123456789abcdef0123456789abcdef";
const conflicts = [
  { name: "HTML", contentType: "text/html", body: "<html><body>Conflict</body></html>" },
  { name: "empty", contentType: "application/json", body: "" },
  { name: "blank-message JSON", contentType: "application/json", body: JSON.stringify({ ok: false, message: "  \n " }) },
] as const;

function gate() {
  const { promise, resolve: release } = Promise.withResolvers<void>();
  return { promise, release };
}

async function openBooking(page: Page) {
  await page.goto("/book", { waitUntil: "domcontentloaded", timeout: NAVIGATION_TIMEOUT });
  const form = page.locator("form.booking");
  // Loaded slots are an observable hydration signal, not a source/React-internals probe.
  await expect(form.getByRole("button", { name: "9:00 AM", exact: true })).toBeEnabled({ timeout: NAVIGATION_TIMEOUT });
  await form.getByLabel("Name", { exact: true }).fill("Booking Visitor");
  await form.getByLabel("Email", { exact: true }).fill("booking-visitor@example.test");
  await form.locator("#book-consent").check();
  await form.getByRole("button", { name: "9:00 AM", exact: true }).click();
  await expect(form.getByRole("button", { name: "Book this time", exact: true })).toBeEnabled();
  return form;
}

let leaks: () => string[];
let pageErrors: string[];

test.beforeEach(async ({ page, baseURL }) => {
  ({ leaks } = guardHermetic(page));
  pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  const appOrigin = new URL(baseURL!).origin;
  const fakeOrigin = `http://127.0.0.1:${FAKE_PORT}`;
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    return url.origin === appOrigin || url.origin === fakeOrigin ? route.continue() : route.abort();
  });
});

test.afterEach(() => {
  expect(leaks(), "no browser request reaches a live service").toEqual([]);
  expect(pageErrors, "no unhandled browser errors").toEqual([]);
});

for (const conflict of conflicts) {
  test(`${conflict.name} 409 refreshes stale inventory and permits a newly selected booking`, async ({ page }) => {
    const conflictResponse = gate();
    const refreshedSlots = gate();
    let availabilityRequests = 0;
    const submissions: Record<string, unknown>[] = [];

    await page.route("**/api/meetings/slots", async (route) => {
      availabilityRequests++;
      if (availabilityRequests > 1) await refreshedSlots.promise;
      await route.fulfill({
        json: { slots: [availabilityRequests === 1 ? OLD_SLOT : NEW_SLOT], now: false, live: false },
      });
    });
    await page.route("**/api/meetings", async (route) => {
      expect(route.request().method()).toBe("POST");
      submissions.push(route.request().postDataJSON());
      if (submissions.length === 1) {
        await conflictResponse.promise;
        await route.fulfill({ status: 409, contentType: conflict.contentType, body: conflict.body });
      } else {
        await route.fulfill({ json: { ok: true, status: "scheduled", cardUrl: CARD_PATH, when: "10 June 2031, 10:00 AM" } });
      }
    });

    try {
      const form = await openBooking(page);
      await form.getByRole("button", { name: "Book this time", exact: true }).click();
      await expect.poll(() => submissions.length).toBe(1);
      await expect(form.getByRole("button", { name: "Booking…", exact: true })).toBeDisabled();
      // Native submit events while the first HTTP request is pending must not
      // bypass the synchronous duplicate-submit guard, even without a render.
      await form.evaluate((element) => {
        (element as HTMLFormElement).requestSubmit();
        (element as HTMLFormElement).requestSubmit();
      });
      conflictResponse.release();

      await expect.poll(() => availabilityRequests).toBe(2);
      await expect(form.locator(".form__status")).toHaveText("That time was just taken — pick another.");
      await expect(form.locator("#book-availability-status")).toHaveText("Checking availability…");
      await expect(form.getByRole("button", { name: "Book this time", exact: true })).toBeDisabled();
      await expect(form.getByRole("button", { name: "9:00 AM", exact: true })).toHaveAttribute("aria-pressed", "false");
      await expect(form.getByRole("button", { name: "9:00 AM", exact: true })).toBeDisabled();
      expect(submissions).toHaveLength(1);

      // A refresh must not steal focus from someone still editing their details.
      const name = form.getByLabel("Name", { exact: true });
      await name.focus();
      refreshedSlots.release();
      const replacement = form.getByRole("button", { name: "10:00 AM", exact: true });
      await expect(replacement).toBeEnabled();
      await expect(name).toBeFocused();
      await expect(form.getByRole("button", { name: "9:00 AM", exact: true })).toHaveCount(0);
      await expect(form.locator("#book-availability-status")).toHaveText("Your selected time is no longer available; choose another time.");
      await expect(replacement).toHaveAttribute("aria-pressed", "false");
      await expect(form.getByRole("button", { name: "Book this time", exact: true })).toBeDisabled();

      await replacement.click();
      await expect(form.getByRole("button", { name: "Book this time", exact: true })).toBeEnabled();
      await form.getByRole("button", { name: "Book this time", exact: true }).click();
      const confirmation = page.getByRole("heading", { name: "You’re booked in.", exact: true });
      await expect(confirmation).toBeVisible();
      await expect(confirmation).toBeFocused();
      await expect(page.getByRole("link", { name: "Join the video room", exact: true })).toHaveAttribute("href", CARD_PATH);
      expect(submissions.map(({ starts_at }) => starts_at)).toEqual([OLD_SLOT, NEW_SLOT]);
      expect(availabilityRequests).toBe(2);
    } finally {
      conflictResponse.release();
      refreshedSlots.release();
    }
  });
}

test("an empty 409 with a failed inventory refresh stays locked until an explicit successful retry", async ({ page }) => {
  let availabilityRequests = 0;
  let submissions = 0;
  await page.route("**/api/meetings/slots", async (route) => {
    availabilityRequests++;
    if (availabilityRequests === 2) {
      await route.fulfill({ status: 503, body: "Unavailable" });
    } else {
      await route.fulfill({ json: { slots: [availabilityRequests === 1 ? OLD_SLOT : NEW_SLOT], now: false, live: false } });
    }
  });
  await page.route("**/api/meetings", async (route) => {
    submissions++;
    await route.fulfill({ status: 409, body: "" });
  });

  const form = await openBooking(page);
  await form.getByRole("button", { name: "Book this time", exact: true }).click();
  await expect(form.locator(".form__status")).toHaveText("That time was just taken — pick another.");
  await expect(form.locator("#book-availability-status")).toHaveText("Availability could not be checked. Retry to see current times.");
  await expect(form.getByRole("button", { name: "Book this time", exact: true })).toBeDisabled();
  const retry = form.getByRole("button", { name: "Retry availability", exact: true });
  await expect(retry).toBeEnabled();
  expect(availabilityRequests).toBe(2);
  await retry.click();
  const replacement = form.getByRole("button", { name: "10:00 AM", exact: true });
  await expect(replacement).toBeEnabled();
  await expect(form.getByRole("button", { name: "Book this time", exact: true })).toBeDisabled();
  await replacement.click();
  await expect(form.getByRole("button", { name: "Book this time", exact: true })).toBeEnabled();
  expect(availabilityRequests).toBe(3);
  expect(submissions).toBe(1);
});

test("leaving the booking form aborts a pending conflict and does not refresh the next page", async ({ page }) => {
  const lateConflict = gate();
  const conflictHandled = gate();
  let availabilityRequests = 0;
  let submissions = 0;
  let abortedSubmissions = 0;
  page.on("requestfailed", (request) => {
    if (new URL(request.url()).pathname === "/api/meetings") abortedSubmissions++;
  });
  await page.route("**/api/meetings/slots", async (route) => {
    availabilityRequests++;
    await route.fulfill({ json: { slots: [availabilityRequests === 1 ? OLD_SLOT : NEW_SLOT], now: false, live: false } });
  });
  await page.route("**/api/meetings", async (route) => {
    submissions++;
    await lateConflict.promise;
    try {
      await route.fulfill({ status: 409, contentType: "text/html", body: "<p>Conflict</p>" });
    } finally {
      conflictHandled.release();
    }
  });

  try {
    const form = await openBooking(page);
    await form.getByRole("button", { name: "Book this time", exact: true }).click();
    await expect.poll(() => submissions).toBe(1);
    // This is the page's real Next Link: React unmounts the form without a full reload.
    await page.getByRole("link", { name: "Send a message instead", exact: true }).click();
    await expect(page).toHaveURL(/\/contact$/, { timeout: NAVIGATION_TIMEOUT });
    await expect(page.locator("form.booking")).toHaveCount(0);
    lateConflict.release();
    await conflictHandled.promise;
    await expect.poll(() => abortedSubmissions).toBe(1);
    expect(availabilityRequests).toBe(1);

    await page.goBack({ waitUntil: "domcontentloaded", timeout: NAVIGATION_TIMEOUT });
    const returnedForm = page.locator("form.booking");
    await expect(returnedForm.getByRole("button", { name: "10:00 AM", exact: true })).toBeEnabled({ timeout: NAVIGATION_TIMEOUT });
    await expect(returnedForm.locator(".form__status")).toHaveText("");
    await expect(returnedForm.getByRole("button", { name: "Book this time", exact: true })).toBeDisabled();
    await expect(returnedForm.getByRole("button", { name: "10:00 AM", exact: true })).toHaveAttribute("aria-pressed", "false");
    expect(availabilityRequests).toBe(2);
    expect(submissions).toBe(1);
  } finally {
    lateConflict.release();
  }
});
