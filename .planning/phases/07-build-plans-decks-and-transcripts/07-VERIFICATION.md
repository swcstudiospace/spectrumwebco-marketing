---
phase: 07-build-plans-decks-and-transcripts
verified: 2026-10-12T23:45:00Z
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
covered_digest: "v3:sha256:6b211a4dc47c9441bd14107824e0afc04d7803682d05b20ab61b992dd4ae84f8"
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
**Verified:** 2026-10-12T23:45:00Z
**Status:** passed
**Re-verification:** Yes — stale-digest refresh at HEAD f6bf36c (phase 33, v2.0 Debt Closure). Seven phase-7-scoped files changed since 65ad200; every change re-checked below. No must-have is superseded, so no overrides are recorded. Targeted tests re-run.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | lib/ming-plans.ts exports BUILD_PLANS with exactly video-intake, convex-and-supabase, rag-assistant, consented-voice and member-dashboard, plus lookupPlan, compareShapes and shapeSpoken; convex/lib/draft.ts PLAN_IDS lists the same five ids | ✓ VERIFIED | `lib/ming-plans.ts:16` BUILD_PLANS keys are exactly the five ids; `lookupPlan` (:143), `compareShapes` (:148), `shapeSpoken` (:154) exported; `convex/lib/draft.ts:6` PLAN_IDS tuple is the identical five ids. No diff to `lib/ming-plans.ts` since 65ad200. Targeted vitest run passes (13/13). |
| 2 | GET /ming/presentations/how-we-build.pdf and /ming/presentations/<plan id>.pdf serve application/pdf with the KB cache and noindex headers; unknown or traversal slugs return 404 | ✓ VERIFIED | Presentations route and its test untouched by phase 33 (no diff in either file); route returns `Content-Type: application/pdf` with `KB_HEADERS` (:26) and 404 text otherwise (:12); targeted vitest run passes; all six PDFs in `docs/ming/presentations/` still start with `%PDF-`. |
| 3 | docs/ming/07-sample-build-plans.md documents the drafting method and all five ids; docs/ming/10-sample-meeting-transcripts.md holds five practice flows, one per id, labelled practice (not clients, not case studies), with tool calls in square brackets | ✓ VERIFIED | Five `## Plan:` sections, five `## Flow:` sections, practice labelling ("These five flows are practice. They are not clients ... not case studies", doc 10:5) and 9 `[swc_*]` calls intact. Doc 07's single changed line (D-10, see drift table) matches the catalogue wording. Doc 10 untouched. |
| 4 | scripts/tavus-pal.mjs derives the tool enums, CHAPTERS and the presentation-skill prompt from BUILD_PLANS; no hard-coded plan-id lists remain in the script | ✓ VERIFIED | `const PLAN_IDS = Object.keys(BUILD_PLANS)` (:40) and `const CHAPTERS = ["how-we-build", ...PLAN_IDS]` (:695) intact; derived uses at :237, :262, :666, :754, :799, :901, :1073, :1099, :1186, :1285, :1337. D-12 removed only the conferencing-identity block; no literal plan-id array reintroduced (no diff adds one; `grep video-intake` in the script returns nothing outside derived joins). |
| 5 | Tests assert the catalogue and shapes are free of $, price, week, date and team-size text, and that /api/tavus/tools/build-plan returns the member-dashboard plan | ✓ VERIFIED | `npx vitest run lib/ming-plans.test.ts app/ming/presentations app/api/tavus/tools/build-plan` at HEAD f6bf36c: 3 files, 13 tests passed. BANNED guard (`lib/ming-plans.test.ts:55,57`, BANNED imported from `@/convex/lib/draft`) and member-dashboard case intact. |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### Phase 33 Drift Re-check (D-07, D-10, D-12, D-17)

Seven phase-7-scoped files changed since 65ad200. None supersedes a phase 7 must-have — each change is compatible, so **no overrides are recorded**:

| Decision | Changed file(s) | Code evidence | Impact on Phase 7 |
|---|---|---|---|
| D-07: CAMERA_CHAPTERS carries `pages` (how-we-build 6, plans 1); deck cues clamp; `chapterFrameTitle` names `, page N` only for N > 1 | `lib/camera-deck.ts` | `CAMERA_CHAPTERS` now `{slug,title,pages}` (:5-7); `PAGES` map (:11); `chapterFrameTitle` (:32); `pageNumber(value, slug)` clamps per-chapter (:41); `applyDeckCue` passes slug (:85, :88) | ✓ NO IMPACT — the chapter allowlist still gates on the same slugs (`chapterSlug` null-on-miss :22, `openChapter` null-on-miss :36-38). Phase 7 pins the allowlist, not the record shape. |
| D-10: video-intake sample plan is room-only | `docs/ming/07-sample-build-plans.md` (1 line), `lib/ming-plans.ts` (already room-only) | Doc 07: "one calendar, one agent" → "one booking form, one room, one agent". Catalogue already room-only: spoken "Tavus hosting an embedded video room" (:21), firstSlice "one form, one room, one agent" (:22), shape a "Room intake" (:29), shape b keeps "the agent and room stay for Ove to confirm" (:37) | ✓ AGREES — doc wording now matches the catalogue verbatim; no catalogue change needed and none made. |
| D-12: meet PAL conferencing identity + TAVUS_CONFERENCING* env removed | `scripts/tavus-pal.mjs`, `MEETINGS-SETUP.md` | Conferencing/username/allowlist block and `TAVUS_CONFERENCING_USERNAME`/`TAVUS_CONFERENCING=off`/`TAVUS_INVITE_ALLOWLIST` references removed; `PLAN_IDS`/`CHAPTERS` derivation untouched (see truth 4) | ✓ NO IMPACT — setup-doc drift is conferencing wording only; build-plan ids, transcripts and chapter-PDF paragraphs unchanged. |
| D-17: noteChecklist/checklistProgress removed; preference channel allowlist shared | `convex/lib/draft.ts` | `checklistProgress` removed from `DraftCard`, `readbackSay`, `buildPlanPdfLines`; `PREFERENCE_CHANNELS` + `isPreferenceChannel` added (:9-14). `PLAN_IDS` untouched (:6). `grep checklistProgress|noteChecklist` in draft.ts and ming-plans.ts: no matches | ✓ NO IMPACT — Phase 7 touches draft.ts only through PLAN_IDS, which is byte-identical. |
| D-11: Overlays sentence describes the in-video room | `docs/ming/09-tools-slides-and-voice.md` (2 lines), `scripts/tavus-pal.mjs` voice prompt | Doc 09: "the whiteboard, the deck and the call agenda" → "inside the video sit the whiteboard, the deck and the call agenda"; script: "Beside your video ... a floating deck" → "Inside your video ... a deck" | ✓ AGREES — deck still one-slide-at-a-time; behaviour unchanged, wording matches the in-video frame. |
| D-15: docs/ming/README.md excluded from KB listing | `docs/ming/README.md` | "Documents (33)" → "(32)"; "Thirty-three documents in all (00-31 plus this README)" → "Thirty-two documents in all (00-31)" | ✓ NO IMPACT — README index entries for 07 and 10 intact; count correction only. |

Tool and slide behaviour described for Ming (build-plan lookup, compare-shapes, deck of one slide, whiteboard send-kind refusal) is untouched by phase 33 — `lib/ming-plans.ts`, `app/api/tavus/tools/*/route.ts` have no diff.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/ming-plans.ts` | BUILD_PLANS + 3 helpers | ✓ VERIFIED | No diff since 65ad200; five ids, two shapes each, lookupPlan/compareShapes/shapeSpoken exported |
| `lib/ming-plans.test.ts` | Catalogue + BANNED tests | ✓ VERIFIED | No diff; targeted run passes |
| `convex/lib/draft.ts` | PLAN_IDS guard | ✓ VERIFIED | PLAN_IDS five-id tuple identical; D-17 checklist removal is adjacent code, verified no-match |
| `app/ming/presentations/[slug]/route.ts` | PDF route | ✓ VERIFIED | No diff; allowlist from BUILD_PLANS, traversal guard, PDF + KB_HEADERS, 404s |
| `app/ming/presentations/[slug]/route.test.ts` | Route tests | ✓ VERIFIED | No diff; targeted run passes |
| `app/api/tavus/tools/build-plan/route.ts` | Plan tool | ✓ VERIFIED | No diff; lookupPlan → plan JSON or 404 unknown_plan; test passes |
| `app/api/tavus/tools/build-plan/route.test.ts` | Tool tests | ✓ VERIFIED | No diff; 401, 404, member-dashboard case pass |
| `app/api/tavus/tools/compare-shapes/route.ts` | Shape tool wiring | ✓ VERIFIED | No diff; imports compareShapes/shapeSpoken from `@/lib/ming-plans` |
| `lib/camera-deck.ts` | Chapter allowlist + deck contract | ✓ VERIFIED | D-07 re-checked above; allowlist slugs + null-on-miss gates intact |
| `components/draft/MingRoom.tsx` | Chapter frame | ✓ VERIFIED | No phase-33 change affecting the chapter frame wiring (D-08 OrbitPanels removal is out of Phase 7 scope; ShowChapter allowlist path unchanged) |
| `docs/ming/07-sample-build-plans.md` | Drafting method + 5 plans | ✓ VERIFIED | 1-line D-10 drift re-checked above; five plan sections intact |
| `docs/ming/10-sample-meeting-transcripts.md` | 5 practice flows | ✓ VERIFIED | No diff |
| `docs/ming/09-tools-slides-and-voice.md` | Tool/slide behaviour doc | ✓ VERIFIED | 2-line D-11 drift re-checked above; tool auth, Overlays gating, catalogue-fed board/deck, whiteboard refusal unchanged |
| `docs/ming/README.md` | Index entries | ✓ VERIFIED | D-15 count correction only; 07/10 index entries intact |
| `docs/ming/presentations/*.pdf` (6) | Chapter decks | ✓ VERIFIED | No diff; all six still `%PDF-` |
| `scripts/tavus-pal.mjs` | Derived enums/chapters | ✓ VERIFIED | D-12 re-checked above; single-sourced from BUILD_PLANS, no literal id list |
| `MEETINGS-SETUP.md` | Setup doc | ✓ VERIFIED | Drift is conferencing/room-venue wording only; build-plan ids, transcripts, chapter PDFs paragraphs unchanged |

**Artifacts:** 17/17 verified

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|----|--------|---------|
| scripts/tavus-pal.mjs | lib/ming-plans.ts | tsImport → PLAN_IDS = Object.keys(BUILD_PLANS) | ✓ WIRED | Derivation lines :40/:695 + 11 derived uses confirmed at HEAD |
| scripts/tavus-pal.mjs | Tavus presentation skill | upsertPresentations fetches ${siteUrl}/ming/presentations/<name>.pdf per CHAPTERS → attachPresentation | ✓ WIRED | CHAPTERS loop (:1073) + presentationIds from CHAPTERS (:1186) intact |
| presentations route | BUILD_PLANS + PDFs | Object.keys(BUILD_PLANS) allowlist → docs/ming/presentations/<slug>.pdf + KB_HEADERS | ✓ WIRED | No diff; carried forward |
| build-plan tool route | lookupPlan | lookupPlan(plan) → plan JSON or 404 unknown_plan | ✓ WIRED | No diff; member-dashboard + unknown_plan tests pass |
| compare-shapes tool route | compareShapes/shapeSpoken | compareShapes/shapeSpoken → draft:chooseShape | ✓ WIRED | No diff; carried forward |
| MingRoom ShowChapter | openChapter (camera-deck) | showChapter → openChapter(slug) → chapter frame or null | ✓ WIRED | openChapter null-on-miss intact; D-07 only adds page clamping downstream |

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
| Chapter allowlist intact | grep chapterSlug/openChapter/SLUGS in lib/camera-deck.ts | Allowlist set + null-on-miss gates present (D-07 pages additive) | ✓ PASS |
| PAL derivation intact | grep PLAN_IDS/CHAPTERS/Object.keys(BUILD_PLANS) in scripts/tavus-pal.mjs | Single definition + 11 derived uses; no literal id list | ✓ PASS |
| Checklist removal clean | grep checklistProgress/noteChecklist in convex/lib/draft.ts lib/ming-plans.ts | No matches | ✓ PASS |

### Probe Execution

No phase-declared probes. Step 7c: SKIPPED (no probe scripts for this phase).

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| PLAN-01 | 07-01 | Five allowlisted plans, two shapes each | ✓ SATISFIED | BUILD_PLANS five ids, shapes length 2 asserted; no diff |
| PLAN-02 | 07-01 | Plan ids single-sourced (Convex + PAL script derive from BUILD_PLANS) | ✓ SATISFIED | PLAN_IDS parity test passes; script derivation confirmed at HEAD |
| DECK-01 | 07-01 | Chapter deck per plan served as PDF | ✓ SATISFIED | Six PDFs + allowlisted route; all `%PDF-` |
| TRANS-01 | 07-01 | Five practice flows with bracketed tool calls | ✓ SATISFIED | Five flows, practice labelling, 9 bracketed calls; no diff |

**Coverage:** 4/4 requirements satisfied

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (scan of phase-33-touched files: ming-plans, draft, camera-deck, tavus-pal.mjs, docs 07/09/10) | - | No TODO/FIXME/XXX/TBD/PLACEHOLDER/Not-implemented matches | - | None |

**Anti-patterns:** 0 found

### Human Verification Required

None — all verifiable items checked programmatically. (Live Tavus-side effects — PAL document recrawl, presentation-skill reattach on production — are deployment steps owned by later work, not Phase 7 code truths.)

### Gaps Summary

**No gaps found.** Phase 33's drift across seven phase-7-scoped files is fully compatible: D-07 adds page metadata without touching the chapter allowlist, D-10's room-only wording already matches the catalogue, D-12 removes only conferencing identity from the PAL script, D-17 removes only checklist fields from draft.ts, D-11 rewords the Overlays sentence, and D-15 corrects the README count. All five Phase 7 truths hold at HEAD f6bf36c. Ready to proceed.

---

_Verified: 2026-10-12T23:45:00Z_
_Verifier: Claude (gsd-verifier)_
