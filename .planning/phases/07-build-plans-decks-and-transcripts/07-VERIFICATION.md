---
phase: 07-build-plans-decks-and-transcripts
verified: 2026-10-13T00:50:00Z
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
covered_digest: "v3:sha256:61cf3d3dba4097cd6df2d3a19909f01cb6d0403953d92dbe9bf60c984e04aeea"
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
**Verified:** 2026-10-13T00:50:00Z
**Status:** passed
**Re-verification:** Yes — stale-digest refresh at HEAD 9dea2bb (PR #29 review fixes on top of phase 33 at f6bf36c, where the previous 5/5 passed verification stands). The f6bf36c→9dea2bb delta (a289061, 17c6ca4, 45bfcc1, 4e94cb1, 9dea2bb) touches three phase-7-scoped files, all additively or wording-only; every change re-checked below. No must-have is superseded, so no overrides are recorded. Targeted tests re-run.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | lib/ming-plans.ts exports BUILD_PLANS with exactly video-intake, convex-and-supabase, rag-assistant, consented-voice and member-dashboard, plus lookupPlan, compareShapes and shapeSpoken; convex/lib/draft.ts PLAN_IDS lists the same five ids | ✓ VERIFIED | `lib/ming-plans.ts:16` BUILD_PLANS keys are exactly the five ids; `lookupPlan` (:143), `compareShapes` (:148), `shapeSpoken` (:154) exported; `convex/lib/draft.ts:6` PLAN_IDS tuple is the identical five ids. No diff to `lib/ming-plans.ts` since 65ad200; PR #29 only appends RECAP_CARD_KEYS/hasRecapCardContent to draft.ts (PLAN_IDS untouched). Targeted vitest run passes (13/13). |
| 2 | GET /ming/presentations/how-we-build.pdf and /ming/presentations/<plan id>.pdf serve application/pdf with the KB cache and noindex headers; unknown or traversal slugs return 404 | ✓ VERIFIED | Presentations route and its test untouched by phase 33 and PR #29 (no diff in either file across f6bf36c→9dea2bb); route returns `Content-Type: application/pdf` with `KB_HEADERS` (:26) and 404 text otherwise (:12); targeted vitest run passes; all six PDFs in `docs/ming/presentations/` still start with `%PDF-`. |
| 3 | docs/ming/07-sample-build-plans.md documents the drafting method and all five ids; docs/ming/10-sample-meeting-transcripts.md holds five practice flows, one per id, labelled practice (not clients, not case studies), with tool calls in square brackets | ✓ VERIFIED | Five `## Plan:` sections, five `## Flow:` sections, practice labelling ("These five flows are practice. They are not clients ... not case studies", doc 10:5) and 9 `[swc_*]` calls intact. Neither doc changed in f6bf36c→9dea2bb. |
| 4 | scripts/tavus-pal.mjs derives the tool enums, CHAPTERS and the presentation-skill prompt from BUILD_PLANS; no hard-coded plan-id lists remain in the script | ✓ VERIFIED | `const PLAN_IDS = Object.keys(BUILD_PLANS)` (:44) and `const CHAPTERS = ["how-we-build", ...PLAN_IDS]` (:699) intact; PR #29 adds only the `KB_DIR` const (cwd-independent KB read for --check) and passes it to `listDocuments` — derivation lines and all downstream uses untouched, no literal plan-id array reintroduced. |
| 5 | Tests assert the catalogue and shapes are free of $, price, week, date and team-size text, and that /api/tavus/tools/build-plan returns the member-dashboard plan | ✓ VERIFIED | `npx vitest run lib/ming-plans.test.ts app/ming/presentations app/api/tavus/tools/build-plan` at HEAD 9dea2bb: 3 files, 13 tests passed. BANNED guard (`lib/ming-plans.test.ts:55,57`, BANNED imported from `@/convex/lib/draft`) and member-dashboard case intact. |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### PR #29 Drift Re-check (f6bf36c → 9dea2bb)

Three phase-7-scoped files changed. None supersedes a phase 7 must-have — each change is additive or wording-only, so **no overrides are recorded**:

| Commit | Changed file(s) | Code evidence | Impact on Phase 7 |
|---|---|---|---|
| a289061: owner recap counts every rendered card field | `convex/lib/draft.ts` | Appends `RECAP_CARD_KEYS` (10 draft-card keys) + `hasRecapCardContent(draft, voiceUrl)`; `PLAN_IDS` (:6) and its `includes` guard (:146) byte-identical | ✓ NO IMPACT — purely additive export alongside PLAN_IDS; Phase 7 touches draft.ts only through PLAN_IDS. |
| 45bfcc1: --check reads the KB beside the script | `scripts/tavus-pal.mjs` | Adds `fileURLToPath` import + `KB_DIR` const (resolves `../docs/ming/` from `import.meta.url`); `listDocuments(KB_DIR)` in `checkDrift`. PLAN_IDS/CHAPTERS derivation and every plan-id use untouched | ✓ NO IMPACT — makes the --check corpus read cwd-independent; derivation single-sourcing unchanged. |
| 9dea2bb: uncertain-create recovery documented (intro room only) | `MEETINGS-SETUP.md` | Adds the `roomClaimedAt`/`roomUncertainAt` reconciliation paragraph; voice-recap two-arrival wording | ✓ NO IMPACT — room/recovery prose is out of Phase 7 scope; build-plan ids, transcripts and chapter-PDF paragraphs unchanged. |

Out of Phase 7 scope in the same delta (noted for completeness, not re-verified here): genui route input-signature replay (17c6ca4), `lib/recap.ts` `cardFrom` on shared `RECAP_CARD_KEYS` (a289061), `convex/meetings.ts`/`room.ts`/`tavus.ts`/`schema.ts` reconcile + timeout work, `docs/ming/27-call-visuals.md` paragraph restore, email components. The earlier phase-33 drift (D-07 pages metadata, D-10 room-only wording, D-12 conferencing removal, D-17 checklist removal, D-11 Overlays sentence, D-15 README count) was fully re-checked in the f6bf36c verification carried forward above and is unaffected by PR #29.

Tool and slide behaviour described for Ming (build-plan lookup, compare-shapes, deck of one slide, whiteboard send-kind refusal) is untouched — `lib/ming-plans.ts`, `app/api/tavus/tools/*/route.ts` have no diff across the whole f6bf36c→9dea2bb range.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/ming-plans.ts` | BUILD_PLANS + 3 helpers | ✓ VERIFIED | No diff across f6bf36c→9dea2bb; five ids, two shapes each, lookupPlan/compareShapes/shapeSpoken exported |
| `lib/ming-plans.test.ts` | Catalogue + BANNED tests | ✓ VERIFIED | No diff; targeted run passes |
| `convex/lib/draft.ts` | PLAN_IDS guard | ✓ VERIFIED | PLAN_IDS five-id tuple identical; PR #29 appends RECAP_CARD_KEYS/hasRecapCardContent alongside it |
| `app/ming/presentations/[slug]/route.ts` | PDF route | ✓ VERIFIED | No diff; allowlist from BUILD_PLANS, traversal guard, PDF + KB_HEADERS, 404s |
| `app/ming/presentations/[slug]/route.test.ts` | Route tests | ✓ VERIFIED | No diff; targeted run passes |
| `app/api/tavus/tools/build-plan/route.ts` | Plan tool | ✓ VERIFIED | No diff; lookupPlan → plan JSON or 404 unknown_plan; test passes |
| `app/api/tavus/tools/build-plan/route.test.ts` | Tool tests | ✓ VERIFIED | No diff; 401, 404, member-dashboard case pass |
| `app/api/tavus/tools/compare-shapes/route.ts` | Shape tool wiring | ✓ VERIFIED | No diff; imports compareShapes/shapeSpoken from `@/lib/ming-plans` |
| `lib/camera-deck.ts` | Chapter allowlist + deck contract | ✓ VERIFIED | No diff in f6bf36c→9dea2bb; D-07 pages/clamp re-check carried forward, allowlist + null-on-miss gates intact |
| `components/draft/MingRoom.tsx` | Chapter frame | ✓ VERIFIED | No diff in f6bf36c→9dea2bb |
| `docs/ming/07-sample-build-plans.md` | Drafting method + 5 plans | ✓ VERIFIED | No diff in f6bf36c→9dea2bb; five plan sections intact |
| `docs/ming/10-sample-meeting-transcripts.md` | 5 practice flows | ✓ VERIFIED | No diff |
| `docs/ming/09-tools-slides-and-voice.md` | Tool/slide behaviour doc | ✓ VERIFIED | No diff in f6bf36c→9dea2bb |
| `docs/ming/README.md` | Index entries | ✓ VERIFIED | No diff in f6bf36c→9dea2bb; 07/10 index entries intact |
| `docs/ming/presentations/*.pdf` (6) | Chapter decks | ✓ VERIFIED | No diff; all six still `%PDF-` |
| `scripts/tavus-pal.mjs` | Derived enums/chapters | ✓ VERIFIED | PR #29 KB_DIR addition only; single-sourced from BUILD_PLANS, no literal id list |
| `MEETINGS-SETUP.md` | Setup doc | ✓ VERIFIED | PR #29 drift is room-recovery/voice-recap prose only; build-plan ids, transcripts, chapter PDFs paragraphs unchanged |

**Artifacts:** 17/17 verified

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|----|--------|---------|
| scripts/tavus-pal.mjs | lib/ming-plans.ts | tsImport → PLAN_IDS = Object.keys(BUILD_PLANS) | ✓ WIRED | Derivation lines :44/:699 confirmed at HEAD 9dea2bb; downstream uses untouched by PR #29 |
| scripts/tavus-pal.mjs | Tavus presentation skill | upsertPresentations fetches ${siteUrl}/ming/presentations/<name>.pdf per CHAPTERS → attachPresentation | ✓ WIRED | CHAPTERS loop + presentationIds intact; no diff in range |
| presentations route | BUILD_PLANS + PDFs | Object.keys(BUILD_PLANS) allowlist → docs/ming/presentations/<slug>.pdf + KB_HEADERS | ✓ WIRED | No diff; carried forward |
| build-plan tool route | lookupPlan | lookupPlan(plan) → plan JSON or 404 unknown_plan | ✓ WIRED | No diff; member-dashboard + unknown_plan tests pass |
| compare-shapes tool route | compareShapes/shapeSpoken | compareShapes/shapeSpoken → draft:chooseShape | ✓ WIRED | No diff; carried forward |
| MingRoom ShowChapter | openChapter (camera-deck) | showChapter → openChapter(slug) → chapter frame or null | ✓ WIRED | openChapter null-on-miss intact; no diff in range |

**Wiring:** 6/6 connections verified

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| presentations route | PDF bytes | `readFile(docs/ming/presentations/<slug>.pdf)` | Yes — 6 real PDFs on disk, all `%PDF-` | ✓ FLOWING |
| build-plan tool route | plan JSON | `lookupPlan(plan)` from BUILD_PLANS | Yes — member-dashboard plan asserted in passing test | ✓ FLOWING |
| doc 07 ids | plan id list | BUILD_PLANS catalogue (5 ids, mirrored in doc) | Yes — matches catalogue exactly | ✓ FLOWING |
| chapter frame | chapter deck | `openChapter(slug)` over CAMERA_CHAPTERS allowlist | Yes — allowlist = how-we-build + plan ids; null on miss; pages metadata additive | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Catalogue + route + tool tests | `npx vitest run lib/ming-plans.test.ts app/ming/presentations app/api/tavus/tools/build-plan` | 3 files, 13 tests passed | ✓ PASS |
| PDFs valid | `head -c 5` per PDF | 6/6 `%PDF-` | ✓ PASS |
| Chapter allowlist intact | grep chapterSlug/openChapter/SLUGS in lib/camera-deck.ts | Allowlist set + null-on-miss gates present | ✓ PASS |
| PAL derivation intact | grep PLAN_IDS/CHAPTERS/Object.keys(BUILD_PLANS) in scripts/tavus-pal.mjs | Single definition (:44) + CHAPTERS (:699); KB_DIR additive only | ✓ PASS |
| Doc section counts | grep -c `## Plan:` / `## Flow:` | 5 / 5 | ✓ PASS |

### Probe Execution

No phase-declared probes. Step 7c: SKIPPED (no probe scripts for this phase).

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| PLAN-01 | 07-01 | Five allowlisted plans, two shapes each | ✓ SATISFIED | BUILD_PLANS five ids, shapes length 2 asserted; no diff |
| PLAN-02 | 07-01 | Plan ids single-sourced (Convex + PAL script derive from BUILD_PLANS) | ✓ SATISFIED | PLAN_IDS parity test passes; script derivation confirmed at HEAD 9dea2bb |
| DECK-01 | 07-01 | Chapter deck per plan served as PDF | ✓ SATISFIED | Six PDFs + allowlisted route; all `%PDF-` |
| TRANS-01 | 07-01 | Five practice flows with bracketed tool calls | ✓ SATISFIED | Five flows, practice labelling, 9 bracketed calls; no diff |

**Coverage:** 4/4 requirements satisfied

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (scan of PR #29-touched files: draft.ts, tavus-pal.mjs, ming-plans.ts) | - | No TODO/FIXME/XXX/TBD/PLACEHOLDER matches | - | None |

**Anti-patterns:** 0 found

### Human Verification Required

None — all verifiable items checked programmatically. (Live Tavus-side effects — PAL document recrawl, presentation-skill reattach on production — are deployment steps owned by later work, not Phase 7 code truths.)

### Gaps Summary

**No gaps found.** PR #29's delta across three phase-7-scoped files is fully compatible: `convex/lib/draft.ts` gains `RECAP_CARD_KEYS`/`hasRecapCardContent` alongside an untouched PLAN_IDS, `scripts/tavus-pal.mjs` gains the cwd-independent `KB_DIR` read with derivation untouched, and MEETINGS-SETUP.md gains room-recovery prose. All five Phase 7 truths hold at HEAD 9dea2bb. Ready to proceed.

---

_Verified: 2026-10-13T00:50:00Z_
_Verifier: Claude (gsd-verifier)_
