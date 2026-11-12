---
phase: aimee-46-floating-generative-build-plan-board
plan: aimee-46-01
type: execute
wave: 1
depends_on: []
files_modified:
  - lib/build-plan-board.ts
  - lib/build-plan-board.test.ts
  - lib/board-layout.ts
  - lib/board-layout.test.ts
autonomous: true
requirements:
  - BOARD-01
  - BOARD-02
must_haves:
  truths:
    - An unknown focus node id and a BANNED line each produce no board row, because only catalogue and beat text keyed by a validated id may render, per D-03 and D-04.
    - A pinned id stays visible when the list compacts past 8 nodes and a dismissed id stays hidden across the next focus update until restored, because the next model focus never clears viewer pins or dismissals, per D-09.
    - Each block keeps its catalogue or beat id with grounding mentioned (a final transcript line contains the block label, case-insensitive trimmed), catalogue, or tentative, showing speaker and line id, per D-05.
    - The solver returns right by default, left, both with structure left and live right, and a rail or dock with a text status for narrow, presenting, and missing Ming, reusing stageLayout rects and never covering the face band or call bar, per D-06 and D-07.
    - Only final transcript lines move the board and no microphone, dependency, Convex table, or PAL script change is introduced, per D-02 and the phase specifics.
  artifacts:
    - lib/build-plan-board.ts exists as a pure board model with no microphone, fetch, or Convex import.
    - lib/build-plan-board.test.ts covers rejection, pin and dismissal survival, and grounding.
    - lib/board-layout.ts exists as a pure layout solver reading only stageLayout geometry.
    - lib/board-layout.test.ts covers right, left, both, and rail or dock fallbacks.
  key_links:
    - The board model consumes BuildPlanScene from lib/ming-build-plan-scene.ts, TranscriptLine from lib/room-events.ts, and SceneFocus from lib/call-scene.ts without mutating them.
    - The layout solver consumes the StageLayoutResult of stageLayout from lib/stage-float.ts and never invents its own rects.
---

<objective>
Build the two pure foundations of the floating board: the board model (blocks, grounding, pins, dismissals, cap) and the layout solver (side placement and fallbacks). Purpose: BOARD-01 and BOARD-02 must be behaviour-tested pure functions before any UI wires them into the joined room (D-03 through D-09, D-12). Output: two modules plus their vitest suites; no UI, no route, no dependency change.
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
@lib/ming-build-plan-scene.ts
@lib/call-scene.ts
@lib/room-events.ts
@lib/stage-float.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Pure board model with pin and dismissal survival</name>
  <files>lib/build-plan-board.ts, lib/build-plan-board.test.ts</files>
  <action>Create lib/build-plan-board.ts as a pure module (no microphone, fetch, Convex, or Tavus imports, per D-02 and the phase specifics) that derives board blocks from one BuildPlanScene (lib/ming-build-plan-scene.ts BuildPlanScene, per D-03) plus stored draft-card beats for the same meeting token, final TranscriptLines only (lib/room-events.ts TranscriptLine, per D-02), a SceneFocus of ids only (lib/call-scene.ts, per D-03), and viewer edits of pinned and dismissed id arrays. Vocabulary is fixed chrome per D-04: structure from plan title, patterns, nodes and edges; decision from the chosen alternatives entry and confirmations; question from openQuestions and the scene-derived checklist line; emphasis from focus.nodes and the checklist index labelled now, next, and settled in fixed words; change notice as a fixed status string on focus or beat change, never a model sentence. Owner, date, estimate, price, effort, and team size are never added; a risk appears only when a catalogue pattern or stored beat already says it, using that string (per D-04). Each block keeps its catalogue or beat id (per D-05); grounding is mentioned when a final transcript line contains the block label (case-insensitive, trimmed), otherwise catalogue for catalogue blocks and tentative for model focus ids with no matching line; the grounding control data carries speaker (ming or visitor) and line id with no embedding step and no second model (per D-05). Unknown focus ids render nothing and any line failing BANNED from @/convex/lib/draft is dropped before render (per D-03); text is text with no HTML, script, or URL navigation target. Pins stay visible when the list compacts past 8 nodes, with older settled nodes grouped under a control; dismissed ids stay hidden across the next focus update until restored; a new focus must not clear a pin or a dismissal (per D-09). One plan per meeting: the model takes the already-accepted scene and never selects across meetings (per D-10). Any helper logging is counts and failure class only, never transcript or beat text (per D-10). Write lib/build-plan-board.test.ts as behaviour tests (vitest, matching the repo test script, per D-12): an unknown node id produces no row; a BANNED line produces no row; a pin survives a new focus that would otherwise compact it away; a dismissal survives a new focus until restored; mentioned versus catalogue versus tentative grounding resolves from final lines only with speaker and line id carried.</action>
  <verify>
    <automated>npm test -- lib/build-plan-board.test.ts</automated>
  </verify>
  <done>Board model derives fixed-vocabulary blocks with id grounding from final lines only, drops unknown ids and BANNED lines, and pins and dismissals survive a new focus; the vitest suite passes.</done>
</task>

<task type="auto">
  <name>Task 2: Pure layout solver on stageLayout rects</name>
  <files>lib/board-layout.ts, lib/board-layout.test.ts</files>
  <action>Create lib/board-layout.ts as a pure solver that takes the StageLayoutResult of stageLayout (lib/stage-float.ts, per D-07, including FACE_BAND_START 0.3 and FACE_BAND_END 0.7 from D-01), viewer side preference (right default, left, both, or hidden, per D-06), and room facts (presenting from screen share or a chapter, Ming video track presence after join, narrow flag). In columns mode return the right column rect, the left column rect, or both column rects with structure (title, patterns, nodes, edges) assigned left and live (decisions, questions, emphasis, change notice) assigned right (per D-06); never cross the face band and never cover the call bar or captions, reusing only rects stageLayout already returns (per D-07). In tabs mode, while presenting, or when Ming's track is absent after join, return one docked sheet or a slim rail rect plus a text status naming the fallback: stage-docked, shared-content, or narrow (per D-07). Reduced-motion input selects a snap with no transition; otherwise a short transform is allowed (per D-07, solver returns the motion hint, it does not animate). Hidden returns no rect with a hidden status that changes nothing else (per D-06). Write lib/board-layout.test.ts as behaviour tests (vitest, per D-12): default is right; left returns the left column rect; both splits structure left and live right; narrow, presenting, and missing-Ming inputs each return a rail or dock with the matching text status; every returned rect stays outside the face band and off the call bar rect.</action>
  <verify>
    <automated>npm test -- lib/board-layout.test.ts</automated>
  </verify>
  <done>Solver returns right by default, left, both with the structure-live split, and rail or dock with a text status for narrow, presenting, and missing Ming, all on stageLayout rects clear of the face band and call bar; the vitest suite passes.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Model focus ids → board rows | Untrusted id selection crosses here; only allowlisted catalogue and beat ids may render |
| Transcript text → grounding match | Visitor and Ming speech crosses here; used only for label matching, never rendered as board prose |
| stageLayout rects → board placement | Geometry crosses here; board must reuse rects and never invent overlapping ones |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-46-01 | Spoofing | Unknown focus node id rendered as a row | high | mitigate | Task 1 drops unknown ids; test asserts no row for an unknown node id (D-03) |
| T-46-02 | Tampering | BANNED line (price, date, effort, team size, invented client) reaching the screen | high | mitigate | Task 1 drops BANNED lines via @/convex/lib/draft before render; test asserts no row (D-03, D-04) |
| T-46-03 | Tampering | New focus clearing viewer pins or dismissals | medium | mitigate | Task 1 keeps pins and dismissals across focus updates; tests assert survival (D-09) |
| T-46-04 | Denial of service | Board covering Ming's face band or the call bar | medium | mitigate | Task 2 reuses stageLayout rects only; tests assert rects stay clear of the face band and call bar (D-01, D-07) |
| T-46-05 | Information disclosure | Transcript or beat text written to logs | medium | mitigate | Task 1 logs counts and failure class only, never transcript or beat text (D-10) |
</threat_model>

<verification>
Behaviour tests carry the proof for BOARD-01 and BOARD-02 (D-12): rejection of unknown ids and BANNED lines, pin and dismissal survival, solver defaults and fallbacks. No microphone, dependency, Convex, or PAL change is in scope.
</verification>

<success_criteria>
BOARD-01 (pure board model) and BOARD-02 (pure layout solver) are implemented as tested pure modules honouring D-02 through D-10; both vitest suites pass.
</success_criteria>

<output>
Create `.planning/phases/aimee-46-floating-generative-build-plan-board/aimee-46-01-SUMMARY.md` when done
</output>
