---
phase: aimee-42-opt-out-quiet-hours-newsletter-and-verification-closeout
audited: 2026-11-26
refreshed: 2026-11-26T00:00:00Z
refreshed_head: 7976e0c3887748da84aafb3aeb11f241fa6d9fde
asvs_level: 1
block_on: high
threats_total: 8
threats_closed: 6
threats_open: 0
threats_open_non_blocking: 2
verdict: OPEN_THREATS
status: open
---

## OPEN_THREATS

**Phase:** aimee-42 — Opt-out, Quiet Hours, Newsletter and Verification Closeout (SMS-04, SMS-05, MAIL-04, CALL-01)
**Closed:** 6/8 | **Open (blocking):** 0/8 | **Open (non-blocking):** 2/8 (T-42-04, T-42-08, both medium, below `block_on: high`)
**ASVS Level:** 1 | **block_on:** high

Secure-phase retro verification at HEAD `7976e0c` against both plan threat registers (`aimee-42-01-PLAN.md` `<threat_model>` T-42-01..04, `aimee-42-02-PLAN.md` `<threat_model>` T-42-05..08), ASVS level 1 per `.planning/config.json` (`security_asvs_level: 1`, `security_block_on: high`). Every mitigation was treated as absent until a grep or read at HEAD proved it present in the cited file; live and owner legs were not re-run and are recorded under Not verified, never converted to passes. Arithmetic: 8 total = 6 closed + 0 blocking open + 2 non-blocking open; `threats_open` counts only OPEN threats at or above `block_on: high`, so it is 0. No NR-/R-family threats exist in the phase 42 plans — the register is T-42-01..08 throughout — so no R-9 or capacity row was invented or scored.

### Closed

| Threat ID | Category | Severity | Disposition | Evidence |
|-----------|----------|----------|-------------|----------|
| T-42-01 | Information disclosure | high | mitigate | `aimee-42-01-RESULT.md` at HEAD carries names and ids only: grep for `@` email, handset/phone and secret values returns no value — the only hits are field names (`secret`, `p_secret`) at RESULT lines 5, 16, 87, 99-100 and the Supabase project id (an id, not a value). All owner fields are still `_blank_` (RESULT lines 39-42, 74-77, 112-115), so no tester number or address has been written. |
| T-42-02 | Elevation of privilege | high | mitigate | `app/api/newsletter/send/route.ts:66` same-origin 403, `:74` 401 when not signed in, `:76-77` 403 unless `email_confirmed_at` is set and the signed-in address equals `ownerEmail()`; `:89-94` the `site_newsletter_recipients` RPC failure answers 503 and sends nothing; `:107` each send carries the per-recipient unsubscribe token link. The owner-only gate is present in code at HEAD; MAIL-04 live send itself is a human leg (Not verified), not a missing code control. |
| T-42-03 | Tampering | high | mitigate | `convex/sms.ts:239-263` `recordStop` is guarded by `guard(args.secret)` (`:242`) and is the only STOP write path; its sole caller is the signature-verified inbound route (`app/api/sms/inbound/route.ts:62,79`, `isStopMessage` + `twilioSignature`). Plan 01 `files_modified` is `aimee-42-01-RESULT.md` only, and that file contains no executor write (owner fields blank). No hand-edited STOP row, no RPC edit, no Supabase write. |
| T-42-05 | Information disclosure | high | mitigate | No `aimee-42-02-RESULT.md` exists at HEAD, so no verdict record has been written to leak; each of the fourteen plan-02 grading tasks is `checkpoint:human-verify` with an automated grep verify of its own block (`aimee-42-02-PLAN.md:50,57` and the same pair for every one of the fourteen phases). Names/ids-only rule is the same as T-42-01 and holds for the only record that exists (`aimee-42-01-RESULT.md`, see T-42-01). |
| T-42-06 | Elevation of privilege | high | mitigate | All fourteen grading tasks in plan 02 are `checkpoint:human-verify` tasks the owner drives (`aimee-42-02-PLAN.md:50` et seq.); `.planning/STATE.md:296-311` still shows `verification_deferred_human` for every one of the fourteen phases (3, 4, 5, 6, 8, 9, 10, 15, 31, 33 plus 23, 24, 27, 28 via the 42 row) — no executor-invented `passed` verdict exists anywhere. |
| T-42-07 | Tampering | high | mitigate | `.planning/STATE.md` Deferred Verification rows for the fourteen phases are unchanged (`verification_deferred_human`, STATE lines 296-311); plan 02 has produced no RESULT file and no STATE.md mirror edit at HEAD, and no source, docs or config file was edited by either plan (plan 01: RESULT.md only; plan 02: RESULT.md + STATE.md planned, neither executed). No wrong-target edit has occurred. |

### Open (blocking — severity ≥ block_on threshold)

None.

### Open (non-blocking — severity below block_on threshold)

| Threat ID | Category | Severity | Mitigation Expected | Files Searched |
|-----------|----------|----------|---------------------|----------------|
| T-42-04 | Repudiation | medium | Tasks 2-3 record the owner date and verbatim words for STOP and quiet hours; nothing marked held on code evidence alone. At HEAD every owner field is still `_blank_` (RESULT §1 lines 39-42, §2 lines 74-77, §3 lines 112-115), `aimee-42-VERIFICATION.md` is `gaps_found` 0/4, and `aimee-42-SUMMARY.md` records the live remainder as `blocked`. The owner STOP reply, the quiet-hours variant choice and the newsletter verdict are unrecorded. | `aimee-42-01-RESULT.md`, `aimee-42-VERIFICATION.md`, `aimee-42-SUMMARY.md` |
| T-42-08 | Repudiation | medium | Task 15 appends the audit handoff note only after all fourteen verdict blocks carry owner verdict words; archive-only per D-06. At HEAD there is no `aimee-42-02-RESULT.md` (zero of fourteen blocks), no handoff note, and STATE.md still reads `verification_deferred_human` — the closeout being handed to audit is incomplete by definition. | `aimee-42-02-PLAN.md` (Task 15), phase directory listing, `.planning/STATE.md:296-311` |

*Only blocking-open threats count toward `threats_open` in SECURITY.md frontmatter (`threats_open: 0`). T-42-04 and T-42-08 (medium) are tracked here and do not block ship, but the live and owner legs behind them are `human_needed` and must not be read as passed.*

Next: the owner completes plan 01 Tasks 2-3 (STOP reply, quiet-hours variant, Supabase-ACTIVE newsletter verdict or pending-with-reason) and plan 02's fourteen `/gsd-verify-work` verdicts with the Task 15 STATE.md mirror and handoff note, then re-run secure-phase. Until then the phase stays `blocked` (live) with code controls verified-local only.

**threats_open:** 0

### Unregistered Flags

None. `aimee-42-SUMMARY.md` carries no `## Threat Flags` section, and no new attack surface beyond the T-42-01..08 register was observed in the verified files (`convex/sms.ts`, `convex/lib/sms.ts`, `app/api/newsletter/send/route.ts`, `app/api/sms/inbound/route.ts`, both RESULT/plan records). The code behind SMS-04/SMS-05 re-checked at HEAD: `convex/sms.ts:239-263` `recordStop` writes `stopped: true` (patch also clears `optinCode`); `convex/lib/sms.ts:12-13` `SMS_QUIET_START_HOUR=20` / `SMS_QUIET_END_HOUR=8`, `:55` `sydneyHour` (null → hold), `:72` `nextSmsWindow` (null → schedule nothing), `:86` `smsAllowed` fails closed on missing row, `stopped`, or missing `confirmedAt` — these support T-42-02/T-42-03 and the functional SMS-04/SMS-05 criteria but do not by themselves close T-42-04/T-42-08, which require owner records.

### Not verified (external / human — `human_needed`, not passed)

- **SMS-04 live:** owner replies STOP from the confirmed tester phone (phase 39) and confirms zero further texts including the post-call plan text → `aimee-42-01-RESULT.md` §1 (blank). Not re-run by this auditor; no live text was sent.
- **SMS-05 live:** owner observes post-20:00-Sydney silence live, or records the unit-tested-path variant by name → RESULT §2 (blank). The mocked unit evidence cited in `aimee-42-SUMMARY.md` (157 tests, 2026-11-21) was not re-run by this auditor.
- **MAIL-04 live:** owner reports Supabase ACTIVE with `site_newsletter_recipients` present (was INACTIVE 2026-10-14), then sends one issue signed in at the owner address → RESULT §3 (blank). No Supabase call was made by this auditor.
- **CALL-01 closeout:** nine-step QA script on one real 30-min call, then fourteen `/gsd-verify-work` verdicts via plan 02 → no `aimee-42-02-RESULT.md` exists. GATE/verification status was read, not re-executed, per assignment constraints.

Record-only retro verification: no implementation file was modified and no file other than this SECURITY.md was written here.

---

## Verification refresh log

| Date | Head | Threats total | Closed | Open (blocking) | Open (non-blocking) | Verdict | ASVS / block_on | Auditor |
|------|------|---------------|--------|-----------------|---------------------|---------|-----------------|---------|
| 2026-11-26 | 7976e0c | 8 | 6 | 0 | 2 (T-42-04, T-42-08, medium repudiation, owner records pending) | OPEN_THREATS (`threats_open: 0`) | 1 / high | gsd-security-auditor (secure-phase retro, HEAD code grep) |
