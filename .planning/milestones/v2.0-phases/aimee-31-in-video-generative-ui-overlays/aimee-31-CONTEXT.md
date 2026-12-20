# Phase 31: In-Video Generative UI Overlays - Context

**Gathered:** 2026-10-12
**Status:** Ready for UI-SPEC and planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss); design decisions below made at Claude's discretion from the owner's request, the v2.0 intent and a read of the room code

<domain>
## Phase Boundary

While a visitor is in the call (a room session exists: joining or joined), the whole room lives inside Ming's video. Every element that today sits around the video in page flow floats on top of the video on transparent frosted-glass surfaces arranged around Ming, so the generative UI reads as part of the video. Requirements OVL-01 to OVL-07 (ROADMAP Phase 31 success criteria).

Owner's words (2026-10-12): "it's not built exactly how i thought it would be. So i was expecting all of the stuff sitting around the embedded video to kinda be transparent background and sitting on top of the video itself around the model. That way the generative UI would kinda be 'in' the video not around the video in the page."

The v2.0 milestone intent already said: "The embedded Tavus room on /meetings/<token> (Ming centered, overlays orbit, no background change)". Ming's Tavus background cannot be replaced (Phoenix-4.5 faces cannot use green screen), so overlays sit on her real video.

Out of scope: pre-join states (early, open/join card, over, unsupported, join failure) stay page cards; the draft notes below the room (`LiveContent` in `components/draft/LiveCompanionDraft.tsx`) stay page content; no change to call logic, Convex, tools, emails or the GenUI scene contract.

</domain>

<decisions>
## Implementation Decisions

### What moves into the video (today's positions in components/draft/MingRoom.tsx renderRoom())
- Header row above the video (eyebrow "Ming Chen · SI Solutions Architect" from Phase 30, Close/Cancel button).
- BrandFrame in-flow variant above the video (it already floats when `brandFrameFits`).
- Call bar below the video, and the role="status" media lines below it.
- ChapterStage (chapter chips and the PDF iframe) below.
- GenDeck in-flow variant below (it already floats top-right when `floatingDeckWidth` allows).
- CallWhiteboard below.
- The `<aside>` column beside the video: CallAgenda, ResourceBoard, OrbitPanels (BrandPanel, PlanPanel).
- The fine-print paragraph under the room, and the Transcript section rendered after the room.

### Surfaces (OVL-02)
- Frosted glass, not opaque cards: a translucent night tint (base `#0f0a1f`), `backdrop-filter` blur with saturate, a hairline light border, rounded corners; white primary text, lilac/moon secondary text; existing call-bar buttons (`barBtn`: white text on rgba(255,255,255,0.14) with a rgba(255,255,255,0.3) border) are the control style to extend.
- Contrast must hold on a worst-case bright frame: white text needs the tinted surface at or below about 18% relative luminance, which over pure white means a tint alpha of about 0.55-0.6. The UI-SPEC fixes the exact alpha with the math shown; text-shadow is an aid, not the contrast source.
- One shared token module for the on-video surface, text and control styles so every overlay uses the same values (the room uses inline `CSSProperties`; keep that convention, no new CSS framework or dependency).

### Zones (OVL-01, OVL-03)
- Protected face band: the central 40% of the stage width (`FACE_BAND_START = 0.3`, `FACE_BAND_END = 0.7` in `lib/stage-float.ts`) stays clear above the bottom strip.
- Wide stage (stage width at or above about 760px and nothing presenting): top-left brand mark and name label; top-right Close; left orbit column (agenda, chapter picker, transcript panel, room notes); right orbit column (generative deck, plan panel, resource board, whiteboard); bottom strip (live caption line, call bar). Column width is bounded so a column never crosses the band: at most `0.3 × stageWidth − outer margin − gap`, capped near 320px. Columns scroll inside themselves; panels stay collapsible (existing PanelShell toggles).
- Narrow stage (phones, or any stage below the column threshold): pinned stage grows (about 60-62% of the small viewport height, call bar always visible, short landscape keeps it reachable); a horizontal row of glass tabs inside the bottom of the video (Agenda, Deck, Plan, Board, Chapters, Transcript, plus room notes) opens one panel at a time as a sheet over the lower part of the video, never over the face; the tab row scrolls inside itself so the page never scrolls sideways at 360px; 44px targets.
- Presentation (OVL-05): a picked chapter fills the stage (the PDF iframe in a glass frame) and Ming moves to picture-in-picture, the same way a shared slide already works (`sharing`: slide in the main element, Ming in the PiP element); while a chapter or shared slide is on stage, the columns collapse to the tab row so the slide stays readable; Hide chapter restores Ming. The attach effect must give the PiP element Ming's video whenever a chapter or slide holds the stage, and no layout switch may restart the call (tracks re-attach to new elements, as today).
- Layout math lives in `lib/stage-float.ts` as pure functions with unit tests (boundaries: band clearance, column threshold, presenting collapses to tabs, unusable widths); the old `floatingDeckWidth` / `brandFrameFits` rules and the in-flow fallbacks they gate are replaced, not kept beside the new ones.

### Captions and transcript (OVL-01, OVL-06)
- The latest transcript line shows as a caption in the bottom strip (speaker and text, at most two lines, centered within the strip).
- The full transcript moves into a transcript panel (left column on wide, a tab on narrow) and keeps `role="log"`, its aria-label and its follow-unless-scrolled-up behavior; its privacy note ("This transcript appears only in your browser … video isn't recorded") stays with it.
- The separate Transcript section after the room is removed.

### Copy that names positions (OVL-07)
- Replace "under the video" / "beside the video" wording: MingRoom.tsx join card ("Her words appear live under the video, a build plan chapter can sit on this page"), Transcript note ("The call bar under the video has Leave, Mute and Camera controls"), the fine-print paragraph ("Pick a chapter under the video …"), OrbitPanels.tsx:227 ("Pick a chapter under the video and its shapes will orbit here"), the `aside` aria-label "Orbit panels beside …'s video", comments in MingRoom.tsx:28, CallVisuals.tsx:187, lib/stage-float.ts:1-4, lib/camera-deck.ts:95; docs `docs/ming/27-call-visuals.md` (lines 8-9), `docs/ming/09-tools-slides-and-voice.md:140`, and any position wording in MEETINGS-SETUP.md's human QA script.
- The fine-print guidance (chapters, Leave vs Close, rejoin) stays available inside the video (room notes panel), reworded for the new positions.

### Accessibility and behavior parity (OVL-06)
- DOM order equals visual order: top bar, left column, right column, bottom strip (captions, call bar); on narrow, tabs then the open sheet. Toggles keep names, `aria-expanded`, `aria-controls`; the media status stays a polite live region (it may be visually hidden); focus targets (`actionRef`, `leaveRef`, `statusRef`, `nextRoomFocus`) and the join scroll-into-view keep working; reduced motion shows no panel animation; Escape closes an open narrow sheet.

### Claude's Discretion
- Exact pixel values, panel order inside a column, icon-free text tabs vs short labels, the caption's interim styling, and whether the name label sits top-left with the brand mark or bottom-left, provided the zones, band and contrast rules hold.

</decisions>

<code_context>
## Existing Code Insights

### Files
- `components/draft/MingRoom.tsx` (1058 lines): `renderRoom()` has two near-duplicate stage branches (pinned narrow joined, and everything else); hooks `useNarrow` (≤640px), `useWide` (≥1100px), `useStageWidth(session)` (measured stage column width), `headerOffset()` (reads `--header-h`); `attachTrack`/`palTrack` and the track effect (deps: session, joined, palId, sharing, trackGen, mainVideoEl, pipVideoEl, voiceEl); `ChapterStage` (chips plus `/ming/presentations/<slug>.pdf#page=N` iframe, Hide chapter); `Transcript` (role="log"); `barBtn`, `chip`, `box`, `eyebrow`, `fine` inline style constants.
- `components/draft/CallVisuals.tsx` (332): `BrandFrame({ floating })`, `SlideBody`, `deckSignature`, `GenDeck({ scene, floatingWidth, narrow, onAsk })`, `nextBoardOpen`, `ResourceBoard({ items, narrow, onAsk, initialOpenId })`; shared `panel` style is an opaque white card (rgba(255,255,255,0.96)); tokens from `emails/theme` (`brand`, `colors`, `fonts`).
- `components/draft/OrbitPanels.tsx` (240): `PanelShell` (collapsible aria panel with corner ticks), `BrandPanel` (site identity, services, proof facts from lib/content.ts), `PlanPanel` (shapes, first slice, boundaries, open questions from lib/ming-plans.ts); light-page colors.
- `components/draft/CallAgenda.tsx` (130): `CallAgenda({ agenda, narrow, compact })`.
- `components/draft/CallWhiteboard.tsx` (308): canvas whiteboard drawn with light-background ink; BANNED covers canvas text.
- `lib/stage-float.ts` (60) and `lib/stage-float.test.ts`; `lib/call-visuals.test.ts` (BrandFrame floating flow, GenDeck floating width and pinned controls, 44px nav on narrow, ResourceBoard open row).
- `app/meetings/[token]/page.tsx`: page `<main data-meeting-page>` capped at 1040px with 76px top margin; the joined room already breaks out to `min(1320px, 100vw − 48px)` on viewports ≥1100px (`roomBreakout`).

### Established Patterns
- Inline `CSSProperties` plus `matchMedia` hooks with server snapshot false (hydration-safe); no CSS modules in the room.
- Generative content is allowlisted: no model free text reaches the screen; BANNED (no price, date, effort or team size) covers every surface including canvas text. Do not change the GenUI contract.
- Tests are vitest in `lib/*.test.ts`; components are rendered to static markup in tests where needed.

### Integration Points
- Visual QA: `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/` (`shell.mjs`, `build.mjs`, `entry.tsx`, `run.mjs`, `checks.mjs`, stubs, fixtures; README documents states, viewports and geometry checks such as `bandHits`). It needs `npm run build` first, `/usr/bin/google-chrome` and puppeteer-core from the global bun install. Update its checks for the in-video zones (every room overlay inside the stage rect, none in page flow, band clear above the bottom strip, tab sheet below the face) rather than writing a second harness.
- Phase 30 edits two copy lines in MingRoom.tsx first; start from that copy.

</code_context>

<specifics>
## Specific Ideas

- The look to aim for: a video call where translucent HUD panels hang in the left and right thirds of the frame and the controls float at the bottom, with Ming clear in the middle.
- Keep the existing call-bar glass button style as the seed of the overlay design system.
- Harness evidence (screenshots at 1440x900, 1280x720, 768x1024, 390x844, 360x740 for live-empty, live-plan, chapter, sharing) goes in the phase directory as the visual proof; real video, iOS Safari and Android Chrome stay human checks.

</specifics>

<deferred>
## Deferred Ideas

- Draggable or user-repositionable panels.
- Live device checks on iOS Safari and Android Chrome with real Tavus video (human, needs the allocation).

</deferred>
