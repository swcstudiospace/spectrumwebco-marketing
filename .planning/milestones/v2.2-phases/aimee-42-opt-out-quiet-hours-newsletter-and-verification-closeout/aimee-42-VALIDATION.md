---
phase: aimee-42-opt-out-quiet-hours-newsletter-and-verification-closeout
slug: opt-out-quiet-hours-newsletter-and-verification-closeout
status: gaps_found
nyquist_compliant: false
wave_0_complete: true
created: "2026-11-26"
---

# Phase 42 — Nyquist validation

Fresh validation reconstructed from `aimee-42-01-PLAN.md`, `aimee-42-02-PLAN.md`,
`aimee-42-CONTEXT.md` (Unit 3D addendum, SPE-34651 / SPE-35597),
`aimee-42-01-RESULT.md` (skeleton, 2026-10-14),
`aimee-42-VERIFICATION.md` (`gaps_found`, 0/4, 2026-10-31),
`aimee-42-SUMMARY.md` (2026-11-21 local-leg refresh) and
`.planning/REQUIREMENTS.md` (SMS-04, SMS-05, MAIL-04, CALL-01, OPTIN-05) at
HEAD `7976e0c`. `gsd-tools query verification.status` on this phase dir
reports **gaps_found**; this VALIDATION does not re-assert a pass.

Verdict: **PARTIAL (`nyquist_compliant: false`, `status: gaps_found`)**.
Code legs are covered by existing mocked-integration behavioural tests
listed in the Requirement Verification Map and were recorded green by the
Unit 3D refresh (`npx vitest run lib/sms.test.ts
app/api/account/newsletter/route.test.ts
app/api/newsletter/send/route.test.ts convex/sms.test.ts` → 4 files,
157 tests passed; this file does not re-run the suite — wave gates own it).
Owner/live legs — real-phone STOP and quiet-hours silence, Supabase ACTIVE
sign-off, and the fourteen `/gsd-verify-work` verdict recordings — have no
automated test and no owner verdict recorded in `aimee-42-01-RESULT.md` §1-3
(all owner-evidence blocks blank). They are therefore recorded as
manual-only / `human_needed` gaps, never as passed. No live verdict is
invented here.

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (node project `lib/**/*.test.ts`, `app/**/*.test.ts`; convex edge-runtime `convex/sms.test.ts`) |
| **Config file** | `vitest.config.mts` |
| **Quick run command** | `npx vitest run lib/sms.test.ts app/api/account/newsletter/route.test.ts app/api/newsletter/send/route.test.ts convex/sms.test.ts` (recorded Unit 3D command; not re-run by this validation per hard constraints) |
| **Full suite command** | `npm run preflight` / `npx vitest run` (orchestrator-run; NOT run by this validation) |
| **Estimated runtime** | vitest tens of seconds; preflight includes lint, tests and build |

## Requirement Verification Map

| Req | Behaviour | Automated test | Status |
|-----|-----------|----------------|--------|
| SMS-04 / OPTIN-05 (STOP opt-out honoured, code leg) | `convex/sms.ts recordStop` writes `stopped:true` (patch also clears `optinCode`); `convex/lib/sms.ts smsAllowed` fails closed on `stopped`/missing row/no `confirmedAt`; `convex/meetings.ts` checks `smsAllowed(consent,"plan")` before the plan text; `lib/sms.ts isStopMessage`/`STOP_WORDS` match. | `lib/sms.test.ts` STOP-word cases + `convex/sms.test.ts` (recordStop / smsAllowed cases, in the 157-test run). | ✅ green (recorded) |
| SMS-04 (STOP opt-out honoured, live leg) | Recorded per D-02 + QA script step 8: owner replies STOP from the confirmed tester phone (phase 39) and confirms zero further texts, including the post-call plan text. Record in `aimee-42-01-RESULT.md` §1. | None. Plan `aimee-42-01` Task 2 is `checkpoint:human-verify`; `RESULT.md` §1 owner fields are blank and no phase-39 confirmed-number record exists in the repo. | ❌ gap — manual-only / human_needed; do NOT pass on code evidence |
| SMS-05 (quiet-hours suppression, code leg) | `SMS_QUIET_START_HOUR=20` / `SMS_QUIET_END_HOUR=8` (20:00–08:00 Sydney), `sydneyHour`/`nextSmsWindow` (null → hold, schedule nothing), `lib/sms.ts smsQuietHours` re-exporting the single source of truth. | `lib/sms.test.ts` "holds quiet hours overnight in Sydney" (03:00Z false, 12:00Z + 20:30Z true). | ✅ green (recorded) |
| SMS-05 (quiet-hours suppression, live leg) | Per D-02: owner either observes live silence on a call ending after 20:00 Sydney, or records the unit-tested-path variant by name ("not observed live"). Record in `RESULT.md` §2 with owner date and named variant. | None. Plan `aimee-42-01` Task 2 `checkpoint:human-verify`; chosen variant field is blank. | ❌ gap — manual-only / human_needed; the code leg alone does not close SMS-05 |
| MAIL-04 (newsletter fake status + empty states, code leg / EC-05) | Fake `site_newsletter_lookup -> {status:"none"}` renders `account.newsletter.none` ("You're not subscribed.") on `/account`; no send attempted. `lib/newsletter.ts lookup` → `site_newsletter_lookup`. | `app/api/account/newsletter/route.test.ts` `status:"none"` case (single `site_newsletter_lookup` call). | ✅ green (recorded) |
| MAIL-04 (newsletter 500s never claiming sent, code leg / EC-24) | Mocked newsletter send 500 → `ok:false` with `sent`/`failed`/`total`/`failedEmails`; 503 paths for unavailable store/sender/recipients. Route never claims overall sent on a failed send. | `app/api/newsletter/send/route.test.ts` "reports the recipients whose send failed without claiming overall success" (`ok:false`, `failed:1`). | ✅ green (recorded) |
| MAIL-04 (newsletter send, live leg) | Per D-01/D-03: owner reports Supabase ACTIVE with `site_newsletter_recipients` present, then signed in at the owner address sends one issue; a confirmed test subscriber receives it exactly once with a working unsubscribe link. Until ACTIVE: recorded pending with the Supabase reason, holding up nothing else. | None. Plan `aimee-42-01` Task 3 `checkpoint:human-verify`; last recorded read is INACTIVE (2026-10-14) and `RESULT.md` §3 owner fields are blank. | ❌ gap — manual-only / human_needed; Supabase-ACTIVE leg outstanding, never treated as passed |
| CALL-01 (planned verify-work result recording legs) | Per D-04/D-05: fourteen owner-driven `/gsd-verify-work N` verdicts in order 3, 5, 8, 9, 10, 15, 33, 4, 6, 31, 23, 28, 24, 27, resting on phases 38–41 + plan-01 evidence only; STATE.md Deferred Verification/Items mirrored; milestone handed to audit, archive-only cleanup (D-06). | None. Plan `aimee-42-02` (`checkpoint:human-verify` ×14 + Task 15 mirror) is unexecuted; no `aimee-42-02-RESULT.md` exists; QA-script nine-step run depends on phases 40–41. | ❌ gap — manual-only / human_needed; executor invents no pass |

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 42-01-1 | 01 | 1 | SMS-04, SMS-05, MAIL-04 (Tracer skeleton + read-only Supabase read) | T-42-01, T-42-03 | Names and ids only; grep for secret/email/phone fails on any hit; no Supabase change, no send | smoke (shell guard) | `grep -c owner-evidence …/aimee-42-01-RESULT.md` must equal 3 (recorded in RESULT skeleton) | ✅ | ✅ green (recorded) |
| 42-01-2 | 01 | 1 | SMS-04, SMS-05 (owner STOP + quiet-hours checkpoints) | T-42-04 | Verdict never on code evidence alone; owner date + verbatim words required | checkpoint:human-verify (manual-only) | Owner runs QA steps 8–9 on tester phone; executor records in `RESULT.md` §1–2 | ✅ (skeleton, blanks) | ❌ human_needed |
| 42-01-3 | 01 | 1 | MAIL-04 (owner newsletter checkpoint gated on Supabase ACTIVE) | T-42-02 | Only owner signed in at owner address sends; executor never signs in/sends | checkpoint:human-verify (manual-only) | Owner reports ACTIVE + sends one issue; executor records in `RESULT.md` §3 | ✅ (skeleton, blanks) | ❌ human_needed |
| 42-02 G1–G14 | 02 | 2 | CALL-01 (14 verify-work verdicts: 3, 5, 8, 9, 10, 15, 33, 4, 6, 31, 23, 28, 24, 27) | T-42-05, T-42-06 | Verdict words owner's only; failure/no-evidence keeps `verification_deferred_human` or files gaps | checkpoint:human-verify (manual-only) | Owner runs `/gsd-verify-work N` per phase; executor appends verdict + reason + evidence pointers to `aimee-42-02-RESULT.md` | ❌ (no RESULT file) | ❌ human_needed |
| 42-02-15 | 02 | 2 | CALL-01 (STATE.md mirror + audit handoff) | T-42-06, T-42-07, T-42-08 | Copy recorded words only; count of `verification_deferred_human` matches non-passed verdicts | smoke (shell guard) | `grep -c verification_deferred_human .planning/STATE.md` vs RESULT.md count (not re-run; dependent on G1–G14) | n/a (blocked) | ❌ blocked |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Real-phone STOP: opt-out recorded and zero further texts (incl. post-call plan text) | SMS-04 | Provider handset + signed-inbound webhook live effect cannot be exercised by the mocked vitest legs | Owner, on the confirmed tester phone from phase 39, replies STOP, then attempts/has attempted the post-call plan text and confirms no further text arrives. Executor records owner date + verbatim words in `aimee-42-01-RESULT.md` §1 with names/ids only. Resume: complete `aimee-42-01` Task 2 after phase 39 confirms the tester number |
| Quiet-hours silence after 20:00 Sydney (live variant) OR unit-tested-path variant named | SMS-05 | Sydney-clock live silence needs a call ending after 20:00 Sydney; the code window alone is explicitly not a verdict | Owner either ends a call after 20:00 Sydney and confirms the due plan text is not sent, or states in their own words that quiet hours are covered by the unit-tested path and not observed live. Executor records the named variant + date in `RESULT.md` §2. Resume: `aimee-42-01` Task 2 (same call) |
| Newsletter send: Supabase ACTIVE + `site_newsletter_recipients` present, then one issue, one receipt, working unsubscribe | MAIL-04 | Requires Supabase dashboard (inactive at last read, 2026-10-14), owner sign-in and a real test-subscriber inbox | Owner reports project ACTIVE with the RPC in the dashboard, signs in at the owner address, sends one issue through the existing send path, and confirms one confirmed subscriber received it once with a working unsubscribe link. If still inactive the owner states it and MAIL-04 stays pending with the Supabase reason (D-01). Executor records verbatim in `RESULT.md` §3. Resume: `aimee-42-01` Task 3 |
| Recorded verify-work results: 14 × `/gsd-verify-work N` verdicts | CALL-01 | Verdicts belong to the owner on owner-recorded evidence from phases 38–41; the executor must never grade on code evidence | Owner runs the nine-step QA script on one real 30-min call, then runs `/gsd-verify-work N` for 3, 4, 5, 6, 8, 9, 10, 15, 31, 33, 23, 24, 27, 28 stating passed/gaps-filed with reason per phase. Executor appends each to `aimee-42-02-RESULT.md`, mirrors into STATE.md (Task 15) and appends the audit handoff note. Resume: `aimee-42-02` after phases 39–41 run their live session and `aimee-42-01` Tasks 2–3 complete |

## Gaps

1. **SMS-04 live leg (BLOCKER for `nyquist_compliant`)** — code leg green; live STOP observation absent. `RESULT.md` §1 owner-evidence blank; depends on phase-39 confirmed tester phone.
2. **SMS-05 live leg (BLOCKER)** — code window green; no observed-live silence and no owner-named unit-tested-path verdict recorded. `RESULT.md` §2 blank.
3. **MAIL-04 live leg (BLOCKER)** — fake-status/empty-state and 500-never-claims-sent legs green; Supabase ACTIVE precondition unmet (INACTIVE at last read) and no owner send receipt. `RESULT.md` §3 blank; MAIL-04 pending with the Supabase reason, holding up nothing else.
4. **CALL-01 result-recording legs (BLOCKER)** — planned `aimee-42-02` unexecuted; no fourteen verdicts, no STATE.md mirror, no audit handoff note. The nine-step QA script and phases 40–41 live session are prerequisites.

All four gaps are owner/live `contracts` of this phase's design (CONTEXT D-01–D-06); they are recorded here as manual-only, not waived. No live verdict is invented or inherited from the stale pre-Unit-3D VERIFICATION.

## Warnings

- **W-1 (code-leg evidence age):** the 157-test green run is the SUMMARY's recorded result (2026-11-21), not a fresh run by this validation. Re-run per Test Infrastructure quick command at the wave gate.
- **W-2 (line drift):** the 01-PLAN line refs have shifted since authoring (`convex/sms.ts recordStop` now 239–263; newsletter recipient-RPC handling now 87–95, per the plan's Unit 3D note); behaviours above cite the SUMMARY's current mapping.
- **W-3 (STATIC scope):** `intake:recentIntake` stays owner-deferred (CONTEXT deferred list); this phase deliberately touches nothing there.

## Validation Sign-Off

- [x] All tasks mapped with `<automated>` verify blocks or recorded as checkpoint:human-verify manual-only
- [x] Sampling continuity: no 3 consecutive tasks claimed green without an automated command (owner legs are not claimed green at all)
- [x] Wave 0 covers all MISSING references: none outstanding (code legs run on existing suites); the missing live legs are Gaps 1–4, not Wave 0 items
- [x] No watch-mode flags anywhere in the mapped commands
- [x] `nyquist_compliant: false` set in frontmatter, honestly: code legs covered; SMS-04, SMS-05, MAIL-04 live legs and CALL-01 recording legs are not
- [x] No product code changed; no test file added or modified by this validation — this file only

**Approval:** not approved as Nyquist-compliant. Code legs verified (STOP sticky + `smsAllowed` fail-closed, 20-to-8 Sydney window, EC-05 empty state, EC-24 500s never claiming sent); live/owner legs remain gaps pending the owner's single live session and Supabase ACTIVE report.

## Validation Audit 2026-11-26

| Metric | Count |
|--------|-------|
| Gaps found | 4 (SMS-04 live, SMS-05 live, MAIL-04 live, CALL-01 recording legs) |
| Resolved (automated) | 2 code-leg groups: STOP/quiet-hours (SMS-04/SMS-05 code halves) and newsletter EC-05/EC-24 (MAIL-04 code halves) |
| Escalated | 4 (all four live/record legs — manual-only, owner-owned) |
| Skipped | 0 |
