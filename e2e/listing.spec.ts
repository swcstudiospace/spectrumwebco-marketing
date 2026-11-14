import { expect, test, type Locator, type Page } from "@playwright/test";

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
const ENGINE_TIMEOUT = 20_000;
const ARMED_TIMEOUT = 10_000;
const FADE_TIMEOUT = 5_000;
const CARD = ".listing-grid__card";
// e2e-lead-story.md is a Tech story; the page keys its chapter with deskScene("latest", "Tech").
const LEAD_DESK_SCENE = "latest.tech";

async function opacity(card: Locator): Promise<number> {
  return card.evaluate((el) => Number(getComputedStyle(el).opacity));
}

test.describe("desktop grid", () => {
  test.use({ viewport: DESKTOP });

  test("blog grid lays out three columns with cards visible", async ({ page }) => {
    await page.goto("/blog");
    const grid = page.locator(".listing-grid");
    await expect(grid).toBeVisible();
    await expect(page.locator(CARD).first()).toBeVisible();

    const tracks = await grid.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
    expect(tracks).toBe(3);
  });
});

test.describe("phone fade-in", () => {
  test.use({ viewport: PHONE });

  test("news cards start faded below the fold and reach full opacity once scrolled into view", async ({ page }) => {
    await page.goto("/news");
    // ListingGrid adds is-armed after hydration; the fade rules only apply while it is present.
    await expect(page.locator(".listing.is-armed")).toHaveCount(1, { timeout: ARMED_TIMEOUT });

    const all = await page.locator(CARD).all();
    expect(all.length, "news cards").toBeGreaterThan(0);

    const below: Locator[] = [];
    for (const card of all) {
      const top = await card.evaluate((el) => el.getBoundingClientRect().top);
      if (top >= PHONE.height) below.push(card);
    }
    expect(below.length, "cards below the fold").toBeGreaterThan(0);

    for (const card of below) {
      await expect.poll(() => opacity(card), { timeout: FADE_TIMEOUT }).toBeLessThan(1);
    }

    // pinTop (lib/motion/index.ts) holds scroll at 0 for ~1.8s after load and can undo a scroll; re-scroll on each poll.
    for (const card of below) {
      await expect
        .poll(async () => {
          await card.evaluate((el) => el.scrollIntoView({ block: "center" }));
          return opacity(card);
        }, { timeout: FADE_TIMEOUT })
        .toBe(1);
    }
  });
});

test.describe("reduced motion on phone", () => {
  test.use({ viewport: PHONE, reducedMotion: "reduce" });

  test("news cards are fully visible without scrolling", async ({ page }) => {
    await page.goto("/news");
    // The engine mounts only after hydration, so this confirms the page is live before asserting no fade state.
    await expect(page.locator(".stage.is-engine")).toHaveCount(1, { timeout: ENGINE_TIMEOUT });
    await expect(page.locator(".listing")).not.toHaveClass(/\bis-armed\b/);

    const all = page.locator(CARD);
    const count = await all.count();
    expect(count, "news cards").toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      await expect.poll(() => opacity(all.nth(i))).toBe(1);
    }
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });
});

test.describe("without javascript", () => {
  test.use({ viewport: PHONE, javaScriptEnabled: false });

  test("news cards render at full opacity from server HTML", async ({ page }) => {
    await page.goto("/news");
    const all = page.locator(CARD);
    const count = await all.count();
    expect(count, "news cards").toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      expect(await opacity(all.nth(i)), `card ${i}`).toBe(1);
    }
  });
});

test.describe("news desk lighting", () => {
  test.use({ viewport: DESKTOP });

  test("lead story chapter carries the desk scene key", async ({ page }) => {
    await page.goto("/news");
    const chapter = page.locator("section[data-scene]").filter({ has: page.locator(".news-card--lead") });
    await expect(chapter).toHaveCount(1);
    await expect(chapter).toHaveAttribute("data-scene", LEAD_DESK_SCENE);
  });
});

// Infinite scroll appends the next page when a listing has one. The e2e news fixture has 11 stories (NEWS_CONTENT_DIR),
// and PAGE_SIZE is 9, so /news has two pages. The lead renders under news.latest outside the grid; page 1's grid holds
// the next 9 stories as cards, and page 2 appends the last one, for 10 cards. /blog (5 posts), /guides (1 listed after the
// featured guide) and /case-studies (at most 9 files) each fit one page, so they render no pager and no end marker. The
// sentinel is rendered on every listing, so it is never asserted absent.
const SENTINEL = "[data-listing-sentinel]";
const END = "[data-listing-end]";
const NEWS_FIRST_PAGE_CARDS = 9;
const NEWS_CARDS = 10;
const NEWS_ITEMS = 10;

// Scrolls the sentinel into the middle of the viewport so its observer reports it intersecting. Run on every poll:
// pinTop (lib/motion/index.ts) can undo an early scroll.
async function scrollSentinelIntoView(page: Page): Promise<void> {
  await page.locator(SENTINEL).evaluate((el) => el.scrollIntoView({ block: "center" }));
}

// Every grid item. The news lead sits above the grid, so it is not counted. The first link's href is the identity the client dedupes appended cards by.
async function listingItemHrefs(page: Page): Promise<string[]> {
  return page
    .locator(".listing-grid > li:not(.listing-grid__skeleton)")
    .evaluateAll((items) => items.map((item) => item.querySelector("a[href]")?.getAttribute("href") ?? ""));
}

test.describe("infinite scroll", () => {
  test.describe("news on phone", () => {
    test.use({ viewport: PHONE });

    test("news appends page 2 when the sentinel scrolls into view, with no duplicate items", async ({ page }) => {
      await page.goto("/news");
      await expect(page.locator(".listing.is-armed")).toHaveCount(1, { timeout: ARMED_TIMEOUT });
      await expect(page.locator(SENTINEL)).toHaveCount(1);
      await expect(page.locator(CARD)).toHaveCount(NEWS_FIRST_PAGE_CARDS);
      await expect(page.locator(END)).toHaveCount(0);

      await expect
        .poll(
          async () => {
            await scrollSentinelIntoView(page);
            return page.locator(CARD).count();
          },
          { timeout: ENGINE_TIMEOUT },
        )
        .toBe(NEWS_CARDS);

      await expect(page.locator(END)).toHaveCount(1, { timeout: ARMED_TIMEOUT });
      const hrefs = await listingItemHrefs(page);
      expect(hrefs, "listing items").toHaveLength(NEWS_ITEMS);
      expect(new Set(hrefs).size, "distinct item hrefs").toBe(NEWS_ITEMS);
    });

    test("a failed page 2 request shows the alert, and retry appends the page", async ({ page }) => {
      await page.route("**/news/page/2", (route) => route.abort());
      await page.goto("/news");
      await expect(page.locator(".listing.is-armed")).toHaveCount(1, { timeout: ARMED_TIMEOUT });
      await expect(page.locator(CARD)).toHaveCount(NEWS_FIRST_PAGE_CARDS);

      const alert = page.locator('.listing [role="alert"]');
      await expect
        .poll(
          async () => {
            await scrollSentinelIntoView(page);
            return alert.count();
          },
          { timeout: ENGINE_TIMEOUT },
        )
        .toBe(1);
      const retryButton = alert.locator("button[data-listing-retry]");
      await expect(retryButton).toHaveCount(1);
      await expect(page.locator(CARD)).toHaveCount(NEWS_FIRST_PAGE_CARDS);

      await page.unroute("**/news/page/2");
      await retryButton.click();
      await expect(page.locator(CARD)).toHaveCount(NEWS_CARDS, { timeout: ENGINE_TIMEOUT });
      await expect(alert).toHaveCount(0);
      await expect(page.locator(END)).toHaveCount(1, { timeout: ARMED_TIMEOUT });
    });
  });

  test.describe("news without javascript", () => {
    test.use({ viewport: DESKTOP, javaScriptEnabled: false });

    test("news renders a pager with a page 2 link from server HTML", async ({ page }) => {
      await page.goto("/news");
      await expect(page.locator('nav[aria-label="Pagination"]')).toHaveCount(1);
      await expect(page.locator('a[aria-label^="Page "]')).toHaveCount(2);
      await expect(page.locator('a[aria-label="Page 2"]')).toHaveAttribute("href", /\/news\/page\/2$/);
    });
  });

  test.describe("single-page listings on phone", () => {
    test.use({ viewport: PHONE });

    for (const path of ["/blog", "/guides", "/case-studies"]) {
      test(`${path} has one page: no end marker, no pager, no next-page request`, async ({ page }) => {
        const nextPageRequests: string[] = [];
        page.on("request", (request) => {
          if (/\/page\/\d+$/.test(new URL(request.url()).pathname)) nextPageRequests.push(request.url());
        });
        await page.goto(path);
        await expect(page.locator(".listing.is-armed")).toHaveCount(1, { timeout: ARMED_TIMEOUT });
        await scrollSentinelIntoView(page);
        await page.waitForLoadState("networkidle");
        await expect(page.locator(END)).toHaveCount(0);
        await expect(page.locator('nav[aria-label="Pagination"]')).toHaveCount(0);
        expect(nextPageRequests).toEqual([]);
      });
    }
  });
});

test.describe("paged routes", () => {
  test("/blog/page/2 returns 404 because blog fits on one page", async ({ page }) => {
    const response = await page.request.get("/blog/page/2");
    expect(response.status()).toBe(404);
  });

  test("/guides/page/2 returns 404 because guides fits on one page", async ({ page }) => {
    const response = await page.request.get("/guides/page/2");
    expect(response.status()).toBe(404);
  });

  test("/case-studies/page/2 returns 404 because case studies fits on one page", async ({ page }) => {
    const response = await page.request.get("/case-studies/page/2");
    expect(response.status()).toBe(404);
  });

  test("/news/page/2 returns 200 and renders the second page of cards", async ({ page }) => {
    const response = await page.goto("/news/page/2");
    expect(response?.status()).toBe(200);
    // Page 2 holds the stories after page 1's NEWS_FIRST_PAGE_CARDS (see infinite scroll notes above).
    await expect(page.locator(CARD)).toHaveCount(NEWS_CARDS - NEWS_FIRST_PAGE_CARDS);
  });

  test("/news/page/99 returns 404 for an out-of-range page", async ({ page }) => {
    const response = await page.request.get("/news/page/99");
    expect(response.status()).toBe(404);
  });

  test("/news/page/1 permanently redirects to /news", async ({ page }) => {
    const response = await page.request.get("/news/page/1", { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers()["location"]).toMatch(/\/news$/);
  });
});

// A full page load clears window state, so the marker survives only a client-side navigation.
test.describe("appended navigation", () => {
  test.use({ viewport: PHONE });

  test("an appended card navigates client-side: the URL moves to the story and window state survives", async ({ page }) => {
    await page.goto("/news");
    await expect(page.locator(".listing.is-armed")).toHaveCount(1, { timeout: ARMED_TIMEOUT });
    await expect(page.locator(CARD)).toHaveCount(NEWS_FIRST_PAGE_CARDS);

    await expect
      .poll(
        async () => {
          await scrollSentinelIntoView(page);
          return page.locator(CARD).count();
        },
        { timeout: ENGINE_TIMEOUT },
      )
      .toBeGreaterThan(NEWS_FIRST_PAGE_CARDS);

    await page.evaluate(() => {
      Object.assign(window, { __clientNavMarker: 42 });
    });

    // On phones the stage engine owns pointer events over the top two thirds of the viewport, so a card there cannot be clicked.
    const appended = page.locator(CARD).nth(NEWS_FIRST_PAGE_CARDS);
    await appended.evaluate((el) => el.scrollIntoView({ block: "end" }));
    await appended.locator("a[href]").first().click();

    await expect
      .poll(() => new URL(page.url()).pathname, { timeout: ENGINE_TIMEOUT })
      .toMatch(/^\/news\/(?!page(?:\/|$))[^/]+$/);
    await expect
      .poll(
        () => page.evaluate(() => (window as Window & { __clientNavMarker?: number }).__clientNavMarker),
        { timeout: ENGINE_TIMEOUT },
      )
      .toBe(42);
  });
});
