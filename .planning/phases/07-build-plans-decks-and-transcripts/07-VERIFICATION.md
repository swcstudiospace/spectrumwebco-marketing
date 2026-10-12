---
phase: 07-build-plans-decks-and-transcripts
verified: 2026-10-11T00:00:00Z
status: passed
score: 5/5 must-haves verified
covered_files:
  - .planning/phases/07-build-plans-decks-and-transcripts/07-01-PLAN.md
  - .planning/phases/07-build-plans-decks-and-transcripts/07-01-SUMMARY.md
  - MEETINGS-SETUP.md
  - app/api/tavus/tools/build-plan/route.test.ts
  - app/api/tavus/tools/build-plan/route.ts
  - app/ming/presentations/[slug]/route.test.ts
  - app/ming/presentations/[slug]/route.ts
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
  - lib/ming-plans.test.ts
  - lib/ming-plans.ts
  - scripts/tavus-pal.mjs
covered_digest: "v3:sha256:275e2d8f80f47c769a1bd0ffb3a42377ceeafe7ca9afd4b83fdcaf57a35b42e9"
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
**Verified:** 2026-10-11T00:00:00Z
**Status:** passed
**Re-verification:** Yes — stale-digest refresh after the Phase 11 rename (aimee → ming); all paths re-checked against current locations. No Phase 7 logic changed.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | lib/ming-plans.ts exports BUILD_PLANS with exactly video-intake, convex-and-supabase, rag-assistant, consented-voice and member-dashboard, plus lookupPlan, compareShapes and shapeSpoken; convex/lib/draft.ts PLAN_IDS lists the same five ids | ✓ VERIFIED | `lib/ming-plans.ts` object-literal keys are exactly the five ids; `export function lookupPlan/compareShapes/shapeSpoken` all present; `convex/lib/draft.ts:6` exports the identical five-id PLAN_IDS tuple; `lib/ming-plans.test.ts` imports BANNED/PLAN_IDS from convex/lib/draft and asserts `Object.keys(BUILD_PLANS)` parity — targeted run passes |
| 2 | GET /ming/presentations/how-we-build.pdf and /ming/presentations/<plan id>.pdf serve application/pdf with the KB cache and noindex headers; unknown or traversal slugs return 404 | ✓ VERIFIED | Route builds allowlist from `how-we-build` + `Object.keys(BUILD_PLANS)`, returns `Content-Type: application/pdf` + `...KB_HEADERS` from `@/lib/ming-kb`; all six PDFs in `docs/ming/presentations/` start with `%PDF-`; route test covers traversal/unknown 404s and 200 + PDF body — targeted run 3 files, 13 tests pass |
| 3 | docs/ming/07-sample-build-plans.md documents the drafting method and all five ids; docs/ming/10-sample-meeting-transcripts.md holds five practice flows, one per id, labelled practice (not clients, not case studies), with tool calls in square brackets | ✓ VERIFIED | Doc 07 has `## How Ming drafts a build plan` plus five `## Plan:` sections; line 19 names all five ids with the drafting method and the "Let me look into that for you." holding line; doc 10 has five `## Flow:` sections, states practice/not-clients/not-case-studies (line 5), "Square brackets are tool calls, not speech" (line 9), and contains `[swc_lookup_build_plan plan=<id>]` for all five ids plus compare_shapes/capture_beat/pace/note_split/voice calls |
| 4 | scripts/tavus-pal.mjs derives the tool enums, CHAPTERS and the presentation-skill prompt from BUILD_PLANS; no hard-coded plan-id lists remain in the script | ✓ VERIFIED | Line 11 loads `../lib/ming-plans.ts` via tsImport; line 47 `const PLAN_IDS = Object.keys(BUILD_PLANS)` is the single definition; `enum: PLAN_IDS` used for the lookup, compare-shapes and send-resource tool plan enums; `CHAPTERS = ["how-we-build", ...PLAN_IDS]` (line 703); presentation prompt and system-prompt lines use `PLAN_IDS.join`; grep for a literal `"video-intake", "convex-and-supabase"` array returns no match in the script (only the Convex guard tuple in convex/lib/draft.ts and a test loop in lib/call-scene.test.ts, both expected) |
| 5 | Tests assert the catalogue and shapes are free of $, price, week, date and team-size text, and that /api/tavus/tools/build-plan returns the member-dashboard plan | ✓ VERIFIED | `lib/ming-plans.test.ts` BANNED regex (imported from convex/lib/draft, now the widened Phase 9 version) applied to every plan title/spoken/firstSlice/questions/boundaries and every shape; member-dashboard draft assertions; `app/api/tavus/tools/build-plan/route.test.ts:57` "returns the member-dashboard plan" — targeted run passes |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/ming-plans.ts` | BUILD_PLANS + 3 helpers | ✓ VERIFIED | Five ids, two shapes each, lookupPlan/compareShapes/shapeSpoken exported |
| `lib/ming-plans.test.ts` | Catalogue + BANNED tests | ✓ VERIFIED | PLAN_IDS parity, BANNED over every plan and shape, member-dashboard case |
| `convex/lib/draft.ts` | PLAN_IDS guard | ✓ VERIFIED | Five-id tuple matching catalogue; BANNED regex (Phase 9 widened, still passes catalogue) |
| `app/ming/presentations/[slug]/route.ts` | PDF route | ✓ VERIFIED | Allowlist from BUILD_PLANS, traversal guard, PDF + KB_HEADERS, 404s |
| `app/ming/presentations/[slug]/route.test.ts` | Route tests | ✓ VERIFIED | 404 traversal/unknown, 200 + PDF body for chapter and overview deck |
| `app/api/tavus/tools/build-plan/route.ts` | Plan tool | ✓ VERIFIED | Imports lookupPlan from `@/lib/ming-plans`, returns plan JSON or 404 unknown_plan |
| `app/api/tavus/tools/build-plan/route.test.ts` | Tool tests | ✓ VERIFIED | 401, 404, member-dashboard case |
| `docs/ming/07-sample-build-plans.md` | Drafting method + 5 plans | ✓ VERIFIED | H1, method H2 naming all five ids and the holding line, five Plan sections |
| `docs/ming/10-sample-meeting-transcripts.md` | 5 practice flows | ✓ VERIFIED | Five Flow sections, practice labelling, bracketed [swc_*] calls for all five ids |
| `docs/ming/README.md` | Index entries | ✓ VERIFIED | Entries for docs 07 (line 16) and 10 (line 19), Ming wording |
| `docs/ming/presentations/*.pdf` (6) | Chapter decks | ✓ VERIFIED | All six start with `%PDF-` |
| `docs/ming/09-tools-slides-and-voice.md` | Slides/voice doc | ✓ VERIFIED | Referenced by MEETINGS-SETUP.md for the tool/chapter rules |
| `scripts/tavus-pal.mjs` | Derived enums/chapters | ✓ VERIFIED | Loads lib/ming-plans.ts, single Object.keys definition, ming/kb + ming/presentations URLs |
| `MEETINGS-SETUP.md` | Setup doc | ✓ VERIFIED | Build-plan paragraph names all five ids, transcripts and chapter PDFs (lines 191, 204) |

**Artifacts:** 14/14 verified

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|----|--------|---------|
| scripts/tavus-pal.mjs | lib/ming-plans.ts | tsImport → PLAN_IDS = Object.keys(BUILD_PLANS) | ✓ WIRED | Import (line 11) + line 47 definition, enums (lines 674/752/797), CHAPTERS (703), prompts (247/270/1098) |
| scripts/tavus-pal.mjs | Tavus presentation skill | upsertPresentations fetches ${siteUrl}/ming/presentations/<name>.pdf per CHAPTERS → attachPresentation | ✓ WIRED | Manifest URL is `${siteUrl}/ming/kb` (line 692), PDF URL `${siteUrl}/ming/presentations/${name}.pdf` (line 1047) |
| presentations route | BUILD_PLANS + PDFs | Object.keys(BUILD_PLANS) allowlist → docs/ming/presentations/<slug>.pdf + KB_HEADERS | ✓ WIRED | Imports from `@/lib/ming-plans` and `@/lib/ming-kb`, DIR is docs/ming/presentations |
| build-plan tool route | lookupPlan | lookupPlan(plan) → plan JSON or 404 unknown_plan | ✓ WIRED | Import from `@/lib/ming-plans`; covered by passing member-dashboard + unknown_plan tests |
| compare-shapes tool route | compareShapes/shapeSpoken | compareShapes/shapeSpoken → draft:chooseShape | ✓ WIRED | Catalogue test pins shapeSpoken consented-voice wording (audio-only, not a phone call) |

**Wiring:** 5/5 connections verified

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| presentations route | PDF bytes | `readFile(docs/ming/presentations/<slug>.pdf)` | Yes — 6 real PDFs on disk, all `%PDF-` | ✓ FLOWING |
| build-plan tool route | plan JSON | `lookupPlan(plan)` from BUILD_PLANS | Yes — member-dashboard plan asserted in test | ✓ FLOWING |
| doc 07 ids | plan id list | BUILD_PLANS catalogue (5 ids, mirrored in doc line 19) | Yes — matches catalogue exactly | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Catalogue + route + tool tests | `npx vitest run lib/ming-plans.test.ts app/ming/presentations app/api/tavus/tools/build-plan` | 3 files, 13 tests passed | ✓ PASS |
| PDFs valid | `head -c 5` per PDF | 6/6 `%PDF-` | ✓ PASS |
| Transcript structure | grep Flow count + bracketed calls | 5 flows; lookup_build_plan for all 5 ids + compare/capture/pace/split/voice calls | ✓ PASS |
| Dry run lists all ids | `node scripts/tavus-pal.mjs --dry-run` | All five ids printed, exit 0 | ✓ PASS |
| Old paths gone | `ls lib/aimee-plans.ts app/aimee docs/aimee` | All three missing (rename complete) | ✓ PASS |

### Probe Execution

No phase-declared probes. Step 7c: SKIPPED (no probe scripts for this phase).

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| PLAN-01 | 07-01 | Five allowlisted plans, two shapes each | ✓ SATISFIED | BUILD_PLANS five ids, shapes length 2 asserted |
| PLAN-02 | 07-01 | Plans free of price/effort/date/team-size | ✓ SATISFIED | BANNED regex enforced in tests over every plan + shape |
| DECK-01 | 07-01 | Chapter deck per plan served as PDF | ✓ SATISFIED | Six PDFs + allowlisted route with KB headers |
| TRANS-01 | 07-01 | Five practice flows with bracketed tool calls | ✓ SATISFIED | Five flows, practice labelled, [swc_*] calls |

**Coverage:** 4/4 requirements satisfied

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (scan of catalogue, routes, PAL script, docs 07/10) | - | No TODO/FIXME/XXX/placeholder/Not-implemented matches | - | None |

**Anti-patterns:** 0 found

### Human Verification Required

None — all verifiable items checked programmatically. (Live Tavus-side effects — PAL document recrawl, presentation-skill reattach on production — are deployment steps owned by later work, not Phase 7 code truths.)

### Gaps Summary

**No gaps found.** Phase goal achieved. Re-verification confirms the Phase 11 rename (aimee → ming: `lib/ming-plans.ts`, `app/ming/presentations/`, `docs/ming/`, `swc-ming` tag, ming/kb and ming/presentations URLs in the script) preserved every Phase 7 truth: catalogue ids, helpers, route behavior, derived PAL lists, BANNED coverage and transcript structure are all intact. The BANNED regex has since been widened by Phase 9 and the catalogue still passes it. Ready to proceed.

---

_Verified: 2026-10-11T00:00:00Z_
_Verifier: Claude (gsd-verifier)_
