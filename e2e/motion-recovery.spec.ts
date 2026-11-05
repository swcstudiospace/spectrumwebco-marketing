import { expect, test as base, type ElementHandle, type Page } from "@playwright/test";
import { FAKE_PORT } from "./support/env.mjs";

// EH-1: exercise the production Next app, its real hashed lazy chunk and real
// chrome/page initializers. No replacement motion module or production test hook.
// Run with the existing Playwright webServer (local app + fake Supabase only).
const TIMEOUT = 30_000;
const FAQ = "[data-faq-list] details[data-faq]";

type MotionNetwork = {
  mode: "fail" | "hold" | "serve";
  attempts: number;
  failures: number;
  served: number;
  release: () => void;
};

const test = base.extend<{ motion: MotionNetwork }>({
  motion: [
    async ({ page, baseURL }, runFixture) => {
      if (!baseURL) throw new Error("motion recovery requires the local Playwright baseURL");
      const app = new URL(baseURL).origin;
      const allowed = new Set([app, `http://127.0.0.1:${FAKE_PORT}`]);
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.addInitScript(() => {
        const rejections: string[] = [];
        Object.defineProperty(window, "__motionRecoveryRejections", { value: rejections });
        window.addEventListener("unhandledrejection", (event) => {
          rejections.push(String(event.reason));
          // Deliberately do not preventDefault: a broken runtime must also fail pageerror.
        });
      });
      // Block every external HTTP/WebSocket destination, not just the known
      // provider hostname. The fault injector below only fetches local scripts.
      await page.routeWebSocket(/.*/, (socket) => socket.close());
      const { promise: gate, resolve: release } = Promise.withResolvers<void>();
      const motion: MotionNetwork = { mode: "fail", attempts: 0, failures: 0, served: 0, release };
      await page.route("**/*", async (route) => {
        const request = route.request();
        const url = new URL(request.url());
        if (!allowed.has(url.origin)) return route.abort("blockedbyclient");
        if (url.origin !== app || request.resourceType() !== "script" || !url.pathname.startsWith("/_next/static/chunks/")) {
          return route.continue();
        }
        const response = await route.fetch();
        const body = await response.text();
        // Hashed filenames change on each build. Export names select the real
        // motion chunk for network fault injection ONLY; all verdicts below
        // come from browser interaction, cleanup and actual rendered WebGL.
        if (!/['"]initChrome['"]\s*,/.test(body) || !/['"]initPage['"]\s*,/.test(body)) {
          return route.fulfill({ response });
        }
        motion.attempts++;
        if (motion.mode === "hold") await gate;
        if (motion.mode === "fail") {
          motion.failures++;
          return route.abort("failed");
        }
        motion.served++;
        await route.fulfill({ response });
      });
      try {
        await runFixture(motion);
        // Give rejected promises a full task turn to surface in both channels.
        await page.evaluate(() => {
          const { promise, resolve } = Promise.withResolvers<void>();
          setTimeout(resolve, 0);
          return promise;
        });
        expect(await page.evaluate(() => Reflect.get(window, "__motionRecoveryRejections")), "unhandled rejections").toEqual([]);
        expect(errors, "uncaught browser errors").toEqual([]);
      } finally {
        motion.mode = "serve";
        release();
      }
    },
    { auto: true },
  ],
});

test.setTimeout(90_000);
test.use({ reducedMotion: "no-preference" });

async function navigate(page: Page, href: "/" | "/news") {
  const link = page.locator(`[data-nav-list] a[href="${href}"]`);
  // A visible SSR link before hydration would perform a document navigation,
  // accidentally discarding the rejected import cache that this test targets.
  await expect.poll(() => link.evaluate((el) => Object.keys(el).some((key) => key.startsWith("__reactProps")))).toBe(true);
  await link.click();
  await expect(page).toHaveURL(new RegExp(`${href === "/" ? "/" : "/news"}$`));
  await expect(page.locator("main#main")).toHaveClass(href === "/" ? /\bhome\b/ : /\bpage-spine\b/);
}

async function rememberPage(page: Page) {
  const root = await page.locator("main#main").elementHandle();
  if (!root) throw new Error("page root missing");
  return root;
}

async function inactive(root: ElementHandle<HTMLElement | SVGElement>, name: string) {
  await expect.poll(() => root.evaluate((el) => el.isConnected)).toBe(false);
  expect(await root.evaluate((el) => {
    const details = el.querySelector("details[data-faq]");
    const summary = details?.querySelector("summary");
    if (!details || !summary) throw new Error("retained page FAQ missing");
    const click = new MouseEvent("click", { bubbles: true, cancelable: true });
    summary.dispatchEvent(click);
    return { name: details.getAttribute("name"), intercepted: click.defaultPrevented, canvases: el.querySelectorAll("canvas.engine-canvas").length };
  }), "detached page retains native FAQ behavior and owns no live stage").toEqual({ name, intercepted: false, canvases: 0 });
}

async function pageWorks(page: Page) {
  const stage = page.locator(".stage.is-engine");
  await expect(stage.locator('canvas.engine-canvas[aria-hidden="true"]')).toHaveCount(1, { timeout: TIMEOUT });
  // Rendering the canvas alone is not enough: the real stage's live pointer
  // handler must respond with its ping telemetry (as in stage.spec.ts).
  const size = page.viewportSize();
  if (!size) throw new Error("viewport missing");
  const x = size.width * 0.85;
  const y = size.height * 0.55;
  await expect.poll(() => page.evaluate(({ px, py }) => Boolean(document.elementFromPoint(px, py)?.closest(".stage")), { px: x, py: y }), { timeout: TIMEOUT }).toBe(true);
  await page.mouse.click(x, y);
  await expect(stage.locator("[data-telemetry]")).toContainText(/ping/i);

  const details = page.locator(FAQ).first();
  const summary = details.locator("summary");
  await summary.click();
  await expect(details).toHaveJSProperty("open", true);
  // Native <details> does not close on Escape: this proves initPage, including
  // its key handler and focus restoration, rather than the HTML fallback.
  await summary.focus();
  await page.keyboard.press("Escape");
  await expect(details).toHaveJSProperty("open", false);
  await expect(summary).toBeFocused();
}

async function chromeWorks(page: Page) {
  await page.setViewportSize({ width: 390, height: 844 });
  const menu = page.locator("[data-nav-toggle]");
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(menu).toBeFocused();
  await page.setViewportSize({ width: 1440, height: 900 });
}

// Resolves with the module request count once it has stopped moving for about two seconds, the window the framework's
// bounded retry needs. A retry that starts later moves the count and extends the wait; an application retry loop never
// settles and fails at the timeout.
async function attemptsSettle(motion: MotionNetwork): Promise<number> {
  let last = -1;
  let unchanged = 0;
  await expect
    .poll(
      () => {
        unchanged = motion.attempts === last ? unchanged + 1 : 0;
        last = motion.attempts;
        return unchanged;
      },
      { timeout: TIMEOUT, intervals: [500], message: "the module request count settles (no application retry loop)" },
    )
    .toBeGreaterThanOrEqual(4);
  return last;
}

test("failed chunk recovers both live owners on navigation, then reuses the loaded module and cleans old pages", async ({ page, motion }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const document = await page.evaluateHandle(() => window.document);
  const home = await rememberPage(page);
  await expect.poll(() => motion.failures, { timeout: TIMEOUT }).toBeGreaterThan(0);
  // The framework itself may retry a script once. Wait until the attempt count stops moving; an application retry
  // loop would keep it moving and never settle.
  const failedAttempts = await attemptsSettle(motion);
  expect(motion.attempts, "no automatic application retry").toBe(failedAttempts);
  expect(motion.served).toBe(0);
  await expect(page.locator("canvas.engine-canvas")).toHaveCount(0);
  await expect(page.locator(FAQ).first()).toHaveAttribute("name", "faq-0");

  motion.mode = "serve";
  await navigate(page, "/news");
  expect(await document.evaluate((original) => original === window.document), "recovery did not reload the document").toBe(true);
  await pageWorks(page);
  await chromeWorks(page);
  expect(motion.served).toBe(1);
  await inactive(home, "faq-0");

  const news = await rememberPage(page);
  const attemptsAfterRecovery = motion.attempts;
  // If successful caching is lost, another fetch would now fail. A real new
  // page and live chrome must keep working without a second module request.
  motion.mode = "fail";
  await navigate(page, "/");
  await pageWorks(page);
  await chromeWorks(page);
  expect(motion.attempts, "successful module cache survives later pathname initialization").toBe(attemptsAfterRecovery);
  await inactive(news, "faq-news");
});

test("a slow chunk never initializes discarded pages and initializes only the still-live page", async ({ page, motion }) => {
  motion.mode = "hold";
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const document = await page.evaluateHandle(() => window.document);
  await expect.poll(() => motion.attempts, { timeout: TIMEOUT }).toBe(1);
  const home = await rememberPage(page);
  await navigate(page, "/news");
  const news = await rememberPage(page);
  await navigate(page, "/");
  expect(await document.evaluate((original) => original === window.document)).toBe(true);
  // Both old effects are disposed before the actual module arrives.
  await inactive(home, "faq-0");
  await inactive(news, "faq-news");
  motion.mode = "serve";
  motion.release();
  await pageWorks(page);
  await chromeWorks(page);
  expect(motion.attempts).toBe(1);
  expect(motion.served).toBe(1);
  await inactive(home, "faq-0");
  await inactive(news, "faq-news");
});
