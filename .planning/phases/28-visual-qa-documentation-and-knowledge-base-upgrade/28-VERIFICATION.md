---
phase: 28-visual-qa-documentation-and-knowledge-base-upgrade
verified: 2026-10-12T04:30:00Z
status: human_needed
score: 4/4 must-haves verified
covered_files:
  - .env.example
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/28-01-PLAN.md
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/28-01-SUMMARY.md
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/28-02-PLAN.md
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/28-02-SUMMARY.md
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/28-03-PLAN.md
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/28-03-SUMMARY.md
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/entry.tsx
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs
  - MEETINGS-SETUP.md
  - app/meetings/[token]/page.tsx
  - components/draft/CallVisuals.tsx
  - components/draft/MingRoom.tsx
  - docs/ming/09-tools-slides-and-voice.md
  - docs/ming/27-call-visuals.md
  - docs/ming/28-question-checklist.md
  - docs/ming/31-build-plan-and-checklist.md
  - docs/ming/README.md
  - lib/build-plan-pdf.test.ts
  - lib/build-plan-pdf.tsx
  - lib/discovery-checklist.ts
  - lib/stage-float.test.ts
  - lib/stage-float.ts
covered_digest: "v3:sha256:e94089e34aee4911db4128b5ab34c8f236b57f9286978ca2d1ff585031dcce10"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 4/4
  gaps_closed: []
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "Join a real 30-minute call on a phone from the emailed link, and separately from the text link (MEETINGS-SETUP.md QA script steps 1-2)"
    expected: "Stage stays pinned with the call bar and one-line agenda while scrolling; real Tavus video and Daily audio work"
    why_human: "Harness uses a labelled canvas.captureStream() stand-in; no audio proof exists"
  - test: "Join on a laptop and confirm the deck and brand chip sit over the video clear of Ming's face (QA script step 3); assess pinned-stage and PiP feel on real handsets"
    expected: "Overlays clear the face; breakout/pin/PiP/cover-crop feel right on real media aspect ratios"
    why_human: "Geometry is proven against a stand-in ellipse; real face position and cover-crop need eyes"
  - test: "Tap a whiteboard node, use Pin and Ask Ming; request an email and a text mid-call (QA script steps 4-5)"
    expected: "Pin/ask work; each message arrives exactly once"
    why_human: "Live email and SMS delivery cannot be proven without sending"
  - test: "Confirm the draft out loud; end the call; reply STOP (QA script steps 6-8)"
    expected: "'You confirmed' row appears; Build Plan PDF arrives once and Ove receives the blind copy; no further texts after STOP"
    why_human: "Requires the provisioned PAL calling the confirm tool plus live mail/SMS paths"
  - test: "Quiet-hours check (QA script step 9)"
    expected: "No text is sent 8pm-8am Sydney"
    why_human: "Only observable by scheduling the call to end after 8pm Sydney, else covered by the quiet-hours unit path (lib/meetings-attendee.test.ts)"
  - test: "Open the chapter PDF in a real browser (desktop + iOS Safari + Android Chrome)"
    expected: "Chapter slide pixels render correctly; viewer chrome works on both mobile engines"
    why_human: "Headless PDF viewer paints the iframe black; Chrome emulation is not those engines"
  - test: "Run PAL provisioning, web publication and Tavus recrawl as separate authorised steps"
    expected: "node scripts/tavus-pal.mjs creates/updates the PAL; docs and decks publish; recrawl attaches swc-ming documents; --check exits 0"
    why_human: "Explicitly unrun in this phase; needs an authorised session with quota"
audit_acknowledged:
  milestone: v2.1
  at: 2026-10-12
  status: human_needed
---

# Phase 28: Visual QA, Documentation and Knowledge Base Upgrade — Verification Report

**Phase Goal:** The embedded room and the Build Plan PDF are proven in a real browser on phone, tablet and desktop, defects found are fixed, and the docs and knowledge documents describe exactly what shipped in phases 22-27.
**Verified:** 2026-10-12T04:30:00Z (re-verification at HEAD 6ac56ff against code, not summaries)
**Status:** human_needed (all automatable checks pass at HEAD; only the phase-boundary human-deferred items remain)
**Re-verification:** Yes — previous 2026-10-12T02:00:00Z was human_needed 4/4. No gaps to close; this run re-checked every criterion for regressions from phases 22-28 and Greptile rounds landing in the squash merge.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Throwaway harness renders the real room in 10 states × phone/tablet/desktop; screenshots inspected; overlaps/clips/scroll/targets/contrast fixed with regression tests where practical; state-by-viewport table recorded (QA-01) | ✓ VERIFIED | qa-harness/ holds README + build/run/checks/shell/entry/fixtures/stubs; README honesty section matches shell (stand-in labelled, Chrome≠iOS/Android, no audio); 28-01-SUMMARY.md round-3 table (56 cells: 40 PASS, 16 FIXED, 0 OPEN); stage-float helpers + room fixes present at HEAD (see Artifacts) |
| 2 | Build Plan PDF for each of the five plan ids renders at most two pages, no clipped text, inspected visually (QA-02) | ✓ VERIFIED | `npx vitest run lib/build-plan-pdf.test.ts` → 18/18 pass incl. pageCount guard (≤2 for all five plans + stress + empty, validated against pdftoppm counts); attendee wording `Still to cover with Ove:` + `not.toContain("Next:")` pinned; seven-PDF raster QA recorded in 28-02-SUMMARY.md |
| 3 | docs/ming 09, 27, 28, 31, README and MEETINGS-SETUP.md (env names, blind copy, unrun steps, human QA script) match merged code; BANNED clean (DOC-13, DOC-14) | ✓ VERIFIED | 09: thirteen tools + swc_confirm_draft + dated 4,994/4,984 token budget (both dry runs re-run here print 4994/4984); 27: OIDC-or-key + GENUI_MODEL + throttle/TTL/cap constants; 28: q7 reworded in code (`lib/discovery-checklist.ts:19`) with order/22-8 split pinned; 31: blind copy via bcc; README 33 docs + thirteen-line; SETUP nine-step QA script + harness subsection; .env.example names only (empty `AI_GATEWAY_API_KEY=`, `GENUI_MODEL=`) |
| 4 | npm test, lint and build pass; no provider write, Tavus call, live email or SMS; every human-deferred check listed with its exact manual step | ✓ VERIFIED | Orchestrator integrated gates recorded (tsc 0, build pass, 68 files/907 tests, lint 0 errors, dry runs 4,994/4,984); verifier ran only single-file vitest (PDF 18/18, stage-float+checklist 16/16); no live calls made; 7 human_verification items in frontmatter with exact manual steps |

**Score:** 4/4 truths verified (0 present-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| qa-harness/README.md + build.mjs/run.mjs/checks.mjs/shell.mjs/entry.tsx/fixtures/cards.ts/stubs (5) | Rerunnable harness sources matching README | ✓ VERIFIED | All files on disk; README aliases (convex/react, daily-js, next/link, next/navigation, ConvexProvider, @) match stub files; honesty limits stated (lines 142-144) |
| 28-01-SUMMARY.md | State-by-viewport PASS/FIXED/OPEN table + human-deferred list | ✓ VERIFIED | Round-3 56-cell table present (20 PASS/FIXED/OPEN hits by grep); rounds 1-2 retained as method history |
| lib/stage-float.ts | Face-band + float + breakout + canvas helpers | ✓ VERIFIED | FACE_BAND 0.3/0.7, floatingDeckWidth, brandFrameFits, roomBreakout, stageCanvasHeight/MinHeight all present |
| components/draft/MingRoom.tsx | Breakout, join scroll, pinned narrow stage, focus preventScroll | ✓ VERIFIED | roomBreakout wired (line 363), scrollIntoView on join (727), preventScroll focus (709/714), sticky maxHeight header-relative (792), stageCanvas helpers (798/867) |
| components/draft/CallVisuals.tsx | Deck controls outside body scroller, labelled region | ✓ VERIFIED | Deck body tabIndex/role/label scroller (236), controls row below |
| app/meetings/[token]/page.tsx | HUD-off + 76px header clearance | ✓ VERIFIED | HUD_OFF rule (17), applied in both mains (22/44), margin 76px (21/43) |
| lib/build-plan-pdf.tsx + lib/build-plan-pdf.test.ts | Fixed renderer + automated two-page guard | ✓ VERIFIED | sceneChecklistLine attendee wording; pageCount helper; ≤2 assertions for 5 plans + stress + empty; 18/18 pass |
| docs 09/27/28/31, README, MEETINGS-SETUP.md, .env.example | Match merged code, names only | ✓ VERIFIED | Spot-checked per Truth 3; no secret values in .env.example |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| qa-harness esbuild bundle | REAL MingRoom/LiveCompanionDraft | aliases, no product-code edits for harness | ✓ WIRED | Stubs cover only convex/react, daily-js, next/*; product imports untouched |
| Fixture data | Ten states via real paths | roomAccess/RoomSession/slideView/openChapter/genui | ✓ WIRED | entry.tsx drives states through real code paths (per README + SUMMARY) |
| Component fixes | Re-proven by harness re-run | before/after screenshots + geometry JSON | ✓ WIRED | 28-01-SUMMARY records before/after pairs per defect |
| lib/build-plan-pdf.test.ts | lib/build-plan-pdf.tsx | pdfText inflateSync + pageCount on rendered bytes, never source text | ✓ WIRED | 18/18 pass at HEAD |
| Docs claims | Code symbols | tool count, gating constants, bcc, checklist line | ✓ WIRED | Verified line-by-line (see Truth 3) |

### Data-Flow Trace (Level 4)

Not applicable — no new data pipeline in this phase; PDF renderer input (buildPlanScene fixtures) and room fixture paths verified via tests above.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| PDF two-page guard + attendee wording | `npx vitest run lib/build-plan-pdf.test.ts` | 18/18 pass | ✓ PASS |
| Stage-float thresholds + checklist order | `npx vitest run lib/stage-float.test.ts lib/discovery-checklist.test.ts` | 16/16 pass | ✓ PASS |
| Prompt budget figures | `node scripts/tavus-pal.mjs --dry-run[--outbound]` | 4994 / 4984 tokens, match doc 09 | ✓ PASS |
| Full suite / build / lint | orchestrator-owned (not re-run) | 68 files / 907 pass; tsc 0; build pass; lint 0 errors | ✓ PASS (recorded) |

### Probe Execution

No phase-declared probes. Step 7c: SKIPPED (no probe-*.sh in scope).

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| QA-01 | 28-01 | Room proven in browser harness, defects fixed | ✓ SATISFIED | Truth 1 |
| QA-02 | 28-02 | Build Plan PDFs ≤2 pages, inspected | ✓ SATISFIED | Truth 2 |
| DOC-13 | 28-03 | docs/ming + SETUP match merged code | ✓ SATISFIED | Truth 3 |
| DOC-14 | 28-03 | Env names + human QA script documented | ✓ SATISFIED | Truth 3 + 9-step script at MEETINGS-SETUP.md:243 |

### Anti-Patterns Found

None in phase-owned implementation files. No TODO/FIXME/placeholder/empty-handler patterns found in the verified artifacts; docs fenced case-study placeholders are by threat-model design (angle-bracket, docs-only).

### Human Verification Required

Seven items in frontmatter (identical to previous report — the phase boundary, not regressions): real video/audio (steps 1-2), real-media overlays/PiP (step 3), live email+SMS (steps 4-5, 7), confirm+STOP (steps 6, 8), quiet hours (step 9), chapter-PDF pixels on iOS Safari/Android Chrome, provisioning/publication/recrawl. Stand-in video, headless-black PDF iframe, and Chrome-emulation limits are stated honestly in the harness README and MEETINGS-SETUP.md.

### Gaps Summary

No gaps. Every automatable element of all four success criteria is evidenced at HEAD 6ac56ff with no regressions from the later squash-merged work. `human_needed` reflects only the declared boundary (real video/audio, mobile engines, live delivery, authorised provisioning), each with its exact manual step. Superseded wording note: token figures moved 4992/4982 → 4,994/4,984 across Greptile doc rounds; doc 09 carries the current measured numbers dated 2026-10-12 with drift wording — judged as intent-met, not a gap.

---

_Verified: 2026-10-12T04:30:00Z_
_Verifier: Ver28 (goal-backward: code at HEAD, not summaries)_
