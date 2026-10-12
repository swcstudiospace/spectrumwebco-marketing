// Stage geometry: pure functions placing every in-video overlay around
// Ming. The central 40% horizontal band of the stage is the protected face
// zone; side zones stay fully outside it, and the bottom strip (caption,
// tab row, call bar) never starts above the face-safe line. See the phase
// 31 UI-SPEC for the full contract and boundary vectors.

export const FACE_BAND_START = 0.3;
export const FACE_BAND_END = 0.7;

// Bottom strip never starts above this line in tabs mode, so nothing lands
// on Ming's face; above the strip nothing crosses the band.
export const FACE_SAFE_RATIO = 0.5;
// Gap kept between any side zone and the band.
export const BAND_CLEAR = 12;
// Column width bounds.
export const COLUMN_MIN = 204;
export const COLUMN_MAX = 320;
// Columns need a stage at least this tall.
export const COLUMNS_MIN_HEIGHT = 400;
// Side-zone width needed for the full identity plate.
export const IDENTITY_MIN = 168;
// Smallest usable below-face sheet.
export const SHEET_MIN = 96;
// Sheet and caption plate width caps.
export const SHEET_MAX_W = 640;
export const CAPTION_MAX_W = 640;
// Caption block (2 x 22 + 2 x 8) and the name-tag line.
export const CAPTION_H = 60;
export const NAME_TAG_H = 20;
// Picture-in-picture width: clamp(144, round(0.18 x W), 240).
export const PIP_RATIO = 0.18;
export const PIP_MIN = 144;
export const PIP_MAX = 240;
// Wide budget: 24 scroll-padding above the stage after join + 40 clearance.
export const STAGE_OFFSET = 64;
// Narrow budget: 24 scroll-padding above the stage after join + 8 clearance.
export const NARROW_OFFSET = 32;
// Height floors.
export const NARROW_FLOOR = 432;
export const STAGE_FLOOR = 200;
// Smallest chapter iframe height; below it presenting uses the compact rule.
export const PRESENT_MIN_IFRAME = 160;
// Share of the compact controls row given to the tab group.
export const COMPACT_TABS_RATIO = 0.45;


// While the room is JOINED on wide viewports the room card breaks out of the
// 1040 page cap so the stage reaches overlay width; join/early/over states
// and narrow screens never break out.
export function roomBreakout({ joined, narrow, wide }: { joined: boolean; narrow: boolean; wide: boolean }): boolean {
  return joined && !narrow && wide;
}

export interface StageDensity {
  m: number;
  g: number;
  c: number;
  top: number;
}

// Wide density m 12 g 12 c 32 top 40; narrow density m 8 g 8 c 44 top 44.
export function stageDensity(narrow: boolean): StageDensity {
  return narrow ? { m: 8, g: 8, c: 44, top: 44 } : { m: 12, g: 12, c: 32, top: 40 };
}

// Stage CSS height. Narrow: min(calc(100svh - headerH + 32), max(432px,
// 62svh)) with a 200px minHeight at the call site. Wide:
// min(stageW x ratio, max(200px, calc(100svh - headerH + 64))) with ratio
// 9/16 at stageW >= 760 else 3/4; the ratio depends on width only, never on
// mode, so entering or leaving presenting never changes the stage height.
// An unusable stageW falls back to the viewport cap.
export function stageHeight({ narrow, stageW, headerH }: { narrow: boolean; stageW: number; headerH: number }): string {
  if (narrow) return `min(calc(100svh - ${headerH + NARROW_OFFSET}px), max(${NARROW_FLOOR}px, 62svh))`;
  const cap = `max(${STAGE_FLOOR}px, calc(100svh - ${headerH + STAGE_OFFSET}px))`;
  if (!Number.isFinite(stageW) || stageW <= 0) return cap;
  const ratio = stageW >= 760 ? 9 / 16 : 3 / 4;
  return `min(${Math.round(stageW * ratio)}px, ${cap})`;
}

export interface StageRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface StageCaption extends StageRect {
  maxW: number;
  withNameTag: boolean;
}

export type StageSheetKind = "below" | "side" | "present-side";

export interface StageSheet extends StageRect {
  kind: StageSheetKind;
}

export interface StageFrame extends StageRect {
  headerH: number;
}

export type StageAlertSlot = "caption" | "left";

export interface StageAlert {
  slot: StageAlertSlot;
  rect: StageRect;
  maxH: number;
}

export interface StageLayoutResult {
  mode: "columns" | "tabs";
  present: null | "regular" | "compact";
  zoneW: number;
  columnW: number | null;
  identity: "full" | "logo";
  identityW: number;
  density: StageDensity;
  faceSafeY: number;
  stripTop: number;
  callBar: StageRect;
  tabRow: StageRect | null;
  compactTabs: StageRect | null;
  compactCallBar: StageRect | null;
  columns: { left: StageRect; right: StageRect } | null;
  caption: StageCaption | null;
  captionEligible: boolean;
  sheet: StageSheet | null;
  pip: StageRect | null;
  frame: StageFrame | null;
  iframeH: number | null;
  alert: StageAlert;
}

export interface StageLayoutInput {
  W: number;
  H: number;
  narrow: boolean;
  presenting: boolean;
  // True while the alert plate (problem/audio.error/video.error) is shown.
  // While shown, stripTop is the alert plate top so the band rule holds.
  alertOpen?: boolean;
}

// Zone layout for a measured stage (W x H, stage coordinates, y from the
// stage top). Returns null when W or H is not a finite number > 0; the room
// then renders the tabs layout with CSS insets only and no columns, which
// cannot cross the band.
//
// The returned sheet rect is where an open sheet goes (the room renders it
// only while a panel is open); the returned caption rect is the eligible
// caption slot (the room hides it while a sheet is open, or while
// presenting step 10 keeps it). Alert geometry is always computed so the
// room can place the plate and stripTop the moment errors appear.
export function stageLayout({ W, H, narrow, presenting, alertOpen = false }: StageLayoutInput): StageLayoutResult | null {
  if (!Number.isFinite(W) || W <= 0 || !Number.isFinite(H) || H <= 0) return null;
  const { m, g, c, top } = stageDensity(narrow);

  // 1. Width outside the band on each side.
  const zoneW = Math.floor(0.3 * W - m - BAND_CLEAR);
  // 2. Columns iff wide, not presenting, and the zone and height allow.
  const mode: "columns" | "tabs" =
    !narrow && !presenting && zoneW >= COLUMN_MIN && H >= COLUMNS_MIN_HEIGHT ? "columns" : "tabs";
  // 3. Column width; proof of band clearance: left column right edge
  // m + columnW <= 0.3W - 12; right column left edge >= 0.7W + 12.
  const columnW = mode === "columns" ? Math.min(COLUMN_MAX, zoneW) : null;
  // 4. Identity plate.
  const identity: "full" | "logo" = zoneW >= IDENTITY_MIN ? "full" : "logo";
  const identityW = Math.min(COLUMN_MAX, Math.max(0, zoneW));
  // 5. Call bar row (scrolls inside itself on overflow; alignment uses
  // auto margins at the call site, never justifyContent center/end).
  const callBarY = H - m - c;
  const callBar: StageRect = { x: m, y: callBarY, w: W - 2 * m, h: c };

  const faceSafeY = Math.ceil(FACE_SAFE_RATIO * H);
  const pipW = Math.min(PIP_MAX, Math.max(PIP_MIN, Math.round(PIP_RATIO * W)));

  if (mode === "columns") {
    const colTop = m + top + g;
    const colBottom = callBarY - g;
    const columns = {
      left: { x: m, y: colTop, w: columnW as number, h: colBottom - colTop },
      right: { x: W - m - (columnW as number), y: colTop, w: columnW as number, h: colBottom - colTop },
    };
    const between = W - 2 * (m + (columnW as number) + g);
    const captionMaxW = Math.min(CAPTION_MAX_W, between);
    const captionBottom = callBarY - g;
    const caption: StageCaption = {
      x: m + (columnW as number) + g + Math.round((between - captionMaxW) / 2),
      y: captionBottom - CAPTION_H,
      w: captionMaxW,
      h: CAPTION_H,
      maxW: captionMaxW,
      withNameTag: false,
    };
    // Alert: the caption slot, growing upward from the caption bottom,
    // never above callBarY - g - 96.
    const alertMaxH = 96;
    const alert: StageAlert = {
      slot: "caption",
      rect: { x: caption.x, y: captionBottom - alertMaxH, w: caption.w, h: alertMaxH },
      maxH: alertMaxH,
    };
    return {
      mode,
      present: null,
      zoneW,
      columnW,
      identity,
      identityW,
      density: { m, g, c, top },
      faceSafeY,
      stripTop: alertOpen ? alert.rect.y : caption.y,
      callBar,
      tabRow: null,
      compactTabs: null,
      compactCallBar: null,
      columns,
      caption,
      captionEligible: true,
      sheet: null,
      pip: null,
      frame: null,
      iframeH: null,
      alert,
    };
  }

  // Tabs mode.
  const tabRowY = callBarY - g - c;
  const captionH = CAPTION_H + (identity === "logo" ? NAME_TAG_H : 0);
  const captionBottom = tabRowY - g;
  const captionTop = captionBottom - captionH;
  const captionEligible = captionTop >= faceSafeY;

  // 8. Sheet: below sheet when its height >= 96, else a side sheet in the
  // left zone when W > H, else the below sheet at the remaining height
  // (backstop for small portrait stages).
  const belowH = captionBottom - faceSafeY;
  let sheet: StageSheet;
  if (!presenting && belowH >= SHEET_MIN) {
    const w = Math.min(SHEET_MAX_W, W - 2 * m);
    sheet = { kind: "below", x: Math.round((W - w) / 2), y: faceSafeY, w, h: belowH };
  } else if (!presenting && W > H) {
    sheet = { kind: "side", x: m, y: m, w: Math.max(0, zoneW), h: tabRowY - g - m };
  } else if (!presenting) {
    const w = Math.min(SHEET_MAX_W, W - 2 * m);
    sheet = { kind: "below", x: Math.round((W - w) / 2), y: faceSafeY, w, h: Math.max(0, belowH) };
  } else {
    // Presenting sheets are decided with the frame below; placeholder
    // replaced before return.
    sheet = { kind: "below", x: m, y: faceSafeY, w: 0, h: 0 };
  }

  // Caption rect when eligible (the room hides it while a sheet is open).
  let caption: StageCaption | null = null;
  if (captionEligible) {
    const maxW = Math.min(CAPTION_MAX_W, W - 2 * m);
    caption = {
      x: Math.round((W - maxW) / 2),
      y: captionTop,
      w: maxW,
      h: captionH,
      maxW,
      withNameTag: identity === "logo",
    };
  }

  if (!presenting) {
    const tabRow: StageRect = { x: m, y: tabRowY, w: W - 2 * m, h: c };
    // 12. Alert slot: the caption slot when the caption is eligible,
    // otherwise the left zone.
    let alert: StageAlert;
    if (captionEligible && caption) {
      const maxH = Math.min(96, captionBottom - faceSafeY);
      alert = { slot: "caption", rect: { x: caption.x, y: captionBottom - maxH, w: caption.w, h: maxH }, maxH };
    } else {
      const slotH = tabRowY - g - (m + top + g);
      const maxH = Math.min(96, Math.max(0, slotH));
      alert = { slot: "left", rect: { x: m, y: m + top + g, w: Math.max(0, zoneW), h: maxH }, maxH };
    }
    // stripTop: the below-sheet top for a below sheet, else the caption
    // top when the caption shows, else the tab row top; the alert top
    // while the alert plate shows.
    const stripTop = alertOpen
      ? alert.rect.y
      : sheet.kind === "below"
        ? sheet.y
        : caption
          ? caption.y
          : tabRowY;
    return {
      mode,
      present: null,
      zoneW,
      columnW: null,
      identity,
      identityW,
      density: { m, g, c, top },
      faceSafeY,
      stripTop,
      callBar,
      tabRow,
      compactTabs: null,
      compactCallBar: null,
      columns: null,
      caption,
      captionEligible,
      sheet,
      pip: null,
      frame: null,
      iframeH: null,
      alert,
    };
  }

  // Presenting: PiP top-right under Close.
  const frameTop = m + top + g;
  const pipH = Math.round(pipW * 9 / 16);
  const pip: StageRect = { x: W - m - pipW, y: frameTop, w: pipW, h: pipH };

  // WCAG 2.4.11: no chapter frame, iframe, shared-slide rect or sheet ever
  // intersects the PiP, so a focused PDF-toolbar control stays visible. On
  // wide viewports the frame leaves a right gutter for the PiP; on narrow
  // the frame starts below the PiP. The shared slide rides the same rect
  // the chapter frame uses (placed by the room, not the full stage).
  const regFrameTop = narrow ? frameTop + pipH + g : frameTop;
  const regFrameRight = narrow ? W - m : pip.x - g;
  const regFrameW = Math.max(0, regFrameRight - m);
  // 10. Regular rule first.
  const iframeFor = (bottom: number) => bottom - regFrameTop - 2 * 8 - c;
  let present: "regular" | "compact" = "regular";
  let frame: StageFrame | null = null;
  let iframeH: number | null = null;
  let showingCaption: StageCaption | null = null;
  if (captionEligible && caption && iframeFor(captionTop - g) >= PRESENT_MIN_IFRAME) {
    const bottom = captionTop - g;
    frame = { x: m, y: regFrameTop, w: regFrameW, headerH: c, h: bottom - regFrameTop };
    iframeH = iframeFor(bottom);
    showingCaption = caption;
  } else if (iframeFor(tabRowY - g) >= PRESENT_MIN_IFRAME) {
    const bottom = tabRowY - g;
    frame = { x: m, y: regFrameTop, w: regFrameW, headerH: c, h: bottom - regFrameTop };
    iframeH = iframeFor(bottom);
    showingCaption = null;
  } else {
    present = "compact";
  }

  if (present === "regular" && frame && iframeH !== null) {
    // Sheet: the below sheet when its height >= 96, else the presenting
    // side sheet. Invariant: no sheet ever intersects the PiP.
    const regBelowH = tabRowY - g - faceSafeY;
    if (regBelowH >= SHEET_MIN) {
      const w = Math.min(SHEET_MAX_W, W - 2 * m);
      sheet = { kind: "below", x: Math.round((W - w) / 2), y: faceSafeY, w, h: regBelowH };
    } else {
      const w = Math.min(COLUMN_MAX, W - 2 * m - pipW - g);
      sheet = { kind: "present-side", x: m, y: frameTop, w: Math.max(0, w), h: Math.max(0, tabRowY - g - frameTop) };
    }
    const tabRow: StageRect = { x: m, y: tabRowY, w: W - 2 * m, h: c };
    // Alert: caption slot when eligible, else the left zone.
    let alert: StageAlert;
    if (captionEligible && caption) {
      const maxH = Math.min(96, captionBottom - faceSafeY);
      alert = { slot: "caption", rect: { x: caption.x, y: captionBottom - maxH, w: caption.w, h: maxH }, maxH };
    } else {
      const slotH = tabRowY - g - frameTop;
      const maxH = Math.min(96, Math.max(0, slotH));
      alert = { slot: "left", rect: { x: m, y: frameTop, w: Math.max(0, zoneW), h: maxH }, maxH };
    }
    return {
      mode,
      present,
      zoneW,
      columnW: null,
      identity,
      identityW,
      density: { m, g, c, top },
      faceSafeY,
      stripTop: alertOpen ? alert.rect.y : sheet.kind === "below" ? sheet.y : showingCaption ? showingCaption.y : tabRowY,
      callBar,
      tabRow,
      compactTabs: null,
      compactCallBar: null,
      columns: null,
      caption: showingCaption,
      captionEligible,
      sheet,
      pip,
      frame,
      iframeH,
      alert,
    };
  }

  // 11. Compact rule: the slide gets the stage above one controls row, no
  // caption. On a narrow portrait phone the frame stacks under the PiP at
  // full width (side-by-side would leave a ~160px strip with empty video
  // under the PiP); short landscape keeps the side-by-side frame beside the
  // PiP, narrowed by the PiP width so it never runs under it.
  const controlsBottom = callBarY - g;
  const stackTop = pip.y + pip.h + g;
  const stacked = narrow && controlsBottom - stackTop >= PRESENT_MIN_IFRAME;
  const compactFrame: StageFrame = stacked
    ? { x: m, y: stackTop, w: W - 2 * m, headerH: 0, h: controlsBottom - stackTop }
    : { x: 0, y: 0, w: Math.max(0, pip.x), headerH: 0, h: controlsBottom };
  const compactIframeH = stacked ? controlsBottom - stackTop : controlsBottom;
  const tabW = Math.floor((W - 2 * m - g) * COMPACT_TABS_RATIO);
  const compactTabs: StageRect = { x: m, y: callBarY, w: tabW, h: c };
  const compactCallBar: StageRect = { x: m + tabW + g, y: callBarY, w: W - m - (m + tabW + g), h: c };
  const sideW = Math.min(COLUMN_MAX, W - 2 * m - pipW - g);
  const compactSheet: StageSheet = {
    kind: "present-side",
    x: m,
    y: frameTop,
    w: Math.max(0, sideW),
    h: Math.max(0, callBarY - g - frameTop),
  };
  // Compact presenting always puts the alert plate in the left zone with
  // the presenting side-sheet width. When the frame stacks under the PiP,
  // the alert caps to the slot beside the PiP so it never touches the frame.
  const compactSlotH = callBarY - g - frameTop;
  const compactMaxH = stacked ? Math.min(96, pip.h) : Math.min(96, Math.max(0, compactSlotH));
  const alert: StageAlert = {
    slot: "left",
    rect: { x: m, y: frameTop, w: Math.max(0, sideW), h: compactMaxH },
    maxH: compactMaxH,
  };
  return {
    mode,
    present: "compact",
    zoneW,
    columnW: null,
    identity,
    identityW,
    density: { m, g, c, top },
    faceSafeY,
    stripTop: alertOpen ? alert.rect.y : callBarY,
    callBar,
    tabRow: null,
    compactTabs,
    compactCallBar,
    columns: null,
    caption: null,
    captionEligible,
    sheet: compactSheet,
    pip,
    frame: compactFrame,
    iframeH: compactIframeH,
    alert,
  };
}
