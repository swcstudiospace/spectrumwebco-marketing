---
phase: 07-build-plans-decks-and-transcripts
verified: 2026-10-12T00:00:00Z
status: passed
score: 5/5 must-haves verified
covered_files:
  - .planning/phases/07-build-plans-decks-and-transcripts/07-01-PLAN.md
  - .planning/phases/07-build-plans-decks-and-transcripts/07-01-SUMMARY.md
  - MEETINGS-SETUP.md
  - app/api/tavus/tools/build-plan/route.test.ts
  - app/api/tavus/tools/build-plan/route.ts
  - app/api/tavus/tools/compare-shapes/route.ts
  - app/ming/presentations/[slug]/route.test.ts
  - app/ming/presentations/[slug]/route.ts
  - components/draft/MingRoom.tsx
  - convex/lib/draft.ts
  - docs/ming/07-sample-build-plans.md
  - docs/ming/09-tools-slides-and-voice.md
  - docs/ming/10-sample-meeting-transcripts.md
  - docs/ming/README.md
  - docs/ming/presentations/consented-voice.pdf
  - docs/ming/presentations/convex-and-supabase.pdf
  - docs/ming/presentations/how-we-build.pdf
  - docs/ming/presentations/member-dashboard.pdf
  - docs/ming/presentations/rag-assistant.pdf
  - docs/ming/presentations/video-intake.pdf
  - lib/camera-deck.ts
  - lib/ming-plans.test.ts
  - lib/ming-plans.ts
  - scripts/tavus-pal.mjs
covered_digest: "v3:sha256:36b38dfe18edb168c24eaa623da9378dc1b22cd9e13cf0ada4e62b08d37846c0"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 5/5
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 7: Build Plans, Chapter Decks and Practice Transcripts Verification Report

**Phase Goal:** Ming can retrieve five allowlisted sample build plans with two shapes each, a matching chapter deck per plan, and five practice call flows, all free of prices, dates, effort and team size.
**Verified:** 2026-10-12T00:00:00Z
**Status:** passed
**Re-verification:** Yes — stale-digest refresh at HEAD 65ad200 (PR #28, phases 30-32). Drift is doc wording only: MEETINGS-SETUP.md (8 lines) and docs/ming/09-tools-slides-and-voice.md (4 lines) now describe the room's in-video positions. All truths re-checked against current code; targeted tests re-run.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | lib/ming-plans.ts exports BUILD_PLANS with exactly video-intake, convex-and-supabase, rag-assistant, consented-voice and member-dashboard, plus lookupPlan, compareShapes and shapeSpoken; convex/lib/draft.ts PLAN_IDS lists the same five ids | ✓ VERIFIED | Unchanged since prior verification: `git diff 0789789 HEAD -- lib/ming-plans.ts` is empty; `lib/ming-plans.ts:16` BUILD_PLANS keys are exactly the five ids; `lookupPlan` (:143), `compareShapes` (:149), `shapeSpoken` (:156) exported; `convex/lib/draft.ts` PLAN_IDS tuple is the identical five ids. Targeted vitest run passes. |
| 2 | GET /ming/presentations/how-we-build.pdf and /ming/presentations/<plan id>.pdf serve application/pdf with the KB cache and noindex headers; unknown or traversal slugs return 404 | ✓ VERIFIED | Unchanged since prior verification: presentations route and its test untouched by the drift (no diff in either file); targeted vitest run passes; all six PDFs in `docs/ming/presentations/` still start with `%PDF-`. |
| 3 | docs/ming/07-sample-build-plans.md documents the drafting method and all five ids; docs/ming/10-sample-meeting-transcripts.md holds five practice flows, one per id, labelled practice (not clients, not case studies), with tool calls in square brackets | ✓ VERIFIED | Unchanged since prior verification: docs 07 and 10 untouched by the drift (no diff in either file); five `## Plan:` / five `## Flow:` sections, practice labelling and bracketed `[swc_*]` calls carried forward from prior verification. |
| 4 | scripts/tavus-pal.mjs derives the tool enums, CHAPTERS and the presentation-skill prompt from BUILD_PLANS; no hard-coded plan-id lists remain in the script | ✓ VERIFIED | Unchanged since prior verification: script untouched by the drift (not in `git diff 0789789 HEAD --stat`); single `PLAN_IDS = Object.keys(BUILD_PLANS)` definition carried forward from prior verification. |
| 5 | Tests assert the catalogue and shapes are free of $, price, week, date and team-size text, and that /api/tavus/tools/build-plan returns the member-dashboard plan | ✓ VERIFIED | `npx vitest run lib/ming-plans.test.ts app/api/tavus/tools/build-plan app/ming/presentations` at HEAD 65ad200: 3 files, 13 tests passed. BANNED guard and member-dashboard case intact. |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### Drift Re-check (Phase 31 wording)

The drift touches only two doc files; every changed line describes the room's in-video positions, and each matches what the code does:

| Changed wording | Code evidence | Status |
|---|---|---|
| MEETINGS-SETUP.md "The room is the venue": overlays on the video — identity plate top corner, agenda/chapters/transcript/notes/About in left column, deck/plan shapes/board/whiteboard in right column, caption + call bar in bottom strip | `components/draft/MingRoom.tsx` imports `BrandPanel, PanelShell, PlanPanel` from OrbitPanels, glass surfaces (`glass.ts`, 36 `GLASS_*`/`glassSurface` uses), `ChaptersPanel` with chapter chips + "Pick a chapter to show it in the video", `PlanPanel chapterSlug onShowChapter` (:1224); `lib/camera-deck.ts` comment: "A picked chapter fills the stage in the chapter frame with Ming in picture-in-picture; nothing here changes the deck contract." | ✓ AGREES |
| MEETINGS-SETUP.md QA steps 2-3: stuck stage under header, agenda sheet over lower video; left/right columns on the video clear of the middle band, caption in bottom strip | Same MingRoom layout: columns/sheets/bottom strip as above; `ShowChapter` still allowlisted (`openChapter(slug)` gate at :767-768 via `SLUGS` set in `lib/camera-deck.ts:10`, null on miss) | ✓ AGREES |
| MEETINGS-SETUP.md harness paragraph: zone-rect geometry checks, face band clear above bottom strip, sheets below face line, stuck stage holds call bar | Phase 31 qa-harness checks (out of Phase 7 scope; wording only, no Phase 7 truth depends on it) | ✓ NO IMPACT |
| Doc 09 Overlays: "the whiteboard, the deck and the call agenda" (was "floating deck") | Deck still one-slide-at-a-time via `GenDeck`/`slideView`; "floating" removed to match in-video frame — behaviour unchanged | ✓ AGREES |
| Doc 09 "Resource board, deck, and canvas": resource board in right column, deck one slide at a time, both frosted-glass surfaces on the video; narrow-stage sheet over lower video; chapter fills video with Ming in PiP | `MingRoom.tsx` glass imports + `ResourceBoard`/`GenDeck` in right column, `ChaptersPanel` sharing line "Your chapter comes back when she stops" (:227), PiP handling in `slideView` (`lib/camera-deck.ts:112`); doc 09 line 140 verified verbatim | ✓ AGREES |

Tool and slide behaviour described for Ming (build-plan lookup, compare-shapes, deck of one slide, whiteboard send-kind refusal) is untouched by the drift — `lib/ming-plans.ts`, `app/api/tavus/tools/*/route.ts` have no diff, and the chapter frame still gates on the `CAMERA_CHAPTERS` allowlist (`chapterSlug`/`openChapter` null on miss).

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/ming-plans.ts` | BUILD_PLANS + 3 helpers | ✓ VERIFIED | No diff since 0789789; five ids, two shapes each, lookupPlan/compareShapes/shapeSpoken exported |
| `lib/ming-plans.test.ts` | Catalogue + BANNED tests | ✓ VERIFIED | No diff; targeted run passes |
| `convex/lib/draft.ts` | PLAN_IDS guard | ✓ VERIFIED | No diff; five-id tuple matching catalogue |
| `app/ming/presentations/[slug]/route.ts` | PDF route | ✓ VERIFIED | No diff; allowlist from BUILD_PLANS, traversal guard, PDF + KB_HEADERS, 404s |
| `app/ming/presentations/[slug]/route.test.ts` | Route tests | ✓ VERIFIED | No diff; targeted run passes |
| `app/api/tavus/tools/build-plan/route.ts` | Plan tool | ✓ VERIFIED | No diff; lookupPlan → plan JSON or 404 unknown_plan; test passes |
| `app/api/tavus/tools/build-plan/route.test.ts` | Tool tests | ✓ VERIFIED | No diff; 401, 404, member-dashboard case pass |
| `app/api/tavus/tools/compare-shapes/route.ts` | Shape tool wiring | ✓ VERIFIED | No diff; imports compareShapes/shapeSpoken from `@/lib/ming-plans` |
| `lib/camera-deck.ts` | Chapter allowlist + deck contract | ✓ VERIFIED | 4-line drift is comment-only (chapter fills stage in chapter frame with Ming in PiP; deck contract unchanged); `CAMERA_CHAPTERS` allowlist, `SLUGS` set, `openChapter` null-on-miss intact |
| `components/draft/MingRoom.tsx` | Chapter frame | ✓ VERIFIED | `ShowChapter` still allowlisted via `openChapter(slug)` (:767-768); `ChaptersPanel` renders `CAMERA_CHAPTERS` chips; chapter/deck/board render as glass surfaces on the video per the drifted docs |
| `docs/ming/07-sample-build-plans.md` | Drafting method + 5 plans | ✓ VERIFIED | No diff; carried forward from prior verification |
| `docs/ming/10-sample-meeting-transcripts.md` | 5 practice flows | ✓ VERIFIED | No diff; carried forward from prior verification |
| `docs/ming/09-tools-slides-and-voice.md` | Tool/slide behaviour doc | ✓ VERIFIED | 4-line drift re-checked above; tool auth, Overlays gating, catalogue-fed board/deck, whiteboard refusal all unchanged |
| `docs/ming/README.md` | Index entries | ✓ VERIFIED | No diff; carried forward from prior verification |
| `docs/ming/presentations/*.pdf` (6) | Chapter decks | ✓ VERIFIED | No diff; all six still `%PDF-` |
| `scripts/tavus-pal.mjs` | Derived enums/chapters | ✓ VERIFIED | No diff; single-sourced from BUILD_PLANS |
| `MEETINGS-SETUP.md` | Setup doc | ✓ VERIFIED | 8-line drift re-checked above; build-plan ids, transcripts, chapter PDFs paragraphs unchanged |

**Artifacts:** 17/17 verified

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|----|--------|---------|
| scripts/tavus-pal.mjs | lib/ming-plans.ts | tsImport → PLAN_IDS = Object.keys(BUILD_PLANS) | ✓ WIRED | No diff; carried forward from prior verification |
| scripts/tavus-pal.mjs | Tavus presentation skill | upsertPresentations fetches ${siteUrl}/ming/presentations/<name>.pdf per CHAPTERS → attachPresentation | ✓ WIRED | No diff; carried forward |
| presentations route | BUILD_PLANS + PDFs | Object.keys(BUILD_PLANS) allowlist → docs/ming/presentations/<slug>.pdf + KB_HEADERS | ✓ WIRED | No diff; carried forward |
| build-plan tool route | lookupPlan | lookupPlan(plan) → plan JSON or 404 unknown_plan | ✓ WIRED | No diff; member-dashboard + unknown_plan tests pass |
| compare-shapes tool route | compareShapes/shapeSpoken | compareShapes/shapeSpoken → draft:chooseShape | ✓ WIRED | No diff; carried forward |
| MingRoom ShowChapter | openChapter (camera-deck) | showChapter → openChapter(slug) → chapter frame or null | ✓ WIRED | `MingRoom.tsx:767-768` still gates on `openChapter`; comment updated to "chapter frame", wiring unchanged |

**Wiring:** 6/6 connections verified

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| presentations route | PDF bytes | `readFile(docs/ming/presentations/<slug>.pdf)` | Yes — 6 real PDFs on disk, all `%PDF-` | ✓ FLOWING |
| build-plan tool route | plan JSON | `lookupPlan(plan)` from BUILD_PLANS | Yes — member-dashboard plan asserted in passing test | ✓ FLOWING |
| doc 07 ids | plan id list | BUILD_PLANS catalogue (5 ids, mirrored in doc) | Yes — matches catalogue exactly | ✓ FLOWING |
| chapter frame | chapter deck | `openChapter(slug)` over CAMERA_CHAPTERS allowlist | Yes — allowlist = how-we-build + plan ids; null on miss | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Catalogue + route + tool tests | `npx vitest run lib/ming-plans.test.ts app/api/tavus/tools/build-plan app/ming/presentations` | 3 files, 13 tests passed | ✓ PASS |
| PDFs valid | `head -c 5` per PDF | 6/6 `%PDF-` | ✓ PASS |
| Chapter allowlist intact | grep CAMERA_CHAPTERS/SLUGS/openChapter in lib/camera-deck.ts | Allowlist set + null-on-miss gate present | ✓ PASS |
| Doc-code agreement on positions | grep right-column/frosted-glass/PiP in doc 09 + glass/chapter refs in MingRoom.tsx | Doc wording matches glass right-column layout | ✓ PASS |

### Probe Execution

No phase-declared probes. Step 7c: SKIPPED (no probe scripts for this phase).

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| PLAN-01 | 07-01 | Five allowlisted plans, two shapes each | ✓ SATISFIED | BUILD_PLANS five ids, shapes length 2 asserted; no diff |
| PLAN-02 | 07-01 | Plans free of price/effort/date/team-size | ✓ SATISFIED | BANNED regex passes in targeted run |
| DECK-01 | 07-01 | Chapter deck per plan served as PDF | ✓ SATISFIED | Six PDFs + allowlisted route; all `%PDF-` |
| TRANS-01 | 07-01 | Five practice flows with bracketed tool calls | ✓ SATISFIED | Five flows, no diff |

**Coverage:** 4/4 requirements satisfied

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (scan of drifted docs + camera-deck/MingRoom diffs) | - | No TODO/FIXME/XXX/placeholder/Not-implemented matches | - | None |

**Anti-patterns:** 0 found

### Human Verification Required

None — all verifiable items checked programmatically. (Live Tavus-side effects — PAL document recrawl, presentation-skill reattach on production — are deployment steps owned by later work, not Phase 7 code truths.)

### Gaps Summary

**No gaps found.** The Phase 31 drift (MEETINGS-SETUP.md, doc 09) only rewords room-position descriptions to match the in-video layout Phase 31 built; the documented tool/slide/chapter behaviour is still what the code does. All five Phase 7 truths hold at HEAD 65ad200. Ready to proceed.

---

_Verified: 2026-10-12T00:00:00Z_
_Verifier: Claude (gsd-verifier)_
