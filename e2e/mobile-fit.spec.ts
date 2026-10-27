import { expect, test, type Page } from "@playwright/test";

// Phase 52 guard: nothing on a phone-width page may spill out of its card or past the viewport, and the
// 1024px header must not overflow. html and body use overflow-x:clip, which hides spill from
// scrollWidth, so every check compares element rects instead.

const ENGINE_TIMEOUT = 20_000;

const PAGES = [
  "/",
  "/tools",
  "/tools/realm",
  "/tools/agent-substrate",
  "/tools/agent-swarm",
  "/products",
  "/docs",
  "/about",
  "/contact",
  "/blog",
  "/blog/bots-vs-agents",
  "/news",
  "/news/e2e-lead-story",
  "/case-studies",
  "/case-studies/ompos",
] as const;

const PHONES = [
  { width: 320, height: 640 },
  { width: 360, height: 740 },
  { width: 390, height: 844 },
  { width: 414, height: 896 },
  { width: 768, height: 1024 },
] as const;

const TOLERANCE_PX = 1;

// Resolves after the browser has painted `count` frames, so scroll events and per-frame page work have run.
function frames(page: Page, count: number) {
  return page.evaluate(async (n) => {
    for (let k = 0; k < n; k++) {
      const { promise, resolve } = Promise.withResolvers<void>();
      requestAnimationFrame(() => resolve());
      await promise;
    }
  }, count);
}

// The stage boots after hydration and pins the page to the top for a moment (pinTop in lib/motion/index.ts),
// undoing earlier scrolls; layout is final once a scroll sticks.
async function open(page: Page, url: string) {
  await page.goto(url);
  await expect(page.locator(".stage.is-engine")).toHaveCount(1, { timeout: ENGINE_TIMEOUT });
  await page.evaluate(() => document.fonts.ready);
  await expect
    .poll(
      async () => {
        await page.evaluate(() => window.scrollTo({ top: 1, behavior: "instant" }));
        await frames(page, 2);
        return page.evaluate(() => window.scrollY);
      },
      { timeout: 10_000 },
    )
    .toBe(1);
}

// Walks the whole page once so every section has laid out and revealed before rects are read.
async function scrollThrough(page: Page) {
  const { height, step } = await page.evaluate(() => ({
    height: document.scrollingElement!.scrollHeight,
    step: Math.max(200, Math.round(window.innerHeight * 0.7)),
  }));
  for (let y = 0; y < height; y += step) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await frames(page, 2);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await frames(page, 2);
}

// Runs in the page. Returns one line per violation: selector, text, overshoot and side.
function findSpill(tolerance: number): string[] {
  const CHIPS =
    ".tag, .badge, .product-card__meta, .product-card__index, .live-link__host, .tick-blocks li, .social-links__link, .stage-label, .btn, .faq-list summary, .hud";
  const CARDS = ".product-card, .live-link, .post-card, .news-card, .case-study-card, .chapter__inner, .faq-list__item";
  const SCROLLERS = "pre, table, .prose table, [data-scroll-x]";
  const viewport = window.innerWidth;
  const violations: string[] = [];

  // Reveal scrubs write inline transforms; read rects at rest, not mid-animation.
  const rest = document.createElement("style");
  rest.textContent = '[data-reveal], [data-prose] > *, [data-fx="out"], [data-split], [data-split] * { transform: none !important; }';
  document.head.appendChild(rest);

  const describe = (el: Element) => {
    const cls = typeof el.className === "string" ? el.className.trim().split(/\s+/).slice(0, 2).join(".") : "";
    const text = (el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 40);
    return `${el.tagName.toLowerCase()}${cls ? `.${cls}` : ""} "${text}"`;
  };
  const rendered = (el: Element) => {
    if (!el.checkVisibility({ checkVisibilityCSS: true })) return null;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 ? rect : null;
  };
  const insideFixed = (el: Element) => {
    for (let node: Element | null = el; node; node = node.parentElement) {
      if (getComputedStyle(node).position === "fixed") return true;
    }
    return false;
  };
  // An ancestor that scrolls or clips inside the viewport cannot widen the page.
  const contained = (el: Element, stop: Element | null) => {
    for (let node = el.parentElement; node && node !== stop && node !== document.body; node = node.parentElement) {
      if (node.matches(SCROLLERS)) return true;
      const overflow = getComputedStyle(node).overflowX;
      if (overflow === "visible") continue;
      if (overflow === "auto" || overflow === "scroll") return true;
      const box = node.getBoundingClientRect();
      if (box.left >= -tolerance && box.right <= viewport + tolerance) return true;
    }
    return false;
  };

  for (const el of document.body.querySelectorAll("*")) {
    // The honeypot field is parked 10000px off-screen on purpose.
    if (el.closest("svg, .final__floor, .field--trap, .visually-hidden, .skip-link") || insideFixed(el)) continue;
    const rect = rendered(el);
    if (!rect) continue;

    const outside = Math.max(rect.right - viewport, -rect.left);
    if (outside > tolerance && !contained(el, null)) {
      violations.push(`viewport escape ${outside.toFixed(1)}px: ${describe(el)}`);
    }
  }

  // Chips are measured against the card they sit in; chrome outside any card has no card to escape.
  for (const el of document.body.querySelectorAll(CHIPS)) {
    if (el.closest("svg, .visually-hidden")) continue;
    const card = el.parentElement?.closest(CARDS);
    const rect = rendered(el);
    if (!card || !rect) continue;
    const box = card.getBoundingClientRect();
    const outside = Math.max(rect.right - box.right, box.left - rect.left);
    if (outside > tolerance && !contained(el, card.parentElement)) {
      violations.push(`card escape ${outside.toFixed(1)}px: ${describe(el)} past ${describe(card).split(" ")[0]}`);
    }
  }

  rest.remove();
  return violations;
}

for (const phone of PHONES) {
  test.describe(`${phone.width}x${phone.height}`, () => {
    test.use({ viewport: phone, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    for (const url of PAGES) {
      test(`${url} fits`, async ({ page }) => {
        test.setTimeout(120_000);
        const pageErrors: string[] = [];
        page.on("pageerror", (err) => pageErrors.push(err.message));

        await open(page, url);
        await scrollThrough(page);
        const violations = await page.evaluate(findSpill, TOLERANCE_PX);

        expect(violations, `${url} at ${phone.width}x${phone.height}`).toEqual([]);
        expect(pageErrors, "page errors").toEqual([]);
      });
    }
  });
}

test.describe("1024x768 header", () => {
  test.use({ viewport: { width: 1024, height: 768 } });

  for (const url of ["/", "/about"]) {
    test(`${url} nav fits or collapses`, async ({ page }) => {
      await open(page, url);

      const problems = await page.evaluate((tolerance) => {
        const toggle = document.querySelector(".site-nav__toggle");
        if (toggle && getComputedStyle(toggle).display !== "none") return [];

        const found: string[] = [];
        const cta = document.querySelector(".site-nav__cta-item")?.getBoundingClientRect();
        if (!cta) return ["header CTA is missing"];
        if (cta.right > window.innerWidth + tolerance) {
          found.push(`CTA ends ${(cta.right - window.innerWidth).toFixed(1)}px past the viewport`);
        }
        // Links have a fixed height, so a wrapped label shows up as a second text line, not a taller box.
        for (const link of document.querySelectorAll(".site-nav__link")) {
          const range = document.createRange();
          range.selectNodeContents(link);
          const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.top)));
          if (lines.size > 1) found.push(`nav link "${link.textContent?.trim()}" wraps to ${lines.size} lines`);
        }
        return found;
      }, TOLERANCE_PX);

      expect(problems, `${url} header at 1024x768`).toEqual([]);
    });
  }
});
