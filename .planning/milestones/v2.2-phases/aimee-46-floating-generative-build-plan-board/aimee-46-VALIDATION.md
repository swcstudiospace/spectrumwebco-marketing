---
phase: aimee-46-floating-generative-build-plan-board
slug: floating-generative-build-plan-board
status: validated
nyquist_compliant: false
wave_0_complete: true
created: "2026-10-15"
refresh_status: current_tree_reassessed_partial
refresh_task: Validate46 Nyquist refresh
refresh_correlation: validate46-2026-11-26
---

# Phase 46 — Nyquist validation

Coverage audit of plans 01–04 `must_haves.truths` (BOARD-01..BOARD-04, `.planning/milestones/v2.2-REQUIREMENTS.md` lines 78–85; all four marked `[x] Complete` at lines 408–411) against behavior tests on the **current tree** (HEAD `220ce92`). There is no BOARD-05. This refresh supersedes the stale 2026-10-15 audit: plan 03 closed the catalogue-grounding and frozen-ended gaps, and plan 04 added harness interaction proof plus the server throttle boundary. `nyquist_compliant` stays `false`: see "Remaining non-automated clauses" — several rows rest on source-only backstops or parent-reported harness runs not re-executed here, and human visual acceptance is still outstanding (`verification.status` = `human_needed`).

Fresh current-tree evidence (this refresh):
- `npx vitest run lib/build-plan-board.test.ts lib/board-layout.test.ts lib/build-plan-board-ui.test.ts lib/call-scene.test.ts lib/room-events.test.ts lib/ming-build-plan-scene.test.ts app/api/meetings/genui/route.test.ts` → **7 files, 141/141 passed** (12.61 s). Historical count was 133; the +8 are the new plan 03/04 assertions (catalogue grounding, throttle boundary, harness-linked scene tests). Per-file: build-plan-board 9, board-layout 6, build-plan-board-ui 11, call-scene 15, room-events 37, ming-build-plan-scene 15, genui route 48.
- Re-run greps: `glass`/`PanelShell` imports present in `components/draft/BuildPlanBoard.tsx:4-5`; `MingRoom.tsx:1224` carries the 900 ms debounce; no `useMutation`/`useConvex` in board files and no `getUserMedia`/`fetch` in `BuildPlanBoard.tsx`/`build-plan-board.ts` (exit 1, no hits).
- `components/draft/BuildPlanBoard.test.tsx` (named in plan 02) still does not exist; UI behavior lives in `lib/build-plan-board-ui.test.ts` (11 tests). `qa-harness/dist/bundle.js` is present and tracked, so the QA_BOARD_* harness is runnable; harness rows below cite plan-04 parent-reported runs, **not re-executed in this refresh**.

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 5.1.1, `node` project (`lib/**/*.test.ts`, `app/**/*.test.ts`); no component-test environment, so UI behavior is tested through `lib/build-plan-board-ui.test.ts` helpers plus the phase-28 browser harness |
| **Config file** | `vitest.config.mts` |
| **Quick run command** | `npx vitest run lib/build-plan-board.test.ts lib/board-layout.test.ts lib/build-plan-board-ui.test.ts` |
| **Full phase command** | the 7-file command above (141 tests) |
| **Browser proof** | `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/`: `node build.mjs`, then `QA_BOARD_ENDED=1`, `QA_BOARD_INTERACTIONS=1`, `QA_BOARD_LAYOUT=1 node run.mjs` (bundle present; runs parent-reported in 03/04 summaries, not re-run here) |

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|----------|-----------|-------------------|-------------|--------|
| 46-01-01 | 01 | 1 | BOARD-02, BOARD-04 | Unknown focus id and a `BANNED` line each produce no board row; a secret-shaped beat produces no row | unit | `lib/build-plan-board.test.ts` > `projectBoard`: "drops an unknown focus id and a banned line" (`:35`), "drops a secret-shaped beat" (`:47`) | ✅ | ✅ green |
| 46-01-01 | 01 | 1 | BOARD-03 | A pinned id stays visible past the 8-node compaction and a dismissed id stays hidden across the next focus until restored | unit | `lib/build-plan-board.test.ts` > "keeps a pin and a dismissal across the next focus" (`:54`, 10 nodes, pin `n9` ungrouped, dismissed `n0` hidden while focused, restored on empty dismissal) | ✅ | ✅ green |
| 46-01-01 | 01 | 1 | BOARD-02 | Blocks keep catalogue/beat id with grounding `mentioned` (final line contains label, case-insensitive trimmed) / `catalogue` / `tentative`, showing speaker and line id | unit | `lib/build-plan-board.test.ts` > "grounds a block from a final line only" (`:80`): tentative + null line id for non-final, mentioned + speaker `visitor` + line id `L2` for final; **plan 03 addition at `:83-86` asserts an unfocused catalogue block gets `grounding: "catalogue"`, `speaker: null`, `lineId: null`** (closes prior gap 1) | ✅ | ✅ green |
| 46-01-02 | 01 | 1 | BOARD-01, BOARD-03 | Solver returns right by default, left, both (structure left, live right), and rail/dock with text status for narrow, presenting, missing Ming, on `stageLayout` rects clear of face band and call bar | unit | `lib/board-layout.test.ts` > "defaults to Ming's right column" (`:10`); "uses the left column or both columns from one plan" (`:21`); "docks with a text status when the stage is narrow, shared, or Ming is missing" (`:36`); "hides without a rect and snaps when motion is reduced" (`:93`) | ✅ | ✅ green |
| 46-01-01 | 01 | 1 | BOARD-02 | Only final transcript lines move the board; no microphone, dependency, Convex table, or PAL script change | unit + static | "grounds a block from a final line only" (above). Absence: grep re-run this refresh — no `getUserMedia`/`fetch`/Convex in `lib/build-plan-board.ts` / `lib/board-layout.ts`; `aimee-46-REVIEW.md` and `aimee-46-SECURITY.md` confirm `package.json`/`convex/` untouched | ✅ | ✅ green (behavior re-run; absence is source-only backstop) |
| 46-02-01 | 02 | 2 | BOARD-01 | On join the board is visible and listening on Ming's right, switchable to right/left/both/hidden; hiding changes nothing about mute, camera, leave, or layout mode | unit + browser | `lib/build-plan-board-ui.test.ts` > "starts on the right with the catalogue plan and no call controls" (`:57`); "listens without inventing a plan when none is selected" (`:66`); "names the two both-mode panels distinctly…" (`:139`). Full isolation (call state JSON unchanged across hide, `run.mjs:1961-1970`) is harness QA_BOARD_INTERACTIONS, parent-reported in plan-04 summary, not re-run | ✅ | ✅ green (vitest re-run; hide-isolation rests on harness) |
| 46-02-01 | 02 | 2 | BOARD-01, BOARD-03 | Board floats with glass tokens and PanelShell with inline styles; states shown in text not colour alone; Escape collapses only when focus is inside the board | unit + static | Text states: "listens without inventing a plan…" (`Listening for the build plan`), "docks with a text status…", "keeps the visible plan and says so when generation fails" (`Showing the last plan.`). Escape: "collapses on Escape only when focus is inside the board" (`:95`). Styling source: `BuildPlanBoard.tsx:4-5` imports `PanelShell` + `GLASS_TEXT`/`glassControl`/`glassNested`; inline `CSSProperties` throughout (grep re-run) | ✅ | ✅ green (behavior re-run; token source is source-only backstop) |
| 46-02-02 | 02 | 2 | BOARD-04 | 900 ms debounced POST to `/api/meetings/genui`, 5 s server interval, last accepted scene stays with non-blocking Updating status during a refine, failed/unsafe refine leaves that scene | unit + browser | Failed refine keeps scene: `lib/build-plan-board-ui.test.ts` > "keeps the visible plan and says so when generation fails" (`:117`). 5 s interval: `app/api/meetings/genui/route.test.ts` > "throttles at 4999 ms and refines at exactly 5000 ms" (`:175`). 900 ms/Updating: `MingRoom.tsx:1224` (`}, 900)`) + harness QA_BOARD_INTERACTIONS debounce probes (plan-04 parent-reported, not re-run). Prior gaps 5/3 partially closed; timing proof is harness-only | ✅ | ✅ green (vitest re-run; debounce timing is harness-only) |
| 46-02-02 | 02 | 2 | BOARD-04 | A cross-plan genui reply is rejected through `acceptGenuiScene`; nothing from another meeting renders | unit | `lib/build-plan-board-ui.test.ts` > "keeps the last plan when a reply names a different plan" (`:123`); `lib/call-scene.test.ts` > `acceptGenuiScene` (`:152-156`: cross-plan false, same-plan and null true) | ✅ | ✅ green |
| 46-02-01 | 02 | 2 | BOARD-01, BOARD-03 | Side, hide, pins, and dismissals are per-viewer component state for the joined session only, never written to Convex | unit + static | Pin/dismiss controls render: "keeps pin and dismiss on steps that were grouped past the cap" (`:82`). Non-write: grep re-run — no `useMutation`/`useConvex` in board files; `BuildPlanBoard.tsx:280-281` holds them in `useState` (SECURITY T-46-03). Source-only backstop | ✅ | ✅ green (behavior re-run; non-write is source-only) |
| 46-02-01/02 | 02 | 2 | BOARD-04 | No new dependency, Convex table, PAL script edit, or second microphone | static (absence) | No behavior test possible for an absence. Greps re-run this refresh (no mic/fetch/Convex in board modules); REVIEW "Scope" and SECURITY T-46-09 confirm no `package.json`/`convex/`/`scripts/tavus-pal.mjs` change | ✅ | ✅ green (source-only backstop, re-run) |
| 46-03-01 | 03 | 1 | BOARD-04 | After leaving joined, the last accepted displayed board and its ended text stay visible and frozen, including after teardown and late replies | browser | QA_BOARD_ENDED=1 harness (real MingRoom, fake Daily): plan-03 parent-reported exit 0, JSON errors 0. `BuildPlanBoard.tsx` `EndedBoard`, `MingRoom.tsx` teardown reset — code-verified in VERIFICATION truths 7. Not re-executed in this refresh | ✅ | ✅ green (harness-only, not re-run here) |
| 46-03-01 | 03 | 1 | BOARD-01, BOARD-04 | Pre-join and cancelled-before-join never show a prior board; a fresh session starts with fresh viewer state and never receives another session's scene | browser | Same QA_BOARD_ENDED harness session-isolation probes (plan-03 parent-reported). Not re-executed in this refresh | ✅ | ✅ green (harness-only, not re-run here) |
| 46-03-02 | 03 | 1 | BOARD-02 | An unmentioned, unfocused catalogue block is explicitly labelled `catalogue` | unit | `lib/build-plan-board.test.ts:83-86` (see 46-01-01 row 3) | ✅ | ✅ green |
| 46-04-01 | 04 | 2 | BOARD-01, BOARD-03 | Hide, side, pin, dismiss, restore, and keyboard focus work in an actual joined room without changing call controls or layout | browser | QA_BOARD_INTERACTIONS=1 (fake-Daily room, pointer + keyboard, call-state equality, focus checks): plan-04 parent-reported exit 0. Not re-executed in this refresh | ✅ | ✅ green (harness-only, not re-run here) |
| 46-04-02 | 04 | 2 | BOARD-01, BOARD-03 | Narrow, shared, and missing-Ming fallbacks are labelled, operable, clear of captions and call controls, including reduced motion | unit + browser | Solver fallback: `lib/board-layout.test.ts:36` + UI "docks with a text status…" (`:72`). Browser: QA_BOARD_LAYOUT=1, 8 layout cases (1440x900, 390x844, share/chapter/missing-Ming, hit tests, screenshots) — plan-04 parent-reported exit 0, not re-run here | ✅ | ✅ green (vitest re-run; geometry is harness-only) |
| 46-04-01 | 04 | 2 | BOARD-04 | Failed, unsafe, mismatched, and stale replies preserve the last accepted scene and viewer edits; Updating and debounce/cancellation correct | unit + browser | Vitest: "keeps the visible plan…" (`:117`), "keeps the last plan…" (`:123`). Browser: harness delivers HTTP failure, cross-plan, out-of-order, and same-plan unsafe replies against scene A with edits preserved — plan-04 parent-reported, not re-run here | ✅ | ✅ green (vitest re-run; async matrix is harness-only) |
| 46-04-01 | 04 | 2 | BOARD-02, BOARD-04 | A same-plan response with unsafe or non-authoritative `sceneModel` content is rejected before replacing the last accepted scene | browser | Harness banned-text/unknown-id/altered-sceneModel probes (forbidden text never renders, error notice on rejected current replies) — plan-04 parent-reported, not re-run here. Server-side unsafe staging is vitest: route.test "never caches or replays an unsafe model scene" | ✅ | ✅ green (harness-only, not re-run here) |
| 46-04-02 | 04 | 2 | BOARD-01..BOARD-04 | Offline evidence and pending human/live acceptance are explicitly distinguished; no phase-34 or live gate is closed | doc | This document: human visual/usability acceptance stays `human_needed`; live Tavus/real-device acceptance stays with phases 40/41; phase-34 security/runtime holds unchanged. No vitest change | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Row accounting (19 rows): 11 vitest-re-run green, 6 harness-only (parent-reported, bundle present but not re-executed in this refresh), 2 absence/static backstops (re-run greps). Prior gap 1 (catalogue grounding) is closed by a vitest assertion. Prior gaps 2–7 are reduced: hide isolation, throttle, and glass-source now have vitest/harness/grep evidence respectively; what remains non-vitest is listed below, which is why `nyquist_compliant` remains `false`.

## Remaining non-automated clauses (why `nyquist_compliant: false`)

1. **09/02 absence claims** (no dependency, Convex table, PAL edit, second microphone; side/hide/pins never written to Convex; glass tokens/PanelShell/inline styles): absence/style claims cannot be behavioral tests; they rest on re-run greps + REVIEW/SECURITY. Listed as manual/static, not as vitest gaps.
2. **900 ms debounce, non-blocking Updating status, and the full async reply matrix** (failed/unsafe/mismatched/stale/out-of-order; ended-state freeze; session isolation): covered only by QA_BOARD_* harness probes, parent-reported in 03/04 summaries. The harness bundle exists at HEAD, but no browser run was made in this refresh, so these rows are not freshly green.
3. **Visual usability** (board legible, video/captions/call controls usable in left/right/both/hide, shared, chapter, missing-Ming, keyboard, reduced motion at 1440x900 and 390x844): a human judgement; `verification.status` remains `human_needed`. Live Tavus/provider and real-device acceptance stay with phases 40/41.

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Board legibility and float over real video at 1440x900 and 390x844: left, right, both, hide, shared slide, chapter, missing Ming, keyboard focus, reduced motion | BOARD-01, BOARD-03 | Geometry and screenshots do not establish visual quality or usability | Phase-28 harness `QA_BOARD_LAYOUT=1` + `QA_BOARD_INTERACTIONS=1` runs, then inspect saved screenshots and interact with the local fake room; record observer, viewport, and observations in `aimee-46-VERIFICATION.md` human_verification |
| Live Tavus call with the board on screen | BOARD-01..BOARD-04 | No provider call is authorized in this phase; harness uses fake Daily/Convex only | Phase 40/41 live session. Not closed by this validation |
| Glass tint legibility over busy frames (iOS Safari / Android Chrome) | BOARD-03 | Device rendering, per DEV-04/DEV-05 | Phase 41 device checks |

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or harness equivalent (every plan 01–04 task carries an `<automated>` verify)
- [x] Current-tree vitest gate re-run this refresh: 141/141 green (7 files)
- [x] Prior gap 1 (catalogue grounding) closed by a real vitest assertion
- [x] Remaining non-automated clauses enumerated above; nothing re-pinned to a different ID
- [ ] `nyquist_compliant: true` — **not set**: harness timing/reply-matrix rows and visual acceptance are not freshly executed / human-needed

**Approval:** not a current Nyquist pass. Fresh reassessment over HEAD `220ce92`; historical 2026-10-15 sign-off superseded. VERIFICATION.md untouched by this refresh.
