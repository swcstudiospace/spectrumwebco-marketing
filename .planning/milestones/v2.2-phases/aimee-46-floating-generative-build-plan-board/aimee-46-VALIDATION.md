---
phase: aimee-46-floating-generative-build-plan-board
slug: floating-generative-build-plan-board
status: validated
nyquist_compliant: false
created: "2026-10-15"
---

# Phase 46 — Nyquist validation

Coverage audit of plan `must_haves.truths` against existing behaviour tests. No tests were added or changed. Suites named by the plans: `lib/build-plan-board.test.ts`, `lib/board-layout.test.ts`, `lib/build-plan-board-ui.test.ts`. `components/draft/BuildPlanBoard.test.tsx` does not exist; UI behaviour lives in `lib/build-plan-board-ui.test.ts`.

## Plan 01 (`aimee-46-01-PLAN.md`)

| Must-have | Test | Result |
|-----------|------|--------|
| Unknown focus node id and a BANNED line each produce no board row | `lib/build-plan-board.test.ts` > `projectBoard` > "drops an unknown focus id and a banned line" (unknown id `missing-node` absent; a line containing "price" produces no row). "drops a secret-shaped beat" covers a secret-shaped draft line. | covered |
| A pinned id stays visible when the list compacts past 8 nodes, and a dismissed id stays hidden across the next focus until restored | `lib/build-plan-board.test.ts` > "keeps a pin and a dismissal across the next focus" (10 nodes, pin `n9` stays visible and ungrouped under focus `n0`; dismissed `n0` stays hidden while focused; empty dismissal list restores it). | covered |
| Each block keeps its catalogue or beat id with grounding mentioned, catalogue, or tentative, showing speaker and line id | `lib/build-plan-board.test.ts` > "grounds a block from a final line only" asserts tentative plus null line id for a non-final line, and mentioned plus speaker `visitor` and line id `L2` for a final line that contains the label. Beat ids are asserted in "keeps a saved note on the same beat when an earlier field arrives" and "shows saved notes before a plan is selected". | gap: no assertion that an unfocused catalogue block with no matching final line is grounding `catalogue` |
| Solver returns right by default, left, both with structure left and live right, and a rail or dock with a text status for narrow, presenting, and missing Ming, on stageLayout rects clear of the face band and call bar | `lib/board-layout.test.ts` > "defaults to Ming's right column"; "uses the left column or both columns from one plan"; "docks with a text status when the stage is narrow, shared, or Ming is missing" (`narrow`, `shared-content`, `stage-docked`). Returned rects equal `stageLayout` columns or a dock checked with `rectClearsCallBar` and the caption edge. | covered |
| Only final transcript lines move the board, and no microphone, dependency, Convex table, or PAL script change is introduced | Final-line-only grounding is the test above. | gap: no behaviour test that this phase adds no microphone, dependency, Convex table, or PAL script change |

## Plan 02 (`aimee-46-02-PLAN.md`)

| Must-have | Test | Result |
|-----------|------|--------|
| On join the board is visible and listening on Ming's right, switchable to right, left, both, or hidden, and hiding changes nothing about mute, camera, leave, or layout mode | `lib/build-plan-board-ui.test.ts` > "starts on the right with the catalogue plan and no call controls"; "listens without inventing a plan when none is selected"; "names the two both-mode panels distinctly and keeps the single name". Left and hidden placement: `lib/board-layout.test.ts` > "uses the left column…" and "hides without a rect and snaps when motion is reduced". | gap: no test that hiding the board leaves mute, camera, leave, and layout mode unchanged. The join markup test only asserts the board string does not contain "Mute" or "Leave" |
| The board floats on the joined stage using glass tokens and PanelShell with inline styles, states shown in text not colour alone, and Escape collapses it only when focus is inside the board | Text states: "listens without inventing a plan…" (`Listening for the build plan`); "docks with a text status…" (`stage-docked`, narrow aria-label); "keeps the visible plan and says so when generation fails" (`Showing the last plan.`). Escape: "collapses on Escape only when focus is inside the board" (`boardKeyAction`). | gap: no test that styles come from glass tokens and PanelShell with inline styles |
| The 900ms debounced POST to `/api/meetings/genui` and the 5s server interval stay; the last accepted scene stays with a non-blocking Updating status while a refine is in flight; a failed or unsafe refine leaves that scene | Failed refine keeps the visible plan: `lib/build-plan-board-ui.test.ts` > "keeps the visible plan and says so when generation fails". | gap: no test for the 900ms debounce, the POST to `/api/meetings/genui`, the 5s server interval, or a non-blocking Updating status during an in-flight refine |
| A cross-plan genui reply is rejected through `acceptGenuiScene` and the board uses that result and nothing from another meeting | `lib/build-plan-board-ui.test.ts` > "keeps the last plan when a reply names a different plan" (`acceptGenuiScene("video-intake", "member-dashboard")` is false; the same plan and a null id are accepted). | covered |
| Side, hide, pins, and dismissals are per-viewer component state for the joined session only, never written to Convex | Pin and dismiss controls render: "keeps pin and dismiss on steps that were grouped past the cap". | gap: no test that side, hide, pins, or dismissals stay in component state and are never written to Convex |
| No new dependency, Convex table, PAL script edit, or second microphone | none | gap: no behaviour test |

## Gaps

1. Catalogue grounding (`mentioned` \| `catalogue` \| `tentative`) — `catalogue` is untested (`lib/build-plan-board.test.ts`).
2. No microphone, dependency, Convex table, or PAL script change (plan 01).
3. Hiding the board leaves mute, camera, leave, and layout mode untouched (plan 02).
4. Glass tokens and PanelShell with inline styles (plan 02).
5. 900ms debounce, POST `/api/meetings/genui`, 5s server interval, and non-blocking Updating status (plan 02).
6. Side, hide, pins, and dismissals never written to Convex (plan 02).
7. No new dependency, Convex table, PAL script edit, or second microphone (plan 02).

`nyquist_compliant` is false because those must-haves have no behaviour test.
