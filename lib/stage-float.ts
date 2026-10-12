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
