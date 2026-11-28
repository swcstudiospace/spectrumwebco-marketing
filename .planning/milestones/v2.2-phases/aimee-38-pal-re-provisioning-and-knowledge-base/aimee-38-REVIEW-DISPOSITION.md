---
phase: aimee-38-pal-re-provisioning-and-knowledge-base
reviewed: 2026-11-26
source: aimee-38-REVIEW.md
findings:
  critical: 1
  warning: 6
  info: 3
  total: 10
status: issues_found
---

# Phase 38: Review Disposition

KR-aligned disposition for the fresh HEAD review in `aimee-38-REVIEW.md`.
Every finding defaults to **open**; nothing here is fixed, accepted, or closed by
this artifact. Owner/live items (conversational verification on the first live
call) remain as recorded in `aimee-38-VERIFICATION.md` and are not re-marked.

| ID | Severity | Title | Disposition | Owner / next step |
|----|----------|-------|-------------|-------------------|
| CR-01 | critical (BLOCKER) | Silent presentation failure exits 0 and detaches the presentation skill | open | Owner: scripts/tavus-pal.mjs maintainer — make presentation upsert failures throw (see REVIEW fix sketch) |
| WR-01 | warning | Live `layers.mcp` can never be removed; tool scope never compared | open | Owner decision (cf. SECURITY.md SEC-38-R1): remove-on-unset, explicit refusal, or accept-with-tool-scope comparison — decide before next live provisioning |
| WR-02 | warning | `--check` exits 0 with unreadable live data (unknown ≠ drift) | open | Owner: distinguish `INCOMPLETE` from converged in `--check` exit code/summary |
| WR-03 | warning | Unreadable conferencing allowlist/username reads as "ok" | open | Owner: lib/tavus-drift.ts — present-but-malformed conferencing values must not read ok |
| WR-04 | warning | Recrawl completion never awaited; run exits 0 with docs processing | open | Owner: poll `status: ready` in-script (bounded) before PAL PATCH/skill attach |
| WR-05 | warning | Stale corpus counts (six/five decks) and superseded plan-03 38-doc evidence | open | Owner: fix MEETINGS-SETUP.md:130,139; annotate plan-03 SUMMARY map as superseded by 2026-11-19 republish |
| WR-06 | warning | Fixed 50/100 page limits can truncate guardrails/documents | open | Owner: paginate or warn-on-full-page in upsert/check list calls |
| IN-01 | info | Orphaned objectives accumulate (warn-only delete) | open | Optional hardening; collect orphan ids in run output |
| IN-02 | info | `TAVUS_CONNECTORS` tool entries not validated as strings | open | Optional hardening; validate before any write |
| IN-03 | info | Inconsistent unknown-row counts in plan-03 evidence map | open | Optional docs tidy; keep only canonical run counts |

## Alignment notes

- Severity tiers follow REVIEW.md: **critical** = BLOCKER (must fix before shipping
  reliance on the tool), **warning** = should fix, **info** = optional.
- KR (knowledge-reuse / requirements) alignment: PROV-01..PROV-07 remain as
  recorded in `aimee-38-03-SUMMARY.md` (PROV-04 spoken leg open, graded on the
  phase-40 live call). This review neither re-opens nor closes any PROV id; it
  records that the provisioning tooling that produced their evidence has the
  defects above.
- No finding in this review was verified against a live Tavus/Convex call (no
  provider writes were made); all findings are proven against HEAD source lines
  cited in REVIEW.md.
- Status values in this artifact are the rows' own dispositions only; nothing
  here marks the phase passed or complete.
