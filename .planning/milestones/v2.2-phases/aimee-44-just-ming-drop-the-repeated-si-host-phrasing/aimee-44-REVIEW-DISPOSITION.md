---
phase: aimee-44-just-ming-drop-the-repeated-si-host-phrasing
reviewed: 2026-11-26
source: aimee-44-REVIEW.md
findings:
  critical: 0
  warning: 0
  info: 2
  total: 2
status: issues_found
---

# Phase 44: Review Disposition

KR-aligned disposition for the refreshed HEAD review in `aimee-44-REVIEW.md`
(reviewed at `220ce92`, superseding the stale 2026-10-14 review whose single
`IN-01` is fixed at HEAD). Every finding defaults to **open**; nothing here is
fixed, accepted, or closed by this artifact. Owner/live items remain as recorded
below and are not re-marked.

| ID | Severity | Title | Disposition | Owner / next step |
|----|----------|-------|-------------|-------------------|
| IN-01 | info | `lib/llms.ts` keeps "an SI video agent powered by Tavus" beside the new Ming name | open | Owner decision: no code change required (D-14 deliberate hybrid, matches consent wording); optional one-line comment citing D-14 so future sweeps do not misread it |
| IN-02 | info | Verification status is stale although wording is current | open | Owner: re-run phase verification gates at HEAD (execute-phase resume) to regenerate `aimee-44-VERIFICATION.md` and its digest; drift proven digest-only in REVIEW.md |

## Alignment notes

- Severity tiers follow REVIEW.md: **critical** = BLOCKER (must fix before
  shipping), **warning** = should fix, **info** = optional. There are no critical
  or warning findings in this review, so nothing here blocks reliance on the
  phase-44 wording itself.
- KR alignment: WORD-01/WORD-02 wording is verified at HEAD as recorded in the
  per-plan summaries (`aimee-44-01` … `05`); WORD-03 (PAL re-provisioning + KB
  recrawl) and the live greeting grade remain **owner items** per
  `aimee-44-SUMMARY.md` ("Blocked (not complete)") and the 2026-11-19
  re-verification notes. This disposition neither re-opens nor closes any WORD id;
  it records them as owner-owned, never as passed.
- D-14 alignment: the 2026-11-19 owner soften decision supersedes D-14's original
  "keep share previews" default — share previews/titles now name Ming
  (`lib/content.ts:1259`, guide frontmatter `:2,:3,:7`, `lib/llms.ts:35`) while
  disclosures stay exact (consent, PAL disclosure fields, pre-join notice, legal
  pages, name tags). The retained parenthetical in IN-01 is recorded as the
  deliberate D-14 remnant, not a missed restatement.
- No finding in this review was verified against a live Tavus/Convex call (no
  provider writes were made); all findings are proven against HEAD source lines
  cited in REVIEW.md. Verification status is `stale` per `gsd-tools` (digest
  drift only — see REVIEW.md "Correctness" Group D note).
- Status values in this artifact are the rows' own dispositions only; nothing
  here marks the phase passed or complete.
