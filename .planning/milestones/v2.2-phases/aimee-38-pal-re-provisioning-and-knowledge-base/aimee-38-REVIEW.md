---
phase: aimee-38-pal-re-provisioning-and-knowledge-base
reviewed: 2026-11-26T00:00:00Z
depth: standard
files_reviewed: 8
files_reviewed_list:
  - scripts/tavus-pal.mjs
  - lib/tavus-drift.ts
  - lib/ming-kb.ts
  - convex/lib/room.ts
  - convex/room.ts
  - MEETINGS-SETUP.md
  - .planning/milestones/v2.2-phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-01-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-02-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-03-PLAN.md
findings:
  critical: 1
  warning: 6
  info: 3
  total: 10
status: issues_found
---

# Phase 38: Code Review Report

**Reviewed:** 2026-11-26 (fresh review at HEAD, formal review was absent)
**Depth:** standard (per-file analysis with language-specific checks; cross-checked plans/summaries against HEAD source)
**Files Reviewed:** 8 source/doc files (plans 01–03 read for scope; summaries, VERIFICATION and SECURITY read as evidence)
**Status:** issues_found

## Summary

Phase 38 changed no product code by design (CONTEXT: "Code changes" out of scope): its source surface at HEAD is the provisioning tooling it ran — `scripts/tavus-pal.mjs` (apply/check/dry-run, upserts, conferencing removal), `lib/tavus-drift.ts` (the `--check` oracle), `lib/ming-kb.ts` (README-excluding manifest), `convex/lib/room.ts` (`parseChapterDocuments`), and the `MEETINGS-SETUP.md` runbook it edited. That tooling is mostly sound and its security posture matches SECURITY.md (Sydney-targeted secret capture, `--apply` write gate, GET-only `--check`, `encodeURIComponent` on PAL ids, 30s API timeout).

One blocking defect remains: a transient Tavus failure during presentation upsert is swallowed and the run still exits 0 after detaching the presentation skill. Five warnings follow, mostly oracle false-negatives (unknown/unreadable live data passes `--check`) and non-convergence (a live `layers.mcp` can never be removed by the script). The plan-03 evidence (38 documents, six chapter decks) is also superseded at HEAD by 48 documents / 11 decks (MEETINGS-SETUP.md 2026-11-19 section), so the SUMMARies' PROV evidence map no longer describes the live corpus.

## Critical Issues

### CR-01: Silent presentation failure exits 0 and detaches the presentation skill

**File:** `scripts/tavus-pal.mjs:1100-1112` (with `1078-1099`, `1112-1117`)
**Issue:** `upsertPresentations()` catches every error from `listTaggedDocuments()` and returns `[]`. `upsertPresentationDoc()` likewise returns `null` on any create failure. `main()` then calls `attachCapabilities(id, [])`, and `expectedSkills([])` excludes `presentation`, so the skill is DELETE-detached for a transient reason (e.g. a 500 or timeout on one list call), the run prints `Updated Ming (meet)` and exits 0. A provisioning run can therefore silently remove the chapter-deck capability while reporting success; the only trace is a `Presentation documents skipped:` warning line. Plan 02's success criterion ("presentation skill attached") is not enforced by the script.
**Fix:**
```js
async function upsertPresentations() {
  const existing = await listTaggedDocuments(); // let failures throw
  const pairs = [];
  for (const name of CHAPTERS) {
    const id = await upsertPresentationDoc(name, existing); // let create failures throw
    if (!id) throw new Error(`Chapter deck ${name} was not provisioned`);
    pairs.push({ slug: name, id });
  }
  return pairs;
}
```

## Warnings

### WR-01: Live `layers.mcp` can never be removed and its tool scope is never compared

**File:** `scripts/tavus-pal.mjs:318-351,1250-1254`; `lib/tavus-drift.ts:352` (set row `layers.mcp.connectors`)
**Issue:** `layers` only includes `mcp` when `TAVUS_CONNECTORS` is set, and `main()` PATCHes only authored layers (`replace`/`add` per authored key). Unsetting the env var never removes a live `layers.mcp` — the exact STOP flag plan 01 raised is permanent, not transient. Separately, `--check` compares only connector **ids**, never `connector_tools`, so a widened tool scope (e.g. a second write tool added in PAL Maker) is invisible to the oracle; plan 03's PROV-07 evidence admits this ("tool list is proven by the live reads", not by `--check`). This is SECURITY.md SEC-38-R1's residual risk, still open at HEAD.
**Fix:** When `mcpLayer` is undefined and the live PAL carries `layers.mcp`, `remove` it (mirroring the conferencing removal), or fail the run with an explicit "refuses to remove layers.mcp" error. Extend the drift row to compare `connector_tools` per connector.

### WR-02: `--check` exits 0 with unreadable live data (unknown is not drift)

**File:** `lib/tavus-drift.ts:1-3,357`; `scripts/tavus-pal.mjs:1324-1399`
**Issue:** Missing/unreadable live data is reported `unknown`, and `hasDrift` only flags `drift`. If the tools/skills/documents GETs fail (caught and warned at `scripts/tavus-pal.mjs:1324-1389`), those rows are `unknown` and `--check` still exits 0. The plans' closing evidence treats exit 0 as proof of convergence, but exit 0 also means "could not read it". The one permanent unknown (`layers.knowledge_base`, API does not report it) makes the distinction easy to miss in a summary line.
**Fix:** Exit non-zero (or print a distinct `INCOMPLETE` verdict) when any row other than an allowlisted `layers.knowledge_base` is `unknown`, or at minimum print the unknown-field list in the summary line.

### WR-03: Unreadable conferencing allowlist/username reads as "ok"

**File:** `lib/tavus-drift.ts:304-330` (`conferencing.username` / `conferencing.allowlist` rows in `diffPal`)
**Issue:** `conferencing.allowlist` is `ok` when `!isStringList(liveAllowlist)` — i.e. a malformed or non-array allowlist (including an object the API might return) passes as "no allowlist". `conferencing.username` is `ok` for any non-string value. Both are fail-open in the drift direction: presence of a conferencing identity in an unexpected shape is reported converged.
**Fix:** Treat non-string/non-array-but-present values as `unknown` (or drift), reserving `ok` for absent, empty-string, or empty-array only.

### WR-04: Recrawl completion is never awaited; the run exits 0 with documents still processing

**File:** `scripts/tavus-pal.mjs:1044-1068` (`upsertDocuments`), `1078-1099` (`upsertPresentationDoc`)
**Issue:** Recrawl 409/429 keeps the existing document and the run proceeds immediately to PATCH the PAL and attach skills. Nothing polls `status: ready` (plan 02 did this manually; MEETINGS-SETUP.md now tells operators to "wait for `ready` before the next `--apply`"). A single `--apply` can therefore point the presentation skill at decks that are still processing, and `--check` (which filters to ready docs) can report drift immediately after a "successful" run.
**Fix:** After upserts, poll `listTaggedDocuments()` until every manifest slug and chapter is `ready` (bounded, mirroring plan 02's readiness poll) and fail the run on timeout.

### WR-05: Stale corpus counts in the runbook and superseded plan-03 evidence

**File:** `MEETINGS-SETUP.md:130,139`; `.planning/milestones/v2.2-phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-03-SUMMARY.md:54-66`
**Issue:** The runbook still says "the six chapter decks" (line 130) and "the `how-we-build` overview plus the five chapter decks" (line 139), but HEAD `CHAPTERS = ["how-we-build", ...PLAN_IDS]` is 11 decks (`lib/ming-plans.ts` has 10 plans) and the 2026-11-19 Production-ids section itself records 48 documents / 11 decks. Plan 03's PROV evidence map (38 documents, six-entry `TAVUS_CHAPTER_DOCUMENTS`) is likewise superseded by the 11-entry map on the same page (line 118). An operator following the stale prose will misread `--check` `documents` / `chapter_documents` drift.
**Fix:** Update lines 130 and 139 to eleven chapter decks, and mark the plan-03 evidence map as superseded by the 2026-11-19 republish.

### WR-06: Fixed page limits (50/100) can truncate guardrails and documents

**File:** `scripts/tavus-pal.mjs:1027-1040` (`upsertGuardrails`, `listTaggedDocuments` limit 100), `1318-1330` (`checkDrift` guardrails `limit=50`)
**Issue:** Guardrail upsert/check and document listing use single fixed-size pages with no pagination. At 26 guardrails and 48 documents this is fine today, but a live account with more tagged guardrails than 50 makes `checkDrift` miss names (false drift) and can make upsert create duplicates. Silent truncation is the failure mode.
**Fix:** Page until empty or assert the page was not full; at minimum warn when `list()` returns exactly the limit.

## Info

### IN-01: Orphaned objectives accumulate

**File:** `scripts/tavus-pal.mjs:1258-1260`
**Issue:** Deleting the superseded objectives set is warn-only on failure. The run still exits 0, and `--check` only compares objective names, so orphans are invisible. No correctness impact on the PAL itself.
**Fix:** Collect orphan ids in the run output, or retry/fail after N consecutive failures.

### IN-02: `TAVUS_CONNECTORS` tool entries are not validated as strings

**File:** `scripts/tavus-pal.mjs:73-91` (`connectorLayer`)
**Issue:** Entries must have `typeof entry.id === "string"` and `Array.isArray(entry.tools)`, but individual tool names are not checked. A non-string entry is passed through to Tavus, whose rejection surfaces as a generic API error mid-run (after guardrails/objectives/dictionary already written).
**Fix:** Filter/throw unless every tool entry is a non-empty string, before any write.

### IN-03: Inconsistent unknown-row counts in plan-03 evidence

**File:** `.planning/milestones/v2.2-phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-03-SUMMARY.md:60-65`
**Issue:** PROV-01 row says "101 ok, 2 unknown", PROV-05 says "100 ok, 3 unknown" then "102 ok, 1 unknown" for the same check. The evolution is explained in prose (face id added), but a reader cannot tell which run is canonical. No code impact.
**Fix:** Keep only the final canonical run's counts in the evidence map.

---

_Reviewed: 2026-11-26_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
