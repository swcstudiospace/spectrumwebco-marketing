// Stage overlay fit: whether the floating deck and the brand frame may sit
// over the video, decided from the measured STAGE width (never the viewport).
// The central 40% horizontal band of the stage is the protected face zone;
// overlays stay fully outside it or render in normal flow below the video.

export const FACE_BAND_START = 0.3;
export const FACE_BAND_END = 0.7;

// Matches the deck sizing the room already uses: min(220px, 42% of stage).
const DECK_MAX = 220;
const DECK_RATIO = 0.42;
const DECK_GAP = 12;
// Below this width the 12px deck text has no room to read.
const DECK_MIN_READABLE = 160;

// Brand frame footprint: logo 22 + gap 8 + brand wordmark at 12px + padding.
// The frame sits at left:12, so it fits while 12 + footprint clears the band.
const BRAND_OFFSET = 12;
const BRAND_FOOTPRINT = 168;

function sane(width: number): boolean {
  return Number.isFinite(width) && width > 0;
}

// Floating deck width in px, or null when the deck must render in flow below
// the video exactly as the narrow layout does.
export function floatingDeckWidth(stageWidth: number): number | null {
  if (!sane(stageWidth)) return null;
  const deck = Math.min(DECK_MAX, stageWidth * DECK_RATIO);
  if (deck < DECK_MIN_READABLE) return null;
  if (stageWidth - DECK_GAP - deck < FACE_BAND_END * stageWidth) return null;
  return Math.round(deck);
}

// True while the brand frame clears the protected band from the left edge.
export function brandFrameFits(stageWidth: number): boolean {
  if (!sane(stageWidth)) return false;
  return BRAND_OFFSET + BRAND_FOOTPRINT <= FACE_BAND_START * stageWidth;
}
// True while the branch is on a wide viewport. Kept beside the thresholds so
// the breakout rule and its tests share one number.
export const BREAKOUT_MIN_VIEWPORT = 1100;

// While the room is JOINED on wide viewports the room card breaks out of the
// 1040 page cap so the stage reaches overlay width; join/early/over states
// and narrow screens never break out.
export function roomBreakout({ joined, narrow, wide }: { joined: boolean; narrow: boolean; wide: boolean }): boolean {
  return joined && !narrow && wide;
}

// Wide canvas height: the whole stage including the call bar fits the
// viewport below the fixed header; narrow keeps the pinned 36vh cap.
export function stageCanvasHeight({ narrow, joined }: { narrow: boolean; joined: boolean }): string {
  if (narrow) return joined ? "36vh" : "min(540px, 96vw)";
  return "min(540px, calc(100svh - 260px))";
}

export function stageCanvasMinHeight({ narrow, joined }: { narrow: boolean; joined: boolean }): number {
  return narrow && joined ? 220 : 340;
}
