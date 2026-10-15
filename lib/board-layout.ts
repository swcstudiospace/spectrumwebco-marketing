import type { StageLayoutResult, StageRect } from "@/lib/stage-float";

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

function dockRect(layout: StageLayoutResult): StageRect | null {
  const sheet = layout.sheet;
  if (!sheet) return null;
  const call = layout.callBar;
  let rect: StageRect = { x: sheet.x, y: sheet.y, w: sheet.w, h: sheet.h };
  if (rect.y < layout.faceSafeY) {
    const nextY = layout.faceSafeY;
    const lost = nextY - rect.y;
    rect = { ...rect, y: nextY, h: Math.max(0, rect.h - lost) };
  }
  if (overlaps(rect, call)) {
    const nextH = Math.max(0, call.y - rect.y);
    rect = { ...rect, h: nextH };
  }
  if (rect.w <= 0 || rect.h <= 0) return null;
  return rect;
}

function railRect(layout: StageLayoutResult, dock: StageRect): StageRect {
  const width = Math.min(48, dock.w);
  return { x: dock.x + dock.w - width, y: dock.y, w: width, h: Math.min(dock.h, 44) };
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
