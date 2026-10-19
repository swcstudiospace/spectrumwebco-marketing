// On-video glass tokens: the single source for every overlay surface, text
// and control value used inside the meeting room stage. All overlays sit on
// Ming's live video, so every value below is picked for contrast against a
// worst-case pure white frame (see the UI-SPEC contrast table): the tint
// alone carries the contrast, blur/saturate/text-shadow are aids only.
//
// Convention: static values are inline CSSProperties (room convention);
// pseudo-class states (:hover, :active, :focus-visible, :disabled, reduced
// motion) live in the GLASS_CSS string built from the same constants and
// rendered once as <style>{GLASS_CSS}</style> inside the stage. Controls
// take colours from GLASS_CSS only (inline styles would beat pseudo-class
// rules); inline styles carry size and padding.
//
// GLASS_CSS is a static constant: no user, transcript or model data is
// ever interpolated into it.
import type { CSSProperties } from "react";

// Surface (data-glass-surface).
export const GLASS_TINT = "rgba(15,10,31,0.70)";
export const GLASS_BLUR = "blur(16px) saturate(140%)";
export const GLASS_BORDER = "1px solid rgba(255,255,255,0.24)";
export const GLASS_SHADOW = "0 8px 24px -12px rgba(0,0,0,0.5)";
// Stage backdrop behind Ming's video (also the solid fallback under glass).
export const GLASS_STAGE_BG = "#0f0a1f";

// Radii: panels/sheets/plates/chapter frame/stage 12; nested blocks,
// board rows, PiP 8; pills 999.
export const GLASS_RADIUS_PANEL = 12;
export const GLASS_RADIUS_NESTED = 8;
export const GLASS_RADIUS_PILL = 999;

// Text on glass.
export const GLASS_TEXT = "#ffffff";
export const GLASS_TEXT_SECONDARY = "#e0d5ff";
export const GLASS_TEXT_DISABLED = "rgba(255,255,255,0.55)";
// Aid for busy mid-tone frames; never counted for contrast.
export const GLASS_TEXT_SHADOW = "0 1px 2px rgba(0,0,0,0.5)";

// Control fills and borders (match the call-bar barBtn seed).
export const GLASS_CONTROL_LAYER = "rgba(255,255,255,0.14)";
export const GLASS_CONTROL_LAYER_HOVER = "rgba(255,255,255,0.18)";
export const GLASS_CONTROL_LAYER_PRESSED = "rgba(18,8,43,0.4)";
export const GLASS_CONTROL_BORDER = "1px solid rgba(255,255,255,0.3)";
export const GLASS_ACCENT = "#7137ea";
export const GLASS_RING = "#c3aefc";
export const GLASS_ALERT = "#b42318";
export const GLASS_FOCUS_HALO = "#12082b";

// Control shape: pill for call bar, tabs, chips, deck nav, panel toggles
// and wide Close; radius 8 for full-width board rows and whiteboard rows.
// Heights 32 wide / 44 narrow; inline padding 12 wide / 16 narrow.
export const GLASS_CONTROL_H_WIDE = 32;
export const GLASS_CONTROL_H_NARROW = 44;
export const GLASS_CONTROL_PAD_WIDE = 12;
export const GLASS_CONTROL_PAD_NARROW = 16;
export const GLASS_TOPBAR_H_WIDE = 40;
export const GLASS_TOPBAR_H_NARROW = 44;

// Agenda progress.
export const GLASS_PROGRESS_TRACK = "rgba(255,255,255,0.16)";
export const GLASS_PROGRESS_FILL = "#e0d5ff";
export const GLASS_PROGRESS_H = 8;

// Thin scrollbars for columns, sheets and the transcript log.
export const GLASS_SCROLLBAR_COLOR = "rgba(255,255,255,0.4) transparent";

// About-panel links.
export const GLASS_LINK_UNDERLINE_OFFSET = 3;

// Base glass surface: tint + blur + hairline border + radius + shadow.
export const glassSurface: CSSProperties = {
  fontFamily: "inherit",
  background: GLASS_TINT,
  backdropFilter: GLASS_BLUR,
  WebkitBackdropFilter: GLASS_BLUR,
  border: GLASS_BORDER,
  borderRadius: GLASS_RADIUS_PANEL,
  boxShadow: GLASS_SHADOW,
  color: GLASS_TEXT,
  textShadow: GLASS_TEXT_SHADOW,
};

// Nested block (shape card, expanded board row, whiteboard detail,
// transcript line): border only, no fill.
export const glassNested: CSSProperties = {
  border: GLASS_BORDER,
  borderRadius: GLASS_RADIUS_NESTED,
  padding: 8,
};

// Chosen shape: 2px accent-light border.
export const glassChosen: CSSProperties = {
  border: `2px solid ${GLASS_RING}`,
  borderRadius: GLASS_RADIUS_NESTED,
  padding: 8,
};

// Agenda progress bar parts.
export const glassProgressTrack: CSSProperties = {
  background: GLASS_PROGRESS_TRACK,
  height: GLASS_PROGRESS_H,
  borderRadius: GLASS_RADIUS_PILL,
};
export const glassProgressFill: CSSProperties = {
  background: GLASS_PROGRESS_FILL,
  height: GLASS_PROGRESS_H,
  borderRadius: GLASS_RADIUS_PILL,
};

// Thin scrollbars (columns, sheet, transcript).
export const glassScroll: CSSProperties = {
  scrollbarWidth: "thin",
  scrollbarColor: GLASS_SCROLLBAR_COLOR,
};

// White underlined About-panel links (narrow keeps a 44px target at the
// call site with display inline-block + minHeight).
export const glassLink: CSSProperties = {
  color: GLASS_TEXT,
  textDecoration: "underline",
  textUnderlineOffset: GLASS_LINK_UNDERLINE_OFFSET,
};

// Control base: inline styles carry size and padding only; colours come
// from GLASS_CSS so :hover/:active/[aria-pressed]/:disabled win. minHeight
// (not height) so labels that wrap to two lines (board rows, whiteboard
// rows, chapter chips) grow instead of spilling; single-line controls still
// measure exactly 32/44.
export function glassControl(narrow: boolean): CSSProperties {
  return {
    display: "inline-flex",
    alignItems: "center",
    whiteSpace: "nowrap",
    minHeight: narrow ? GLASS_CONTROL_H_NARROW : GLASS_CONTROL_H_WIDE,
    paddingInline: narrow ? GLASS_CONTROL_PAD_NARROW : GLASS_CONTROL_PAD_WIDE,
    borderRadius: GLASS_RADIUS_PILL,
    fontSize: 13,
    fontWeight: 600,
    lineHeight: "20px",
  };
}

// Top-corner controls on narrow viewports (Close room, Cancel joining,
// compact Hide chapter): wrap to at most two lines inside a 44px target.
// Two 20px lines (40) + 1px top/bottom borders (2) = 42, lifted to exactly
// 44 by minHeight with the label centred.
export function glassTopCorner(zoneW: number): CSSProperties {
  return {
    display: "inline-flex",
    alignItems: "center",
    textAlign: "center",
    whiteSpace: "normal",
    maxWidth: zoneW,
    minHeight: GLASS_CONTROL_H_NARROW,
    paddingInline: 8,
    paddingBlock: 0,
    borderRadius: GLASS_RADIUS_PANEL,
    fontSize: 13,
    fontWeight: 600,
    lineHeight: "20px",
  };
}

// Static state stylesheet for [data-glass-control], built from the same
// constants above. Rendered once inside the stage as
// <style>{GLASS_CSS}</style>. No interpolated user data.
export const GLASS_CSS = [
  // State order: base, hover (never on a selected control), pressed, then
  // the latched selected/danger fills. :hover excludes the selected states
  // so an open tab, a selected chip or a pinned node keeps its violet fill
  // under the pointer; the matching :active rule sits later at equal
  // specificity so the pressed layer still shows during a click, including
  // on a selected control (second :active rule). transition targets
  // `background` because hover/pressed rewrite the background layer.
  `[data-glass-control]{background:linear-gradient(${GLASS_CONTROL_LAYER},${GLASS_CONTROL_LAYER}) ${GLASS_TINT};border:${GLASS_CONTROL_BORDER};color:${GLASS_TEXT};box-shadow:var(--glass-ring, 0 0 #0000),var(--glass-halo, 0 0 #0000),var(--glass-lift, 0 0 #0000);transition:background 120ms ease-out,border-color 120ms ease-out;}`,
  `@media (hover: hover){[data-glass-control]:not(:disabled):not([aria-pressed="true"]):not([aria-current="true"]):not([data-glass-tab][aria-expanded="true"]):hover{background:linear-gradient(${GLASS_CONTROL_LAYER_HOVER},${GLASS_CONTROL_LAYER_HOVER}) ${GLASS_TINT};}}`,
  `[data-glass-control]:not(:disabled):not([aria-pressed="true"]):not([aria-current="true"]):not([data-glass-tab][aria-expanded="true"]):active{background:linear-gradient(${GLASS_CONTROL_LAYER_PRESSED},${GLASS_CONTROL_LAYER_PRESSED}) ${GLASS_TINT};}`,
  `[data-glass-control][aria-pressed="true"]:active,[data-glass-control][aria-current="true"]:active,[data-glass-tab][aria-expanded="true"]:active{background:linear-gradient(${GLASS_CONTROL_LAYER_PRESSED},${GLASS_CONTROL_LAYER_PRESSED}) ${GLASS_TINT};}`,
  `[data-glass-control][aria-pressed="true"],[data-glass-control][aria-current="true"],[data-glass-tab][aria-expanded="true"]{background:${GLASS_ACCENT};border:1px solid ${GLASS_RING};--glass-ring:inset 0 0 0 1px ${GLASS_RING};}`,
  `[data-glass-control][data-tone="danger"][aria-pressed="true"]{background:${GLASS_ALERT};border:${GLASS_CONTROL_BORDER};--glass-ring:0 0 #0000;}`,
  `[data-glass-control]:disabled{background:${GLASS_TINT};color:${GLASS_TEXT_DISABLED};cursor:default;}`,
  `[data-float]{--glass-lift:${GLASS_SHADOW};backdrop-filter:${GLASS_BLUR};-webkit-backdrop-filter:${GLASS_BLUR};}`,
  `[data-room-stage] :focus-visible{outline:2px solid ${GLASS_TEXT};outline-offset:2px;--glass-halo:0 0 0 2px ${GLASS_FOCUS_HALO};}`,
  `[data-room-stage] :focus-visible:not([data-glass-control]){box-shadow:0 0 0 2px ${GLASS_FOCUS_HALO};}`,
  `@media (prefers-reduced-motion: reduce){[data-room-stage] *{transition:none !important;}}`,
].join("\n");
