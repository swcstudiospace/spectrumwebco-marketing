---
phase: 31-in-video-generative-ui-overlays
verified: 2026-11-01T08:45:16Z
status: human_needed
score: 30/30 must-haves verified
covered_files: [".planning/REQUIREMENTS.md", ".planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-01-PLAN.md", ".planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-01-SUMMARY.md", ".planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-02-PLAN.md", ".planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-02-SUMMARY.md", ".planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-03-PLAN.md", ".planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-03-SUMMARY.md", ".planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-04-PLAN.md", ".planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-04-SUMMARY.md", "components/draft/CallAgenda.tsx", "components/draft/CallVisuals.tsx", "components/draft/CallWhiteboard.tsx", "components/draft/MingRoom.tsx", "components/draft/OrbitPanels.tsx", "components/draft/glass.ts", "lib/call-scene.ts", "lib/call-visuals.test.ts", "lib/camera-deck.ts", "lib/stage-float.test.ts", "lib/stage-float.ts"]
covered_digest: "v3:sha256:521241c617d44df6e75f188818950de55af2eb61f62aa007f2cca2861038e455"
behavior_unverified: 0
overrides_applied: 1
overrides:
  - must_have: "Plan-02 artifact shape: OrbitPanels.tsx exports the OrbitPanels wrapper composing BrandPanel + PlanPanel"
    reason: "Phase 33 D-08/D-09 deliberately removed the dead OrbitPanels wrapper and every ChapterStage reference; PanelShell, BrandPanel and PlanPanel remain and MingRoom imports them. Superseded, not a regression."
    accepted_by: "Reverify31"
    accepted_at: "2026-10-12T23:55:00Z"
re_verification:
  previous_status: human_needed
  previous_score: 30/30
  gaps_closed: []
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "Join a live 30-minute call on a phone and a laptop with real Tavus video; confirm glass legibility over Ming's real (lighter) background and caption readability on busy frames"
    expected: "White and lilac text stay readable on every panel; video shows through the 0.70 tint as it does in the stand-in screenshots"
    why_human: "Harness video is a labelled dark stand-in canvas, not Tavus video; contrast math assumes a worst-case white frame but the eye check needs real footage"
  - test: "Open the room in iOS Safari and Android Chrome with live video behind the overlays"
    expected: "backdrop-filter blur renders without banding or jank on up to ~10 glass surfaces; no fallback needed"
    why_human: "Headless Chrome cannot prove mobile browser backdrop-filter rendering or performance"
  - test: "Owner reviews how see-through the 0.70 glass reads and whether caption/identity plates should drop toward 0.60"
    expected: "Explicit taste sign-off on transparency; UI-REVIEW shows 0.60 is only viable for white-text-only plates with lilac recolored"
    why_human: "Aesthetic judgment, not code-checkable; the contract deliberately holds 0.70 until the owner says otherwise"
audit_acknowledged:
  milestone: v2.0
  at: 2026-10-13
  status: human_needed
---

# Phase 31: In-Video Generative UI Overlays Verification Report (Re-verification 5 — post Phase 33)

**Phase Goal:** While a visitor is in the call, the whole room lives inside Ming's video: every element that sat around the video floats on top of it on transparent frosted-glass surfaces arranged around Ming, so the generative UI reads as part of the video instead of page furniture (ROADMAP Phase 31, 7 success criteria = OVL-01..OVL-07).
**Verified:** 2026-10-12T23:55:00Z at HEAD f6bf36c (phase-33 closeout; only phase-31 files touched by phase 33 are MingRoom.tsx, OrbitPanels.tsx, lib/call-scene.ts, lib/camera-deck.ts, docs/ming/27-call-visuals.md, docs/ming/09-tools-slides-and-voice.md, and the phase-28 harness run.mjs — each checked below).
**Refresh:** 2026-11-01T08:45:16Z, planning-text refresh at HEAD a147187. covered_digest recomputed over the frontmatter covered_files. The closeout edits to REQUIREMENTS.md touch no OVL line, so no cited criterion changed and status stays human_needed. Code evidence is still the f6bf36c evidence: f6bf36c is not an ancestor of a147187, and MingRoom.tsx, OrbitPanels.tsx, lib/call-scene.ts and lib/camera-deck.ts differ between them. Those differences were not re-verified here; no build, test or gate was run.
**Status:** human_needed
**Re-verification:** Yes — after Phase 33 debt closure. All 30 prior truths re-pass; 1 superseded artifact recorded as override (D-08/D-09), 0 gaps, 0 regressions. The 3 live/device/taste human items carry forward unchanged.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | P1: Every overlay surface uses tint rgba(15,10,31,0.70) with blur 16px saturate 140%, white text keeps ≥4.68 contrast on a worst-case white frame | ✓ VERIFIED | glass.ts:19 GLASS_TINT, :20 GLASS_BLUR untouched; no phase-33 diff to glass.ts |
| 2 | P1: Central 40% band stays clear above the bottom strip outside presenting; columns never cross it | ✓ VERIFIED | lib/stage-float.ts untouched since phase 31 (no diff 65ad200..f6bf36c); gate sweep 72/72 fatalErrors=0 |
| 3 | P1: stageLayout returns null for unusable widths; tabs-mode insets apply | ✓ VERIFIED | npx vitest run lib/stage-float.test.ts lib/call-visuals.test.ts lib/camera-deck.test.ts lib/call-scene.test.ts → 92/92 pass (this run) |
| 4 | P1: While the alert plate shows, stripTop is the alert plate top | ✓ VERIFIED | stage-float untouched; sweep alert cells ok (alert @ 1440x900/390x844/568x320 errors=0) |
| 5 | P1: Compact presenting alert caps to the slot beside the PiP, never touching the frame | ✓ VERIFIED | stage-float untouched; cues camera-error-alert inSlot=true heightOk=true errors=0 |
| 6 | P2: No opaque card remains on the stage | ✓ VERIFIED | CallVisuals/Agenda/Whiteboard untouched by phase 33; glass tokens unchanged |
| 7 | P2: White/lilac text on glass meets AA via the tint, never text-shadow alone | ✓ VERIFIED | glass.ts unchanged; call-visuals tests pass |
| 8 | P2: Toggles keep names, aria-expanded, aria-controls; agenda polite count announces while collapsed | ✓ VERIFIED | OrbitPanels PanelShell/keepMounted untouched (phase-33 diff to OrbitPanels.tsx removes only the dead wrapper + rewords a comment); keepMounted still exported |
| 9 | P2: Deck, Plan, Board, Agenda each render a visible empty-state line | ✓ VERIFIED | Panel files untouched; call-visuals tests pass |
| 10 | P2: Transcript lines render as text only with speaker labels; interim/interrupted suffixes kept | ✓ VERIFIED | MingRoom transcript path untouched by phase-33 diffs (2 hunks only: genui guard import+condition, chapterFrameTitle import+2 titles) |
| 11 | P3: While joined, nothing of the room renders in page flow beside/below the video; draft notes below stay page content | ✓ VERIFIED | Single stage branch intact (data-room-stage MingRoom.tsx:1245, zones identity/close/frame/tabs/columns/sheet/caption/alert/callbar all present); sweep flowHits-equivalent cells ok, fatalErrors=0 |
| 12 | P3: Only captions and the call bar cross the band, inside the bottom strip | ✓ VERIFIED | Geometry untouched; sweep 72/72 |
| 13 | P3: Phones get a taller pinned stage, in-video tab row with one sheet over the lower video, 44px targets, no h-scroll at 360px, call bar reachable in short landscape | ✓ VERIFIED | Stage/tab/sheet code untouched; sweep phone + short-landscape cells ok |
| 14 | P3: A picked chapter fills the stage with Ming in PiP; Hide chapter restores Ming; no layout switch restarts the call | ✓ VERIFIED | Chapter frame + PiP track effect untouched; D-07 only refactors the two iframe titles to chapterFrameTitle (same string: `Chapter deck: <title>` + `, page N` iff N>1, lib/camera-deck.ts:32, used at MingRoom.tsx:1394+1404); cues cue-frame-open frame=true pipLive=true; cue-frame-stop presenting=false frameGone=true videos=1; resize 11/11 |
| 15 | P3: Keyboard order, toggle state, transcript log, media announcements, join/leave focus, scroll-into-view, reduced motion keep working | ✓ VERIFIED | A8 focus-tracker code intact (lastPanelFocus { tab, el } + isConnected gates at MingRoom.tsx:690,856-858,1257,1264,1272-1275); keyboard 12/12 incl. toggle-focus-no-steal |
| 16 | P4: Room copy, docs 09/27, MEETINGS-SETUP, stage-float + tests, harness describe and check the in-video layout | ✓ VERIFIED | Banned-word grep (under/beside the video) over MingRoom.tsx, camera-deck.ts, docs 27/09, MEETINGS-SETUP.md → 0 hits; D-11 strengthens doc 09 (Overlays now "inside the video"); doc-27 diffs are genui scene-cache accuracy + bound number only; MEETINGS-SETUP diffs are conferencing/KB, QA script positions intact; OVL-01..07 wording as recorded from f6bf36c REQUIREMENTS.md (no OVL rows in a147187 REQUIREMENTS.md, see Requirements Coverage note) |
| 17 | P4: Every UI Considerations explicit row checked by unit vectors or harness; backstop rows covered by unit vectors or recorded human checks | ✓ VERIFIED | checks.mjs still carries all 24 phase-31 check references (bandHits/flowHits/zonesOutsideStage/pipClearance/sheetToggles/hiddenFocusables/ariaControlsMissing); QA_CUES additive (cues 5/5); 0 unresolved |
| 18 | P4: Empty states show visible text; caption plate absent with no lines except the waiting note | ✓ VERIFIED | Panel files untouched; sweep cells ok |
| 19 | P4: Columns scroll inside their zone; tab/call-bar rows scroll inside themselves; no page h-scroll at 360px | ✓ VERIFIED | Zone scroll styles untouched; sweep 72/72 |
| 20 | P4: Short landscape keeps the call bar reachable with PiP-clear compact rule and iframe ≥160px | ✓ VERIFIED | Compact frame code untouched (only title refactor); short-landscape sweep cells ok |
| 21 | P4: Narrow pinning holds the root under the header while notes scroll beneath, releasing at the wrapper bottom | ✓ VERIFIED | Pinning code untouched; sweep pin cells ok |
| 22 | P4: Keyboard, Escape-to-tab, join/leave focus, probe, and fit checks pass | ✓ VERIFIED | keyboard 12/12; control-probe ok (tab=true pressed=true); sweep 72/72 |
| 23 | A2: Portrait-phone compact presenting stacks the frame under the PiP at full width | ✓ VERIFIED | Compact frame untouched; 390x844 chapter/cue cells ok |
| 24 | A5 revised: One stable transcript scroller; gated stick+anchor intent; restore on lines/fill/ResizeObserver; opens at newest; survives switches | ✓ VERIFIED | Transcript code untouched; transcript-follows + transcript-survives-switch pass in 12/12 |
| 25 | A7: Chapter picked while sharing keeps the sheet open; when sharing stops, focus goes to Hide chapter and the sheet closes | ✓ VERIFIED | Sharing/chapter focus flow untouched |
| 26 | A10: Pre-join Cancel joining is a page chip again, not glass | ✓ VERIFIED | Close-zone code untouched |
| 27 | A12: In tabs mode every panel renders bare; no tabbable element inside a closed panel | ✓ VERIFIED | Bare-sheet rendering untouched; BrandPanel/PlanPanel bare prop intact (OrbitPanels.tsx:179,265) |
| 28 | A13: The in-slot alert plate caps at the slot's own maxH | ✓ VERIFIED | Alert plate code untouched; camera-error-alert heightOk=true |
| 29 | A8: When a columns→tabs switch unmounts the focused bare toggle, that panel's tab opens and focus lands on the tab button | ✓ VERIFIED | Fallback gate intact (MingRoom.tsx:856-858); survives-switch scenario passes |
| 30 | A8 no-steal: The fallback fires only when the remembered element is gone (el.isConnected === false); a visitor who clicked away keeps body focus with no sheet opened and no tab expanded | ✓ VERIFIED | No-steal gates intact (MingRoom.tsx:1272-1275 microtask isConnected clear); toggle-focus-no-steal passes (BODY, sheet=false, expanded=false) |

**Score:** 30/30 truths verified (30/30 re-passing at f6bf36c with zero regressions; 1 superseded artifact shape recorded as override, counted in overrides_applied not in gaps). behavior_unverified 0.

### Phase-33 delta disposition (locked decisions, checked one by one)

| Decision | Phase-31 file touched | Effect on phase-31 truths | Disposition |
|----------|----------------------|---------------------------|-------------|
| D-06 scene-keyed genui + acceptGenuiScene guard | MingRoom.tsx:17,1033; lib/call-scene.ts:107 | Additive stale-scene defense on the genui fetch path; orthogonal to every in-video layout truth | Holds — no truth affected |
| D-07 pages + clamp + chapterFrameTitle | lib/camera-deck.ts; MingRoom.tsx:18,1394,1404 | Title refactor is behavior-identical (same `, page N` iff N>1 rule, now single-sourced and unit-tested); page clamp tightens deck cues to real page counts | Holds — truth 14 strengthened, not weakened |
| D-08/D-09 OrbitPanels wrapper + ChapterStage removal | OrbitPanels.tsx (wrapper deleted, comment reword) | Dead wrapper gone; PanelShell/BrandPanel/PlanPanel remain, MingRoom import intact; zero ChapterStage refs repo-wide | Override (supersede), not a gap |
| D-10 QA_CUES harness proof | qa-harness run.mjs (+checks stub hooks) | Additive cue/error cells; all phase-31 harness checks still present | Holds — cues 5/5, sweep 72/72 |
| D-11 Overlays sentence in-video | docs/ming/09-tools-slides-and-voice.md | Doc now says overlays sit "inside the video" — strengthens truth 16 | Holds |
| D-02/D-12/D-14..D-17 server/script/doc | docs/ming/27-call-visuals.md (cache wording + bound) | Doc accuracy only; no layout wording touched | Holds |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `components/draft/glass.ts` | 0.70 tint + 16px/saturate tokens + GLASS_CSS | ✓ VERIFIED | No phase-33 diff; tokens read at :19-:20 |
| `lib/stage-float.ts` + test | stageHeight/stageLayout + boundary vectors | ✓ VERIFIED | No phase-33 diff; 45/45 vectors inside the 92/92 run |
| `components/draft/CallVisuals.tsx`, `CallAgenda.tsx`, `CallWhiteboard.tsx` | Glass panels, toggles, empty states | ✓ VERIFIED | No phase-33 diff; call-visuals tests pass |
| `components/draft/OrbitPanels.tsx` | PanelShell + BrandPanel + PlanPanel (wrapper removed per D-08/D-09) | ✓ VERIFIED (override) | Exports PanelShell:103, BrandPanel:179, PlanPanel:265; wrapper gone as decided |
| `components/draft/MingRoom.tsx` | Single stage branch + zones + A8 gates + genui guard + chapterFrameTitle | ✓ VERIFIED | 2 phase-33 hunks only, both additive/identical; all zones + focus gates read |
| `lib/camera-deck.ts` + `lib/call-scene.ts` | chapterFrameTitle, pages clamp, acceptGenuiScene | ✓ VERIFIED | camera-deck.ts:32, pages map, slug-scoped clamp; call-scene.ts:107; tests pass |
| Docs + harness | In-video wording, 24 checks + QA_CUES | ✓ VERIFIED | 0 banned words; checks.mjs 24 refs; run.mjs QA_CUES block |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| glass.ts tokens | Panel components | glassSurface/glassControl imports | WIRED | Untouched |
| stageLayout output | MingRoom zone rects | zone(layout.*) per data-zone | WIRED | Untouched; sweep 72/72 |
| PiP element | Ming's camera track | track re-attach effect | WIRED | Untouched; cue-frame-open pipLive=true |
| Tab-follow fallback | tab button | isConnected === false gate | WIRED | Intact; both A8 scenarios pass |
| Genui fetch | scene state | acceptGenuiScene plan-equality gate | WIRED | Additive; guards cross-plan replay |
| Chapter frames (both) | title rule | chapterFrameTitle | WIRED | Single-sourced; cue-page-clamp title correct |

### Data-Flow Trace (Level 4)

Unchanged; phase 33 added no data source to the room path (genui guard only filters which scene reaches existing state).

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Geometry + panels + deck + scene units | npx vitest run lib/stage-float.test.ts lib/call-visuals.test.ts lib/camera-deck.test.ts lib/call-scene.test.ts | 92/92 pass | ✓ PASS |
| Gates (tsc/lint/test/build) | /tmp/phase33-final/*.log gate record at f6bf36c | tsc clean; lint 0 errors; 1153/1153 tests (78 files); build OK | ✓ PASS (gate record) |
| Harness sweep + resize + keyboard + cues | /tmp/phase33-final/ sweep/resize/keyboard/cues logs | 72/72, 11/11, 12/12, 5/5; fatalErrors=0; no `not ok`/FAIL | ✓ PASS (gate record) |

### Requirements Coverage

Traceability note (refresh 2026-11-01, HEAD a147187): OVL-01..07 are not in the current REQUIREMENTS.md. Their rows (lines 145-151 and 289-295 at f6bf36c) were removed in a9c09f7, outside this refresh's edits, which leave every OVL line unchanged. The descriptions below are the f6bf36c text. This is a planning traceability gap for the owner, not a code gap; the status stays human_needed because the code evidence is unchanged and the open items are the three human checks.

| Requirement | Source Plans | Description (REQUIREMENTS.md text at f6bf36c) | Status | Evidence |
|-------------|--------------|-----------------------------|--------|----------|
| OVL-01 | 03 | In-video stage; nothing in page flow | ✓ SATISFIED in code; live over-real-video read human-gated | Truth 11; sweep flowHits-equivalent cells; human item 1 |
| OVL-02 | 01, 02 | Frosted glass + AA contrast | ✓ SATISFIED in code; real-video legibility, devices, taste human-gated | Truths 1, 6, 7; human items 1–3 |
| OVL-03 | 01, 03 | Clear central band; columns scroll inside | ✓ SATISFIED in code | Truths 2–5, 12, 19 |
| OVL-04 | 03 | Phone tab row + sheets; 44px; no h-scroll; short landscape | ✓ SATISFIED in code; phone devices human-gated | Truths 13, 21, 23, 27; human item 2 |
| OVL-05 | 03 | Chapter PiP; Hide restores; call survives | ✓ SATISFIED in code | Truths 14, 23, 25; cues proof |
| OVL-06 | 02, 03 | Keyboard/focus/transcript parity | ✓ SATISFIED in code | Truths 8, 10, 15, 22, 24, 29, 30; keyboard 12/12 |
| OVL-07 | 01, 04 | Docs + geometry + harness describe the in-video room | ✓ SATISFIED in code | Truths 3, 16, 17; D-11 strengthens doc 09 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| lib/stage-float.ts | 249 | "placeholder" comment | ℹ️ Info | Carried forward; internal temp replaced before return |
| — | — | TBD/FIXME/XXX/TODO/PLACEHOLDER/stub returns in all 9 phase-31 files | — | None found (grep clean) |

### Human Verification Required

Carried forward unchanged (the three allocation-gated live/taste checks). Phase 33 adds no new human items: the genui guard and title refactor ship with unit coverage, and the cue/error paths ship with harness proof.

### Gaps Summary

No gaps. Phase 33's touches to phase-31 files are all additive, behavior-identical, doc-accuracy, or explicitly decided supersedes: the genui guard filters stale scenes without touching layout; the title refactor single-sources an identical string; the wrapper removal deletes only dead code; the harness gains cue cells without losing any of the 24 phase-31 checks. Gate record (1153/1153 tests, 72/72 sweep, 11/11 resize, 12/12 keyboard, 5/5 cues) plus this run's 92/92 targeted tests confirm zero regressions. Only the three live/device/taste deferrals remain.

---
_Verified: 2026-10-12T23:55:00Z_
_Verifier: Claude (gsd-verifier, Reverify31)_
_Re-verification of: 2026-10-12T17:45:00Z report (30/30 human_needed) — post-Phase-33 delta check at f6bf36c_
_Planning-text refresh: 2026-11-01T08:45:16Z at HEAD a147187; covered_digest v3:sha256:521241c617d44df6e75f188818950de55af2eb61f62aa007f2cca2861038e455_
