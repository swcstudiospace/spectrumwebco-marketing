---
phase: aimee-46-floating-generative-build-plan-board
reviewed: 2026-10-15T00:00:00Z
depth: deep
files_reviewed: 7
files_reviewed_list:
  - components/draft/BuildPlanBoard.tsx
  - components/draft/MingRoom.tsx
  - lib/build-plan-board.ts
  - lib/build-plan-board-ui.test.ts
  - lib/board-layout.ts
  - lib/board-layout.test.ts
  - lib/build-plan-board.test.ts
findings:
  critical: 0
  warning: 0
  info: 0
  total: 0
status: clean
---

# Phase 46: Code Review Report

**Reviewed:** 2026-10-15
**Depth:** deep
**Files Reviewed:** 7
**Status:** clean

## Summary

Disposition-only re-review at HEAD `8121cfa` of the five findings recorded against the older tree in this same report. All five are fixed in the current source, verified by re-reading the exact cited spots (not by trusting the fix descriptions). The board modules were additionally scanned for regressions the fixes could have introduced (focus loop, notice never showing, aria regression); none found. No source files were modified and no tests were run. All reviewed files meet quality standards. No issues found.

## Disposition of prior findings (all fixed)

- **WR-01 (FIXED) — "Plan emphasis updated" notice latched permanently:** `components/draft/MingRoom.tsx:1292-1296` now resets the latch — `useEffect(() => { if (!emphasisChanged) return; const timer = setTimeout(() => setEmphasisChanged(false), 4000); return () => clearTimeout(timer); }, [focusKey, emphasisChanged])`. The notice shows for 4s after the last focus/beat change, the cleanup restarts the window on rapid successive changes, and the early return when `!emphasisChanged` means the reset cannot loop.
- **IN-01 (FIXED) — Dead `ended ? scene : scene` ternary:** gone. `components/draft/BuildPlanBoard.tsx:358-360` now passes `scene: input.scene, lines: input.lines` directly into `projectBoard`, so there is no longer a ternary misdocumenting the freeze contract.
- **IN-02 (FIXED) — Duplicate accessible name for the two board regions:** `components/draft/BuildPlanBoard.tsx:383` now passes `ariaLabel={lane === "structure" ? "Build plan structure" : lane === "live" ? "Build plan live" : "Build plan"}`. `PanelShell` (`components/draft/OrbitPanels.tsx:135`) derives its accessible name as `ariaLabel ?? label`, so the structure and live regions in `both` mode now announce distinct names. No aria regression: the visible heading still reads from `label`, matching the established `PanelShell` pattern.
- **IN-03 (FIXED) — Hiding the board dropped keyboard focus to `<body>`:** `components/draft/BuildPlanBoard.tsx:338-342` now moves focus on the shown→hidden transition (`showRef.current?.focus()`, guarded by `prevShownRef` so it fires once per hide, covering both the Hide button and the Escape handler). No focus loop: the restore branch requires a detached button plus `active: "body"` (`shouldRestoreBoardFocus`, per `lib/build-plan-board-ui.test.ts:110-113`), and after hide the focused show control is connected and active, so showing the board again does not steal focus back.
- **IN-04 (FIXED) — Superseded genui response classified as error:** `components/draft/MingRoom.tsx:1171` now returns early (`if (!controller.joined(call) || mine !== sceneReq.current) return;`) before the `setGenuiNotice("error")` branch at line 1173, so a stale/superseded response no longer flashes "Showing the last plan." No notice-never-showing regression: genuine failures (empty/invalid scene or plan mismatch at line 1172, non-abort fetch rejection at line 1180) still set the error notice, and success still resets to idle at line 1177.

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
