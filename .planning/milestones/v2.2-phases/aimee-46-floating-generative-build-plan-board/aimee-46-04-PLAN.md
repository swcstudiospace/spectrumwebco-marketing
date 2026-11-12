---
phase: aimee-46-floating-generative-build-plan-board
plan: aimee-46-04
type: execute
wave: 2
depends_on: [aimee-46-03]
gap_closure: true
files_modified:
  - components/draft/MingRoom.tsx
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/entry.tsx
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/daily-js.ts
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md
  - app/api/meetings/genui/route.test.ts
autonomous: true
requirements: [BOARD-01, BOARD-02, BOARD-03, BOARD-04]
estimate:
  tokens: 32000
  raw_tokens: 32000
  tasks: 2
  confidence: low
must_haves:
  truths:
    - Board hide, side controls, pin, dismiss, restore and keyboard focus work in an actual joined room without changing call controls or layout, per D-06, D-09 and D-12.
    - Narrow, shared and missing-Ming fallbacks are labelled, operable and clear of captions and call controls, including reduced motion, per D-01 and D-07.
    - Failed, unsafe, mismatched and stale replies preserve the last accepted scene and viewer edits, with updating and debounce/cancellation correct, per D-08 through D-10.
    - A same-plan response containing unsafe or non-authoritative sceneModel content is rejected before replacing the last accepted scene, per D-03 and D-08.
    - Offline evidence and pending human or live acceptance are explicitly distinguished; no phase 34 or live gate is closed.
  artifacts:
    - path: .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs
      provides: Hermetic joined-room behavioral and layout assertions.
    - path: app/api/meetings/genui/route.test.ts
      provides: Exact server 5-second throttle boundary regression.
  key_links:
    - Fake Daily app-messages and intercepted fetch responses exercise the real MingRoom event and generation paths, not a helper or static markup.
    - Harness hit tests, keyboard actions and screenshots exercise the rendered stage rather than just stageLayout solver outputs.
---

<objective>
Close the four behavior-unverified items in the current phase-46 verification through repeatable offline room interactions and a separately recorded human visual assessment. Preserve the concrete repair from plan 03 and all locked decisions; existing helper tests alone do not count as interaction evidence.
</objective>
<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>
<context>
@.planning/phases/aimee-46-floating-generative-build-plan-board/aimee-46-CONTEXT.md
@.planning/phases/aimee-46-floating-generative-build-plan-board/aimee-46-VERIFICATION.md
@.planning/phases/aimee-46-floating-generative-build-plan-board/aimee-46-03-SUMMARY.md
@components/draft/MingRoom.tsx
@components/draft/BuildPlanBoard.tsx
@app/api/meetings/genui/route.test.ts
@.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md
</context>
<tasks>
<task type="auto" tdd="true">
  <name>Task 1: Exercise joined board interactions and asynchronous scene retention</name>
  <files>components/draft/MingRoom.tsx, .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs, .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/entry.tsx, .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/daily-js.ts, .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md</files>
  <behavior>From a genuinely joined fake-Daily room, assert right/listening default, hide and reopen with unchanged mute/camera/leave/layout state and expected focus; operate left, right and both by pointer and keyboard and assert one plan with structure left and live decisions/questions/emphasis right. Pin and dismiss distinct rows, trigger a new accepted focus, and restore the dismissed row; edits survive and a fresh viewer/session has none. After accepting scene A, deliver HTTP failure, cross-plan, out-of-order, and same-plan replies containing banned text, unknown ids or altered non-authoritative sceneModel text: A and viewer edits stay, forbidden text never renders, and an error notice appears for rejected current replies. Confirm a valid same-plan response can still update focus. Controlled clock tests no request at 899 ms, one at 900 ms after the last update, cancellation on newer update and leaving joined, and final transcript lines only.</behavior>
  <precondition>The parent supplies a production build of the current integrated source tree, including `.next/server/app/about.html` and matching `.next/static`. Run `node .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/shell.mjs` to regenerate shell.html from that build before the browser checks; if freshness cannot be established, report the prerequisite rather than claiming current layout evidence.</precondition>
  <action>First extend the phase-28 harness QA_BOARD_INTERACTIONS=1 with fake-Daily events and deterministic held/resolved/rejected genui responses. Coordinate with the existing `entry.tsx` fetch wrapper and the response queue from plan 03: it intercepts genui before network, so extend it rather than adding an unreachable browser route; track request count, aborts and timings, preserve default modes, and fail any unexpected non-loopback access. Test the actual MingRoom state and rendered board, not a helper predicate (D-06, D-09, D-12). Then repair MingRoom's response acceptance at its fetch-to-setRemote boundary: validate response shape and scene safety, reject malformed, unsafe, mismatched or non-authoritative same-plan sceneModel data before committing, and retain the complete last accepted scene with a recoverable error. Derive board catalogue text and beats only from the existing active plan and same-meeting card, never model-supplied prose; allow only validated focus ids and existing server response contract (D-03, D-04, D-08, D-10). Preserve cancellation, current plan/session stamps, valid response behavior and frozen end state from plan 03. If another defect beyond this authorized response-boundary repair is found, report its exact path to the parent rather than weakening assertions. Update README with offline limits; no dependency or provider call.</action>
  <verify><automated>node .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/build.mjs &amp;&amp; QA_BOARD_INTERACTIONS=1 node .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs</automated></verify>
  <done>Room-level regressions prove same-plan unsafe or fabricated content cannot replace scene A, valid focus updates work, viewer edits persist, and failures, cancellation, session isolation and timing satisfy the behavior above.</done>
</task>
<task type="auto" tdd="true">
  <name>Task 2: Prove fallback usability and exact server throttle boundary</name>
  <files>.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs, .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md, app/api/meetings/genui/route.test.ts</files>
  <precondition>The parent-provided production build is from the current integrated tree and its `.next/static` matches `.next/server/app/about.html`; regenerate shell.html with `node .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/shell.mjs` before collecting layout evidence. Missing or stale build artifacts block this evidence, not the other offline tests.</precondition>
  <behavior>At 1440x900 and 390x844, exercise narrow, active share and missing-Ming fallback with actual open/collapse, keyboard and pointer interactions; assert textual status, visible operable call controls/caption where applicable, no board overlap with their bounding boxes, correct hit targets and no horizontal overflow. Repeat with reduced motion and assert computed transition does not animate. Server fake-clock coverage proves a request before 5000 ms is throttled and a request exactly at 5000 ms can refine, using the existing mocked route dependencies.</behavior>
  <action>Extend run.mjs with focused QA_BOARD_LAYOUT=1 cases using production shell and fake tracks. Reuse start/stop sharing and add a missing-Ming toggle if the existing stub cannot trigger it; if needed, put that toggle in the Task 1-owned daily-js.ts. Check face-band safety in columns, actual caption/call-bar rectangles, elementFromPoint and keyboard focus with screenshots saved for inspection (D-01, D-07, D-11, D-12); a hidden caption during an open sheet must reappear and be usable after collapse, not be falsely asserted visible. Exercise both screen sharing and chapter presentation when the existing harness supports each. Extend the route suite with fake time at 4999 and 5000 ms without provider calls (D-08). Document how to inspect screenshots and what was or was not observed. Retain the browser/human inspection as a distinct acceptance item; headless geometry cannot establish human legibility or real-device/live video acceptance.</action>
  <verify>
    <automated>node .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/build.mjs &amp;&amp; QA_BOARD_LAYOUT=1 node .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs &amp;&amp; npx vitest run app/api/meetings/genui/route.test.ts</automated>
    <human-check>Inspect current screenshots and interact with the local fake room at desktop and narrow widths, including share, missing Ming, focus and reduced motion. Record observer, tree, viewport, actual observations and any failures. If no human assessment occurs, leave the four visual/usability items human-needed; do not label them verified from automation alone.</human-check>
  </verify>
  <done>The offline geometry and route tests pass; a human observation is recorded separately or truthfully remains outstanding. Live Tavus and real-device acceptance remain with phases 40 and 41.</done>
</task>
</tasks>
<threat_model>
## Trust Boundaries
| Boundary | Description |
|---|---|
| Remote scene → room DOM | Malformed, unsafe, out-of-order or cross-plan results must not change accepted board content. |
| Floating controls → call stage | Board interaction must not trigger, cover or intercept independent media and caption controls. |
| Offline harness → network | Test seams must never contact providers or spend the reserved allocation. |
## STRIDE Threat Register
| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|---|---|---|---|---|---|
| T-46-13 | Tampering | Genui event/reply ordering | high | mitigate | Task 1 exercises real request cancellation, validation and guarded rendered state with controlled responses. |
| T-46-14 | Denial of service | Board overlay and stage controls | medium | mitigate | Task 2 asserts geometry, pointer hits and keyboard access on all fallback modes. |
| T-46-15 | Information disclosure | Harness network boundary | high | mitigate | Task 1 intercepts genui and fails every unexpected non-loopback request, with fake Daily and Convex. |
| T-46-SC | Tampering | Package installs | low | accept | Existing harness and test dependencies only; no installation is authorized. |
</threat_model>
<verification>
Run focused harness cases and route test above after plan 03. Parent separately runs the existing requirement-linked seven-file Vitest command recorded in VERIFICATION.md, project lint and typecheck on the final tree. Do not reuse the 2026-10-15 browser or historical security report as current evidence. Record offline human inspection independently. Phase 34 formal review, security, runtime and phase 35 hold remain unchanged; provider/live/owner acceptance is not authorized here.
</verification>
<success_criteria>All named room-level interaction, fallback and async tests pass; human visual assessment is either evidenced or explicitly human-needed; unresolved defects are reported, not converted to a phase pass.</success_criteria>
<output>Create `.planning/phases/aimee-46-floating-generative-build-plan-board/aimee-46-04-SUMMARY.md` on execution with commands, results, screenshots and outstanding human/live holds.</output>

## Multi-source coverage audit
| Source | Item | Coverage | Status |
|---|---|---|---|
| GOAL | Joined-stage one-plan board, usable video/captions/controls | Original 01–02; 04 tasks 1–2 | Covered; current behavioral proof pending |
| REQ | BOARD-01 | 04 task 1 | Covered |
| REQ | BOARD-02 | Original 01; 03 task 2; 04 task 1 | Covered |
| REQ | BOARD-03 | Original 01–02; 04 tasks 1–2 | Covered |
| REQ | BOARD-04 | Original 01–02; 03 task 1; 04 tasks 1–2 | Covered |
| RESEARCH | No phase-46 RESEARCH.md present; existing implementations and phase-28 harness are discovery sources | Existing 01–02; 03–04 | Not applicable |
| CONTEXT | D-01, D-07 | Original 01–02; 04 task 2 | Covered |
| CONTEXT | D-02, D-03, D-04, D-05 | Original 01–02; 03 task 2; 04 task 1 | Covered |
| CONTEXT | D-06, D-09 | Original 01–02; 03 task 1; 04 task 1 | Covered |
| CONTEXT | D-08, D-10, D-11 | Original 02; 03 task 1; 04 tasks 1–2 | Covered |
| CONTEXT | D-12, D-13 | Original 01–02; 03 task 1; 04 tasks 1–2 | Covered |

Deferred ideas in CONTEXT are excluded, not converted into gaps. Earlier plans' recorded results are historical, not current behavioral or security approvals.
