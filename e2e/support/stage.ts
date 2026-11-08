import { expect, type Page } from "@playwright/test";

declare global {
  interface Window {
    swcReadout: (text: string) => void;
  }
}

// Empty canvas to the right of the chapter text column. The entry overlay
// lifts on its own clock, so only click once the stage owns the point.
export async function clickStage(page: Page) {
  const size = page.viewportSize();
  if (!size) throw new Error("viewport size unavailable");
  const x = size.width * 0.85;
  const y = size.height * 0.55;
  await expect
    .poll(() => page.evaluate(({ px, py }) => Boolean(document.elementFromPoint(px, py)?.closest(".stage")), { px: x, py: y }), { timeout: 10_000 })
    .toBe(true);
  await page.mouse.click(x, y);
}

// Records every readout text the stage shows from now on and returns the record. An assertion that reads the
// record does not depend on how long a readout holds on screen: the ping readout holds for 1.3 s, and a loaded
// machine can miss that window with a poll.
export async function recordReadouts(page: Page): Promise<() => string[]> {
  const seen: string[] = [];
  await page.exposeFunction("swcReadout", (text: string) => {
    seen.push(text);
  });
  await page.evaluate(() => {
    let last = "";
    const note = () => {
      const text = document.querySelector(".stage [data-telemetry]")?.textContent?.trim() ?? "";
      if (text && text !== last) {
        last = text;
        window.swcReadout(text);
      }
    };
    new MutationObserver(note).observe(document.body, { subtree: true, childList: true, characterData: true });
    note();
  });
  return () => seen;
}

// Resolves after `count` animation frames. A discrete input (a click) is committed to the DOM after two of them, and
// an idle check measures its window in frames, the unit the animation itself runs in.
export async function frames(page: Page, count = 2) {
  await page.evaluate(async (n) => {
    for (let i = 0; i < n; i++) {
      const { promise, resolve } = Promise.withResolvers<void>();
      requestAnimationFrame(() => resolve());
      await promise;
    }
  }, count);
}
