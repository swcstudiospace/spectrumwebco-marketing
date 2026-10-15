import { COLUMN_MAX, type StageLayoutResult, type StageRect } from "@/lib/stage-float";

// Places the floating board on rects stageLayout already computed.
// A single side shows one combined plan. Both sides split structure and live.

export type BoardPreference = "right" | "left" | "both" | "hidden";
export type BoardStatus = "hidden" | "right" | "left" | "both" | "stage-docked" | "shared-content" | "narrow";
export type BoardMotion = "snap" | "move";

export type BoardLayout = {
  status: BoardStatus;
  motion: BoardMotion;
  structure: StageRect | null;
  live: StageRect | null;
  dock: StageRect | null;
};

function overlaps(a: StageRect, b: StageRect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// Wide enough for the short "Plan" label plus the wide control's inline padding.
const RAIL_WIDTH = 88;
const RAIL_HEIGHT = 44;
const MIN_RAIL_W = 72;

function clipBottom(rect: StageRect, limitY: number): StageRect {
  if (limitY >= rect.y + rect.h) return rect;
  return { ...rect, h: Math.max(0, limitY - rect.y) };
}

function fitsRail(rect: StageRect): boolean {
  return rect.w >= MIN_RAIL_W && rect.h >= RAIL_HEIGHT;
}

// The tabs sheet runs through the caption strip. A columns stage has no
// sheet, so a missing-Ming board uses the centre band under the face instead
// of falling through onto a side column. A clip that leaves less than a rail
// is not a dock: the caller then uses a side slot.
function clampedDock(layout: StageLayoutResult): StageRect | null {
  const sheet = layout.sheet;
  const gap = layout.density.g;
  let rect: StageRect | null =
    sheet && sheet.w > 0 && sheet.h > 0 ? { x: sheet.x, y: sheet.y, w: sheet.w, h: sheet.h } : centerDock(layout);
  if (!rect) return null;
  if (rect.y < layout.faceSafeY) {
    const nextY = layout.faceSafeY;
    const lost = nextY - rect.y;
    rect = { ...rect, y: nextY, h: Math.max(0, rect.h - lost) };
  }
  if (layout.caption) rect = clipBottom(rect, layout.caption.y - gap);
  if (layout.stripTop === layout.alert.rect.y && layout.alert.rect.y > rect.y) {
    rect = clipBottom(rect, layout.alert.rect.y - gap);
  }
  rect = clipBottom(rect, layout.callBar.y);
  if (rect.w <= 0 || rect.h <= 0) return null;
  return rect;
}

// Right side first, so the control stays off the left sheet and the identity
// plate. The slot starts under the top controls and stops above the captions.
function sideSlot(layout: StageLayoutResult, side: "left" | "right"): StageRect | null {
  const { m, g, top } = layout.density;
  const width = Math.min(layout.zoneW, COLUMN_MAX);
  if (width < MIN_RAIL_W) return null;
  const y = m + top + g;
  let bottom = layout.callBar.y - g;
  if (layout.tabRow) bottom = Math.min(bottom, layout.tabRow.y - g);
  if (layout.compactTabs) bottom = Math.min(bottom, layout.compactTabs.y - g);
  if (layout.caption) bottom = Math.min(bottom, layout.caption.y - g);
  if (layout.stripTop === layout.alert.rect.y) bottom = Math.min(bottom, layout.alert.rect.y - g);
  if (bottom - y < RAIL_HEIGHT) return null;
  const x = side === "left" ? m : layout.callBar.x + layout.callBar.w - width;
  const rect = { x, y, w: width, h: bottom - y };
  if (layout.caption && overlaps(rect, layout.caption)) return null;
  if (layout.tabRow && overlaps(rect, layout.tabRow)) return null;
  if (overlaps(rect, layout.callBar)) return null;
  if (layout.compactCallBar && overlaps(rect, layout.compactCallBar)) return null;
  if (layout.pip && overlaps(rect, layout.pip)) return null;
  if (layout.frame && overlaps(rect, layout.frame)) return null;
  return rect;
}

function dockRect(layout: StageLayoutResult): StageRect | null {
  const primary = clampedDock(layout);
  if (primary && fitsRail(primary)) return primary;
  return sideSlot(layout, "right") ?? sideSlot(layout, "left");
}

function centerDock(layout: StageLayoutResult): StageRect | null {
  const gap = layout.density.g;
  const bottom = (layout.caption ? layout.caption.y : layout.callBar.y) - gap;
  const top = layout.faceSafeY;
  if (bottom <= top) return null;
  const columns = layout.columns;
  const x = columns ? columns.left.x + columns.left.w + gap : layout.callBar.x;
  const right = columns ? columns.right.x - gap : layout.callBar.x + layout.callBar.w;
  if (right <= x) return null;
  return { x, y: top, w: right - x, h: bottom - top };
}

function railRect(_layout: StageLayoutResult, dock: StageRect): StageRect {
  const width = Math.min(RAIL_WIDTH, dock.w);
  const height = Math.min(RAIL_HEIGHT, dock.h);
  return { x: dock.x + dock.w - width, y: dock.y, w: width, h: height };
}

export function solveBoardLayout(input: {
  layout: StageLayoutResult | null;
  preference?: BoardPreference;
  presenting?: boolean;
  mingPresent?: boolean;
  narrow?: boolean;
  reducedMotion?: boolean;
  rail?: boolean;
}): BoardLayout {
  const preference = input.preference ?? "right";
  const motion: BoardMotion = input.reducedMotion ? "snap" : "move";
  const empty = { motion, structure: null, live: null, dock: null };
  if (preference === "hidden") return { ...empty, status: "hidden" };

  const layout = input.layout;
  const fallback =
    !layout || layout.mode !== "columns" || input.presenting === true || input.mingPresent === false || input.narrow === true;
  if (fallback) {
    const status: BoardStatus = input.mingPresent === false ? "stage-docked" : input.presenting ? "shared-content" : "narrow";
    if (!layout) return { ...empty, status };
    const dock = dockRect(layout);
    if (!dock) return { ...empty, status };
    return { status, motion, structure: null, live: null, dock: input.rail ? railRect(layout, dock) : dock };
  }

  const columns = layout.columns;
  if (!columns) return { ...empty, status: "narrow" };
  if (preference === "left") return { status: "left", motion, structure: null, live: columns.left, dock: null };
  if (preference === "both") {
    return { status: "both", motion, structure: columns.left, live: columns.right, dock: null };
  }
  return { status: "right", motion, structure: null, live: columns.right, dock: null };
}

// A side rect stays outside the central face band. A dock may span that
// band only once it is below the face-safe line. Neither may cover the call bar.
export function rectClearsCallBar(layout: StageLayoutResult, rect: StageRect, stageW: number): boolean {
  if (overlaps(rect, layout.callBar)) return false;
  const bandLeft = stageW * 0.3;
  const bandRight = stageW * 0.7;
  const besideFace = rect.x + rect.w <= bandLeft || rect.x >= bandRight;
  const belowFace = rect.y >= layout.faceSafeY;
  return besideFace || belowFace;
}

