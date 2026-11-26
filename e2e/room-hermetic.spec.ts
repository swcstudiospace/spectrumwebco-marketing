import { expect, test } from "@playwright/test";
import {
  FACE_BAND_END,
  FACE_BAND_START,
  stageDensity,
  stageLayout,
  type StageRect,
} from "@/lib/stage-float";
import {
  GLASS_BLUR,
  GLASS_CONTROL_H_NARROW,
  GLASS_TEXT,
  GLASS_TEXT_SECONDARY,
  GLASS_TINT,
  GLASS_TOPBAR_H_NARROW,
  glassControl,
  glassSurface,
} from "@/components/draft/glass";

// Phase 41 hermetic leg (Wave 3 Unit 3C, SPE-34650 / SPE-35597). The e2e env
// (playwright.config.ts + e2e/support/env.mjs) runs the app against the fake
// Supabase with Convex offline (NEXT_PUBLIC_CONVEX_OFFLINE=1, blank Convex
// URL), so the joined room (Daily session) can never mount here. This spec
// proves only what is hermetic: the 0.70 glass tint readability against a
// worst-case pure-white frame, the narrow 44px control floor, the pure stage
// geometry (stageLayout) across 320-1920px widths, and the offline meeting
// shells (no blank page, no sideways scroll). Real iPhone/Android joins, the
// 0.70 sign-off, DPR-3 sharpness and the screen-reader announcement stay
// owner-blocked (RUNBOOK); no assert here claims them.

const FAKE_PORT = Number(process.env.E2E_FAKE_SUPABASE_PORT ?? process.env.FAKE_SUPABASE_PORT ?? 3481);

// Worst-case frame: Ming's video could be pure white, and backdrop blur of
// white is white, so the tint alone carries the contrast (glass.ts header:
// blur/saturate/text-shadow are aids only and are never counted here).
function parseRgb(value: string): [number, number, number, number] {
  const numbers = value.match(/[\d.]+/g)?.map(Number) ?? [];
  if (numbers.length !== 4) throw new Error(`unparsed rgba(): ${value}`);
  return [numbers[0], numbers[1], numbers[2], numbers[3]];
}

function parseHex(value: string): [number, number, number] {
  const hex = value.replace("#", "");
  return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
}

function compositeOverWhite([r, g, b, a]: [number, number, number, number]): [number, number, number] {
  const mix = (channel: number) => Math.round(channel * a + 255 * (1 - a));
  return [mix(r), mix(g), mix(b)];
}

function luminance([r, g, b]: [number, number, number]): number {
  const linear = (channel: number) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

function contrastForegroundOnTint(textHex: string): number {
  return (luminance(parseHex(textHex)) + 0.05) / (luminance(compositeOverWhite(parseRgb(GLASS_TINT))) + 0.05);
}

function intersectsBand(rect: StageRect, width: number): boolean {
  return rect.x < FACE_BAND_END * width && rect.x + rect.w > FACE_BAND_START * width;
}

function overlaps(a: StageRect, b: StageRect): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

function insideStage(rect: StageRect, width: number, height: number): boolean {
  return rect.x >= 0 && rect.y >= 0 && rect.x + rect.w <= width && rect.y + rect.h <= height;
}

test.describe("glass tint readability (hermetic)", () => {
  test("tint stays at the owner 0.70 value with blur on both engines", () => {
    // The 0.70 alpha is the owner decision of 2026-10-12 (CONTEXT D-03);
    // hermetic leg pins it, never changes it. -webkit prefix keeps iOS Safari.
    expect(GLASS_TINT).toBe("rgba(15,10,31,0.70)");
    expect(GLASS_BLUR).toBe("blur(16px) saturate(140%)");
    expect(glassSurface.background).toBe(GLASS_TINT);
    expect(glassSurface.backdropFilter).toBe(GLASS_BLUR);
    expect(glassSurface.WebkitBackdropFilter).toBe(GLASS_BLUR);
  });

  test("surface and control text meet WCAG AA over a worst-case white frame", () => {
    // Genuine text at 13px+ needs 4.5:1; the lilac secondary is the binding
    // constraint. Disabled text (GLASS_TEXT_DISABLED) is exempt from AA and
    // is not asserted here.
    expect(contrastForegroundOnTint(GLASS_TEXT)).toBeGreaterThanOrEqual(4.5);
    expect(contrastForegroundOnTint(GLASS_TEXT_SECONDARY)).toBeGreaterThanOrEqual(4.5);
  });

  test("narrow controls never go under 44px", () => {
    expect(GLASS_CONTROL_H_NARROW).toBe(44);
    expect(GLASS_TOPBAR_H_NARROW).toBe(44);
    expect(glassControl(true).minHeight).toBe(44);
    expect(stageDensity(true).c).toBe(44);
    expect(stageDensity(true).top).toBe(44);
    // Wide keeps the 32px density; the 44px floor is the narrow/phone rule.
    expect(stageDensity(false).c).toBe(32);
  });
});

test.describe("stage and call-bar geometry (hermetic vectors)", () => {
  const WIDTHS = [320, 360, 390, 414, 768, 1024, 1280, 1440, 1920];
  const HEIGHTS = [432, 640, 844];

  for (const width of WIDTHS) {
    // NARROW_QUERY in MingRoom.tsx: narrow at 640px or under.
    const narrow = width <= 640;
    test.describe(`${width}px ${narrow ? "narrow" : "wide"}`, () => {
      test("zones stay inside the stage and clear of the face band", () => {
        for (const height of HEIGHTS) {
          for (const presenting of [false, true]) {
            const layout = stageLayout({ W: width, H: height, narrow, presenting });
            expect(layout, `layout ${width}x${height} presenting=${presenting}`).not.toBeNull();
            if (!layout) continue;
            const zones: (StageRect | null)[] = [
              layout.callBar,
              layout.tabRow,
              layout.compactTabs,
              layout.compactCallBar,
              layout.caption,
              layout.sheet,
              layout.pip,
              layout.frame,
              layout.alert.rect,
            ];
            if (layout.columns) zones.push(layout.columns.left, layout.columns.right);
            for (const zone of zones) {
              if (!zone) continue;
              expect(insideStage(zone, width, height), `zone ${JSON.stringify(zone)} ${width}x${height}`).toBe(true);
            }
            // The call bar is the bottom strip: inside the stage, never
            // above the face-safe line.
            expect(layout.callBar.y + layout.callBar.h).toBeLessThanOrEqual(height);
            expect(layout.callBar.y).toBeGreaterThanOrEqual(layout.faceSafeY);
            expect(layout.callBar.h).toBe(layout.density.c);
            if (layout.tabRow) expect(layout.tabRow.h).toBe(layout.density.c);
            if (layout.columns) {
              // DEV-03 hermetic vector: columns sit clear of the middle face
              // band (0.30W-0.70W) with the caption between them below.
              const { left, right } = layout.columns;
              expect(left.x + left.w).toBeLessThanOrEqual(FACE_BAND_START * width - 12 + 1);
              expect(right.x).toBeGreaterThanOrEqual(FACE_BAND_END * width + 12 - 1);
              expect(intersectsBand(left, width)).toBe(false);
              expect(intersectsBand(right, width)).toBe(false);
            }
            if (layout.caption) {
              expect(layout.caption.y).toBeGreaterThanOrEqual(layout.faceSafeY);
            }
            if (layout.present && layout.frame) {
              // No chapter frame, slide rect or sheet ever intersects the PiP.
              if (layout.pip) expect(overlaps(layout.frame, layout.pip)).toBe(false);
              if (layout.sheet) expect(layout.sheet.w === 0 || overlaps(layout.sheet, layout.pip ?? layout.frame)).toBe(false);
            }
          }
        }
      });

      test("alert plate grows from the caption slot inside the stage", () => {
        const layout = stageLayout({ W: width, H: 844, narrow, presenting: false, alertOpen: true });
        expect(layout).not.toBeNull();
        if (!layout) return;
        expect(insideStage(layout.alert.rect, width, 844)).toBe(true);
        expect(layout.alert.maxH).toBeLessThanOrEqual(96);
      });
    });
  }
});

test.describe("offline meeting shells (fake harness, Convex offline)", () => {
  const MALFORMED = "not-a-valid-token";
  const VALID_HEX = "0".repeat(32);

  for (const viewport of [
    { width: 390, height: 844 },
    { width: 1440, height: 900 },
  ]) {
    test.describe(`${viewport.width}x${viewport.height}`, () => {
      test.use({ viewport });
      for (const [name, token] of [
        ["malformed", MALFORMED],
        ["offline-hex", VALID_HEX],
      ] as const) {
        test(`${name} token renders a fallback shell, no blank, no sideways scroll`, async ({ page }) => {
          const pageErrors: string[] = [];
          page.on("pageerror", (err) => pageErrors.push(err.message));
          await page.goto(`/meeting/${token}`);
          const shell = page.locator("main[data-meeting-page]");
          await expect(shell).toBeVisible();
          const text = (await shell.innerText()).replace(/\s+/g, " ").trim();
          expect(text.length, "fallback copy present, never a blank viewport").toBeGreaterThan(0);
          expect(pageErrors, "page errors").toEqual([]);
          const width = await page.evaluate(() => ({
            scroll: document.documentElement.scrollWidth,
            client: document.documentElement.clientWidth,
          }));
          expect(width.scroll).toBeLessThanOrEqual(width.client);
        });
      }
    });
  }
  test("fake Supabase harness is live (mocked integrations only)", async ({ request }) => {

    const response = await request.get(`http://127.0.0.1:${FAKE_PORT}/health`);
    expect(response.ok()).toBe(true);
    expect(await response.text()).toBe("ok");
  });
});
