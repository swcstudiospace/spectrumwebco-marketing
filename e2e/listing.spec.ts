import { expect, test, type Locator, type Page } from "@playwright/test";
import { breatherSceneIndex, cardSceneIndex, PAGE_SIZE } from "@/lib/listing-pages";
import { listingWindowScene } from "@/lib/rigs/states/listing-windows";

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
const ENGINE_TIMEOUT = 20_000;
const END_TIMEOUT = 10_000;
const FADE_TIMEOUT = 5_000;
const CARD = ".listing-grid__card";
// The card inside each grid item carries data-reveal; reveal.ts fades it, so its opacity is the one to read.
const FADE = `${CARD} > [data-reveal]`;
const WINDOW = "section.chapter--listing";
// e2e-lead-story.md is a Tech story; the page keys its chapter with deskScene("latest", "Tech").
const LEAD_DESK_SCENE = "latest.tech";

async function opacity(card: Locator): Promise<number> {
  return card.evaluate((el) => Number(getComputedStyle(el).opacity));
}

// The engine mounts only after hydration, so once it is up the motion layer and the listing feed are live.
async function hydrated(page: Page): Promise<void> {
  await expect(page.locator(".stage.is-engine")).toHaveCount(1, { timeout: ENGINE_TIMEOUT });
}

async function cardScenes(scope: Locator): Promise<(string | null)[]> {
  return scope.locator(":scope > .chapter__inner > ul.listing-grid > li").evaluateAll((items) => items.map((item) => item.getAttribute("data-scene")));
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

    // The window's own card is see-through, so the stage shows between and around the cards.
    const inner = page.locator(`${WINDOW} > .chapter__inner`).first();
    expect(await inner.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
  });
});

test.describe("phone fade-in", () => {
  test.use({ viewport: PHONE });

  test("news cards fade through their reveals: dimmed below the fold, full opacity once scrolled into view", async ({ page }) => {
    await page.goto("/news");
    await hydrated(page);
    await expect(page.locator(".listing.is-armed")).toHaveCount(0);

    const all = await page.locator(FADE).all();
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

// Measured on the server layout: with scripts on, reveal.ts translates each card (y 42 → 0 → -30), so its box would
// report the scroll-scrubbed offset instead of the rhythm the CSS gives it.
test.describe("phone rhythm", () => {
  test.use({ viewport: PHONE, javaScriptEnabled: false });

  test("each news card is its own phone-tall beat with the card at its foot", async ({ page }) => {
    await page.goto("/news");
    const items = await page.locator(CARD).all();
    expect(items.length, "news cards").toBeGreaterThan(1);
    for (const item of items) {
      const box = await item.evaluate((el) => {
        const own = el.getBoundingClientRect();
        const card = el.firstElementChild?.getBoundingClientRect();
        return { height: own.height, gap: card ? own.bottom - card.bottom : -1 };
      });
      expect(box.height, "beat height").toBeGreaterThanOrEqual(PHONE.height);
      // The card sits at the foot, above the reference chapter's 84px bottom padding.
      expect(box.gap, "card at the foot").toBeCloseTo(84, 0);
    }
  });
});

test.describe("reduced motion on phone", () => {
  test.use({ viewport: PHONE, reducedMotion: "reduce" });

  test("news cards are fully visible without scrolling", async ({ page }) => {
    await page.goto("/news");
    await hydrated(page);

    const all = page.locator(FADE);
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
    const all = page.locator(FADE);
    const count = await all.count();
    expect(count, "news cards").toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      expect(await opacity(all.nth(i)), `card ${i}`).toBe(1);
    }
  });
});

// Server HTML renders one window per route. The window chapter has no scene of its own; each card carries
// listingWindowScene(base, cardSceneIndex(page, j)), so the stage moves on every card (every row on desktop).
test.describe("listing windows", () => {
  test.use({ viewport: DESKTOP, javaScriptEnabled: false });

  for (const { path, base } of [
    { path: "/news", base: "archive" },
    { path: "/blog", base: "archive" },
    { path: "/guides", base: "all" },
    { path: "/case-studies", base: "catalogue" },
  ]) {
    test(`${path} renders one window of scene-keyed cards`, async ({ page }) => {
      await page.goto(path);
      const frame = page.locator(WINDOW);
      await expect(frame).toHaveCount(1);
      await expect(frame).not.toHaveAttribute("data-scene", /./);
      await expect(page.locator(".listing .chapter--breather")).toHaveCount(0);

      const scenes = await cardScenes(frame);
      expect(scenes.length, "cards").toBeGreaterThan(0);
      expect(scenes.length, "cards").toBeLessThanOrEqual(PAGE_SIZE);
      expect(scenes).toEqual(scenes.map((_, j) => listingWindowScene(base, cardSceneIndex(1, j))));
    });
  }

  test("/news/page/2 keys its cards from page 2's slot", async ({ page }) => {
    await page.goto("/news/page/2");
    const scenes = await cardScenes(page.locator(WINDOW));
    expect(scenes.length, "cards").toBeGreaterThan(0);
    expect(scenes).toEqual(scenes.map((_, j) => listingWindowScene("archive", cardSceneIndex(2, j))));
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

// Infinite scroll adds the next window when a listing has one. The e2e news fixture has 11 stories (NEWS_CONTENT_DIR),
// and PAGE_SIZE is 9. The lead renders under news.latest outside the grid; the server renders the next 9 stories as the
// first window, and the scroll sentinel adds the last one as a second window, for 10 cards. /news builds that window
// from /news/feed.json, which it loads once after hydration (components/news/NewsFeed.tsx); /blog, /guides and
// /case-studies fetch their /page/N documents instead, and each fits one page (/blog 5 posts, /guides 1 listed after the
// featured guide, /case-studies at most 9 files), so they render no pager and no end marker. The sentinel is rendered
// on every listing, so it is never asserted absent.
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
    .locator("ul.listing-grid > li")
    .evaluateAll((items) => items.map((item) => item.querySelector("a[href]")?.getAttribute("href") ?? ""));
}

test.describe("infinite scroll", () => {
  test.describe("news on phone", () => {
    test.use({ viewport: PHONE });

    test("news appends page 2 when the sentinel scrolls into view, with no duplicate items", async ({ page }) => {
      await page.goto("/news");
      await hydrated(page);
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

      await expect(page.locator(END)).toHaveCount(1, { timeout: END_TIMEOUT });
      const hrefs = await listingItemHrefs(page);
      expect(hrefs, "listing items").toHaveLength(NEWS_ITEMS);
      expect(new Set(hrefs).size, "distinct item hrefs").toBe(NEWS_ITEMS);

      // Page 2 arrived as a breather and a window of its own, its scenes continuing page 1's count.
      const windows = page.locator(WINDOW);
      await expect(windows).toHaveCount(2);
      const breather = page.locator(".listing .chapter--breather");
      await expect(breather).toHaveCount(1);
      await expect(breather).toHaveAttribute("data-scene", listingWindowScene("archive", breatherSceneIndex(2)));
      expect(await cardScenes(windows.nth(1))).toEqual([listingWindowScene("archive", cardSceneIndex(2, 0))]);
    });

    test("a failed feed request shows the alert, and retry adds the second window", async ({ page }) => {
      await page.route("**/news/feed.json", (route) => route.abort());
      await page.goto("/news");
      await hydrated(page);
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

      await page.unroute("**/news/feed.json");
      await retryButton.click();
      await expect
        .poll(
          async () => {
            await scrollSentinelIntoView(page);
            return page.locator(CARD).count();
          },
          { timeout: ENGINE_TIMEOUT },
        )
        .toBe(NEWS_CARDS);
      await expect(alert).toHaveCount(0);
      await expect(page.locator(END)).toHaveCount(1, { timeout: END_TIMEOUT });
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
        await hydrated(page);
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

// A full page load clears window state, so the marker survives only a client-side navigation. On /news the later windows
// are rendered by React from /news/feed.json, so their cards are next/link links like the server window's.
test.describe("appended navigation", () => {
  test.use({ viewport: PHONE });

  test("a card in a later window navigates client-side: the URL moves to the story and window state survives", async ({ page }) => {
    await page.goto("/news");
    await hydrated(page);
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

    // Bring the first card of the second window fully into view at the foot of its beat before clicking it.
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

// The /news feed filters every story in memory once /news/feed.json has loaded. The result count is the live region the
// feed updates after each filter, so the spec waits on its text rather than on the search debounce. Fixture stories:
// 11 in all; 9 fillers on the Web3 desk, the lead on Tech, the second story on SI; only filler 07 has "07" in its title.
test.describe("news search and filters", () => {
  test.use({ viewport: DESKTOP });

  test("search, desk and Clear filters narrow and restore the feed, with the query in the URL", async ({ page }) => {
    await page.goto("/news");
    await hydrated(page);
    await expect(page.locator('nav[aria-label="Pagination"]')).toHaveCount(0);

    const count = page.locator(".news-feed__count");
    const search = page.getByRole("searchbox", { name: "Search stories" });
    await expect(count).toHaveText("11 stories");

    await search.fill("filler 07");
    await expect(count).toHaveText("1 story", { timeout: ENGINE_TIMEOUT });
    await expect(page).toHaveURL(/[?&]q=filler\+07(?:&|$)/);
    await expect(page.locator(CARD)).toHaveCount(1);
    await expect(page.locator(CARD).locator("a[href]")).toHaveAttribute("href", "/news/e2e-filler-07");

    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(count).toHaveText("11 stories");
    await expect(search).toHaveValue("");
    await expect(page).toHaveURL(/\/news$/);

    await page.getByRole("group", { name: "Desk" }).getByRole("button", { name: "Web3", exact: true }).click();
    await expect(count).toHaveText("9 stories");
    await expect(page).toHaveURL(/[?&]desk=Web3(?:&|$)/);

    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(count).toHaveText("11 stories");

    // One made-up word: matching is by substring, so common words could still hit a fixture's summary.
    await search.fill("zzqxnomatch");
    await expect(count).toHaveText("0 stories");
    await expect(page.locator(".news-feed__empty")).toBeVisible();
    await expect(page.locator(CARD)).toHaveCount(0);
  });
});
