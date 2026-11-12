---
phase: aimee-46-floating-generative-build-plan-board
plan: aimee-46-03
type: execute
wave: 1
depends_on: [aimee-46-02]
gap_closure: true
files_modified:
  - components/draft/MingRoom.tsx
  - components/draft/BuildPlanBoard.tsx
  - lib/build-plan-board.test.ts
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/entry.tsx
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md
autonomous: true
requirements: [BOARD-02, BOARD-04]
estimate:
  tokens: 30000
  raw_tokens: 30000
  tasks: 2
  confidence: low
must_haves:
  truths:
    - After a joined call leaves joined, the last accepted displayed board and its ended text remain visible and frozen, including after session teardown and late replies, per D-08 and D-11.
    - Pre-join and cancelled-before-join states never show a prior board; a fresh joined session starts with fresh viewer state and never receives another session's scene, per D-06 and D-10.
    - An unmentioned, unfocused catalogue block is explicitly labelled catalogue, per D-05.
  artifacts:
    - path: components/draft/MingRoom.tsx
      provides: Session-scoped last accepted board snapshot and reachable post-session rendering.
    - path: components/draft/BuildPlanBoard.tsx
      provides: Accessible ended notice and frozen projection rendering.
    - path: .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs
      provides: Real-room lifecycle regression driven through the existing fake Daily boundary.
  key_links:
    - The transition out of joined captures the board actually displayed before the session is cleared; closing invalidates in-flight requests without erasing that snapshot.
    - The non-session room branch renders the frozen board without retaining live media or bypassing RoomSession teardown.
---

<objective>
Repair the failed D-08/D-11 ended-state truth through the actual MingRoom lifecycle, and add the missing D-05 catalogue-grounding assertion. This closes the concrete failed gap in aimee-46-VERIFICATION.md; it does not claim the separately unverified interaction or visual evidence.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/phases/aimee-46-floating-generative-build-plan-board/aimee-46-CONTEXT.md
@.planning/phases/aimee-46-floating-generative-build-plan-board/aimee-46-VERIFICATION.md
@components/draft/MingRoom.tsx
@components/draft/BuildPlanBoard.tsx
@lib/room-session.ts
@lib/build-plan-board.test.ts
@.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md
</context>

<tasks>
<task type="auto" tdd="true">
  <name>Task 1: Preserve and display the last accepted board after a real room close</name>
  <files>components/draft/MingRoom.tsx, components/draft/BuildPlanBoard.tsx, .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs, .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/entry.tsx, .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md</files>
  <behavior>Using the actual MingRoom and the phase-28 fake Daily/Convex harness: join with a catalogue plan, accept a distinctive same-plan scene, close the room, finish fake teardown, and assert the same rendered board and textual ended status remain. Resolve a previously held response and change card/focus inputs after close; assert neither changes the frozen board and no subsequent genui request is made. Before any successful join and after cancelled joining, no ended board appears. Join a fresh session and assert no previous snapshot, pins, dismissals or in-flight response leaks into it. Exercise close both with and without an accepted remote scene, preserving the actually displayed catalogue fallback.</behavior>
  <precondition>The parent supplies a production build of the current integrated source tree, including `.next/server/app/about.html` and matching `.next/static`; regenerate the harness shell with `node .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/shell.mjs` before any browser run. If freshness cannot be established, report the missing prerequisite and do not claim layout evidence.</precondition>
  <action>First add a focused QA_BOARD_ENDED=1 case to the existing run.mjs using its real-component runner and existing stubs; fail closed on unexpected network access and never connect to a provider. Per D-08 and D-11, correct both independent causes: the board's !joined return hides STATUS.ended, and MingRoom clears remote on closing and removes the entire stage when session becomes null. Capture the last displayed board inputs/projection from the same joined session before teardown, including accepted focus, transcript grounding, beats, checklist and viewer choices; render an accessible frozen board with an explicit ended notice in the non-session room UI after teardown. Freeze content against later props/events/responses; stop the existing 900 ms request effect and invalidate/abort pending work without holding Daily tracks, resurrecting a call, changing close/rejoin focus, or blocking teardown. Never treat an opening/joining cancellation as a completed joined call. Clear the snapshot and per-viewer choices on a genuinely new session or token owner. Preserve guarded catalogue text, one-plan isolation, no external writes, and D-01 through D-07, D-09, D-10, D-12 and D-13. Update the harness README with the new focused invocation and its offline evidence limits; no new dependency or PAL edit.</action>
  <verify><automated>node .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/build.mjs &amp;&amp; QA_BOARD_ENDED=1 node .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs</automated></verify>
  <done>The actual room renders an ended frozen last board after teardown; late data cannot change it or restart generation; cancelled joining and a new session cannot expose an earlier scene. The focused regression exits zero.</done>
  <read_first>The harness entry.tsx installs its own genui `window.fetch` wrapper; extend that wrapper with a controlled offline response queue so the browser test actually controls held and late responses rather than being bypassed. Preserve the existing default behavior for other harness modes and block unexpected provider traffic.</read_first>
</task>
<task type="auto" tdd="true">
  <name>Task 2: Pin the unfocused catalogue grounding case</name>
  <files>lib/build-plan-board.test.ts</files>
  <behavior>A scene block with no final matching transcript and no model focus has grounding catalogue, speaker null and lineId null; a partial matching transcript does not change that result.</behavior>
  <action>Per D-05 and BOARD-02, extend projectBoard's existing grounding test with an explicit unfocused catalogue block, testing no lines and a matching partial line. Keep the existing final-line speaker and ID cases; do not change projection behavior merely to satisfy the test.</action>
  <verify><automated>npx vitest run lib/build-plan-board.test.ts</automated></verify>
  <done>The new assertions distinguish unfocused catalogue grounding from mentioned and tentative grounding.</done>
</task>
</tasks>

<threat_model>
## Trust Boundaries
| Boundary | Description |
|---|---|
| Async genui response → session-scoped displayed board | A late response or a different session must not mutate or disclose a frozen snapshot. |
| Viewer input → post-call rendering | Stored viewer controls must remain local; a new session starts clean. |
## STRIDE Threat Register
| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|---|---|---|---|---|---|
| T-46-11 | Information disclosure | Frozen board session ownership | high | mitigate | Task 1 scopes snapshots to joined session and clears on rejoin/token replacement; regression asserts isolation. |
| T-46-12 | Tampering | Late genui response | high | mitigate | Task 1 aborts and invalidates pending requests before frozen rendering and tests out-of-order completion. |
| T-46-SC | Tampering | Package installs | low | accept | No package install or dependency change is authorized. |
</threat_model>

<verification>
Run the two focused commands above on the final integrated tree. The harness needs its existing generated production shell and dependencies as documented in its README; if unavailable, report the exact prerequisite rather than claiming a pass. Parent owns execution of checks. A fake room is not a real Tavus or device sign-off.
</verification>
<success_criteria>All task behaviors pass against the joined-to-closed real component path; no pre-join ended board, post-close mutation, stale session content, or new provider action occurs.</success_criteria>
<output>Create `.planning/phases/aimee-46-floating-generative-build-plan-board/aimee-46-03-SUMMARY.md` when executed; report actual commands and evidence, without changing phase 34 or live/security holds.</output>
