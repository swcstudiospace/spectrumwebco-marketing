---
phase: aimee-45-product-example-build-plans
reviewed: 2026-11-26T00:00:00Z
depth: standard
files_reviewed: 22
files_reviewed_list:
  - lib/ming-plans.ts
  - lib/ming-plan-flows.ts
  - lib/example-build-plans.ts
  - lib/ming-build-plan-scene.ts
  - lib/preflight.ts
  - scripts/tavus-pal.mjs
  - scripts/preflight.mjs
  - app/api/tavus/tools/build-plan/route.ts
  - app/api/tavus/tools/compare-shapes/route.ts
  - app/api/meetings/genui/route.ts
  - app/meeting/[token]/plan.pdf/route.ts
  - app/ming/presentations/[slug]/route.ts
  - convex/lib/draft.ts
  - docs/ming/07-sample-build-plans.md
  - docs/ming/10-sample-meeting-transcripts.md
  - docs/ming/32-mock-meeting-omega-prime.md
  - docs/ming/33-mock-meeting-substrate.md
  - docs/ming/34-mock-meeting-swarm.md
  - docs/ming/35-mock-meeting-purple-team.md
  - docs/ming/36-mock-meeting-ming.md
  - lib/ming-plans.test.ts
  - lib/ming-plan-flows.test.ts
findings:
  critical: 1
  warning: 5
  info: 2
  total: 8
status: issues_found
---

# Phase 45: Code Review Report

**Reviewed:** 2026-11-26 (HEAD `220ce92`)
**Depth:** standard
**Files Reviewed:** 22
**Status:** issues_found

## Summary

Refreshed at HEAD (supersedes the pre-HEAD review). Plans 01 (confirm-only, EX-01/EX-02) and 02 (EX-03) were reviewed against their plans/summaries and the shipped code.

Confirmed sound at HEAD: `lib/ming-plans.ts` `BUILD_PLANS` holds all five example plans (`omega-prime`, `substrate`, `swarm`, `purple-team`, `ming`) each with spoken draft, first slice, two open questions, two shapes; Purple Team's first slice states "It changes nothing on the target" and that boundary is pinned by `lib/example-build-plans.test.ts:80` and repeated in `lib/ming-plan-flows.ts`, `docs/ming/07-sample-build-plans.md:175-179`, `docs/ming/10-sample-meeting-transcripts.md:121` and `docs/ming/35-mock-meeting-purple-team.md`. `PLAN_FLOWS` is typed `Record<PlanId, …>` so a plan without a flow fails typecheck, and `lib/ming-plan-flows.test.ts` pins four steps per plan plus key parity. `lib/ming-build-plan-scene.ts` derives nodes/edges/patterns only from `BUILD_PLANS`/`PLAN_FLOWS`, is `BANNED`-checked, and fails closed (`null`) on any error. `scripts/tavus-pal.mjs:54,719` derives `PLAN_IDS`/`CHAPTERS` from `BUILD_PLANS`, so the tool enums and chapter PDFs follow the catalogue; `lib/preflight.ts:7` pins `PROMPT_TOKEN_LIMIT = 5000` and `lib/tavus-pal-script.test.ts:48-50` guards a missing budget line before asserting under it. `lib/ming-plans.ts:lookupPlan` / `lib/ming-plan-flows.ts:flowFor` use `hasOwnProperty` guards, and `exampleBuildPlan` uses a `Map`, so prototype keys (`toString`) do not resolve. `app/ming/presentations/[slug]/route.ts` allow-lists against `BUILD_PLANS` keys, rejects `..`/`/`/`\`, and re-checks `path.dirname(file)` before reading.

## Critical Issues

### CR-01: EX-03 shipped state contradicts its plan and has no in-repo authorisation record

**File:** `.planning/milestones/v2.2-phases/aimee-45-product-example-build-plans/aimee-45-02-PLAN.md:1-40` vs `aimee-45-02-SUMMARY.md` vs `aimee-45-CONTEXT.md`
**Issue:** The 02-PLAN in tree still says "This plan is NOT executed", "Do not write aimee-45-02-SUMMARY.md", "Stop" pending fresh owner authorisation — yet 02-SUMMARY claims EX-03 was executed 2026-10-15 (meet PAL `p3d4964b89c3`, voice PAL `p59f24f7ac73`, Sydney `TAVUS_CHAPTER_DOCUMENTS` eleven-chapter map, three recrawls) and CONTEXT (Unit 4B note, 2026-11-21) says "Owner confirmation of that answer's scope and a live-state read-back remain open". A reviewer cannot verify from the repo that the Tavus writes, knowledge-document creates/recrawls and Convex env change were authorised, and the two phase files contradict each other on whether the plan ran at all. **BLOCKER** — must be fixed before this code ships as "done".
**Fix:** Either file the owner authorisation (date, scope, requester) in the CONTEXT and correct 02-PLAN to "executed under authorisation X", or revert 02-SUMMARY to "not executed" and treat the Tavus-side state as unconfirmed. Then re-run the live read-back (`--check` / env read-back) recorded in `aimee-45-VERIFICATION.md` human-verification 2/4.

## Warnings

### WR-01: Legacy plan ids not canonicalised at three plan entry points

**File:** `app/api/tavus/tools/build-plan/route.ts:12`, `app/api/tavus/tools/compare-shapes/route.ts:17`, `app/api/meetings/genui/route.ts:118-119`
**Issue:** `convex/lib/draft.ts:208-213` maps legacy `agent-substrate`/`agent-swarm` → `substrate`/`swarm`, and `send-resource` + `plan.pdf` canonicalise — but build-plan, compare-shapes and genui call `lookupPlan` directly. A legacy id reaching them returns `null` (404 / `compareNone` / plan `-`) instead of the renamed plan. Stored drafts are normalised by `convex/draft.ts` on read, so impact is currently low, but the boundary is inconsistent and one legacy caller away from a silent wrong answer.
**Fix:** Canonicalise once at each entry point, e.g. `const plan = canonicalPlanId(toolText(args.plan)) ?? toolText(args.plan)` (matching `send-resource`), then `lookupPlan(plan)`.

### WR-02: `example-build-plans.ts` module-load throw crashes every importer

**File:** `lib/example-build-plans.ts:46-70`
**Issue:** `publicRepo()` / `required()` throw at module scope (`SWARM`/`OMEGA`/`ULTRATHINK` consts). Any registry drift (renamed/private repo, missing count/version/licence) makes `import "./example-build-plans"` — including the `ExampleBuildPlans` client component — throw at import time rather than degrading per-plan.
**Fix:** Move registry resolution into `exampleBuildPlan` / lazy getters, or catch per-plan and surface a plan-level error. **WARNING** (fail-closed by design, but blast radius is the whole page).

### WR-03: `BY_KEY` silently overwrites on duplicate catalogue ids

**File:** `lib/example-build-plans.ts:624-628`
**Issue:** `BY_KEY.set(plan.id, …)` then `BY_KEY.set(catalogueId, …)` with no duplicate check. A future plan whose `catalogueIds` collides with an existing id (e.g. `omega-prime` vs another plan's `omega`) silently re-points lookups; no test pins uniqueness.
**Fix:** Throw on `BY_KEY.has(key)` during construction, plus a test asserting `BY_KEY.size` equals ids + catalogueIds.

### WR-04: `buildPlanScene` catch-all swallows programmer errors

**File:** `lib/ming-build-plan-scene.ts:96-147` (`catch { return null; }`)
**Issue:** Any exception — including bugs in scene construction (`must()` misuse, bad draft shape) — becomes `null`, indistinguishable from "unknown plan" or "banned content", so callers fall back silently and defects never surface in logs.
**Fix:** Log the error (like the presentations route's `console.error` with a hop tag) before returning `null`, or narrow the try to the `BANNED`/lookup checks only.

### WR-05: Phase plan docs name pre-rename files that no longer exist

**File:** `aimee-45-01-PLAN.md` / `aimee-45-01-SUMMARY.md`
**Issue:** Plans name `33-mock-meeting-agent-substrate.md`, `34-mock-meeting-agent-swarm.md`, `presentations/agent-substrate.pdf`, `agent-swarm.pdf` and catalogue ids `agent-substrate`/`agent-swarm`; on disk at HEAD they are `33-mock-meeting-substrate.md`, `34-mock-meeting-swarm.md`, `substrate.pdf`, `swarm.pdf` with ids `substrate`/`swarm`. The phase summary (Unit 4B) notes the drift, but the plans themselves remain wrong as instructions.
**Fix:** Update the plan filenames/ids (or stamp them superseded) so a re-run of plan 01 does not record false absences.

## Info

### IN-01: Presentations route edge cases return 500 instead of 404

**File:** `app/ming/presentations/[slug]/route.ts:14-27`
**Issue:** A slug containing a NUL byte (`%00`) or `slug.pdf.pdf` (only one suffix stripped) yields a non-`ENOENT` read error → 500 via the catch path. Allow-listed slugs with no file correctly 404, but these inputs are malformed requests, not server faults.
**Fix:** Reject `\0` in the slug check and strip repeatedly or validate the post-strip slug against the allow-list before `path.resolve`.

### IN-02: Hardcoded `PLAN_IDS` duplicates the catalogue

**File:** `convex/lib/draft.ts:6-18`
**Issue:** `PLAN_IDS` is a second hand-maintained copy of `Object.keys(BUILD_PLANS)` (pinned to it by `lib/ming-plans.test.ts` key-order equality, so drift fails a test — low risk). **INFO** only.
**Fix:** No change required; noted for maintainability. If the duplication is ever removed, derive from `BUILD_PLANS` in one place.

---
_Reviewed: 2026-11-26_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
