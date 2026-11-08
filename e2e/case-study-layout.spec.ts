import { expect, test, type Page } from "@playwright/test";
import { must } from "@/lib/must";

// A study with a contents list, long sections that split into continuation cards and a FAQ.
const STUDY = "/case-studies/ompos";
const ENGINE_TIMEOUT = 20_000;

const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 1280, height: 800 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
  { width: 360, height: 740 },
] as const;

// Fixed scenes the page emits besides the numbered beats (lib/case-study-stage.ts).
const FIXED_SCENES = ["faq", "sources", "related", "download", "back"];

// Resolves after the browser has painted `count` frames, so scroll events and the page's per-frame work have run.
// A timer is no substitute: software GL can hold the main thread for longer than any sensible timeout.
function frames(page: Page, count: number) {
  return page.evaluate(async (n) => {
    for (let k = 0; k < n; k++) {
      const { promise, resolve } = Promise.withResolvers<void>();
      requestAnimationFrame(() => resolve());
      await promise;
    }
  }, count);
}

// The stage boots after hydration, and the page pins itself to the top for a moment (pinTop in
// lib/motion/index.ts), undoing any scroll made before that. Layout and scrolling are final once a scroll sticks.
async function open(page: Page) {
  await page.goto(STUDY);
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

// Scrolls instantly so the rects read afterwards describe the end position, not a point along the way.
async function centre(page: Page, selector: string, index: number) {
  await page.evaluate(
    ([sel, n]) => {
      const node = document.querySelectorAll(sel)[n];
      if (!node) throw new Error(`no ${sel} at index ${n}`);
      const rect = node.getBoundingClientRect();
      window.scrollTo({ top: rect.top + window.scrollY + rect.height / 2 - window.innerHeight / 2, behavior: "instant" });
    },
    [selector, index] as const,
  );
  await frames(page, 2);
}

for (const viewport of VIEWPORTS) {
  test.describe(`${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport });

    test("has one h1, breathers between the cards and no horizontal overflow", async ({ page }) => {
      await open(page);
      await expect(page.locator("h1")).toHaveCount(1);
      const breathers = page.locator(".chapter--breather");
      expect(await breathers.count()).toBeGreaterThan(0);
      expect(await breathers.evaluateAll((els) => els.filter((el) => el.getAttribute("aria-hidden") !== "true" || el.childElementCount > 0).length)).toBe(0);

      // html and body clip horizontal overflow, so scrollWidth is always the viewport width: compare rects.
      // Code blocks and tables scroll on their own, so what is inside them is allowed to run past the edge.
      const offenders = await page.evaluate(() =>
        [...document.querySelectorAll(".spine__chapters *")]
          .filter((el) => !el.parentElement?.closest("pre, table"))
          .filter((el) => {
            const box = el.getBoundingClientRect();
            return box.width > 0 && (box.right > window.innerWidth + 1 || box.left < -1);
          })
          .map((el) => `${el.tagName.toLowerCase()}.${el.className}`),
      );
      expect(offenders, "elements outside the viewport").toEqual([]);
    });

    test("keeps every card off the stage while a breather is centred", async ({ page }) => {
      test.setTimeout(120_000);
      await open(page);
      const breathers = await page.locator(".chapter--breather").count();
      for (let n = 0; n < breathers; n++) {
        await centre(page, ".chapter--breather", n);
        const covered = await page.evaluate(() => {
          const canvas = document.querySelector(".stage__engine")?.getBoundingClientRect();
          if (!canvas) throw new Error("the stage has no engine host");
          return [...document.querySelectorAll(".chapter__inner")]
            .filter((card) => {
              const box = card.getBoundingClientRect();
              return Math.min(canvas.right, box.right) > Math.max(canvas.left, box.left) && Math.min(canvas.bottom, box.bottom) > Math.max(canvas.top, box.top);
            })
            .map((card) => card.closest(".chapter")?.getAttribute("data-scene"));
        });
        expect(covered, `breather ${n} is covered by`).toEqual([]);
      }
    });

    test("a contents link lands its section heading in view", async ({ page }) => {
      await open(page);
      const links = page.locator(".case-study-toc a");
      const target = Math.min(4, (await links.count()) - 1);
      const href = await links.nth(target).getAttribute("href");
      expect(href).toMatch(/^#.+/);
      await links.nth(target).click();
      await expect
        .poll(
          () =>
            page.evaluate((hash) => {
              const box = document.querySelector(`${hash} h2`)?.getBoundingClientRect();
              return box ? box.top >= 0 && box.bottom <= window.innerHeight : false;
            }, href),
          { timeout: 10_000 },
        )
        .toBe(true);
    });
  });
}

test("gives every chapter and breather its own beat, in reading order", async ({ page }) => {
  await open(page);
  const scenes = await page.locator(".spine__chapters > [data-scene]").evaluateAll((els) => els.map((el) => el.getAttribute("data-scene") ?? ""));
  expect(scenes[0]).toBe("hero");
  const beats = scenes.filter((scene) => /^s\d+$/.test(scene));
  expect(beats, "numbered beats").toEqual(beats.map((_, n) => `s${n}`));
  expect(scenes.filter((scene) => scene !== "hero" && !/^s\d+$/.test(scene))).toEqual(FIXED_SCENES);
  expect(scenes.indexOf(must(beats[0], "first numbered beat"))).toBe(1);
});

for (const viewport of [VIEWPORTS[0], VIEWPORTS[3]]) {
  test.describe(`reduced motion at ${viewport.width}x${viewport.height}`, () => {
    test.use({ reducedMotion: "reduce", viewport });

    test("every card's text is visible without scrolling to it", async ({ page }) => {
      await open(page);
      const hidden = await page.evaluate(() => {
        const effectiveOpacity = (el: Element) => {
          let opacity = 1;
          for (let node: Element | null = el; node; node = node.parentElement) opacity *= Number(getComputedStyle(node).opacity);
          return opacity;
        };
        return [...document.querySelectorAll(".chapter__inner .chapter__title, .chapter__inner [data-reveal], .chapter__inner [data-prose] > *")]
          .filter((el) => effectiveOpacity(el) < 0.99)
          .map((el) => `${el.tagName.toLowerCase()} ${el.textContent?.slice(0, 30)}`);
      });
      expect(hidden).toEqual([]);
    });
  });
}
