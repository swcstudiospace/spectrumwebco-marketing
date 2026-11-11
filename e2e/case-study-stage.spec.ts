import { createHash } from "node:crypto";
import { test as base, expect, type Page } from "@playwright/test";
import { clickStage, frames, recordReadouts } from "./support/stage";
import { must } from "@/lib/must";

const ENGINE_TIMEOUT = 20_000;
const STUDIES = [
  { slug: "ompos", accent: "#22d3ee" },
  { slug: "purple-team", accent: "#f43f5e" },
] as const;
// The engine leans violet (hue ~265) and blends cubes and trim only partway toward the study accent, so
// the tint lands between the two. A reach of 50 degrees catches that blend yet stays clear of the violet.
const HUE_REACH = 50;
const MIN_OWN_SHARE = 0.02;

type Errors = { page: string[]; console: string[] };

const test = base.extend<{ errors: Errors }>({
  errors: [
    async ({ page }, use) => {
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
      expect(errors.console, "console errors").toEqual([]);
    },
    { auto: true },
  ],
});

const stage = (page: Page) => page.locator(".stage");
const telemetry = (page: Page) => page.locator(".stage [data-telemetry]");

async function openEngine(page: Page, slug: string) {
  await page.goto(`/case-studies/${slug}`);
  await expect(page.locator(".stage.is-engine")).toHaveCount(1, { timeout: ENGINE_TIMEOUT });
}

// A picture of the engine host: the canvas plus whatever the stage draws over it.
async function shot(page: Page): Promise<Buffer> {
  const box = await page.locator(".stage__engine").boundingBox();
  if (!box) throw new Error("the engine host has no box");
  return page.screenshot({ clip: box });
}

const hash = (png: Buffer) => createHash("sha1").update(png).digest("hex");

// Share of the saturated, lit pixels within HUE_REACH degrees of each given hue. Throws when nothing
// saturated was painted at all.
async function saturatedShares(page: Page, hues: number[]): Promise<number[]> {
  const base64 = (await shot(page)).toString("base64");
  return page.evaluate(
    async ({ data, targets, reach }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("no 2d context");
      ctx.drawImage(image, 0, 0);
      const { data: px } = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const channel = (k: number) => {
        const v = px[k];
        if (v === undefined) throw new Error("pixel read past the image");
        return v / 255;
      };
      const near = targets.map(() => 0);
      let lit = 0;
      for (let i = 0; i < px.length; i += 4) {
        const [r, g, b] = [channel(i), channel(i + 1), channel(i + 2)];
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        if (max < 0.4 || (max - min) / max < 0.5) continue;
        const d = max - min;
        const h = (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60;
        lit++;
        targets.forEach((t, k) => {
          const apart = Math.abs(h - t);
          if (Math.min(apart, 360 - apart) <= reach) {
            const count = near[k];
            if (count === undefined) throw new Error("target index past the hue counts");
            near[k] = count + 1;
          }
        });
      }
      if (lit === 0) throw new Error("no saturated pixels: the engine did not paint");
      return near.map((n) => n / lit);
    },
    { data: base64, targets: hues, reach: HUE_REACH },
  );
}

// Hue (degrees) of a #rrggbb colour.
function hueOf(hex: string): number {
  const channel = (i: number) => parseInt(hex.slice(i, i + 2), 16) / 255;
  const [r, g, b] = [channel(1), channel(3), channel(5)];
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return h * 60;
}

// Only a complete camera readout is a sample; startup and ping text are pending.
async function orbit(page: Page): Promise<number | null> {
  const text = (await telemetry(page).textContent()) ?? "";
  const match = /^orbit\s+(\d+)°\s*·\s*pitch\s+[+−-]\d+°\s*·\s*dist\s+\d+(?:\.\d+)?$/i.exec(text.trim());
  return match ? Number(match[1]) : null;
}

// Returns the angle once the readout has held still for 1.5 s and moved off `previous`. A reading taken mid-ease is
// not where the camera lands, so the first reading that differs is not a target.
async function waitForOrbit(page: Page, previous?: number): Promise<number> {
  let observed: number | null = null;
  let last: number | null = null;
  let since = Date.now();
  await expect
    .poll(
      async () => {
        const angle = await orbit(page);
        const now = Date.now();
        if (angle !== last) {
          last = angle;
          since = now;
        }
        observed = angle !== null && angle !== previous && now - since >= 1500 ? angle : null;
        return observed;
      },
      { timeout: ENGINE_TIMEOUT, intervals: [250] },
    )
    .not.toBeNull();
  if (observed === null) throw new Error("no valid camera sample observed");
  return observed;
}

// A frame counts only when the camera holds still across the screenshot (the readout before and after read the same
// angle) and the frame differs from the one before the scroll, so a frame caught mid-ease cannot pass for the redraw.
async function redrawnAt(page: Page, previous: string): Promise<string> {
  let frame: string | null = null;
  await expect
    .poll(
      async () => {
        const before = await orbit(page);
        const digest = hash(await shot(page));
        const after = await orbit(page);
        frame = before !== null && before === after && digest !== previous ? digest : null;
        return frame;
      },
      { timeout: 20_000, intervals: [250] },
    )
    .not.toBeNull();
  if (frame === null) throw new Error("no redrawn frame observed");
  return frame;
}

async function scrollToShare(page: Page, share: number) {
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
        const distance = await page.evaluate(async (s) => {
          const { promise, resolve } = Promise.withResolvers<void>();
          requestAnimationFrame(() => resolve());
          await promise;
          const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          return Math.abs(window.scrollY - max * s);
        }, share);
        if (distance < 2) {
          retained++;
        } else {
          retained = 0;
          await page.evaluate((s) => {
            const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
            window.scrollTo({ top: max * s, behavior: "instant" });
          }, share);
        }
        return retained >= 2;
      },
      { timeout: 5_000, message: "page did not retain the target scroll share" },
    )
    .toBe(true);
}

for (const { slug, accent } of STUDIES) {
  test(`${slug} boots the case study engine with its own variant`, async ({ page }) => {
    await openEngine(page, slug);
    await expect(stage(page)).toHaveAttribute("data-rig", "casestudy");
    const variant = JSON.parse((await stage(page).getAttribute("data-variant")) ?? "{}");
    expect(variant).toMatchObject({ key: slug, accent });
    await expect(stage(page).locator('canvas.engine-canvas[aria-hidden="true"]')).toHaveCount(1);
    await expect(stage(page)).not.toHaveClass(/\bis-fallback\b/);
  });
}

for (const { width, height } of [{ width: 390, height: 844 }, { width: 899, height: 844 }, { width: 568, height: 320 }]) {
  test(`contents links land below the stage at ${width}x${height}`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height });
    for (const { slug } of STUDIES) {
      await openEngine(page, slug);
      const links = page.locator(".case-study-toc a[href^='#']");
      const count = await links.count();
      expect(count).toBeGreaterThan(0);
      for (let index = 0; index < count; index++) {
        const link = links.nth(index);
        const href = must((await link.getAttribute("href")) ?? undefined, "contents link href");
        // In short landscape, exercise the visible band that the masked engine
        // used to intercept even though its pixels were transparent.
        await link.evaluate((el) => {
          const position = window.innerHeight <= 500 ? 0.5 : 0.75;
          window.scrollTo(0, window.scrollY + el.getBoundingClientRect().top - window.innerHeight * position);
        });
        await link.click();
        await expect.poll(() => page.evaluate(() => window.location.hash)).toBe(href);
        const chapter = page.locator(`.spine__chapters .chapter[id=${JSON.stringify(href.slice(1))}]`);
        const heading = chapter.locator("h2").first();
        await expect(heading).toBeVisible();
        await expect.poll(async () => heading.evaluate((el) => {
          const stage = document.querySelector(".stage");
          if (!stage) return { visible: false, reason: "stage missing" };
          const target = el.getBoundingClientRect();
          const stageBox = stage.getBoundingClientRect();
          const mask = getComputedStyle(stage).maskImage;
          const stop = mask.match(/([\d.]+)(px|%|svh|vh)/);
          if (!stop) return { visible: false, mask };
          const unit = stop[2];
          const band = Number(stop[1]) * (unit === "%" || unit === "svh" ? stageBox.height / 100 : unit === "vh" ? window.innerHeight / 100 : 1);
          const opaqueBottom = stageBox.top + band;
          return { visible: target.top >= opaqueBottom && target.bottom <= window.innerHeight, headingTop: target.top, headingBottom: target.bottom, opaqueBottom, viewportBottom: window.innerHeight, mask };
        }), { message: `${slug} ${href}: heading must be inside the unmasked reading window` }).toMatchObject({ visible: true });
      }
    }
  });
}

test("each study paints the engine in its own colour", async ({ page }) => {
  test.setTimeout(120_000);
  const hues = STUDIES.map(({ accent }) => hueOf(accent));
  const shares: { slug: string; own: number; other: number }[] = [];
  for (const [i, { slug }] of STUDIES.entries()) {
    await openEngine(page, slug);
    await waitForOrbit(page);
    const measured = await saturatedShares(page, [must(hues[i], "own hue"), must(hues[1 - i], "other hue")]);
    shares.push({ slug, own: must(measured[0], "own share"), other: must(measured[1], "other share") });
  }
  for (const { slug, own, other } of shares) {
    expect
      .soft(own, `${slug}: own ${own.toFixed(3)} vs other ${other.toFixed(3)}`)
      .toBeGreaterThan(Math.max(other, MIN_OWN_SHARE));
  }
});

test("scrolling through the study turns the camera and redraws the stage", async ({ page }) => {
  test.setTimeout(120_000);
  await openEngine(page, STUDIES[0].slug);
  await scrollToShare(page, 0);
  const angles = [await waitForOrbit(page)];
  let previous = hash(await shot(page));
  for (const share of [0.25, 0.5, 0.75, 1]) {
    await scrollToShare(page, share);
    // The timeline follows the scroll with a smoothing delay and software GL is slow: wait for the camera to land on
    // a new angle, then for a frame drawn at that angle that differs from the one before the scroll.
    const angle = await waitForOrbit(page, angles[angles.length - 1]);
    angles.push(angle);
    previous = await redrawnAt(page, previous);
  }
  expect(new Set(angles).size, `orbit readings ${angles.join(", ")}`).toBe(angles.length);
});

test("clicking the stage pings the engine and the readout reports the hit", async ({ page }) => {
  await openEngine(page, STUDIES[0].slug);
  await waitForOrbit(page);
  const seen = await recordReadouts(page);
  await clickStage(page);
  // The ping ring is a WebGL mesh with no DOM hook. The readout is set by the same ping() call that shows the ring,
  // so a recorded ping readout means the click reached the live engine and its ring was drawn with it.
  await expect.poll(() => seen().some((text) => /ping · x .* units ok/i.test(text)), { timeout: ENGINE_TIMEOUT }).toBe(true);
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("draws one complete still frame and stays still", async ({ page }) => {
    await openEngine(page, STUDIES[0].slug);
    await expect(stage(page)).not.toHaveClass(/\bis-live\b/);
    const canvas = page.locator(".stage__engine canvas.engine-canvas");
    const still = hash(await shot(page));
    await canvas.evaluate((el) => (el.style.visibility = "hidden"));
    const bare = hash(await shot(page));
    await canvas.evaluate((el) => (el.style.visibility = ""));
    expect(still, "the canvas paints the engine over the bare stage").not.toBe(bare);
    await saturatedShares(page, []);
    await frames(page, 60);
    expect(hash(await shot(page)), "no idle animation under reduced motion").toBe(still);
  });
});
