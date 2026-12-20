---
phase: aimee-31-in-video-generative-ui-overlays
reviewed: 2026-10-12T00:00:00Z
depth: standard
files_reviewed: 12
files_reviewed_list:
  - components/draft/glass.ts
  - lib/stage-float.ts
  - lib/stage-float.test.ts
  - components/draft/MingRoom.tsx
  - components/draft/CallVisuals.tsx
  - components/draft/OrbitPanels.tsx
  - components/draft/CallAgenda.tsx
  - components/draft/CallWhiteboard.tsx
  - lib/camera-deck.ts
  - lib/call-visuals.test.ts
  - lib/call-agenda-view.test.ts
  - lib/call-whiteboard.test.ts
findings:
  critical: 0
  warning: 3
  info: 4
  total: 7
status: issues_found
---

# Phase 31: Code Review Report

**Reviewed:** 2026-10-12
**Depth:** standard
**Files Reviewed:** 12 (commit `1f9ccda`, base confirmed via `git log --oneline -6`)
**Status:** issues_found (0 BLOCKER, 3 WARNING, 4 INFO)

## Summary

Reviewed the single commit `1f9ccda` ("put the meeting room inside Ming's video") at standard depth:
full reads of all 8 source files plus the 4 test files, UI-SPEC/CONTEXT and plan summaries as intent
context, and targeted `git show`/`grep` passes for the brief's checklist.

Verified clean (no findings): call continuity — the media tree (`mainVideoEl`/`pipVideoEl`/`voiceEl`
as state) is mode-independent, a single main element serves every layout, the track-attachment effect
re-runs on element replacement without restarting the call, the PiP gets Ming's camera whenever
`presenting` holds, and no effect tears down the Daily session on re-render (lifecycle effect deps are
`[token, lifecycle]` only); hooks order (all hooks unconditional in `MingRoomOwner`, early returns
confined to `renderRoom()`); layout effects only for measurement (`useStageSize`, `frameTitleW`);
no ResizeObserver/state loop (observer fires on size change only; terminates); stable keys for tabs,
chapters, transcript lines, board rows and whiteboard nodes; hydration-safe `matchMedia` gates
(server snapshots); DOM order tab row then sheet; Escape closes the sheet and returns focus to its tab;
`aria-expanded`/`aria-controls` on tabs and panel toggles; `role=log` transcript with
follow-unless-scrolled-up; polite visually-hidden media status; `aria-hidden` caption plate;
focus-visible rules in `GLASS_CSS`; transcript/caption/alert text rendered as text nodes only (no
`dangerouslySetInnerHTML`/`innerHTML` in scope files); chapter iframe `src` built only from
allowlisted `CAMERA_CHAPTERS` slugs (`openChapter`/`chapterSlug` validate, `pageNumber` clamps 1–30);
`GLASS_CSS` fully static with no interpolated data; `visibleModel` BANNED filter intact; no price,
date, effort or team-size strings in scope files; no scroll listeners (nothing to make passive);
`overscrollBehavior: contain` on columns/sheet/alert.

The 7 findings below are all in the WARNING/INFO range — no ship-blocking defect was found.

## Warnings

### WR-01: SlideBody uses non-unique strings as React keys

**File:** `components/draft/CallVisuals.tsx:96,108,164`
**Issue:** Architecture nodes keyed by `key={node}` (line 96) and slide lines keyed by `key={line}`
(lines 108, 164) collide whenever a slide repeats a node name or a text line. Duplicate keys make
React reuse the wrong DOM node across re-renders (console warnings today, wrong-node reuse under
updates). Sibling lists in the same files already do this right (`key={item.id}`, `key={shape.id}`).
**Fix:**
```tsx
{slide.nodes.map((node, index) => (
  <span key={`${node}-${index}`} ...>
```
and likewise `key={`${line}-${index}`}` (pass the index into the map) for both `lines.map` sites.

### WR-02: RoomPanel aria-controls points at an unmounted element while closed

**File:** `components/draft/MingRoom.tsx:264`
**Issue:** The Show/Hide toggle always sets `aria-controls={id}`, but the controlled body only
exists when open (`{open ? <div id={id}> : null}`). While collapsed the toggle references a
nonexistent ID — a dangling ARIA reference that assistive technology flags.
**Fix:** Either always render the container and hide it (`{open ? ... : <div id={id} hidden />}`),
or only set the attribute when open:
```tsx
aria-controls={open ? id : undefined}
```

### WR-03: Manual chapter focus-pending is consumed even when sharing blocks the move

**File:** `components/draft/MingRoom.tsx:665-672`
**Issue:** The effect clears `frameFocusPending.current = false` before checking
`chapter && !sharing`. Picking a chapter while Ming shares a slide clears the pending flag without
moving focus; when sharing ends and the chapter frame appears, focus never moves to Hide chapter,
leaving keyboard users behind on the chip.
**Fix:** Only consume the flag when the move happens:
```tsx
useEffect(() => {
  if (!frameFocusPending.current) return;
  if (chapter && !sharing) {
    frameFocusPending.current = false;
    frameHideRef.current?.focus({ preventScroll: true });
  }
}, [chapter, sharing]);
```

## Info

### IN-01: PanelShell keepMounted branch is dead code

**File:** `components/draft/OrbitPanels.tsx:104-145`
**Issue:** `keepMounted` defaults to `false` and no caller passes it — `BrandPanel`/`PlanPanel`
don't forward it and `MingRoom` uses its own `RoomPanel` instead of `PanelShell`. The
visually-hidden keep-mounted branch (lines ~140-144) is unreachable, and the comment
"Only the agenda uses keepMounted" (line 57) is stale: `CallAgenda` doesn't use `PanelShell` at
all. Remove the prop/branch or wire the agenda through it.

### IN-02: whiteboardPoints wide branch is dead with a stale comment

**File:** `components/draft/CallWhiteboard.tsx:27-44`
**Issue:** `CallWhiteboard` always calls `whiteboardPoints(ordered.length, true)` (line 194), so
the `narrow === false` row layout is unreachable and untested (tests only exercise `true`). The
comment "Narrow stacks the nodes in one column; wide lays them in one row" still documents the
removed wide rendering the UI-SPEC deleted. Drop the dead branch (and the now-constant parameter)
or delete the stale comment.

### IN-03: Columns-mode alert height is a constant expression

**File:** `lib/stage-float.ts:197`
**Issue:** `const alertMaxH = Math.min(96, 96)` is always 96 — a leftover from parameterization.
Behavior matches the spec (plate grows upward, top never above `callBarY - g - 96`), but the
expression misleads. Replace with `96` (keeping the comment that explains the bound).

### IN-04: useStageSize ResizeObserver setState has no equality guard

**File:** `components/draft/MingRoom.tsx:156-180`
**Issue:** The observer callback calls `measure()` → `setSize({width, height})` with a fresh
object on every observation, even when dimensions are unchanged — a guaranteed extra render per
firing (verified: terminates, no loop, since the observer only fires on actual size change).
Add a guard that skips `setSize` when `clientWidth`/`clientHeight` equal current state.

---

_Reviewed: 2026-10-12_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
