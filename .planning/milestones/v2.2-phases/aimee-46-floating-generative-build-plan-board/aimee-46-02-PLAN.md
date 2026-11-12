---
phase: aimee-46-floating-generative-build-plan-board
plan: aimee-46-02
type: execute
wave: 2
depends_on:
  - aimee-46-01
files_modified:
  - components/draft/BuildPlanBoard.tsx
  - components/draft/BuildPlanBoard.test.tsx
  - components/draft/MingRoom.tsx
autonomous: true
requirements:
  - BOARD-03
  - BOARD-04
must_haves:
  truths:
    - On join the floating board is visible and listening on Ming's right, switchable to right, left, both, or hidden, with hiding changing nothing about mute, camera, leave, or layout mode, per D-06.
    - The board floats on the joined stage using glass tokens and PanelShell with inline styles, states shown in text not colour alone, and Escape collapses it only when focus is inside the board, per D-11 and D-13.
    - The emphasis path is unchanged: the 900ms debounced POST to /api/meetings/genui with the 5s server interval stays, the last accepted scene stays on screen with a non-blocking Updating status while a refine is in flight, and a failed or unsafe refine leaves that scene, per D-08.
    - A cross-plan genui reply is rejected through acceptGenuiScene and the board uses that result and nothing from another meeting, per D-10.
    - Side, hide, pins, and dismissals are per-viewer component state for the joined session only, never written to Convex, per D-06.
    - No new dependency, no Convex table, no PAL script edit, and no second microphone are introduced, per the phase specifics.
  artifacts:
    - components/draft/BuildPlanBoard.tsx exists as the floating board component.
    - components/draft/BuildPlanBoard.test.tsx covers cross-plan denial via acceptGenuiScene and layout fallback rendering.
    - components/draft/MingRoom.tsx renders the board on the joined stage wired to the existing genui effect.
  key_links:
    - MingRoom.tsx keeps refineCallScene and applyFocus in lib/call-scene-ai.ts as the only emphasis path and gates replies with acceptGenuiScene from lib/call-scene.ts.
    - BuildPlanBoard.tsx reads blocks from lib/build-plan-board.ts and placement from lib/board-layout.ts from plan aimee-46-01.
    - BuildPlanBoard.tsx styles from components/draft/glass.ts and the existing PanelShell with inline CSSProperties only.
---

<objective>
Float the tested board model on the joined room stage and keep the genui emphasis path as the only updater. Purpose: BOARD-03 (visible floating UI with viewer controls) and BOARD-04 (emphasis-path wiring with frozen, updating, and fallback states) close the phase without touching speech, dependencies, Convex, or the PAL script (D-06, D-08, D-10, D-11, D-13). Output: one board component, its behaviour tests, and the MingRoom wiring.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-46-floating-generative-build-plan-board/aimee-46-CONTEXT.md
@components/draft/MingRoom.tsx
@components/draft/CallWhiteboard.tsx
@components/draft/glass.ts
@app/api/meetings/genui/route.ts
@lib/call-scene.ts
@lib/call-scene-ai.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Floating board component on glass tokens</name>
  <files>components/draft/BuildPlanBoard.tsx, components/draft/BuildPlanBoard.test.tsx</files>
  <action>Create components/draft/BuildPlanBoard.tsx as a client component that renders blocks from lib/build-plan-board.ts (plan aimee-46-01, fed by the accepted scene's BuildPlanScene plus beats, final transcript lines, and focus) at the placement rects from lib/board-layout.ts. Style only from components/draft/glass.ts tokens and the existing PanelShell with inline CSSProperties as the room already does (per D-13); no new package. Default state on join is visible and listening on Ming's right (per D-06); the visitor can switch right, left, both, or hide, and hiding touches nothing about mute, camera, leave, or layout mode (per D-06). Pin, dismiss, and restore controls keep pins and dismissals in per-viewer component state for the joined session, never written to Convex (per D-06 and D-09); there is no free-text field and no correct-to-edit path (per D-09); Ask Ming stays the existing onAsk path (per D-09, reusing the whiteboardAskText contract shape from components/draft/CallWhiteboard.tsx). States appear in text, not colour alone (per D-11): hidden, listening with no plan and no beat, live, updating while a refine is in flight with the last accepted scene still on screen, layout fallback naming stage-docked, shared-content, or narrow, discussion unavailable when joined with no transcript lines and no scene yet while the catalogue still shows once a plan is selected, recoverable error keeping the last scene, and ended frozen. Escape collapses the board only when focus is inside the board (per the change brief); the transparent stage area is never a hit target while interactive cards capture their own hits (per D-07). The visitor camera uplink stays the Daily track and the board is never drawn into it (per D-07); captions and the call bar stay on their stageLayout rects. Reduced motion snaps, otherwise a short transform is allowed (per D-07). After the call phase leaves joined, the last scene freezes (per D-08). Also create components/draft/BuildPlanBoard.test.tsx with component-level behaviour tests: fallback placement renders a rail or dock with its text status, hiding the board leaves mute, camera, leave, and layout mode untouched, and Escape outside the board does not collapse it.</action>
  <verify>
    <automated>npm test -- components/draft/BuildPlanBoard.test.tsx</automated>
  </verify>
  <done>The floating board renders on glass tokens with viewer side, hide, pin, dismiss, and restore controls, text states, focus-scoped Escape, and frozen end state; no new dependency and no Convex write.</done>
</task>

<task type="auto">
  <name>Task 2: Joined-stage wiring with the genui emphasis path kept</name>
  <files>components/draft/MingRoom.tsx, components/draft/BuildPlanBoard.test.tsx</files>
  <action>In components/draft/MingRoom.tsx render the board from Task 1 on the joined stage only, positioned from the Task 1 placement (columns right, left, or both rects; rail or dock sheet otherwise), reusing the existing stageLayout geometry, face band, columns, sheet, caption, and call-bar rects (per D-01 and D-07). Keep the existing genui effect exactly as the emphasis path (per D-08): 900ms debounce, POST /api/meetings/genui, 5s server interval in app/api/meetings/genui/route.ts, last accepted scene on screen with non-blocking Updating status while a refine is in flight, failed or unsafe refine leaves that scene, and the effect stops with the last scene frozen after the phase leaves joined. Keep refineCallScene and applyFocus in lib/call-scene-ai.ts as the model path that may name allowlisted plan ids, pattern names, node ids, shape a or b, a checklist index, or a chapter slug but never a sentence (per D-03); unknown ids render nothing. Gate every accepted reply with acceptGenuiScene from lib/call-scene.ts so a cross-plan id is dropped and the board uses that result and nothing from another meeting (per D-10); the route's 32-hex token gate and draft:publicCard load for that token only stay untouched (per D-10). Side, hide, pins, and dismissals stay per-viewer component state for the joined session, never written to Convex (per D-06). Do not open a microphone, add a dependency or Convex table, edit scripts/tavus-pal.mjs or the prompt budget, or add freehand drawing (per the phase specifics and out-of-scope list). Extend components/draft/BuildPlanBoard.test.tsx from Task 1 with wiring-level behaviour tests (vitest, per D-12, following the existing room render-test pattern if one exists for MingRoom, otherwise covering the pure seams): acceptGenuiScene still rejects a cross-plan id so the board keeps the last scene.</action>
  <verify>
    <automated>npm test -- components/draft/BuildPlanBoard.test.tsx</automated>
  </verify>
  <done>MingRoom shows the floating board on the joined stage through the unchanged genui emphasis path with cross-plan replies rejected, viewer state local to the session, and behaviour tests covering denial, fallback, and hide isolation.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Genui reply → board scene | Model-ordered scene crosses here; only the accepted same-plan scene may render |
| Viewer controls → call state | Board hide and Escape handling cross here; must never reach mute, camera, leave, or layout mode |
| Board overlay → stage hits | Overlay pointer events cross here; transparent stage must not swallow stage interaction |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-46-06 | Spoofing | Cross-plan genui scene rendered on the board | high | mitigate | Task 2 gates every reply with acceptGenuiScene; test asserts rejection keeps the last scene (D-10) |
| T-46-07 | Tampering | Hiding the board muting, stopping camera, leaving, or switching layout | medium | mitigate | Task 1 and 2 keep hide as local visibility state only; test asserts call controls untouched (D-06) |
| T-46-08 | Tampering | Escape collapsing the room or call bar while focus is elsewhere | low | mitigate | Task 1 scopes Escape to focus inside the board (change brief) |
| T-46-09 | Tampering | New dependency, Convex table, PAL script edit, or second microphone smuggled in | high | mitigate | Both tasks name only existing modules; no install, migration, or script edit appears in any action (phase specifics) |
| T-46-10 | Information disclosure | Board burned into the camera uplink or transcript text logged | medium | mitigate | Task 1 keeps the uplink as the Daily track and logs counts only (D-07, D-10) |
</threat_model>

<verification>
Behaviour tests carry the BOARD-03 and BOARD-04 proof (D-12): cross-plan denial via acceptGenuiScene, layout fallback rendering, and hide isolation. The room wiring is covered by the board behaviour tests plus the existing phase 28 harness or closest local room route check by the orchestrator, which states what a live Tavus call did not cover.
</verification>

<success_criteria>
BOARD-03 (floating board visible on join with viewer controls and text states) and BOARD-04 (genui emphasis path kept with updating, frozen, and fallback states) are wired into the joined stage honouring D-01, D-06 through D-13; the behaviour suite passes with no new dependency, Convex table, PAL edit, or microphone.
</success_criteria>

<output>
Create `.planning/phases/aimee-46-floating-generative-build-plan-board/aimee-46-02-SUMMARY.md` when done
</output>
