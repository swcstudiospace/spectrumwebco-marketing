---
phase: 31
plan: 3
type: execute
wave: 2
depends_on:
  - aimee-31-01
files_modified:
  - components/draft/MingRoom.tsx
  - lib/camera-deck.ts
autonomous: true
requirements:
  - OVL-01
  - OVL-03
  - OVL-04
  - OVL-05
  - OVL-06
---

<objective>
Restructure MingRoom so the whole room lives inside Ming's video: one stage branch with zones, tab row and sheets, sticky root, captions and transcript panel, regular and compact presenting with Ming in picture-in-picture, alert plate, call-bar group and the new copy. Runs parallel with plan 02 (panels), which owns the panel components.

Purpose: The generative UI reads as part of the video, arranged around Ming, with the call surviving every layout switch.
Output: Rewritten renderRoom in components/draft/MingRoom.tsx plus the one-line lib/camera-deck.ts comment reword; no other file touched (plan 02 must not touch lib/camera-deck.ts, keeping wave-2 files disjoint).
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-CONTEXT.md
@.planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-UI-SPEC.md
@components/draft/glass.ts
@lib/stage-float.ts
@components/draft/MingRoom.tsx
@components/draft/CallVisuals.tsx
@components/draft/OrbitPanels.tsx
@components/draft/CallAgenda.tsx
</context>

<tasks>

<task type="auto">
  <name>Task 1: Single stage branch with zones, tabs and sticky root</name>
  <files>components/draft/MingRoom.tsx</files>
  <read_first>UI-SPEC Stage top and pinning, stageHeight/stageLayout usage, Zones panel order, Tab row mapping, Panels never remount, DOM and keyboard order; MingRoom.tsx renderRoom, useStageWidth, pinStage, breakout, headerTop</read_first>
  <action>Merge the two near-duplicate pinned/unpinned stage branches into one stage branch that measures its own width and height with ResizeObserver in a layout effect before paint (extend useStageWidth to height), sizes itself with stageHeight({narrow, stageW, headerH}), and lays out with stageLayout({W, H, narrow, presenting}). Render the stage as section aria-label Video call with AGENT with data-room-stage, data-mode, data-presenting and data-present attributes; identity plate top-left (data-zone identity) and Close room / Cancel joining top-right (data-zone close, single labels Close room and Cancel joining at every width); left column Call agenda, Chapters, Live transcript, Room notes, About Spectrum Web Co and right column Deck, Build plan shapes, On the board, On the whiteboard as the same column containers in both modes (data-zone column-left/column-right with the column group aria-labels), scrolling inside themselves; bottom strip caption/alert plate, tab row and call bar with the data-zone attributes from the Verification Hooks list. Make MingRoom's root div (data-room-root) the sticky element on narrow viewports only (position sticky top headerH zIndex 40; the stage itself is not sticky); keep the breakout to min(1320px, 100vw minus 48px) on joined viewports at or above 1100px. Implement the tab row as disclosure buttons (role group aria-label Room panels, data-glass-tab, aria-expanded/aria-controls, one open sheet at a time, activating the open tab closes it, no roving tabindex, Escape closes the sheet and refocuses its tab); sheets reuse the column containers with data-zone sheet while open, hidden attribute on panels with controls and visually-hidden on Agenda/Transcript so live regions keep announcing. Keep DOM order video, identity, Close, chapter frame when presenting, tab row, sheet, caption/alert, call bar group, media status. Remove the in-flow fallbacks, the aside Orbit panels beside videos column, and the separate Transcript section after the room while a session exists (outside a session the light page Transcript section stays).</action>
  <acceptance_criteria>One stage branch renders every zone inside the stage rect; narrow root sticks while the stage does not; tabs open one sheet at a time; panels never remount on mode switches; no aside and no post-room Transcript while a session exists.</acceptance_criteria>
  <verify>
    <automated>npx tsc --noEmit -p .</automated>
    <fails_when>TypeScript reports removed imports (floatingDeckWidth, brandFrameFits, stageCanvasHeight, stageCanvasMinHeight), removed props (floating, floatingWidth, compact) or type errors.</fails_when>
  </verify>
  <done>Stage structure complete; zones and sheets laid out by stageLayout.</done>
</task>

<task type="auto">
  <name>Task 2: Presenting, PiP and track attachment</name>
  <files>components/draft/MingRoom.tsx, lib/camera-deck.ts</files>
  <read_first>UI-SPEC Presenting Mode; MingRoom.tsx attachTrack, palTrack, track effect deps, ChapterStage, sharing derivation</read_first>
  <action>Split ChapterStage into the Chapters panel (chips with the sharing line and Hide chapter while a shared slide holds the stage) and the presenting chapter frame (glass surface, padding 8, header row with Hide chapter then the ellipsized title, iframe keeping its allowlisted src and title with radius 8 no border white background). Present with presenting equals sharing or chapter non-null: shared slide wins over chapter; chapter frame or shared slide fills the stage per stageLayout with Ming in the PiP (16:9 cover, aria-label Video of AGENT); while a chapter or shared slide holds the stage the columns collapse to the tab row; compact rule in short landscape (frameless white iframe, Hide chapter floating top-left, tabs folded into the call-bar row, no caption). Keep the main video element mounted in every mode (screen track while sharing, nothing while a chapter holds the stage, Ming's camera otherwise) and mount the PiP whenever presenting with Ming's camera track; make the attach effect depend on presenting as well as sharing so mode switches re-attach tracks to elements and never close, rejoin or restart the Daily call. Manual chapter pick moves focus to Hide chapter, tool-cue chapters never steal focus, Hide chapter restores Ming and moves focus to the chapter chip or the Chapters tab, and columns return when eligible. Reword the lib/camera-deck.ts:95 comment that calls ChapterStage the fallback under the video to name the presenting chapter frame in the stage instead, using only allowed position words; no logic change in that file.</action>
  <acceptance_criteria>Chapter fills the stage with Ming in PiP; compact rule applies in short landscape; track switches never restart the call; focus rules for manual vs cue chapters hold; camera-deck comment uses allowed position words; deciding proof is the plan-04 harness PiP-track and resize-survival evidence (QA_RESIZE run plus chapter/sharing cells showing Ming's camera track on the PiP and the same Daily session across chapter open/close and the 640/1100 crossings).</acceptance_criteria>
  <verify>
    <automated>npx vitest run lib/stage-float.test.ts</automated>
    <fails_when>Geometry vectors fail, meaning the stage rects this task consumes are wrong; the task is decided by the plan-04 harness PiP-track and QA_RESIZE survival checks, not by this command alone.</fails_when>
  </verify>
  <done>Presenting matches the contract with the call intact across switches.</done>
</task>

<task type="auto">
  <name>Task 3: Captions, transcript panel, alert plate, call bar and copy</name>
  <files>components/draft/MingRoom.tsx</files>
  <read_first>UI-SPEC Captions and Transcript, Interaction and Accessibility Contract, Motion, Copywriting Contract; MingRoom.tsx Transcript, ChapterStage copy, fine-print paragraph, join card, statusRef and alert lines</read_first>
  <action>Render the latest transcript line as the caption plate in the bottom strip (data-zone caption, aria-hidden, glass surface, optional name-tag line when identity is logo, speaker label plus text box with maxHeight 44 flex-end clipping, interim lilac with trailing ellipsis, interrupted suffix, waiting/joining note while Ming's video is missing, plate absent with no lines). Move the full transcript into the stage transcript panel (role log with its aria-label, follow-unless-scrolled-up 90px rule, nested glass blocks, privacy note reworded to name the call bar at the bottom of the video). Render problem/audio.error/video.error lines in the stage alert plate (data-zone alert, caption slot or left zone per stageLayout, at most 4 lines with internal scroll, tabIndex 0 role region aria-label Room alerts) while a session exists and above the join card otherwise; keep the room status paragraph visually hidden above the stage with its role and text during a session. Group Leave/Mute/Camera as role group aria-label Call controls with data-glass-control buttons (Leave kept, alert fill while pressed, mute/camera names and describedby kept); render GLASS_CSS once as style inside the stage; keep controls on pointer-events surfaces with empty video click-through; no panel animation, only 120ms control color transitions. Apply the Copywriting table verbatim (Close room, Cancel joining, tab labels, panel and column headings, stage label, chapter lines, room-notes paragraphs, transcript note, empty states, plan/board/agenda lines, caption speakers, join-card body reworded to captions in the video and chapters filling the video); replace under/beside the video wording and the aside aria-label; keep AGENT constant for the name and SI wording from phase 30; put no price, date, effort or team size on any surface.</action>
  <acceptance_criteria>Caption shows the latest line only; transcript panel keeps role log and follow behavior; alerts render in-stage during a session; call bar is a labelled group; every copy string matches the table; no banned content.</acceptance_criteria>
  <verify>
    <automated>npm run lint</automated>
    <fails_when>Lint reports new errors in MingRoom.tsx (the 4 pre-existing warnings in untracked convex _generated files do not count).</fails_when>
  </verify>
  <done>Room copy, captions, transcript, alerts and call bar match the contract with parity kept.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Transcript/caption text → caption plate and log | Visitor and model speech as text only |
| Chapter iframe src → presenting frame | Allowlisted /ming/presentations slug.pdf from CAMERA_CHAPTERS |
| GLASS_CSS style string → stage | Static constant, no interpolated user data |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-31-01 | Tampering | npm installs | high | mitigate | No new dependency in this plan |
| T-31-03 | Cross-site scripting | Caption and transcript lines | high | mitigate | Text-node rendering only; caption plate aria-hidden with the role=log transcript as accessible text; no new HTML injection |
| T-31-04 | Tampering | Chapter iframe and PiP video elements | medium | mitigate | iframe src unchanged allowlist; track re-attachment only, no new network calls |
</threat_model>

<verification>
npx tsc --noEmit -p . passes; npm run lint shows 0 errors; grep for floatingDeckWidth, brandFrameFits, stageCanvasHeight, stageCanvasMinHeight, aside, floatingWidth and compact in components/draft/MingRoom.tsx returns no hits; grep for "under the video" in lib/camera-deck.ts returns no hits.
</verification>

<success_criteria>
Every room element renders inside the stage on glass; band, face-safe sheets, PiP, captions, alerts and call bar follow stageLayout; layout switches keep the call alive; keyboard, focus, live-region and reduced-motion parity hold.
</success_criteria>

<output>
Create `.planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-03-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- components/draft/MingRoom.tsx (rewritten renderRoom): single stage branch, zones, tab row and sheets, sticky root, captions and transcript panel, presenting and compact presenting with PiP, alert plate, call-bar group, contract copy; in-flow fallbacks, aside column, post-room Transcript section and dead props removed. lib/camera-deck.ts (one-line comment reword only, no logic change).
- Interface consumed downstream: data-room-root, data-room-stage, data-mode, data-presenting, data-present and data-zone attributes; tab labels and panel headings; focus targets actionRef, leaveRef, statusRef, nextRoomFocus unchanged.

## must_haves

truths:
  - While joined, nothing of the room renders in page flow beside or below the video; the draft notes below stay page content.
  - The central 40 percent band stays clear above the bottom strip; only captions and the call bar cross it inside the strip.
  - Phones get a taller pinned stage with an in-video tab row opening one sheet over the lower video, 44px targets, no page horizontal scroll at 360px, call bar reachable in short landscape.
  - A picked chapter fills the stage with Ming in picture-in-picture; Hide chapter restores Ming; no layout switch restarts the call.
  - Keyboard order, toggle names and expanded state, the transcript log, announced media status, join/leave focus, scroll-into-view and reduced motion keep working.
artifacts:
  - One stage branch with every data-zone inside the stage rect.
  - Caption plate, transcript panel, alert plate and call-bar group per the contract copy.
key_links:
  - PiP element carries Ming's camera track whenever presenting.
  - Sheet and alert plate never intersect the PiP.
  - Track attachment invariant: layout switches re-attach without restarting the call.
