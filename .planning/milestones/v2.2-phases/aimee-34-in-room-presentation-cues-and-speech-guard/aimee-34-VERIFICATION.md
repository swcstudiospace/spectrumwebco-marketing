---
phase: 34-in-room-presentation-cues-and-speech-guard
verified: 2026-11-26T15:06:30Z
status: gaps_found
score: 4/4 must-haves verified
verified_head: c9628b81433d035619d8d82f64481220a3625d81
covered_files: [".env.example", ".planning/milestones/v2.2-REQUIREMENTS.md", ".planning/milestones/v2.2-phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-01-PLAN.md", ".planning/milestones/v2.2-phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-01-SUMMARY.md", ".planning/milestones/v2.2-phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-02-PLAN.md", ".planning/milestones/v2.2-phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-02-SUMMARY.md", ".planning/milestones/v2.2-phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-03-PLAN.md", ".planning/milestones/v2.2-phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-03-SUMMARY.md", ".planning/milestones/v2.2-phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-04-PLAN.md", ".planning/milestones/v2.2-phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-04-SUMMARY.md", ".planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/checks.mjs", ".planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs", "components/draft/MingRoom.tsx", "convex/lib/draft.test.ts", "convex/lib/draft.ts", "convex/lib/room.ts", "convex/meetings.test.ts", "convex/outbound.test.ts", "convex/room.ts", "convex/voice.ts", "lib/camera-deck.test.ts", "lib/camera-deck.ts", "lib/env-example.test.ts", "lib/room-events.test.ts", "lib/room-events.ts", "lib/room-session.test.ts", "lib/room-session.ts", "lib/tavus-drift.test.ts", "lib/tavus-drift.ts", "scripts/convex-env.mjs", "scripts/tavus-pal.mjs"]
covered_digest: "v3:sha256:577cbe8b3a53e5b52289787e249c87587865ca17a63e5714dd41fa1372df959d"
behavior_unverified: 0
overrides_applied: 0
previous_status: human_needed
previous_score: "4/4 success criteria verified (bb70a9a, 2026-11-18)"
re_verification:
  previous_status: human_needed
  previous_score: "4/4 success criteria verified (bb70a9a, 2026-11-18)"
  gaps_closed:
    - "Stale digest refreshed: covered_files/covered_digest regenerated via query verification.fingerprint over the current tree (32 covered inputs); verification.status previously reported stale on 3 moved files (v2.2-REQUIREMENTS.md, 04-PLAN, 04-SUMMARY)"
  gaps_remaining:
    - "Formal review, security, Nyquist and UI gates still pending at HEAD (REVIEW current_review_status pending_authorized_reviewer; SECURITY draft/open; VALIDATION partial/Nyquist false; UI review historical) — this refresh's targets, not yet run"
    - "T-34-SC supply-chain decision still open at HEAD (11 high / 4 low npm records per SECURITY/ROADMAP, no in-range fix) — owner decision"
    - "SEC-OUTBOUND-01/02 (MAJOR, A10 co-review open) — source fixes do not close them"
    - "Native QA approval (owner) open; live Tavus cue/share remains phase 40 CALL-04, device/screen-reader remains phase 41 DEV-01..07"
  regressions: []
gaps:
  - truth: "Formal review, security, Nyquist and UI gates green at HEAD"
    status: failed
    reason: "REVIEW.md current_review_status=pending_authorized_reviewer (historical 2026-10-13 issues_found scope); SECURITY.md draft/open; VALIDATION partial with Nyquist false; this refresh did not run those gates (out of scope for this writer) — code truths pass but phase cannot be signed passed"
    artifacts:
      - path: ".planning/milestones/v2.2-phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-REVIEW.md"
        issue: "current_review_status pending_authorized_reviewer"
      - path: ".planning/milestones/v2.2-phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-SECURITY.md"
        issue: "draft/open gate status at HEAD"
      - path: ".planning/milestones/v2.2-phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-VALIDATION.md"
        issue: "partial / Nyquist false"
    missing:
      - "Run and land formal review, security, Nyquist and UI gates at HEAD; re-verify after"
  - truth: "T-34-SC supply-chain decision resolved"
    status: failed
    reason: "Still open at HEAD: 11 high / 4 low npm records with no in-range fix; owner decision required. Recorded as gap, not passed"
    artifacts:
      - path: ".planning/milestones/v2.2-phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-SECURITY.md"
        issue: "T-34-SC open at HEAD"
    missing:
      - "Owner accept/waive/repair decision with dated exception"
  - truth: "SEC-OUTBOUND-01/02 closed by A10 co-review"
    status: failed
    reason: "Two actual A10 MAJOR findings remain open at HEAD; source fixes do not close them; A10 re-review required"
    artifacts:
      - path: ".planning/milestones/v2.2-phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-VERIFICATION.md"
        issue: "SEC-OUTBOUND-01/02 open"
    missing:
      - "Final remediation proof plus A10 re-review"
human_verification:
  - test: "Native QA approval (owner) on the phase-34 room behaviour"
    expected: "Owner-approved native QA at HEAD; phase cannot pass without it"
    why_human: "Owner judgment; no programmatic check can supply approval"
  - test: "Live Tavus presentation cue/share with real signals (phase 40 CALL-04); real-device/screen-reader/glass (phase 41 DEV-01..07)"
    expected: "A slide Ming really presents shows in the room from real Tavus signals, verified live; local stubs cannot close this"
    why_human: "Requires live Tavus/Daily traffic and physical devices"
  - test: "Plan backstop truths (verification: backstop) — cue/stale-flag focus sequences, compact/iframe-focus rescue halves, compact floating Hide, pre-track cue paint, share/cue silence in the live region"
    expected: "Code-read-verified branches hold at runtime in the compact/iframe and focus states"
    why_human: "No compact-viewport or iframe-focus harness step runs in QA_CUES; human/device judgment required"
audit_acknowledged:
  milestone: v2.3
  at: 2026-12-20
  status: gaps_found
---

# Phase 34: In-Room Presentation Cues and Speech Guard Verification Report

**Phase Goal:** A slide Ming presents shows in the room from the signals Tavus actually sends, and nothing she says reaches the page as a price, date, effort or team-size phrase
**Verified:** 2026-11-26T15:06:30Z
**Status:** gaps_found
**Re-verification:** Yes — digest refresh at HEAD c9628b8 (sources moved since 8121cfa/bb70a9a)

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | When Ming's presentation `screenVideo` track starts, the chapter frame opens with her face in picture-in-picture, and when the track stops the frame closes; no room behaviour depends on `canvas_show_page`/`canvas_stop` | ✓ VERIFIED | `lib/camera-deck.ts:152-187` — `SlideScreen` is `loading`/`playable` only for the `screenVideo` track (else `off`); `MingRoom.tsx:592` `palTrack(... "screenVideo")`, `:742-766` `sharingRef` effect opens on track start, `:1258` frame renders the screenVideo track with video-only PiP; `grep canvas_show_page` over lib/components/convex/app/scripts = 0 hits (tool name never carried, `lib/room-events.ts` tool_call keeps arguments only, name dropped). Tests: `lib/camera-deck.test.ts` shareStarted/shareEnded/shownChapter pass (105-test run below) |
| 2 | A cue naming a Tavus `document_id` opens the chapter whose PDF `scripts/tavus-pal.mjs` uploaded under that id | ✓ VERIFIED | `lib/camera-deck.ts:111-141` `deckCue` — non-empty trimmed `arguments.document_id` only, own-property lookup in the session chapter map → `{slug, page, mapped:true}`; `convex/lib/room.ts:57,73-101` `chapterDocuments` + `formatChapterDocuments`/`parseChapterDocuments` for `TAVUS_CHAPTER_DOCUMENTS`; `lib/room-session.ts:1` `BrowserRoom.chapterDocuments`; `MingRoom.tsx:1043,1097-1110` builds `docs` from session and applies `deckCue`. Tests: `lib/camera-deck.test.ts:54-82` mapped-cue assertions pass; `lib/tavus-drift.test.ts` pass |
| 3 | A cue whose id maps to no chapter keeps the shown chapter (or the notes plan), and no cue opens a page outside that chapter's PDF | ✓ VERIFIED | `lib/camera-deck.ts:129-141` — unmapped id falls back to `shown?.slug ?? activePlanId` with `mapped:false`, `undefined` when neither; `:100-110` `pageNumber` clamps `page`/`page_number` to `PAGES[slug]` (chapter's own count, `MAX_PAGE` only for unknown slug which never opens the frame); `sharedSlideLabel` appends the chapter title only for mapped cues (`:143-147`). Tests: fallback/clamp assertions in `lib/camera-deck.test.ts` pass |
| 4 | A Ming line with a price/date/effort/team-size phrase never shows in transcript or captions, using the same guard as the draft card; her audio unchanged | ✓ VERIFIED | `lib/room-events.ts:1` imports `BANNED` from `@/convex/lib/draft`; `convex/lib/draft.ts:62-77` `BANNED` = CORE+CALENDAR classes (price/date/effort/team-size), `room-events.ts:82-127` `speechParts` — only `who==="ming"` lines guarded, held sentences merged to one `HELD_SPEECH` placeholder, joined-kept re-tested so no rendered non-held Ming text matches `BANNED`, echo-drop only removes held parts; all three `SpeechText` sites (`MingRoom.tsx:226-237,272,507,1745`) render through `speechParts`; visitor lines render verbatim (`room-events.test.ts:202`); audio rides its own element (`MingRoom.tsx:571,1260`) and is never touched by the display guard. Tests: `lib/room-events.test.ts:149-319` incl. Finding-6 sweep passes |

**Score:** 4/4 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/camera-deck.ts` (189 lines) | Stage deck, cue resolution, track helpers | ✓ VERIFIED | Substantive, wired via `MingRoom.tsx`; tests pass |
| `lib/room-events.ts` (228 lines) | Speech guard + room message parsing | ✓ VERIFIED | Imports `BANNED` from draft; wired via `MingRoom.tsx` `SpeechText`; tests pass |
| `convex/lib/draft.ts` (340 lines) | `BANNED` guard | ✓ VERIFIED | Single source of guard; imported by `room-events.ts` |
| `convex/lib/room.ts` (104 lines) | `chapterDocuments` parse/format | ✓ VERIFIED | Wired through `room-session.ts` → `MingRoom.tsx` |
| `lib/room-session.ts` (205 lines) | Session chapter map | ✓ VERIFIED | `BrowserRoom.chapterDocuments` consumed at `MingRoom.tsx:1043` |
| `components/draft/MingRoom.tsx` (1923 lines) | Room rendering (frame, PiP, transcript, captions) | ✓ VERIFIED | Substantive; all paths wired (see Key Links) |
| `lib/tavus-drift.ts` (357 lines) | Drift between provisioned docs and room map | ✓ VERIFIED | Tests pass |
| `scripts/tavus-pal.mjs` | Uploads chapter PDFs under `document_id`s | ✓ VERIFIED | `document_ids`/`presentationIds` wiring present (`:1123,1212-1232`) |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `MingRoom.tsx` | `screenVideo` track | `palTrack(pal, "screenVideo")` + `track-started` listener | ✓ WIRED | `MingRoom.tsx:592,1131,1258`; `lib/camera-deck.ts:186-187` |
| `MingRoom.tsx` | `speechParts` | `SpeechText` → `speechParts(line)` | ✓ WIRED | `MingRoom.tsx:226-227` + 3 call sites; `lib/room-events.ts:82+` |
| `room-events.ts` | `BANNED` | `import { BANNED } from "@/convex/lib/draft"` | ✓ WIRED | `lib/room-events.ts:1`; `convex/lib/draft.ts:77` |
| `MingRoom.tsx` | cue chapter map | `session.chapterDocuments` → `deckCue` | ✓ WIRED | `MingRoom.tsx:1043,1102`; `lib/camera-deck.ts:118-141` |
| `convex/lib/room.ts` | room session | `joinRoom` returns `chapterDocuments` | ✓ WIRED | `convex/lib/room.ts:57`; `lib/room-session.ts:1` |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `MingRoom.tsx` shared slide | `screenVideo` track | Live Daily `screenVideo` track state | ✓ | FLOWING (`:592,1258`) |
| `MingRoom.tsx` cue chapter | `deckCue(...)` | `tool_call` `document_id` args + session map | ✓ | FLOWING (`lib/camera-deck.ts:125-141`) |
| `MingRoom.tsx` transcript/captions | `speechParts(line)` | `BANNED` guard over parsed `conversation.utterance*` payloads | ✓ | FLOWING (`lib/room-events.ts:82-127`) |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Stage/cue/guard/drift unit behaviour | `node ./node_modules/vitest/vitest.mjs run lib/camera-deck.test.ts lib/room-events.test.ts lib/tavus-drift.test.ts` | 3 files, 105 tests passed | ✓ PASS |
| Canvas-tool dependence absent | `grep canvas_show_page/canvas_stop lib/ components/ convex/ app/ scripts/` | 0 hits | ✓ PASS |

Full suites (`npm test`/`npm run build`/`npm run lint`) were not run — the orchestrator's wave gate owns them. Only the targeted vitest run above was executed.

### Probe Execution

No `scripts/*/tests/probe-*.sh` probes declared for phase 34; skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| FIX-02 | 01, 04 | Chapter frame opens on Ming's `screenVideo` track, no `canvas_show_page`/`canvas_stop` reliance | ✓ SATISFIED | SC1 evidence above; `lib/camera-deck.ts`, `MingRoom.tsx` |
| FIX-03 | 01, 03, 04 | `document_id` cue opens the chapter uploaded under that id; unmapped keeps shown/plan; page clamped to chapter PDF | ✓ SATISFIED | SC2/SC3 evidence above; `convex/lib/room.ts`, `scripts/tavus-pal.mjs` |
| FIX-04 | 02, 04 | Ming's transcript/caption lines pass the draft-card `BANNED` guard; audio unchanged | ✓ SATISFIED | SC4 evidence above; `lib/room-events.ts`, `convex/lib/draft.ts` |

Requirement IDs from PLAN frontmatter (`FIX-02` in 01/04, `FIX-03` in 01/03/04, `FIX-04` in 02/04) all accounted for against `.planning/milestones/v2.2-REQUIREMENTS.md` lines 29-31; no orphaned IDs (FIX-01/05-08 map to other phases).

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (scan of `lib/camera-deck.ts`, `lib/room-events.ts`, `lib/tavus-drift.ts`, `convex/lib/room.ts`, `lib/room-session.ts`) | — | `TODO/FIXME/XXX/TBD` | — | None found; "placeholder" hits are the `HELD_SPEECH` design term, not stubs |

### Human Verification Required

See `human_verification` frontmatter: native QA approval (owner), live Tavus/device acceptance (phases 40/41), and the plan backstop truths.

### Gaps Summary

Code goal is achieved at HEAD (`c9628b8`): all four ROADMAP success criteria / FIX-02..04 verified in source with passing targeted tests, fresh fingerprint `v3:sha256:577cbe8b…`. Phase cannot be marked passed because the formal gates (review, security, Nyquist, UI) have not been run at HEAD and the owner-live items (T-34-SC, SEC-OUTBOUND-01/02 A10 co-review, native QA approval) remain open as gaps/human items. Do not start phase 35 on a passed claim.

---
_Verified: 2026-11-26T15:06:30Z_
_Verifier: Claude (gsd-verifier)_
