import { expect, test, type Locator } from "@playwright/test";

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
