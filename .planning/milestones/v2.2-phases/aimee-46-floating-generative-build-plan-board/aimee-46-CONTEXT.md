# Phase 46: Floating generative build-plan board - Context

**Gathered:** 2026-10-15
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss), curated by the orchestrator from the owner's request, the shipped room, and the non-blocking join-state default. Tags: [owner] the request, [assumption] the join-state default, [orchestrator] locked from the code that already ships.

<domain>
## Phase Boundary

Owner request, verbatim: a floating generative whiteboard so that, as the visitor and Ming discuss the build plan, creative generative UI shows that plan on top of the meeting video, on the left of Ming, the right of Ming, or both.

Close BOARD-01, BOARD-02, BOARD-03 and BOARD-04.

In scope: one board on the joined stage in `components/draft/MingRoom.tsx`, fed by the transcript the room already keeps and by the catalogue scene plus draft card the room already renders. Pure layout, reducer and allowlist modules with behaviour tests. Planning records for this phase.

Out of scope: a second microphone or speech stack; a new Convex table or post-meeting archive; any Tavus, PAL, knowledge-base or Convex env write; any edit to `scripts/tavus-pal.mjs` or the prompt budget; a new dependency; freehand drawing; external trackers; burning the board into a camera uplink; redoing phases 23 or 31; closing phases 38-42, the phase 44 spoken grade, or EX-03. Those stay owner-blocked. Milestone audit, complete and cleanup do not run in this phase.

</domain>

<decisions>
## Implementation Decisions

### Where this sits

- **D-01 [orchestrator]:** No incomplete phase owns the video stage. Phases 38-42, 44 and 45 stay as they are (live or operator work, or code already on `main` without a phase 45 directory). Phase 46 is the board. Ming is not a movable gallery tile: her camera is the stage (`attachTrack` in `components/draft/MingRoom.tsx`), and the face stays inside the central band from `lib/stage-float.ts` (`FACE_BAND_START` 0.3, `FACE_BAND_END` 0.7).

### Discussion stream

- **D-02 [orchestrator]:** Speech is the existing transcript. `lib/room-events.ts` `applyAppMessage` turns Daily `app-message` events (`conversation.utterance` and `conversation.utterance.streaming`) into `TranscriptLine`s. The board reads those lines. It does not open a microphone. Booking already requires the consent line, and the transcript panel already says the call is transcribed for follow-up and that video is not recorded. That consent covers this use of the same lines. Only `final` lines move the board.

### What may appear

- **D-03 [orchestrator]:** One plan per meeting. Content is `buildPlanScene` (`lib/ming-build-plan-scene.ts`) for the active plan, plus draft-card beats already stored for that meeting token. The model path stays `refineCallScene` / `applyFocus` in `lib/call-scene-ai.ts`: it may name allowlisted plan ids, pattern names, node ids, shape `a`/`b`, a checklist index, or a chapter slug. It may not write a sentence. The board renders catalogue and beat text only. Unknown ids render nothing. A line that fails `BANNED` (`@/convex/lib/draft`) does not render. Text is text. No HTML, no script, no URL as a navigation target.

- **D-04 [orchestrator]:** Vocabulary, mapped from data that already exists:
  - structure: plan title, `patterns`, `nodes`, `edges`
  - decision: the chosen `alternatives` entry and `confirmations`
  - question: `openQuestions` and the checklist line the scene already derives
  - emphasis: `focus.nodes` and the checklist index, labelled now / next / settled in fixed chrome words
  - change notice: a fixed status string when focus or beats change, not a model sentence
  - owner, date, estimate, price, effort and team size are never added. A risk appears only when a catalogue pattern or a stored beat already says it, using that string, never a new classification invented from silence.

- **D-05 [orchestrator]:** Grounding. Each block keeps its catalogue or beat id. A block is `mentioned` when a final transcript line contains that block's label (case-insensitive, trimmed). Otherwise a catalogue block is `catalogue` and a model focus id with no matching line is `tentative`. The grounding control shows the speaker (`ming` or `visitor`) and the line id. No embedding step and no second model.

### Placement

- **D-06 [assumption]:** On join the board is visible, listening, on Ming's right. The visitor can switch right, left, or both, and can hide it. Hiding does not change mute, camera, leave, or layout mode. Both sides are one plan: left is structure (title, patterns, nodes, edges); right is live (decisions, questions, emphasis, the change notice). Side, hide, pins and dismissals are per viewer, in component state, for the rest of the joined session. They are not written to Convex.

- **D-07 [orchestrator]:** Placement uses `stageLayout` from `lib/stage-float.ts`. In `columns` mode the board occupies the right column, the left column, or both column rects, and it does not cross the face band. In `tabs` mode, while `presenting` (screen share or a chapter), or when Ming's video track is absent after join, the board becomes one docked sheet or a slim rail and a text status names that fallback (`stage-docked`, `shared-content`, or `narrow`). Reduced motion snaps; otherwise a short transform is allowed. Transparent stage area is not a hit target. Interactive cards capture their own hits. The visitor camera uplink stays the Daily track. The board is not drawn into it. Captions and the call bar stay on the rects `stageLayout` already returns. Escape collapses the board only when focus is inside it, and still closes an open sheet when focus is not inside the board.

### Updates and edits

- **D-08 [orchestrator]:** The existing genui effect (900ms debounce, `POST /api/meetings/genui`, 5s server interval) stays the emphasis path. While a refine is in flight the last accepted scene stays on screen with a non-blocking "Updating" status. A failed or unsafe refine leaves that scene. After the call phase leaves `joined`, the last scene freezes and the effect stops.

- **D-09 [orchestrator]:** Pin, dismiss and restore are the edits. Pinned ids stay visible when the list compacts past 8 nodes (older settled nodes group under a control). Dismissed ids stay hidden across the next focus update until restored. The next model focus must not clear a pin or a dismissal. "Correct" does not open a free-text field. Shared wording still changes only when Ming's existing tools write the draft card. Ask Ming stays the existing `onAsk` path.

### Authority and failure

- **D-10 [orchestrator]:** The genui route already rejects a token that is not 32 hex and loads `draft:publicCard` for that token only. `acceptGenuiScene` already drops a scene whose plan id is not the requested plan. The board uses that result and nothing from another meeting. Logs for a new helper, if any, are counts and failure class, never transcript text or beat text.

- **D-11 [orchestrator]:** States the board must show in text, not colour alone: hidden, listening (no plan and no beat), live, updating, layout fallback, discussion unavailable (joined but no transcript lines and no scene yet — catalogue still shows once a plan is selected), recoverable error (last scene stays), and ended (frozen). Empty discussion never fabricates a phase.

### Tests and verification

- **D-12 [orchestrator]:** Behaviour tests, not source-text pins. Cover: an unknown node id and a `BANNED` line produce no row; a pin and a dismissal survive a new focus; the solver returns right by default, left, both, and a rail or dock for narrow, presenting, and missing Ming; `acceptGenuiScene` still rejects a cross-plan id. The room wiring is covered by a render test if one already exists for `MingRoom`; otherwise the pure functions carry the proof and the orchestrator checks the joined stage in the existing phase 28 harness or the closest local room route, and states what a live Tavus call did not cover.

- **D-13 [orchestrator]:** Glass, type and controls come from `components/draft/glass.ts` and the existing `PanelShell`. No new package. Inline `CSSProperties`, as the room already does.

</decisions>

<canonical_refs>
## Canonical refs

- `components/draft/MingRoom.tsx` — stage, transcript lines, genui effect, columns, call bar
- `components/draft/CallWhiteboard.tsx` — current stacked board, local pins
- `lib/stage-float.ts` — `stageLayout`, face band, columns vs tabs
- `lib/ming-build-plan-scene.ts` — `BuildPlanScene`, `buildPlanScene`
- `lib/call-scene.ts` — `CallScene`, `acceptGenuiScene`, `sceneIsSafe`
- `lib/call-scene-ai.ts` — `refineCallScene`, `applyFocus` (ids only)
- `lib/room-events.ts` — `TranscriptLine`, `applyAppMessage`
- `app/api/meetings/genui/route.ts` — token gate, throttle, last-good scene
- `components/draft/glass.ts` — overlay tokens
- `.planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-CONTEXT.md` — shipped overlay contract this phase extends
</canonical_refs>

<specifics>
## Specifics

- Join default is visible and listening (non-blocking clarification q1, default taken).
- Default side is the visitor's right of Ming.
- Do not edit the PAL script. Do not add a dependency. Do not add a Convex table.
</specifics>

<deferred>
## Deferred

- Phases 38, 39, 40, 41, 42, the phase 44 live-call grade and D-14 keep decision, and phase 45 EX-03. Each needs the owner (credentials, a real phone, a live session, or a new provision authorisation).
- Milestone audit, complete and cleanup. The 2026-10-14 decision was to wait for the live session, and this request does not supply that session.
- Post-meeting retention of the board. The draft card and the end-of-call transcript webhook already exist; this phase does not add an archive.
</deferred>
