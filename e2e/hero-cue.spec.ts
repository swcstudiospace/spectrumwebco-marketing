import { expect, test } from "@playwright/test";

// The landing cue must sit below the hero buttons and stay on screen. The windows are browser viewports, which
// are shorter than the monitor sizes: a 1536x864 monitor gives about 1536x730 of page once the browser chrome is
// counted, and an XPS 15 at 125% is about 1536x830. Reduced motion measures the resting layout, because the
// intro animation moves the cue (stagger 110ms, from 24px low) and would make a fresh-load measurement unreliable.
const WINDOWS: ReadonlyArray<readonly [number, number]> = [
  [1536, 830],
  [1536, 800],
  [1440, 780],
  [1382, 730],
  [1382, 700],
  [1366, 657],
  [1280, 690],
  [1280, 720],
  [1536, 864],
  [1440, 900],
  [1920, 950],
  [1920, 1080],
];

test.use({ reducedMotion: "reduce" });

test.describe("landing cue below the hero buttons", () => {
  for (const [w, h] of WINDOWS) {
    test(`cue clears the buttons and stays on screen at ${w}x${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.goto("/");
      await page.waitForLoadState("load");
      await page.evaluate(() => document.fonts.ready);

      const boxes = await page.evaluate(() => {
        const actions = document.querySelector<HTMLElement>(".chapter--hero .actions");
        const cue = document.querySelector<HTMLElement>(".chapter--hero .scroll-cue");
        if (!actions || !cue) return null;
        const a = actions.getBoundingClientRect();
        const c = cue.getBoundingClientRect();
        return { actionsBottom: a.bottom, cueTop: c.top, cueBottom: c.bottom, innerHeight: window.innerHeight };
      });

      expect(boxes, "hero buttons and scroll cue are rendered").not.toBeNull();
      expect(boxes!.cueTop, "cue top clears the buttons' bottom edge").toBeGreaterThanOrEqual(boxes!.actionsBottom);
      expect(boxes!.cueBottom, "cue bottom stays on screen with a 16px margin").toBeLessThanOrEqual(boxes!.innerHeight - 16);
    });
  }
});
