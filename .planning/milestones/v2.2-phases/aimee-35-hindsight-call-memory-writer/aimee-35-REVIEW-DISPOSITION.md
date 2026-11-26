---
phase: aimee-35-hindsight-call-memory-writer
reviewed: 2026-11-26T00:00:00Z
source_review: aimee-35-REVIEW.md
new_findings_open: 2
prior_findings_closed: 4
---

# Phase 35: Review Disposition

Companion to `aimee-35-REVIEW.md`. Every finding carries a disposition row.
`open` means the defect is present at HEAD and verified by this review;
`closed` means the finding is verified fixed at HEAD (only used for prior
findings inherited from the stale review input). Open is the default —
nothing below is marked fixed except where the fix was re-read in the
current source and quoted.

## New findings (this review, HEAD 2026-11-26)

| ID | Severity | Title | File | Disposition |
| ---- | -------- | ----- | ---- | ----------- |
| CR-01 | CRITICAL | Whitespace-split email escapes the D-03/D-04 drop and is retained | `convex/lib/hindsight.ts:40`, `:78` | resolved 2026-11-26 |
| WR-01 | WARNING | Single retry re-POSTs succeeded banks and re-logs final failures | `convex/memory.ts:47-57` | resolved 2026-11-26 |
| WR-02 | WARNING | `hindsightConfig` strips one slash; accepts plain-http base (cleartext bearer) | `convex/lib/hindsight.ts:17` | resolved 2026-11-26 |
| WR-03 | WARNING | Beats captured after first `transcription_ready` are never retained | `convex/meetings.ts:656`, `convex/memory.ts:31-41` | accepted (D-01) 2026-11-26 |
| IN-01 | INFO | `memory:remember` function reference defined twice | `convex/meetings.ts:53`, `convex/memory.ts:20` | open |
| IN-02 | INFO | Array recall items bypass the `bad_response` shape gate, fail silent | `convex/lib/hindsight.ts:141` | open |

Evidence notes:

- **CR-01 (resolved 2026-11-26):** Fixed with `EMAIL_PROBE` in
  `convex/lib/hindsight.ts` — the email drop now probes a normalised copy
  with whitespace removed and full-width `＠` folded to `@`, so
  `ada@\nexample.com`, `ada @example.com` and `ada＠example.com` hit the
  same drop path as cleaned addresses. Unit case in
  `convex/lib/hindsight.test.ts` asserts all three drop whole and the
  retained content contains no `@`.
- **WR-01 (resolved 2026-11-26):** Fixed in `convex/memory.ts` — the
  retry now carries the transiently-failed bank set
  (`{ id, attempt: 1, banks: [...] }`) and retains only those banks, so a
  retained bank is never re-POSTed and a non-transient failure is never
  re-logged by another bank's retry. Mixed-outcome coverage (one bank
  503-fails, the other succeeds) in `convex/memory.test.ts` asserts 3
  retain POSTs, exactly one failure log, and both banks stored.
- **WR-02 (resolved 2026-11-26):** Fixed in `hindsightConfig`
  (`convex/lib/hindsight.ts`) — all trailing slashes are stripped
  (`replace(/\/+$/, "")`) and a non-`https://` base returns dormant null
  (no fetch, no log). No docs bless plain http for this base (checked
  MEETINGS-SETUP.md, .env.example, scripts/convex-env.mjs), so no
  localhost exception is kept. Unit cases in
  `convex/lib/hindsight.test.ts` cover `//`, `///` and `http://`.
- **WR-03 (accepted as D-01, 2026-11-26):** No behaviour change. First
  `transcription_ready` writes a one-shot snapshot; beats captured after
  the writer runs are not retained. Recorded explicitly here per the
  review's ask; a post-call sweep or draft-change reschedule remains an
  optional follow-up, not required for this phase.
- **IN-01 / IN-02 (open):** Both proved by direct source reads quoted in
  the review; neither changes runtime behaviour today.

## Prior findings (stale review input, re-verified at HEAD)

| ID | Severity | Title | Verified at HEAD | Disposition |
| ---- | -------- | ----- | ---------------- | ----------- |
| WR-01 (stale) | WARNING | Malformed recall `results` threw TypeError → logged `network` | `convex/lib/hindsight.ts:140-141` now returns `bad_response` for non-array `results` and null items | closed |
| IN-01 (stale) | INFO | Setup doc said "no timestamp" while the request sends `"unset"` | `MEETINGS-SETUP.md` Hindsight section now reads `timestamp: "unset" (no event date)` | closed |
| IN-02 (stale) | INFO | `recallNotes` widened `bank` past the route allowlist | `recallNotes` takes `HindsightBank`; `isHindsightBank` predicate guards `route.ts:14` | closed |
| (advisory) | security fix | Obfuscated address `ada@<x>example.com` survived the raw-only email check | `hindsight.ts:78` tests both `raw` and `cleaned.text`; plan 02 summary records the fix and its unit case | closed |

Note: the whitespace variant of the obfuscated-address advisory — carried
forward as CR-01 — is **closed** 2026-11-26 by the `EMAIL_PROBE` fix
above; the `<>` variant remains closed as before.

## Totals

- New findings: 6 (1 CRITICAL, 3 WARNING, 2 INFO) — CR-01, WR-01, WR-02
  `resolved` 2026-11-26; WR-03 `accepted` (D-01) 2026-11-26; IN-01/IN-02
  remain `open` (out of fixer scope).
- Prior findings re-verified at HEAD: 4, all `closed`.
- Fix order executed: CR-01, WR-02 (same file), WR-01; WR-03 accepted;
  IN-01/IN-02 left open.
