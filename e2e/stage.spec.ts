import path from "node:path";
import { test as base, expect, type Locator, type Page } from "@playwright/test";
import { must } from "@/lib/must";
import { clickStage, frames, recordReadouts } from "./support/stage";

const LEAD = "/news/e2e-lead-story";
const SECOND = "/news/e2e-second-story";
const BLOG_POST = "/blog/bots-vs-agents";
const ENGINE_TIMEOUT = 20_000;
const CATALOGUE = "/case-studies";
const CASE_STUDY = "/case-studies/ompos";
const CASE_STUDY_HREFS = ["autonogrammer", "ompos", "purple-team", "programming-desk", "hypergrok-trading-desk", "pumpgrok", "faceless-desk"].map(
  (slug) => `/case-studies/${slug}`,
);

type Errors = { page: string[]; console: string[] };

const test = base.extend<{ allowConsoleErrors: boolean; errors: Errors }>({
  allowConsoleErrors: [false, { option: true }],
  errors: [
    async ({ page, allowConsoleErrors }, use) => {
      const errors: Errors = { page: [], console: [] };
      page.on("pageerror", (err) => errors.page.push(err.message));
      page.on("console", (msg) => {
        // Vercel Analytics and Speed Insights only exist on Vercel, so their
        // script requests 404 under `next start`.
        const vercel = msg.location().url.includes("/_vercel/") || msg.text().includes("/_vercel/");
        if (msg.type() === "error" && !vercel) errors.console.push(msg.text());
      });
      await use(errors);
      expect(errors.page, "page errors").toEqual([]);
      if (!allowConsoleErrors) expect(errors.console, "console errors").toEqual([]);
    },
    { auto: true },
  ],
});

const stage = (page: Page) => page.locator(".stage");
const telemetry = (page: Page) => page.locator(".stage [data-telemetry]");

async function openEngine(page: Page, url: string) {
  await page.goto(url);
  await expect(page.locator(".stage.is-engine")).toHaveCount(1, { timeout: ENGINE_TIMEOUT });
}

// Stops every canvas from handing out a WebGL context, so the stage takes its CSS fallback.
async function blockWebGL(page: Page) {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    const blocked = ["webgl", "webgl2", "experimental-webgl"];
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      configurable: true,
      writable: true,
      value: function getContext(this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        if (blocked.includes(type)) return null;
        return Reflect.apply(original, this, [type, ...rest]);
      },
    });
  });
}

test.describe("render", () => {
  for (const url of ["/news", LEAD, "/blog", BLOG_POST, CATALOGUE, CASE_STUDY]) {
    test(`${url} boots the engine stage`, async ({ page }) => {
      await openEngine(page, url);
      await expect(stage(page)).toHaveAttribute("aria-hidden", "true");
      await expect(stage(page).locator('canvas.engine-canvas[aria-hidden="true"]')).toHaveCount(1);
    });
  }
});

test.describe("ping", () => {
  for (const url of ["/news", LEAD]) {
    test(`${url} pings on click and survives rapid clicks`, async ({ page }) => {
      await openEngine(page, url);
      await settle(page);
      const seen = await recordReadouts(page);
      await clickStage(page);
      await expect.poll(() => seen().some((text) => /ping/i.test(text)), { timeout: ENGINE_TIMEOUT }).toBe(true);

      const mark = seen().length;
      for (let n = 0; n < 6; n++) {
        await clickStage(page);
      }
      // Only readouts recorded after the rapid clicks start count, so the first click's reading cannot satisfy this.
      await expect.poll(() => seen().slice(mark).some((text) => /units ok[^a-z]*$/i.test(text)), { timeout: ENGINE_TIMEOUT }).toBe(true);
    });
  }
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  for (const url of [LEAD, CATALOGUE, CASE_STUDY]) {
    test(`${url} renders a still frame without the live layer`, async ({ page }) => {
      await openEngine(page, url);
      await expect(stage(page)).not.toHaveClass(/\bis-live\b/);
      const seen = await recordReadouts(page);
      await clickStage(page);
      await frames(page);
      expect(seen().filter((text) => /ping/i.test(text)), "no ping readout under reduced motion").toEqual([]);
      await expect(telemetry(page)).not.toContainText(/ping/i);
    });
  }
});

test.describe("webgl unavailable", () => {
  // three.js reports the failed context on the console; only page errors fail.
  test.use({ allowConsoleErrors: true });

  test(`${LEAD} falls back to the CSS stage`, async ({ page }) => {
    await blockWebGL(page);
    await page.goto(LEAD);
    await expect(page.locator(".stage.is-fallback")).toHaveCount(1, { timeout: ENGINE_TIMEOUT });
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.locator("#what-changed h2")).toBeVisible();
  });

  for (const url of [CATALOGUE, CASE_STUDY]) {
    test(`${url} falls back to the CSS stage`, async ({ page }) => {
      await blockWebGL(page);
      await page.goto(url);
      await expect(page.locator(".stage.is-fallback")).toHaveCount(1, { timeout: ENGINE_TIMEOUT });
      await expect(page.locator("h1").first()).toBeVisible();
    });
  }
});

test("unknown slug returns 404", async ({ request }) => {
  const res = await request.get("/news/does-not-exist");
  expect(res.status()).toBe(404);
});

test("news cards link stories and share the pointer spotlight", async ({ page }) => {
  await page.goto("/news");
  const lead = page.locator("a.product-card.news-card.news-card--lead");
  await expect(lead).toHaveCount(1);
  await expect(lead).toHaveAttribute("href", LEAD);
  await expect(page.locator(`a.product-card.product-card--compact.news-card[href="${SECOND}"]`)).toHaveCount(1);

  // The pointer spotlight is attached after hydration; a single hover can land before that and never fire, so hover again until the variable is set.
  await expect.poll(async () => {
    await lead.hover();
    return lead.evaluate((el) => (el as HTMLElement).style.getPropertyValue("--sx"));
  }).not.toBe("");
});

test.describe("case study rigs", () => {
  test(`${CATALOGUE} renders the catalogue rig with one link per published study`, async ({ page }) => {
    await openEngine(page, CATALOGUE);
    await expect(stage(page)).toHaveAttribute("data-rig", "catalogue");
    const hrefs = await page.locator('a[href^="/case-studies/"]').evaluateAll((links) => [...new Set(links.map((link) => link.getAttribute("href")))]);
    expect(hrefs.sort()).toEqual([...CASE_STUDY_HREFS].sort());
  });

  test(`${CASE_STUDY} renders the casestudy rig with its variant`, async ({ page }) => {
    await openEngine(page, CASE_STUDY);
    await expect(stage(page)).toHaveAttribute("data-rig", "casestudy");
    const variant = await stage(page).getAttribute("data-variant");
    expect(variant, "data-variant").not.toBeNull();
    expect(JSON.parse(variant ?? "{}")).toMatchObject({ key: "ompos" });
  });
});

// Every spine page reads like Tools on a phone: the stage sits unmasked under the cards, and each article card stands at
// the foot of a chapter at least 110vh tall, so the empty top of the chapter shows the stage alone.
test.describe("phone rhythm", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  for (const url of [LEAD, BLOG_POST, CASE_STUDY]) {
    test(`${url} stands each card at the foot of a 110vh chapter over an unmasked stage`, async ({ page }) => {
      await openEngine(page, url);
      const paint = await stage(page).evaluate((el) => {
        const style = getComputedStyle(el);
        return { mask: style.getPropertyValue("mask-image"), webkitMask: style.getPropertyValue("-webkit-mask-image"), clip: style.getPropertyValue("clip-path") };
      });
      expect(paint, "stage paint").toEqual({ mask: "none", webkitMask: "none", clip: "none" });

      const article = page.locator(".spine__chapters > .chapter:has([data-prose])");
      const chapters = await article.evaluateAll((els) =>
        els.map((el) => {
          const box = el.getBoundingClientRect();
          const card = el.querySelector(":scope > .chapter__inner")?.getBoundingClientRect();
          if (!card) throw new Error(`chapter ${el.getAttribute("data-scene")} has no card`);
          return {
            scene: el.getAttribute("data-scene") ?? "",
            tall: box.height >= window.innerHeight * 1.1 - 1,
            footGap: Math.round(box.bottom - card.bottom),
            padding: Math.round(Number.parseFloat(getComputedStyle(el).paddingBottom)),
            topGap: card.top - box.top,
          };
        }),
      );
      expect(chapters.length, "article chapters").toBeGreaterThan(0);
      for (const chapter of chapters) {
        expect(chapter.tall, `${chapter.scene} is at least 110vh`).toBe(true);
        expect(chapter.footGap, `${chapter.scene} card sits at the foot`).toBe(chapter.padding);
      }

      // Probe the stage through the widest empty top: chapters let the pointer through, so the hit lands on the stage.
      const widest = chapters.reduce((best, chapter, index) => (chapter.topGap > must(chapters[best], "widest chapter").topGap ? index : best), 0);
      const gap = must(chapters[widest], "widest chapter").topGap;
      const header = await page.evaluate(() => Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")));
      expect(gap, "stage-only gap above the card").toBeGreaterThan(header + 40);
      await scrollToTop(page, article.nth(widest));
      const hit = await page.evaluate((y) => Boolean(document.elementFromPoint(window.innerWidth / 2, y)?.closest(".stage")), (header + gap) / 2);
      expect(hit, "the stage shows above the card").toBe(true);
    });
  }
});

type Box = { left: number; top: number; right: number; bottom: number };
type LabelBox = { key: string; text: string; box: Box; layer: Box | null };
type StageLayout = { labels: LabelBox[]; lines: Box[] };

// Visible stage labels with their labels-layer rect, plus the line boxes of
// chapter copy currently on screen.
async function stageLayout(page: Page): Promise<StageLayout> {
  return page.evaluate((): StageLayout => {
    const toBox = (r: DOMRect): Box => ({ left: r.left, top: r.top, right: r.right, bottom: r.bottom });
    const labels: LabelBox[] = [];
    for (const el of document.querySelectorAll<HTMLElement>(".stage-label")) {
      if (Number.parseFloat(getComputedStyle(el).opacity) < 0.5) continue;
      const r = el.getBoundingClientRect();
      // display:none labels report opacity 1 but have no box.
      if (r.width === 0 || r.height === 0) continue;
      const layer = el.closest(".stage__labels");
      labels.push({
        key: el.dataset.stageLabel ?? "?",
        text: el.dataset.text ?? el.textContent ?? "",
        box: toBox(r),
        layer: layer ? toBox(layer.getBoundingClientRect()) : null,
      });
    }

    const lines: Box[] = [];
    const range = document.createRange();
    for (const inner of document.querySelectorAll(".chapter__inner")) {
      const walker = document.createTreeWalker(inner, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.textContent?.trim()) continue;
        const parent = node.parentElement;
        if (!parent?.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
        range.selectNodeContents(node);
        for (const r of range.getClientRects()) {
          if (r.width === 0 || r.height === 0) continue;
          if (r.bottom <= 0 || r.top >= window.innerHeight || r.right <= 0 || r.left >= window.innerWidth) continue;
          lines.push(toBox(r));
        }
      }
    }
    return { labels, lines };
  });
}

function layoutFailures({ labels, lines }: StageLayout, where: string): string[] {
  const failures: string[] = [];
  for (const { key, text, box, layer } of labels) {
    const who = `label "${key}" ("${text.slice(0, 30)}") at ${where}`;
    if (!layer) {
      failures.push(`${who} has no .stage__labels layer`);
      continue;
    }
    if (box.left < layer.left - 1 || box.top < layer.top - 1 || box.right > layer.right + 1 || box.bottom > layer.bottom + 1) {
      failures.push(
        `${who} leaves the labels layer: label [${box.left.toFixed(1)}, ${box.top.toFixed(1)}, ${box.right.toFixed(1)}, ${box.bottom.toFixed(1)}] vs layer [${layer.left.toFixed(1)}, ${layer.top.toFixed(1)}, ${layer.right.toFixed(1)}, ${layer.bottom.toFixed(1)}]`,
      );
    }
    for (const line of lines) {
      const dx = Math.min(box.right, line.right) - Math.max(box.left, line.left);
      const dy = Math.min(box.bottom, line.bottom) - Math.max(box.top, line.top);
      if (dx > 2 && dy > 2) {
        failures.push(
          `${who} covers copy by ${dx.toFixed(1)}x${dy.toFixed(1)}px: line [${line.left.toFixed(1)}, ${line.top.toFixed(1)}, ${line.right.toFixed(1)}, ${line.bottom.toFixed(1)}]`,
        );
      }
    }
  }
  return failures;
}

const SETTLE_MIN_MS = 800;
const SETTLE_TIMEOUT_MS = 15_000;

function labelsMoved(prev: StageLayout, next: StageLayout): string | null {
  const prevKeys = prev.labels.map((l) => l.key).sort().join(",");
  const nextKeys = next.labels.map((l) => l.key).sort().join(",");
  if (prevKeys !== nextKeys) return `visible labels changed from [${prevKeys}] to [${nextKeys}]`;
  const before = new Map(prev.labels.map((l) => [l.key, l.box]));
  for (const { key, box } of next.labels) {
    const was = before.get(key);
    if (!was) return `label "${key}" appeared`;
    const delta = Math.max(Math.abs(box.left - was.left), Math.abs(box.top - was.top), Math.abs(box.right - was.right), Math.abs(box.bottom - was.bottom));
    if (delta > 1.5) return `label "${key}" moved ${delta.toFixed(1)}px`;
  }
  return null;
}

// Slow software-GL frames can leave label transforms on a mid-transition
// frame long after a fixed wait; poll until two samples agree instead.
async function settle(page: Page): Promise<StageLayout> {
  const start = Date.now();
  let prev = await stageLayout(page);
  let reason = "no second sample";
  for (;;) {
    await page.waitForTimeout(250);
    const next = await stageLayout(page);
    const moved = labelsMoved(prev, next);
    const elapsed = Date.now() - start;
    if (!moved && elapsed >= SETTLE_MIN_MS) return next;
    if (moved) reason = moved;
    if (elapsed > SETTLE_TIMEOUT_MS) throw new Error(`stage labels did not settle within ${SETTLE_TIMEOUT_MS}ms: ${reason}`);
    prev = next;
  }
}

// Release startup pinning with native scroll intent, then observe the target
// on later frames. A synchronous scrollTo sample can precede a pinTop reset.
async function scrollToTop(page: Page, target: Locator) {
  const size = page.viewportSize();
  if (!size) throw new Error("viewport size unavailable");
  const point = { x: size.width * 0.85, y: size.height * 0.55 };
  let intentSent = false;
  let retained = 0;
  await expect
    .poll(
      async () => {
        if (!intentSent) {
          const clear = await page.evaluate(({ x, y }) => {
            const hit = document.elementFromPoint(x, y);
            return Boolean(hit?.closest(".stage, [data-chapter]")) && !hit?.closest("[data-veil], a, button, input, select, textarea, [contenteditable]");
          }, point);
          if (!clear) return false;
          await page.mouse.move(point.x, point.y);
          await page.mouse.wheel(0, 1);
          intentSent = true;
        }
        const distance = await target.evaluate(async (el) => {
          const { promise, resolve } = Promise.withResolvers<void>();
          requestAnimationFrame(() => resolve());
          await promise;
          const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          const top = Math.max(0, Math.min(el.getBoundingClientRect().top + window.scrollY, max));
          return Math.abs(window.scrollY - top);
        });
        if (distance < 2) {
          retained++;
        } else {
          retained = 0;
          await target.evaluate((el) => {
            const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
            const top = Math.max(0, Math.min(el.getBoundingClientRect().top + window.scrollY, max));
            window.scrollTo({ top, behavior: "instant" });
          });
        }
        return retained >= 2;
      },
      { timeout: 5_000, message: "page did not retain the target scroll position" },
    )
    .toBe(true);
}

test.describe("screens", () => {
  const pages = [
    { name: "news", url: "/news" },
    { name: "e2e-lead-story", url: LEAD },
  ];
  const sizes = [
    { width: 1920, height: 1080 },
    { width: 1440, height: 900 },
    { width: 1280, height: 800 },
    { width: 1024, height: 768 },
    { width: 390, height: 844 },
  ];

  for (const { name, url } of pages) {
    for (const size of sizes) {
      test(`${name} at ${size.width}x${size.height}`, async ({ page }, testInfo) => {
        const dir = path.join(testInfo.project.outputDir, "screens");
        await page.setViewportSize(size);
        await openEngine(page, url);
        const atTop = await settle(page);
        const top = `${size.width}x${size.height} top`;
        expect(layoutFailures(atTop, top), `${name} ${top}`).toEqual([]);
        await page.screenshot({ path: path.join(dir, `${name}-${size.width}-top.png`) });

        await scrollToTop(page, page.locator("[data-scene]").nth(2));
        const atCh3 = await settle(page);
        const ch3 = `${size.width}x${size.height} ch3`;
        expect(layoutFailures(atCh3, ch3), `${name} ${ch3}`).toEqual([]);
        await page.screenshot({ path: path.join(dir, `${name}-${size.width}-ch3.png`) });
      });
    }
  }

  for (const { name, url } of pages) {
    for (const size of [
      { width: 1280, height: 800 },
      { width: 1024, height: 768 },
    ]) {
      test(`label sweep ${name} at ${size.width}x${size.height}`, async ({ page }) => {
        test.setTimeout(180_000);
        await page.setViewportSize(size);
        await openEngine(page, url);
        await settle(page);
        const scenes = page.locator("[data-scene]");
        const count = await scenes.count();
        expect(count, `${name} has chapters`).toBeGreaterThan(0);
        const failures: string[] = [];
        for (let index = 0; index < count; index++) {
          const scene = scenes.nth(index);
          const sceneName = (await scene.getAttribute("data-scene")) ?? "?";
          await scrollToTop(page, scene);
          failures.push(...layoutFailures(await settle(page), `${size.width}x${size.height} ${sceneName}#${index}`));
        }
        expect(failures, `${name} label sweep`).toEqual([]);
      });
    }
  }
});

test.describe("scramble sinks", () => {
  const HEADING = "Migrating <Plugin> hosts";
  const SECTION_ID = "migrating-plugin-hosts";
  const SECTION_INDEX = 4;

  test(`${LEAD} renders a markup-like heading literally`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openEngine(page, LEAD);
    await settle(page);
    // The label lock only runs for a hover-capable fine pointer.
    expect(await page.evaluate(() => window.matchMedia("(hover: hover) and (pointer: fine)").matches)).toBe(true);

    await scrollToTop(page, page.locator(`#${SECTION_ID}`));

    const hudLabel = page.locator("[data-hud-label]");
    await expect.poll(async () => (await hudLabel.textContent()) ?? "", { timeout: 2_500 }).toBe(HEADING);
    expect(await hudLabel.evaluate((el) => el.childElementCount)).toBe(0);
    expect(await page.evaluate(() => document.querySelector("plugin"))).toBeNull();

    const label = page.locator(`.stage-label[data-stage-label="sec-${SECTION_INDEX}"]`);
    const lockText = page.locator(".stage [data-reticle-lock]");
    // track() skips labels below half opacity, so wait for the section state to show it.
    await expect.poll(() => label.evaluate((el) => Number((el as HTMLElement).style.opacity || 0)), { timeout: 5_000 }).toBeGreaterThanOrEqual(0.5);

    await expect
      .poll(
        async () => {
          const box = await label.boundingBox();
          if (!box) return "";
          const x = box.x + box.width / 2;
          const y = box.y + box.height / 2;
          // Each move re-arms the hover tracker; a nudge keeps it fresh while polling.
          await page.mouse.move(x - 1, y);
          await page.mouse.move(x, y);
          return (await lockText.textContent()) ?? "";
        },
        { timeout: 5_000, intervals: [200] },
      )
      .toMatch(new RegExp(`${HEADING.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`));
    expect(await lockText.evaluate((el) => el.childElementCount)).toBe(0);
  });
});
