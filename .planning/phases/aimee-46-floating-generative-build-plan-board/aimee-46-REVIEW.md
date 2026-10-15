---
phase: aimee-46-floating-generative-build-plan-board
reviewed: 2026-10-15T00:00:00Z
depth: deep
files_reviewed: 7
files_reviewed_list:
  - components/draft/BuildPlanBoard.tsx
  - components/draft/MingRoom.tsx
  - lib/build-plan-board.ts
  - lib/build-plan-board.test.ts
  - lib/board-layout.ts
  - lib/board-layout.test.ts
  - lib/build-plan-board-ui.test.ts
findings:
  critical: 0
  warning: 1
  info: 4
  total: 5
status: issues_found
---

# Phase 46: Code Review Report

**Reviewed:** 2026-10-15
**Depth:** deep
**Files Reviewed:** 7
**Status:** issues_found

## Summary

Reviewed the floating generative build-plan board (commit `084577d`) against phase decisions D-01 through D-13. The security and regression surface is clean: board rows render catalogue/beat text only as React string children (the UI test proves `<b>` escapes to `&lt;b&gt;`), unknown focus ids are pruned, `BANNED` (price/date/effort, `i`-flag only so `.test` is stateless) and a secret-shaped filter drop unsafe rows, there are no media-capture APIs / canvas reads / navigation targets in the board modules, no `package.json` or `convex/` changes in the commit (no new dependency, no Convex write), and the MingRoom diff only adds board composition — mute, camera, leave, captions, `attachTrack`, and the face band are untouched, with board zones placed on `stageLayout` rects and covered by `rectClearsCallBar` assertions. One warning (a latched change notice) and four info items below; no blocker.

## Warnings

### WR-01: "Plan emphasis updated" notice latches permanently after the first focus change

**File:** `components/draft/MingRoom.tsx:1268-1281`
**Issue:** `emphasisChanged` is set to `true` when `focusKey` changes but is never reset to `false` anywhere in the file (only `setEmphasisChanged(true)` exists). From the first focus/beat change on, `changed: emphasisChanged` stays `true` for the rest of the call, so the board permanently shows the "Plan emphasis updated." notice even when nothing has recently changed. D-04 describes the change notice as a status string for when focus or beats change; a permanently latched notice misreports steady state as freshly changed.
**Fix:** Reset the flag once consumed, e.g. clear it when the scene that caused it has rendered, or derive `changed` from a comparison against the last-rendered focus key inside `useFloatingBoard` instead of a one-way latch:
```tsx
if (seenFocus !== focusKey) {
  setSeenFocus(focusKey);
  setEmphasisChanged(true);
}
// ...after the board has rendered the new focus, e.g. in an effect:
useEffect(() => { setEmphasisChanged(false); }, [floatingBoard]);
```

## Info

### IN-01: Dead `ended` ternary in `useFloatingBoard` misdocuments the freeze contract

**File:** `components/draft/BuildPlanBoard.tsx:236-237`
**Issue:** `scene: input.ended ? input.scene : input.scene` (and the same for `lines`) — both branches are identical, so the hook does no freezing itself; the post-leave freeze works only because the caller stops feeding new values. A reader (and D-08) will assume the hook implements the freeze. Either implement it or delete the ternary.
**Fix:**
```tsx
const projection = projectBoard({
  scene: input.scene,
  lines: input.lines,
  ...
```

### IN-02: Duplicate accessible name for the two board regions in "both" mode

**File:** `components/draft/BuildPlanBoard.tsx:256`
**Issue:** In `both` mode two `PanelShell` regions render (`build-plan-structure`, `build-plan-live`) but both carry `ariaLabel="Build plan"`. Screen-reader users hear two identically named regions and cannot tell structure from live. IDs are unique; only the accessible name collides.
**Fix:** Differentiate by lane, e.g. `ariaLabel={lane === "structure" ? "Build plan structure" : lane === "live" ? "Build plan live" : "Build plan"}`.

### IN-03: Hiding the board drops keyboard focus to the document body

**File:** `components/draft/BuildPlanBoard.tsx:100-108,267`
**Issue:** `onHide` (`setShown(false)`) unmounts the focused subtree — whether invoked from the "Hide build plan" button or the Escape handler — without moving focus to the resulting "Show build plan" control. Keyboard users lose their place (focus falls to `<body>`). Hiding correctly leaves mute/camera/leave untouched; only focus management is missing.
**Fix:** After hiding, move focus to the show control, e.g. give it a ref and call `showRef.current?.focus()` in `onHide`/Escape, or render the show button before unmounting the body so focus can transfer.

### IN-04: Superseded genui response is classified as a recoverable error

**File:** `components/draft/MingRoom.tsx:1155-1158`
**Issue:** In the genui `.then`, the `mine !== sceneReq.current` (stale/superseded response) and `!controller.joined(call)` cases share the `setGenuiNotice("error")` branch with genuine failures, flashing "Showing the last plan." when nothing failed — a newer request is already in flight and will resolve on its own. The abort path is correctly guarded; only the stale-response attribution is wrong. Narrow window (cleanup usually aborts first), transient, and invisible after leave (`ended` takes precedence), hence info.
**Fix:** Only mark error for real failures:
```tsx
if (!controller.joined(call) || mine !== sceneReq.current) return; // superseded or left; a newer run owns the notice
if (!next || !Array.isArray(next.slides) || next.slides.length === 0 || !acceptGenuiScene(activePlanId, next.planId)) {
  setGenuiNotice("error");
  return;
}
```

## Verified clean (no finding)

- **Injection:** no `dangerouslySetInnerHTML`/`innerHTML`/href/`window.open`/router use in board modules; all row text is React-escaped string children; no URL is ever a navigation target. Model output can only name ids (`focusNodes` pruned against `knownNodes`, unknown pattern ignored).
- **Disclosure:** only final transcript lines affect grounding (`mention` skips non-final); rendered strings are catalogue/beat/checklist text plus fixed chrome (`CHANGE_TEXT`, status lines); `BANNED` + `SECRET` filters drop price/date/effort and secret-shaped rows; speaker label (`Ming`/`You`) is the D-05 intended grounding control.
- **Camera uplink:** no `getUserMedia`/`getDisplayMedia`/`attachTrack`/canvas/publish calls in board code; the board renders absolutely-positioned DOM zones and is never drawn into the Daily track.
- **Regressions:** diff adds board composition only — `attachTrack`, caption/call-bar rects, mute/camera/leave handlers, and `FACE_BAND` logic are unmodified; board columns use `layout.columns` rects and the dock avoids the call bar and face-safe line (asserted by `rectClearsCallBar` tests); hide/side state is per-viewer `useState`, never written to Convex.
- **Scope:** `package.json` and `convex/` are untouched by the commit — no new dependency, no Convex table or write.

---

_Reviewed: 2026-10-15_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: deep_
