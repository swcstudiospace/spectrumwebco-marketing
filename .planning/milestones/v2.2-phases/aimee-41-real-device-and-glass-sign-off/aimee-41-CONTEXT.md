# Phase 41: Real-Device and Glass Sign-off - Context

**Gathered:** 2026-10-14
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss), curated by the orchestrator from ROADMAP.md, REQUIREMENTS.md and MEETINGS-SETUP.md ("Human QA script", "Visual QA harness"). Tags: [owner] decided by the owner, [orchestrator] made at the orchestrator's discretion from that evidence.

<domain>
## Phase Boundary

Close DEV-01 to DEV-07: the room works and reads well on a real iPhone (iOS Safari), a real Android phone (Android Chrome) and a laptop over real Tavus video, and the owner rules on the 0.70 glass tint. This is the owner's device pass (QA script steps 1 to 3), run in the same sitting as phases 40 and 42 on the same live call.

The devices, the joins, the screen reader and the sign-off are the owner's. The executor performs no live action and changes no product code. Its work is the device runbook, the results file and the gaps list.

Out of scope: the call content and emails (phase 40), STOP, quiet hours and verification closeout (phase 42), and any code or style change. A change request on the glass tint or a layout defect is filed as a gap or a change request and handled through its own phase.
</domain>

<decisions>
## Implementation Decisions

- **D-01 [owner]:** Phase 41 depends on phase 39 (text-link joins need a confirmed number) and runs inside phase 40's session; it spends no allocation of its own.
- **D-02 [orchestrator]:** The plan is an owner runbook of `checkpoint:human-verify` tasks, one per DEV requirement, each with the device and browser, the exact action, the expected observation and the evidence to record. Evidence is the owner's pass, fail or gap per row plus screenshot references; screenshots stay outside the repo or are masked, and no email, phone number or transcript is copied into a planning file. One results file in this phase directory holds one row per DEV id.
- **D-03 [orchestrator]:** Checks come straight from the success criteria:
  - DEV-01 and DEV-02: join from the emailed link and separately from the text link; the stage stays pinned under the header, the call bar stays reachable, nothing scrolls sideways, touch targets are at least 44px and the Agenda sheet reads over the lower video.
  - DEV-03: on a laptop the left and right columns sit on the video clear of the middle face band, with the caption in the bottom strip.
  - DEV-04: every overlay and caption stays readable through the 0.70 glass tint over real Tavus video, including busy frames and `backdrop-filter` on both phone browsers.
  - DEV-05: the owner records a sign-off on 0.70 or a change request after the first real call. The 0.70 value is the owner's 2026-10-12 decision and stays unless he records a change request.
  - DEV-06: the 3D stage stays sharp on a real devicePixelRatio 3 phone through real zoom and screen moves.
  - DEV-07: VoiceOver or TalkBack announces "Chapter deck: How we build, page 6" when a cue asks for a page past the end of the overview deck.
- **D-04 [orchestrator]:** The text-link joins use the phone number confirmed in phase 39 and are unverified for memory by design (phase 37.1): no memory tags, nothing retained, nothing recalled. That is expected, not a defect.
- **D-05 [orchestrator]:** The phase-28 harness (`.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/`) is the automated reference for geometry. The owner's real-device results are compared with its checks only to explain a difference, never to replace a real observation.

### Claude's Discretion

- The runbook layout and the results-file columns.
</decisions>

<code_context>
## Existing Code Insights

- MEETINGS-SETUP.md "Human QA script" steps 1 to 3 and "Visual QA harness (what automation proved)" list what is already proven offline and what only a real device can prove.
- Room components: `components/draft/MingRoom.tsx`, `components/draft/LiveCompanionDraft.tsx`.
</code_context>

<specifics>
## Specific Ideas

- Record the exact iOS and Android versions and browsers in the results file so a failure can be reproduced.
</specifics>

<deferred>
## Deferred Ideas

- A change to the glass tint, if the owner asks for one after the call, is a new piece of work, not part of this phase.
</deferred>

## Wave 3 Unit 3C hermetic leg (SPE-34650 / SPE-35597, 2026-11-21)

- **Scope (hermetic only, mocked integrations):** stage/call-bar layout,
  the ≥44px touch-target floor, and glass-tint readability asserts against
  the fake harness (`e2e/support/fake-supabase.mjs`) in the new spec
  `e2e/room-hermetic.spec.ts`, planned in `aimee-41-03-PLAN.md` and
  recorded in `aimee-41-SUMMARY.md`. No route, `app/api/**` or audit-gate
  implementation change. The 0.70 tint is pinned, never changed.
- **Hermetically provable (results in the SUMMARY):** tint/blur constants
  and contrast over a worst-case white frame; narrow 44px floor; pure
  `stageLayout` geometry across 320-1920px (zones in stage, columns clear
  of the face band, call bar in the bottom strip, PiP never intersected);
  offline meeting shells (no blank, no sideways scroll); fake `/health`.
- **Owner-blocked (resume):** real iPhone/Android joins, laptop columns,
  glass over real Tavus video, the owner 0.70 sign-off or change request,
  DPR-3 sharpness and the VoiceOver/TalkBack announcement. The joined room
  cannot mount offline (Convex offline, no Daily session), so the joined
  DOM and the EC-40 unsupported-browser fallback DOM are unreachable
  hermetically and stay blocked, not assumed.
- **Sync key (n5 §5):** `SPE-34645|SPE-34650|blocked|41`. No hosting
  restoration is claimed. The phase is not complete until the owner fills
  RESULTS inside phase 40's live session.
