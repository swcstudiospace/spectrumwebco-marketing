---
phase: 07-build-plans-decks-and-transcripts
plan: 01
subsystem: aimee-build-plans
tags: [aimee, build-plans, tavus-presentation-skill, pdf, knowledge-base, tavus-pal, vitest]
provides:
  - lib/aimee-plans.ts BUILD_PLANS catalogue (video-intake, convex-and-supabase, rag-assistant, consented-voice, member-dashboard), each with two shapes, plus lookupPlan, compareShapes, shapeSpoken
  - convex/lib/draft.ts PLAN_IDS listing the same five ids for the draft:chooseShape guard
  - GET /aimee/presentations/[slug] serving how-we-build.pdf and one chapter PDF per plan id with KB cache and noindex headers, 404 on unknown or traversal slugs
  - docs/aimee/07-sample-build-plans.md (drafting method and five plan sections) and docs/aimee/10-sample-meeting-transcripts.md (five practice flows with bracketed tool calls)
  - scripts/tavus-pal.mjs tool enums, CHAPTERS and presentation-skill prompt derived from BUILD_PLANS via tsImport
  - Vitest coverage of the catalogue (banned-text guard, PLAN_IDS parity), the presentations route and the build-plan tool
affects: [06-mid-call-tools-and-draft-card, 08-consented-voice-follow-up, tavus-pal-provisioning, docs-aimee]
actuals:
  tokens: 9000
  tasks: 5
  commits: 3
tech-stack:
  added: []
  patterns: [single-sourced allowlist via Object.keys(BUILD_PLANS), static slug record for the PDF route, minimal text-only PDFs for the Tavus presentation skill, banned-text regex guard in tests]
key-files:
  created:
    - lib/aimee-plans.ts
    - lib/aimee-plans.test.ts
    - app/aimee/presentations/[slug]/route.ts
    - app/aimee/presentations/[slug]/route.test.ts
    - app/api/tavus/tools/build-plan/route.ts
    - app/api/tavus/tools/build-plan/route.test.ts
    - docs/aimee/07-sample-build-plans.md
    - docs/aimee/10-sample-meeting-transcripts.md
    - docs/aimee/presentations/how-we-build.pdf
    - docs/aimee/presentations/video-intake.pdf
    - docs/aimee/presentations/convex-and-supabase.pdf
    - docs/aimee/presentations/rag-assistant.pdf
    - docs/aimee/presentations/consented-voice.pdf
    - docs/aimee/presentations/member-dashboard.pdf
  modified:
    - convex/lib/draft.ts
    - scripts/tavus-pal.mjs
    - docs/aimee/09-tools-slides-and-voice.md
    - docs/aimee/README.md
    - MEETINGS-SETUP.md
key-decisions:
  - "Exactly five plan ids: video-intake, convex-and-supabase, rag-assistant, consented-voice, member-dashboard; the fifth mirrors Pattern E (member dashboard or internal tool) of docs/aimee/03-reference-architectures.md"
  - "Every plan carries two shapes (a, b) and a shared boundaries line so Aimee never offers a third stack and never adds price, effort, dates or team size"
  - "Plan ids are single-sourced from BUILD_PLANS: scripts/tavus-pal.mjs derives PLAN_IDS, the tool enums, CHAPTERS and the presentation prompt via tsImport; the presentations route builds its allowlist from Object.keys(BUILD_PLANS); lib/aimee-plans.test.ts asserts parity with convex/lib/draft.ts PLAN_IDS"
  - "Chapter decks are minimal text-only PDFs (Helvetica, one page of beats) generated for the Tavus presentation skill, not design assets; Google Meet never shows them"
  - "The presentations route uses a static slug record rather than a dynamic lookup (7eb4338) and double-checks the resolved path stays inside docs/aimee/presentations"
  - "docs/aimee/10 transcripts are practice only: not clients, not meetings held, not case studies; square brackets mark tool calls and are never read aloud"
duration: 90min
completed: 2026-10-08
status: complete
commits: [c8ff18b, 7eb4338, b0ace83]
---

# Phase 7: Build Plans, Chapter Decks and Practice Transcripts Summary

**Aimee can retrieve five allowlisted sample build plans with two shapes each, serve a matching chapter deck per plan, and rehearse five practice call flows, with every plan-id list derived from one catalogue and no price, date, effort or team-size text anywhere.**

## Performance
- **Duration:** ~90min across three commits
- **Tasks:** 5
- **Files modified:** 19 (14 created, 5 modified)

## Accomplishments
- `lib/aimee-plans.ts` exports `BUILD_PLANS` (`video-intake`, `convex-and-supabase`, `rag-assistant`, `consented-voice`, `member-dashboard`), each with `spoken`, `firstSlice`, two `openQuestions`, the shared `boundaries` line and a two-element `shapes` tuple, plus `lookupPlan`, `compareShapes` and `shapeSpoken`.
- `convex/lib/draft.ts` `PLAN_IDS` lists the same five ids, so `draft:chooseShape` accepts exactly the catalogue.
- `app/aimee/presentations/[slug]/route.ts` serves `how-we-build.pdf` and one chapter PDF per plan id from `docs/aimee/presentations/` with `Content-Type: application/pdf` and `KB_HEADERS` (300 s cache, `X-Robots-Tag: noindex`); slugs containing `..`, `/` or `\`, unknown slugs, and anything resolving outside the directory return 404.
- `app/api/tavus/tools/build-plan/route.ts` requires the Tavus query key (`siteKey("tavus")` or `legacyTavusKey()`), reads `plan` from the body or a Tavus `arguments` JSON string, and returns the plan JSON or `404 { error: "unknown_plan" }`.
- `docs/aimee/07-sample-build-plans.md` documents the drafting order (outcome, users, current state, data and integrations, constraints), the holding line "Let me look into that for you.", and a `## Plan:` section per id. `docs/aimee/10-sample-meeting-transcripts.md` holds five `## Flow:` sections, labelled practice, with `[swc_* ...]` tool calls in square brackets. `docs/aimee/09-tools-slides-and-voice.md`, `docs/aimee/README.md` and the MEETINGS-SETUP.md build-plan section name all five ids, the transcripts and the chapter PDFs.
- `scripts/tavus-pal.mjs` loads `BUILD_PLANS` through `tsImport`, sets `PLAN_IDS = Object.keys(BUILD_PLANS)`, and uses it for the `swc_lookup_build_plan` and `swc_compare_shapes` plan enums, `CHAPTERS = ["how-we-build", ...PLAN_IDS]` (upserted as Tavus documents by name from `${siteUrl}/aimee/presentations/<name>.pdf` and attached through the presentation skill), the presentation-skill prompt and the system-prompt tool and Slides lines. No literal plan-id array remains in the script.

## Task Commits
1. **Task 1-2, 4-5 (catalogue with four plans, presentations route, four chapter PDFs plus how-we-build, build-plan tool, PAL script, tests)** - `c8ff18b`
2. **Task 2 (static slug record for the presentations route)** - `7eb4338`
3. **Task 1, 3, 4, 5 (fifth plan member-dashboard, docs 07/10, README and MEETINGS-SETUP, PLAN_IDS derived from BUILD_PLANS, member-dashboard tests)** - `b0ace83`

## Files Created/Modified
- `lib/aimee-plans.ts` - BUILD_PLANS catalogue, `lookupPlan`, `compareShapes`, `shapeSpoken`
- `lib/aimee-plans.test.ts` - plan lookups, two shapes only, PLAN_IDS parity, BANNED regex over every plan and shape
- `convex/lib/draft.ts` - `PLAN_IDS` with the five ids used by the Convex draft guard
- `app/aimee/presentations/[slug]/route.ts` - allowlisted, traversal-safe PDF route with KB headers
- `app/aimee/presentations/[slug]/route.test.ts` - 404 for traversal/unknown, 200 `application/pdf` for every chapter and the overview
- `app/api/tavus/tools/build-plan/route.ts` - keyed tool returning the plan JSON or `unknown_plan`
- `app/api/tavus/tools/build-plan/route.test.ts` - 401, 404, convex-and-supabase, member-dashboard, Tavus `arguments` string
- `docs/aimee/07-sample-build-plans.md` - drafting method and five plan sections
- `docs/aimee/10-sample-meeting-transcripts.md` - five practice flows with bracketed tool calls
- `docs/aimee/09-tools-slides-and-voice.md` - Slides section names the five chapters
- `docs/aimee/README.md` - index entries for 07 and 10
- `docs/aimee/presentations/*.pdf` - `how-we-build`, `video-intake`, `convex-and-supabase`, `rag-assistant`, `consented-voice`, `member-dashboard`
- `scripts/tavus-pal.mjs` - BUILD_PLANS import, PLAN_IDS, CHAPTERS, `upsertPresentations`, `attachPresentation`, tool enums
- `MEETINGS-SETUP.md` - build-plan tool paragraph lists the ids, transcripts and chapter PDFs

## Decisions & Deviations
- Five ids only; `member-dashboard` was added in `b0ace83` as the fifth plan and mirrors Pattern E of `docs/aimee/03-reference-architectures.md`.
- Transcripts are practice flows, not clients and not case studies; the doc says so in its first H2 and the PAL system prompt repeats it.
- Chapter decks are minimal text PDFs produced for the Tavus presentation skill; they carry only the draft beats and no figures.
- `7eb4338` replaced the dynamic slug lookup with a static record so the allowlist is explicit; `b0ace83` then builds that record from `Object.keys(BUILD_PLANS)` so the route and the catalogue cannot drift.
- Deviation from the original roadmap: this phase was not planned up front; the PLAN was written retrospectively from the cited commits.

## Verification (as recorded by the orchestrator)
- `npm test`: 178 tests green at `b0ace83`.
- `node scripts/tavus-pal.mjs --dry-run`: exit 0, listing video-intake, convex-and-supabase, rag-assistant, consented-voice and member-dashboard.

## Next Phase Readiness
- Phase 6 tools (`build-plan`, `compare-shapes`) and Phase 8 (`consented-voice` plan and shape a's audio-only wording) consume this catalogue.
- Tavus cannot see docs 07-10 or the chapter PDFs until the branch is deployed to production and `node scripts/tavus-pal.mjs` is re-run with the production environment so the `swc-aimee` documents are recrawled and the presentation skill is reattached with the new chapter ids.
