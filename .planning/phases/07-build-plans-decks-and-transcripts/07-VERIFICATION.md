---
phase: 07-build-plans-decks-and-transcripts
verified: 2026-10-08T22:00:00Z
status: passed
score: 5/5 must-haves verified
covered_files:
  - .planning/phases/07-build-plans-decks-and-transcripts/07-01-PLAN.md
  - .planning/phases/07-build-plans-decks-and-transcripts/07-01-SUMMARY.md
  - MEETINGS-SETUP.md
  - app/aimee/presentations/[slug]/route.test.ts
  - app/aimee/presentations/[slug]/route.ts
  - app/api/tavus/tools/build-plan/route.test.ts
  - app/api/tavus/tools/build-plan/route.ts
  - convex/lib/draft.ts
  - docs/aimee/07-sample-build-plans.md
  - docs/aimee/09-tools-slides-and-voice.md
  - docs/aimee/10-sample-meeting-transcripts.md
  - docs/aimee/README.md
  - docs/aimee/presentations/consented-voice.pdf
  - docs/aimee/presentations/convex-and-supabase.pdf
  - docs/aimee/presentations/how-we-build.pdf
  - docs/aimee/presentations/member-dashboard.pdf
  - docs/aimee/presentations/rag-assistant.pdf
  - docs/aimee/presentations/video-intake.pdf
  - lib/aimee-plans.test.ts
  - lib/aimee-plans.ts
  - scripts/tavus-pal.mjs
covered_digest: "v3:sha256:ae499a76c00ca9701614e46391a9133d33a8f37013bdd874d7bb1ea05cc24385"
behavior_unverified: 0
re_verification:
  previous_status: passed
  previous_score: 5/5
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 7: Build Plans, Chapter Decks and Practice Transcripts Verification Report

**Phase Goal:** Aimee can retrieve five allowlisted sample build plans with two shapes each, a matching chapter deck per plan, and five practice call flows, all free of prices, dates, effort and team size.
**Verified:** 2026-10-08T22:00:00Z
**Status:** passed
**Re-verification:** Yes — digest refresh after Phase 10 host-persona rename (Aimee Kim → Ming Chen); no Phase 7 logic changed.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | lib/aimee-plans.ts exports BUILD_PLANS with exactly video-intake, convex-and-supabase, rag-assistant, consented-voice and member-dashboard, plus lookupPlan, compareShapes and shapeSpoken; convex/lib/draft.ts PLAN_IDS lists the same five ids | ✓ VERIFIED | `lib/aimee-plans.ts` object-literal keys are exactly the five ids (lines 17, 41, 66, 92, 113); `export function lookupPlan/compareShapes/shapeSpoken` all present (lines 143, 148, 154); `convex/lib/draft.ts:6` exports the identical five-id PLAN_IDS tuple; `lib/aimee-plans.test.ts:2` now imports BANNED/PLAN_IDS from convex/lib/draft and asserts `Object.keys(BUILD_PLANS)` parity — targeted run passes |
| 2 | GET /aimee/presentations/how-we-build.pdf and /aimee/presentations/<plan id>.pdf serve application/pdf with the KB cache and noindex headers; unknown or traversal slugs return 404 | ✓ VERIFIED | Route builds allowlist from `how-we-build` + `Object.keys(BUILD_PLANS)` (line 20), returns `Content-Type: application/pdf` + `...KB_HEADERS` (line 26); all six PDFs start with `%PDF-`; route test covers 200 + `%PDF-` for every plan key plus traversal/unknown 404s — 12/12 targeted tests pass |
| 3 | docs/aimee/07-sample-build-plans.md documents the drafting method and all five ids; docs/aimee/10-sample-meeting-transcripts.md holds five practice flows, one per id, labelled practice (not clients, not case studies), with tool calls in square brackets | ✓ VERIFIED | Doc 07 has five `## Plan:` sections and line 19 names all five ids with the drafting method and the "Let me look into that for you." holding line; doc 10 has five `## Flow:` sections (one per id), states practice/not-clients/not-case-studies (line 5), "Square brackets are tool calls, not speech" (line 9), speaker label is now `Ming:` (17 occurrences, no `Aimee Kim` in the doc), and contains `[swc_lookup_build_plan plan=<id>]` for all five ids plus compare_shapes/capture_beat/pace calls; README indexes both docs (lines 16, 19, Ming wording) |
| 4 | scripts/tavus-pal.mjs derives the tool enums, CHAPTERS and the presentation-skill prompt from BUILD_PLANS; no hard-coded plan-id lists remain | ✓ VERIFIED | Line 41 `const PLAN_IDS = Object.keys(BUILD_PLANS)` is the single definition; `enum: PLAN_IDS` used for both tool plan enums (lines 463, 538); `CHAPTERS = ["how-we-build", ...PLAN_IDS]` (line 491); presentation prompt and system-prompt lines use `PLAN_IDS.join` (lines 172, 187, 771); grep for a literal `"video-intake", "convex-and-supabase"` array returns 0 matches |
| 5 | Tests assert the catalogue and shapes are free of $, price, week, date and team-size text, and that /api/tavus/tools/build-plan returns the member-dashboard plan | ✓ VERIFIED | `lib/aimee-plans.test.ts` BANNED regex (imported from convex/lib/draft) applied to every plan spoken/firstSlice and every shape (lines 50-52), plus member-dashboard draft assertion (line 16); `app/api/tavus/tools/build-plan/route.test.ts:48` "returns the member-dashboard plan" — targeted run 3 files, 12 tests passed |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/aimee-plans.ts` | BUILD_PLANS + 3 helpers | ✓ EXISTS + SUBSTANTIVE | Five ids, two shapes each, lookupPlan/compareShapes/shapeSpoken exported |
| `lib/aimee-plans.test.ts` | Catalogue + BANNED tests | ✓ EXISTS + SUBSTANTIVE | PLAN_IDS parity, BANNED regex (now from convex/lib/draft), shape assertions |
| `convex/lib/draft.ts` | PLAN_IDS guard | ✓ EXISTS + SUBSTANTIVE | Five-id tuple matching catalogue |
| `app/aimee/presentations/[slug]/route.ts` | PDF route | ✓ EXISTS + SUBSTANTIVE | Allowlist, traversal guard, PDF + KB_HEADERS, 404s |
| `app/aimee/presentations/[slug]/route.test.ts` | Route tests | ✓ EXISTS + SUBSTANTIVE | 200 + %PDF- per chapter, 404 traversal/unknown |
| `app/api/tavus/tools/build-plan/route.ts` | Plan tool | ✓ EXISTS + SUBSTANTIVE | Keyed, returns plan JSON or unknown_plan 404 |
| `app/api/tavus/tools/build-plan/route.test.ts` | Tool tests | ✓ EXISTS + SUBSTANTIVE | 401, 404, member-dashboard case |
| `docs/aimee/07-sample-build-plans.md` | Drafting method + 5 plans | ✓ EXISTS + SUBSTANTIVE | H1, method H2, five Plan sections, 1453 words |
| `docs/aimee/10-sample-meeting-transcripts.md` | 5 practice flows | ✓ EXISTS + SUBSTANTIVE | Five Flow sections, practice labelling, Ming: speaker, bracketed calls, 1085 words |
| `docs/aimee/README.md` | Index entries | ✓ EXISTS + SUBSTANTIVE | Entries for docs 07 and 10 (Ming wording) |
| `docs/aimee/presentations/*.pdf` (6) | Chapter decks | ✓ EXISTS + SUBSTANTIVE | All start with %PDF- |
| `docs/aimee/09-tools-slides-and-voice.md` | Slides/voice doc | ✓ EXISTS + SUBSTANTIVE | Slides section names chapters |
| `scripts/tavus-pal.mjs` | Derived enums/chapters | ✓ EXISTS + SUBSTANTIVE | Single Object.keys definition, derived uses only |
| `MEETINGS-SETUP.md` | Setup doc | ✓ EXISTS + SUBSTANTIVE | Names ids, transcripts, decks; Ming persona (only Aimee Kim mention is the historical face-id note) |

**Artifacts:** 14/14 verified

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|----|--------|---------|
| scripts/tavus-pal.mjs | lib/aimee-plans.ts | tsImport → PLAN_IDS = Object.keys(BUILD_PLANS) | ✓ WIRED | Import + line 41 definition, lines 172/187/463/491/538/753/771/809 derived uses |
| scripts/tavus-pal.mjs | Tavus presentation skill | upsertPresentations fetches ${siteUrl}/aimee/presentations/<name>.pdf per CHAPTERS → attachPresentation PUT | ✓ WIRED | Unchanged since prior pass |
| presentations route | BUILD_PLANS + PDFs | Object.keys(BUILD_PLANS) allowlist → docs/aimee/presentations/<slug>.pdf + KB_HEADERS | ✓ WIRED | Lines 20, 26 |
| build-plan tool route | lookupPlan | lookupPlan(plan) → plan JSON or 404 unknown_plan | ✓ WIRED | Covered by passing member-dashboard + unknown_plan tests |
| compare-shapes tool route | compareShapes/shapeSpoken | compareShapes/shapeSpoken → draft:chooseShape | ✓ WIRED | Phase 6 route consumes lib helpers; catalogue test pins shapeSpoken consented-voice wording |

**Wiring:** 5/5 connections verified

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Catalogue + route + tool tests | `npx vitest run lib/aimee-plans.test.ts "app/aimee/presentations" app/api/tavus/tools/build-plan` | 3 files, 12 tests passed | ✓ PASS |
| Persona rename sanity | grep for stale `Aimee Kim` across phase files + `Ming:` speaker check + `%PDF-` per deck + word counts | Only historical face-id note in MEETINGS-SETUP; 17x `Ming:` in doc 10; 6/6 PDFs `%PDF-`; docs 1453/1085 words (within ~1750 tolerance) | ✓ PASS |
| Full suite (orchestrator evidence) | `npm test` | 27 files, 255 tests passed | ✓ PASS (cited) |
| Lint / types / build (orchestrator evidence) | `npm run lint`, `npx tsc --noEmit`, `npm run build` | clean / clean / compiled | ✓ PASS (cited) |

### Requirements Coverage

| Requirement | Status | Blocking Issue |
|-------------|--------|----------------|
| PLAN-01: five allowlisted plans, two shapes each | ✓ SATISFIED | - |
| PLAN-02: plans free of price/effort/date/team-size | ✓ SATISFIED | BANNED regex enforced in tests (now sourced from convex/lib/draft) |
| DECK-01: chapter deck per plan served as PDF | ✓ SATISFIED | Six PDFs + allowlisted route |
| TRANS-01: five practice flows with bracketed tool calls | ✓ SATISFIED | Five flows, practice labelled, Ming: speaker, [swc_*] calls |

**Coverage:** 4/4 requirements satisfied

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (scan of catalogue, routes, PAL script, docs) | - | No TODO/FIXME/XXX/placeholder/Not-implemented matches | - | None |

**Anti-patterns:** 0 found

## Human Verification Required

None — all verifiable items checked programmatically. (Live Tavus-side effects — PAL document recrawl, presentation-skill reattach on production — are deployment steps owned by later work, not Phase 7 code truths.)

## Gaps Summary

**No gaps found.** Phase goal achieved. Re-verification confirms the Phase 10 persona rename (Aimee Kim → Ming Chen, `Ming:` speaker labels, README/MEETINGS-SETUP wording) did not alter any Phase 7 truth: catalogue ids, helpers, route behavior, derived PAL lists, BANNED coverage and transcript structure are all intact. File names, /aimee routes, docs/aimee folder and swc-aimee tag intentionally still say aimee per user decision. Ready to proceed.

## Verification Metadata

**Verification approach:** Goal-backward (roadmap success criteria + 07-01-PLAN.md must_haves, identical sets)
**Must-haves source:** PLAN.md frontmatter (matches ROADMAP.md Phase 7 success criteria 1:1)
**Automated checks:** All passed (12 targeted tests, persona/PDF/word-count greps)
**Human checks required:** 0
**Re-verification reason:** Phase 10 host-persona rename — digest refresh only, no logic change

---
*Verified: 2026-10-08T22:00:00Z*
*Verifier: Claude (subagent)*
