---
phase: aimee-45-product-example-build-plans
verified: 2026-11-26T16:00:00Z
verified_at_commit: 430f29a
status: human_needed
score: 10/12 truths verified at HEAD 430f29a (truths 11-12 are human and open)
covered_files:
  - .planning/milestones/v2.2-phases/aimee-45-product-example-build-plans/aimee-45-01-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-45-product-example-build-plans/aimee-45-01-SUMMARY.md
  - .planning/milestones/v2.2-phases/aimee-45-product-example-build-plans/aimee-45-02-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-45-product-example-build-plans/aimee-45-02-SUMMARY.md
  - .planning/milestones/v2.2-phases/aimee-45-product-example-build-plans/aimee-45-SUMMARY.md
  - app/api/meetings/genui/route.ts
  - app/api/tavus/tools/build-plan/route.ts
  - app/api/tavus/tools/compare-shapes/route.ts
  - lib/example-build-plans-import.test.ts
  - lib/example-build-plans.test.ts
  - lib/example-build-plans.ts
  - lib/ming-build-plan-scene-fail-loud.test.ts
  - lib/ming-build-plan-scene.test.ts
  - lib/ming-build-plan-scene.ts
  - lib/ming-plan-flows.ts
  - lib/ming-plans.ts
covered_digest: "v3:sha256:135c271965c5613ca686222ea8f264fda4c306dd5e2529f45306fc5827c676dc"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 10/12 (record at HEAD 220ce92)
  gaps_closed:
    - "Re-verified at HEAD 430f29a: WR-01 legacy canonicalisation wired at build-plan/compare-shapes/genui routes + scene (lib/ming-build-plan-scene.ts:84, app/api/tavus/tools/build-plan/route.ts:15, app/api/tavus/tools/compare-shapes/route.ts:19, app/api/meetings/genui/route.ts:127-128); WR-02 lazy EXAMPLE_BUILD_PLANS proxy (lib/example-build-plans.ts:61,632,640); WR-03 BY_KEY collision throw (lib/example-build-plans.ts:660); WR-04 fail-loud scene (null only for unknown/missing/BANNED, lib/ming-build-plan-scene.ts:81-84); WR-05 01-PLAN/01-SUMMARY renamed to substrate/swarm. 7 targeted files, 111 tests pass here."
  gaps_remaining:
    - "Human 1: live QA of the five example plans (owner) — OPEN, not run here."
    - "Human 2: owner greeting grade on a live call — OPEN, owner judgement."
    - "Human 3: owner confirmation of the 2026-10-15 answer '1' scope for EX-03 — OPEN."
    - "Human 4: operator EX-03 re-provision / live-state read-back — OPEN, needs fresh authorization; not run here."
    - "Documentation conflict (carried forward): aimee-45-02-PLAN.md says EX-03 was not executed and must not be; aimee-45-02-SUMMARY.md, ROADMAP.md and REQUIREMENTS.md say it was executed 2026-10-15. CR-01 owner-carried (aimee-45-REVIEW-DISPOSITION.md). Not resolved here."
    - "Naming note: REQUIRED by assignment context but confirmed at HEAD: on-disk catalogue ids are substrate/swarm (lib/ming-plans.ts:165,190); canonicalPlanId maps legacy agent-substrate/agent-swarm (convex/lib/draft.ts:210). REQUIREMENTS.md EX-01 still says agent-substrate/agent-swarm; PLAN/SUMMARY now match disk."
    - "Full lint / typecheck / full Vitest suite / build not run here per assignment (orchestrator wave gate). Only the 7 targeted fix files were run (111 tests)."
  regressions: []
human_verification:
  - test: "Live QA of the five example plans: in a live Ming conversation (meet or voice, owner-run), ask for Omega Prime, Substrate/Agent Substrate, Swarm/Agent Swarm, Purple Team and Ming. Check the chapter slide shown, the spoken first slice and two open questions, and that Purple Team states nothing on the target changes."
    expected: "Each plan is answered from the catalogue. No price, date, effort or team size is quoted. The Purple Team boundary is stated."
    why_human: "Live provider call and spoken output. No file check can grade a call. Owner-run. OPEN."
  - test: "Owner greeting grade: the owner grades the live greeting and spoken plan answers for the five example plans."
    expected: "Owner accepts the greeting and the spoken plan answers."
    why_human: "Owner judgement on a live call; cannot be verified from the tree. OPEN."
  - test: "Answer 1 confirmation: the owner confirms the scope of the 2026-10-15 answer '1' authorisation recorded in aimee-45-02-SUMMARY.md for EX-03."
    expected: "Owner confirms (or corrects) that EX-03 was authorised on 2026-10-15, resolving the PLAN-versus-SUMMARY conflict."
    why_human: "Authorisation scope is a human attestation, not a tree fact. OPEN."
  - test: "Operator EX-03 re-provision: read live PAL prompts/objectives/knowledge and Sydney TAVUS_CHAPTER_DOCUMENTS; any re-provision needs --apply after fresh owner authorization."
    expected: "Eleven-chapter map read back live; both --check commands exit 0; all swc-ming documents ready."
    why_human: "Live Tavus/Convex state. Fresh authorization required; not run here. OPEN."
audit_acknowledged:
  milestone: v2.3
  at: 2026-12-20
  status: human_needed
---

# Phase 45: Product Example Build Plans Verification Report

**Phase Goal:** Ming can sketch Spectrum Web Co's own products as worked examples, in the same shape as the five generic plans, without quoting a price, a date, effort or a team size
**Verified:** 2026-11-26T16:00:00Z at HEAD `430f29a` (430f29aea65b7207e781f1b7f9707840a72fd721 — fix(aimee-45) WR-01..WR-05)
**Status:** human_needed
**Re-verification:** Yes — after WR-01..WR-05 fix at 430f29a

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Five product plans are catalogue plans, each with spoken draft, first slice, two open questions and two shapes | ✓ VERIFIED | `lib/ming-plans.ts:139` omega-prime, `:165` substrate, `:190` swarm, `:216` purple-team, `:241` ming; type pins `openQuestions: readonly [string, string]` and two-shape tuple. Fix renames PLAN/SUMMARY to substrate/swarm to match disk (WR-05). |
| 2 | Each of the five has a four-step flow | ✓ VERIFIED | `lib/ming-plan-flows.ts:9` `PLAN_FLOWS: Record<PlanId, …>`; `flowFor` at `:73-74`. Untouched by fix; suite green (7 files, 111 tests). |
| 3 | Worked-example copy exists; catalogueIds maps omega-prime to example id omega; registry is lazy (WR-02) and keys unique (WR-03) | ✓ VERIFIED | `lib/example-build-plans.ts:419` `catalogueIds: ["omega","omega-prime"]`, `:304` swarm, `:363` substrate, `:528` ming, `:577` purple-team; `buildExamplePlans()` at `:61`, lazy proxy `EXAMPLE_BUILD_PLANS` at `:640`, `builtPlanList()` at `:632`; collision throw at `:660`; `exampleBuildPlan` via `buildByKey()`. Pinned by `lib/example-build-plans-import.test.ts:1-23` and `lib/example-build-plans.test.ts` one-owner-per-key test. |
| 4 | Scene pattern lines name each product's first-slice beats and fail loud (WR-04) | ✓ VERIFIED | `lib/ming-build-plan-scene.ts:1` imports canonicalPlanId; `:84` `lookupPlan(canonicalPlanId(planId) ?? planId)`; `:112` canonical samePlan; expected-empty null only, other throws propagate (`:81-84`). Pinned by `lib/ming-build-plan-scene-fail-loud.test.ts` and legacy-id scene test. |
| 5 | Practice flows, practice mocks and one-page chapter PDFs exist per id | ✓ VERIFIED | `docs/ming/10-sample-meeting-transcripts.md` flow headings; mocks `docs/ming/32-mock-meeting-omega-prime.md`, `33-…-substrate.md`, `34-…-swarm.md`, `35-…-purple-team.md`, `36-…-ming.md` (all present); PDFs `docs/ming/presentations/{omega-prime,substrate,swarm,purple-team,ming}.pdf` (all present on disk). Untouched by fix. |
| 6 | The five generic plans are unchanged | ✓ VERIFIED | `lib/ming-plans.ts:17-138` generic five; fix diff touches only routes, example registry, scene and docs names — no generic plan edit. |
| 7 | Purple Team first slice changes nothing on the target; written permission assumed | ✓ VERIFIED | `lib/ming-plans.ts:216-232` purple-team entry incl. unchanged-target language. Untouched by fix. |
| 8 | No price, date, effort or team size quoted | ✓ VERIFIED | `lib/ming-plans.ts:14` BOUNDARIES; BANNED guard in `lib/ming-build-plan-scene.ts:77`; PAL prompt `scripts/tavus-pal.mjs:1173` "No prices, dates, effort or team size." Fix preserves BANNED early-null semantics (WR-04 disposition). |
| 9 | Plan ids, chapter slugs and tool enum derive from the catalogue; both dry-run prompts under 5,000 tokens | ✓ VERIFIED | `scripts/tavus-pal.mjs:54` PLAN_IDS, `:719` CHAPTERS, enums at `:690,:778,:823`; `lib/preflight.ts:7` 5000. Untouched by fix. |
| 10 | Fix Wiring: legacy ids canonicalised at all three entry points (WR-01) | ✓ VERIFIED | `app/api/tavus/tools/build-plan/route.ts:1,15`, `app/api/tavus/tools/compare-shapes/route.ts:1,19`, `app/api/meetings/genui/route.ts:3,127-128`; unknown ids stay raw → 404/compareNone/no-plan (fail closed). Suites at `app/api/tavus/tools/build-plan/route.test.ts`, `compare-shapes/route.test.ts`, `app/api/meetings/genui/route.test.ts` green in the 111-test run. |
| 11 | EX-03 live: five PDFs/documents reached Tavus on owner-authorised provision/recrawl | ? NEEDS HUMAN | `aimee-45-02-SUMMARY.md` records 2026-10-15 "1" execution (meet/voice PALs, 11-chapter map, 0 drift checks); `aimee-45-02-PLAN.md` says NOT executed; CR-01 owner-carried. Live state not read here; re-provision needs fresh authorization. Unchanged post-fix. |
| 12 | Greeting grade (owner judgement) | ? NEEDS HUMAN | Owner grades live greeting/spoken answers. Not verifiable from tree. Unchanged post-fix. |

**Score:** 10/12 truths verified (0 present-behaviour-unverified, 2 human)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/ming-plans.ts` | 5 product plans | ✓ VERIFIED | `:139,:165,:190,:216,:241` |
| `lib/ming-plan-flows.ts` | four-step flows | ✓ VERIFIED | `:9,:73-74` |
| `lib/example-build-plans.ts` | worked examples, lazy+unique | ✓ VERIFIED | `:61,:632,:640,:660` |
| `lib/ming-build-plan-scene.ts` | scene + canonical + fail-loud | ✓ VERIFIED | `:1,:84,:112` |
| 3 route files | canonicalPlanId | ✓ VERIFIED | build-plan `:15`, compare-shapes `:19`, genui `:127-128` |
| docs + PDFs | practice + chapter files | ✓ VERIFIED | present on disk |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `app/api/tavus/tools/build-plan/route.ts` | `lib/ming-plans.ts` | `canonicalPlanId(rawPlan) ?? rawPlan` → `lookupPlan` | WIRED | `:15` |
| `app/api/tavus/tools/compare-shapes/route.ts` | `lib/ming-plans.ts` | same canonical → `compareShapes` | WIRED | `:19` |
| `app/api/meetings/genui/route.ts` | `lib/ming-plans.ts` | canonical requested+stored → `lookupPlan` | WIRED | `:127-128` |
| `lib/ming-build-plan-scene.ts` | `BUILD_PLANS`/`PLAN_FLOWS` | canonical plan, `flowFor` | WIRED | `:84` |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Fix suites (7 files incl. import + fail-loud + route suites) | `npx vitest run lib/example-build-plans-import.test.ts lib/ming-build-plan-scene-fail-loud.test.ts lib/example-build-plans.test.ts lib/ming-build-plan-scene.test.ts app/api/tavus/tools/build-plan/route.test.ts app/api/tavus/tools/compare-shapes/route.test.ts app/api/meetings/genui/route.test.ts` | 7 files, 111 tests pass | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| EX-01 | 01-PLAN | Five product plans, flows, PDFs, transcripts, mocks; no price/date/effort/team; Purple Team unchanged-target | ✓ SATISFIED (code) | Truths 1-9; WR-02/03/04/05 preserve semantics; 111 tests green |
| EX-02 | 01-PLAN | Catalogue-derived ids/chapters/enum; prompts <5000 tokens; tests/lint/typecheck | ✓ SATISFIED (targeted) | Truth 9-10; full gate left to orchestrator |
| EX-03 | 02-PLAN | Five PDFs + five docs reach Tavus on authorised provision/recrawl | ? NEEDS HUMAN | Truth 11 — recorded 2026-10-15; PLAN/SUMMARY conflict + live read-back open |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| — | — | No TODO/FIXME/placeholder in fix files scanned | — | Clean |

### Human Verification Required

4 items — see frontmatter `human_verification`: (1) live QA of five plans, (2) owner greeting grade, (3) answer-1 confirmation for EX-03, (4) operator EX-03 re-provision/read-back. All OPEN, unchanged post-fix. Fix at 430f29a does not clear any of them.

### Gaps Summary

No code gap at HEAD 430f29a. WR-01..WR-05 are verified present, wired, and exercised by targeted tests (111 pass). The phase cannot be `passed`: EX-03 live state + authorization attestation, live QA, and greeting grade are inherently human/operator. Carried forward: PLAN-versus-SUMMARY EX-03 conflict (CR-01 owner-carried), REQUIREMENTS.md legacy id spelling vs disk.

---
_Verified: 2026-11-26T16:00:00Z_
_Verifier: Claude (gsd-verifier, refresh at HEAD 430f29a)_
