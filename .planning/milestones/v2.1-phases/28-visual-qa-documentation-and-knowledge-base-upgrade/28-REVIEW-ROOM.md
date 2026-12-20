# 28-ROOM Review — MingRoom breakout / pinned stage / meeting shell

**Scope:** `components/draft/MingRoom.tsx`, `components/draft/CallVisuals.tsx`
(floating GenDeck flex column + scroller), `components/draft/CallAgenda.tsx`
(compact variant), `components/draft/OrbitPanels.tsx`,
`components/draft/LiveCompanionDraft.tsx` (unchanged in range — verified via
`git diff --name-only ef2e7b9..HEAD`; no findings possible),
`lib/stage-float.ts` + `lib/stage-float.test.ts`,
`app/meetings/[token]/page.tsx`, `app/meeting/[token]/page.tsx` (re-exports the
former — one line — so every finding/fix below covers both routes).
**Range:** `ef2e7b9..HEAD`. Read-only review; no files edited, no builds/tests run.

**Verdict:** No BLOCKERs, no HIGHs. Three MEDIUMs (RTL breakout, deck-scroller
keyboard access, oversize pinned stage in short landscape). Everything else is
INFO or explicitly clear. The call controls (Leave/Mute/Camera) cannot be hidden
by any reviewed path on a normal portrait phone or desktop; the worst real case
is the compact agenda clipping in short-landscape sticky (M-3), which leaves the
buttons themselves visible.

## BLOCKER — no findings

None. Join/leave/mute/camera wiring, token regex, breakout gating
(`joined && !narrow && wide`), and the face-band math contain no crash, data-loss,
or bypass defect.

## HIGH — no findings

None. In particular, nothing reviewed can cover or disable the call controls on
supported layouts (details under MEDIUM/INFO).

## MEDIUM

### M-1: Breakout uses physical `marginLeft` — breaks under `dir="rtl"`

**File:** `components/draft/MingRoom.tsx:701-708`
(`width: "min(1320px, calc(100vw - 48px))"`,
`marginLeft: "calc(50% - min(660px, calc(50vw - 24px)))"`, `marginRight: 0`).

The centering trick depends on over-constrained-block behavior: in LTR the
declared `marginLeft` wins and `marginRight: 0` is recomputed. In RTL the UA
instead ignores `margin-left`, so the section left-aligns at the content edge
with a `100vw`-ish width and overflows the viewport on the inline-end side by
up to ~150px at desktop widths. `body`/`html` carry `overflow-x: clip`
(`app/globals.css:40-52`), so there is no scrollbar — the overflow is silently
clipped, potentially cutting the deck and call bar. The site is `en-AU`/LTR
today (`app/layout.tsx`: `lang="en-AU"`, no `dir`), so this is latent, not live.

**Fix (logical properties keep LTR pixel-identical):**
```tsx
marginInlineStart: "calc(50% - min(660px, calc(50vw - 24px)))",
marginInlineEnd: 0,
```

### M-2: Floating deck body scroller is not keyboard-reachable

**File:** `components/draft/CallVisuals.tsx:215-236` (scroller with
`overflow: "auto", minHeight: 0` inside the `maxHeight: "46%"` flex-column frame
at `:210`).

Sighted keyboard users (notably zoom users, for whom more body text falls below
the 46% fold) have no way to scroll the clipped slide body: the scroll container
is a bare `<div>` with no `tabIndex`, `role`, or label. All deck *actions*
(Previous/Next/Ask) stay visible by design, and screen-reader virtual cursors
read past the clip, so this is access-to-content, not loss-of-control — MEDIUM,
not HIGH.

**Fix:**
```tsx
<div aria-live="polite" tabIndex={0} role="region"
     aria-label={`Deck body: ${slide.title}`} style={scroller}>
```

### M-3: Pinned stage has no height cap — bottom clips in short landscape

**File:** `components/draft/MingRoom.tsx:732`
(`position: "sticky", top: headerTop, zIndex: 40`, no `maxHeight`/`overflow`).

The sticky wrapper stacks canvas (`minHeight` 220 via
`stageCanvasMinHeight({narrow, joined})` in `lib/stage-float.ts`) + call bar
(~2 rows of 44px buttons) + compact agenda + padding ≈ 400px+. On a ≤640px-wide
landscape phone (~320–360px viewport height) the stuck block is taller than the
viewport: its top pins, the page scrolls *beneath* the opaque `z-40` background,
and the bottom (compact agenda) is unreachable while stuck. The call buttons sit
above the agenda, so controls stay visible — agenda-only clipping, hence MEDIUM.

**Fix (cap the sticky wrapper, scroll internally if ever needed):**
```tsx
<div style={{ position: "sticky", top: headerTop, zIndex: 40,
  background: "#0f0a1f", borderRadius: 10, padding: 8,
  maxHeight: `calc(100svh - ${headerTop + 8}px)`, overflowY: "auto" }}>
```

## INFO

### I-1: `100vw` includes the classic-scrollbar gutter — hairline side clip

**File:** `components/draft/MingRoom.tsx:701-708`; masked by
`app/globals.css:40-52` (`overflow-x: clip`).

On Windows/Linux with overlay-off scrollbars, `calc(100vw - 48px)` is ~15px
wider than the visible area; centered, ~7px per side is clipped with no
scrollbar to betray it. Traced end-to-end: the deck sits at `right: 12` inside
the canvas inside 14px section padding, i.e. ~26px from the section edge — the
clip cannot reach any control or focus ring. Overlay-scrollbar platforms
(macOS, iOS, Android) are unaffected. No action required; if ever revisited,
prefer a container-relative breakout (`width: auto` + negative
`margin-inline`) over `vw` units.

### I-2: Breakout at 1100–~1135px widens the page to no effect

`BREAKOUT_MIN_VIEWPORT = 1100` (`lib/stage-float.ts`) but the deck needs
`stageWidth >= 774` (`floatingDeckWidth`; boundary is exact: at 774 the deck
clears the 0.7 band edge by 0.2px). At viewport 1100 the room is ~1052px and the
stage column lands around ~600–660px, so the deck stays in-flow below the video
— the breakout reflow buys nothing until roughly viewport ≥ 1135px. Harmless
(no overflow: at exactly 1100 the negative margins absorb the 60px overhang
symmetrically into the `auto` page margins). Optional: derive the breakout from
measured stage width instead of the viewport, or bump the threshold; not worth
churn on its own.

### I-3: One-frame desktop layout shift after hydration

Server renders `wide = false` → no breakout; desktop clients widen the section
post-hydration. No mismatch warning (correct `useSyncExternalStore` server
snapshot), just visual movement. Acceptable; noted only.

### I-4: Hud-hiding rule verified working — but fragile by construction

**File:** `app/meetings/[token]/page.tsx:13-17, 43-46`
(`main[data-meeting-page] ~ .hud{display:none}`).

Checked the whole chain: `Hud` renders `div.hud` (`components/Hud.tsx`);
`app/layout.tsx` renders `{children}` (the page `<main>`), then `<SiteFooter/>`,
then `<Hud/>` — all flattened as siblings because `ConvexClientProvider` and
both Convex providers render context only, no DOM
(`components/ConvexProvider.tsx`). The general-sibling combinator skips the
footer; specificity (attribute+class+element, injected later in body) beats
`.hud{display:flex}`; both meeting routes share the page via re-export; both
error shells carry the same `<style>` + 76px margin. No leakage possible: the
selector needs `main[data-meeting-page]`, which exists nowhere else, and the
`<style>` only renders on these pages. Fragility note: adding any DOM wrapper
inside either provider silently breaks the sibling relationship (Hud reappears
as a *visual* overlap only — it is `aria-hidden` + `pointer-events: none`, so
controls stay clickable). A future-proof alternative is
`html:has(main[data-meeting-page]) .hud{display:none}`.

### I-5: Scroll-into-view fires per join, not per render — as intended

**File:** `components/draft/MingRoom.tsx:677-683` (`useEffect(..., [joined])`).

Deps are the single `joined` boolean: no re-run on track/agenda re-renders;
rejoin (leave → join) scrolls again, which is correct since the visitor clicked
Join at the room position. Reduced motion respected (`auto` vs `smooth`),
`preventScroll: true` on the companion focus move (`:666-670`) avoids racing the
smooth scroll, and no new `scroll-padding` was added — the comment's "root
scroll-padding-top" is the pre-existing global at `app/globals.css:40`, so there
is nothing to leak to other pages. StrictMode double-invokes in dev only
(harmless duplicate scroll).

### I-6: Sub-pixel face-band clearance at exactly 774px — negligible

At `stageWidth = 774`: `774 − 12 − 220 = 542` vs band edge `0.7 × 774 = 541.8`.
A 0.2px theoretical touch of the protected band; both overlays are
`aria-hidden`/`pointerEvents: none` decoration plus the in-flow fallback one
pixel down. No action.

## Explicitly clear (no findings)

- **Negative-margin maths / 100vw / exact breakpoints:** symmetric at
  1100/1099/1040 transitions (verified: at 1100, `marginLeft = 496 − 526 = −30`
  against a 60px overhang; at ≤1040 the calc collapses to 0 continuously). Only
  I-1 and M-1 (RTL) qualify the picture.
- **Ancestor overflow vs `position: sticky`:** no `overflow: hidden/auto/scroll`
  ancestor between the sticky wrapper and viewport (`box` section, stage column,
  flex row, `containerRef` div, `main` are all static, no overflow).
  `overflow-x: clip` on `html`/`body` does not create a scroll container, so
  sticky still pins to the viewport scroll; pre-16 iOS drops `clip` (→ visible),
  which also preserves sticky. The canvas `overflow: hidden` is a *descendant*
  of the sticky node — no effect.
- **z-index vs fixed header:** header `z-60` (`app/globals.css:314-318`),
  sticky `z-40`, Hud `z-55` but hidden on these pages. `top: headerTop` reads the
  live `--header-h` token (64 desktop / 60 ≤899px per `:2279-2281`), so the
  pinned stage always clears the header with a 0–4px gap.
- **iOS Safari sticky / keyboard:** sticky + integer `top`, no transformed
  ancestors (breakout is margin-based, transform-free by design); focus moves
  use `preventScroll`; the stage contains no text inputs so the on-screen
  keyboard path is inert. Short-landscape clipping is M-3.
- **Focus/keyboard/tab order when pinned:** DOM order == visual order; Leave is
  focused on join only when focus is in `body` or already inside the room
  (`:660-670`); Mute/Camera carry correct `aria-label`/`aria-pressed`/`disabled`
  states; inline styles never remove focus outlines.
- **ResizeObserver cleanup + SSR:** `useStageWidth` (`:145-168`) disconnects the
  observer (and removes the resize fallback), guards `typeof ResizeObserver`,
  measures `clientWidth` (no feedback loop — the overlay never changes stage
  width), and renders width 0 on the server, matching SSR output. The
  module-constant `useIsoLayoutEffect` alias is per-bundle constant, not a
  conditional hook.
- **Hydration safety:** `useNarrow`/`useWide`/header/agenda all use static server
  snapshots with post-hydration updates — shifts, never mismatches.
- **Live-region duplication (compact vs full agenda):** mutually exclusive by
  construction — pinned renders compact (`:880` suppresses the aside full
  agenda); unpinned renders full only. The two never co-exist, and they share
  one `aria-label`, so AT sees a single "Call agenda" region either way. The
  remaining live regions (phase status, audio/video status, `role="log"`
  transcript, deck body) carry distinct content.
- **Sticky-stage landmarks/labels:** the sticky wrapper is correctly an
  unlabelled `<div>`; video/audio/buttons/agenda inside are individually
  labelled; no landmark or tab-order defect.
- **76px shell margin:** clears both header heights (64/60) on shells and room
  mains; `h1` carries no top margin so no collapse-through; short error pages
  degrade to footer-follows-content, fine.
- **OrbitPanels diff:** narrow `useNarrow` + 44px touch targets + block-level
  status line on narrow — no findings (three independent subscriptions are
  trivially cheap).
- **CallAgenda compact copy:** phase/count/minutes logic mirrors the full
  variant; never a seconds ticker; `data-compact` hook present.

## Fix priority for the orchestrator

1. M-1 (one-line logical-property swap) — do with any RTL/i18n work, or now.
2. M-2 (three attributes on the deck scroller) — do now; pure addition.
3. M-3 (sticky `maxHeight` + `overflowY`) — do now; verify on a 320px-high
   landscape viewport that Leave/Mute/Camera + agenda all stay reachable.
4. I-4's `:has()` alternative — optional hardening; current rule proven live.
