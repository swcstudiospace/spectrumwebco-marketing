import { expect, test } from "@playwright/test";

// The landing cue must sit below the hero buttons, not on them. origin/main pinned the cue absolutely at
// the bottom of the hero, which overlapped the buttons by 6-32px at these short desktop viewports.
const SHORT_DESKTOP: ReadonlyArray<readonly [number, number]> = [
  [1920, 1080],
  [1536, 960],
  [1536, 864],
  [1440, 900],
  [1366, 768],
  [1280, 800],
  [1280, 720],
];

test.describe("landing cue below the hero buttons", () => {
  for (const [w, h] of SHORT_DESKTOP) {
    test(`cue clears the buttons at ${w}x${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.goto("/");
      await page.waitForLoadState("load");
      await page.evaluate(() => document.fonts.ready);

      const boxes = await page.evaluate(() => {
        const actions = document.querySelector<HTMLElement>(".chapter--hero .actions");
        const cue = document.querySelector<HTMLElement>(".chapter--hero .scroll-cue");
        if (!actions || !cue) return null;
        return { actionsBottom: actions.getBoundingClientRect().bottom, cueTop: cue.getBoundingClientRect().top };
      });

      expect(boxes, "hero buttons and scroll cue are rendered").not.toBeNull();
      expect(boxes!.cueTop, `cue top must clear the buttons' bottom edge`).toBeGreaterThanOrEqual(boxes!.actionsBottom);
    });
  }
});
