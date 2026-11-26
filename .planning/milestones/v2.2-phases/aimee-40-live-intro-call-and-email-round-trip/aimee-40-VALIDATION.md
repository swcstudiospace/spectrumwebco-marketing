---
phase: "40"
slug: "live-intro-call-and-email-round-trip"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: false
wave_0_complete: true
created: "2026-11-26"
---

# Phase 40 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Source: `aimee-40-01-PLAN.md`, `aimee-40-02-PLAN.md`, `aimee-40-03-PLAN.md`,
> `aimee-40-SUMMARY.md` (Wave 3 Unit 3B local hardening), `aimee-40-VERIFICATION.md`
> and `REQUIREMENTS.md` rows CALL-02–CALL-07, MAIL-01–MAIL-03 in this directory.
> Threat refs come from the PLAN `threat_model` blocks (T-40-01 to T-40-12).

> Phase shape: this is an owner-live phase. Plans 01–03 are runbooks of
> `checkpoint:human-verify` tasks; the executor never books, joins, starts a
> Tavus conversation or preview, or sends an email or text (D-01). The automated
> verification here is therefore (a) the offline vitest code-leg suites that pin
> the booking route, Convex strict path, PDF leg and mailbox legs under mocks,
> and (b) the live owner session, which is Manual-Only below and keeps
> `nyquist_compliant: false`. No live verdict is recorded in this file.

> Evidence on the current tree (2026-11-26, run by this validator):
> - `PATH="$HOME/.local/node24/bin:$PATH" npx vitest run app/api/meetings/route.test.ts lib/meetings-attendee.test.ts lib/meetings-recap.test.ts lib/mail-build-plan-pdf.test.ts components/booking/BookingFlow.dom.test.tsx`
>   → 5 files, 96 tests passed (7.05 s).
> - `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.status "<phase_dir>"`
>   → `gaps_found` (the 2026-10-31 VERIFICATION.md still stands: 0/5 truths,
>   runbooks `aimee-40-01-RUNBOOK-ENTRY.md`, `aimee-40-02-RUNBOOK-CALL.md`,
>   `aimee-40-03-RUNBOOK-POSTCALL.md` and `aimee-40-RESULTS.md` all absent).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 5.1.1 (node + jsdom projects); node v24 |
| **Config file** | `vitest.config.mts` |
| **Quick run command** | `PATH="$HOME/.local/node24/bin:$PATH" npx vitest run app/api/meetings/route.test.ts lib/meetings-attendee.test.ts lib/meetings-recap.test.ts lib/mail-build-plan-pdf.test.ts components/booking/BookingFlow.dom.test.tsx` |
| **Full suite command** | `npm test` (not run by this validator; orchestrator wave gate owns it) |
| **Live oracle (human-run)** | Owner session per `aimee-40-01-PLAN.md` / `aimee-40-02-PLAN.md` / `aimee-40-03-PLAN.md` via `/gsd-verify-work 40` (see Manual-Only) |
| **Estimated runtime** | 7.05 s measured for the 5-file quick run (96 tests) |

---

## Sampling Rate

- **After every task commit:** the quick run command.
- **After every plan wave:** `npx vitest run` over the five code-leg files above.
- **Before `/gsd:verify-work`:** quick run green; the manual-only live legs still pending until the owner session runs (entry gate D-02 first).
- **Max feedback latency:** ~7 s for the phase code-leg suites.

---

## Per-Task Verification Map

Code-leg rows are mocked contracts (no live call, no live email, no provider
writes) and are green. Live rows are owner-runbook legs: status `human_needed`
until the owner records observations in the runbook files; no verdict is
inherited from the stale VERIFICATION.md or invented here.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 40-01-1 | 01 | 1 | CALL-02, MAIL-01 (sources) | T-40-03 | Runbook sources confirmed present; zero files written, zero allocation spent | gate | `test -f MEETINGS-SETUP.md && test -f .planning/ROADMAP.md && test -f .planning/REQUIREMENTS.md && echo SOURCES_PRESENT` (plan `<automated>` verify) | ✅ 3 plans + CONTEXT + SUMMARY | ✅ green (sources present; live legs not started) |
| 40-01-2 | 01 | 1 | D-02 entry gate | T-40-01, T-40-04 | Every D-02 prerequisite ticked-or-failed; any unticked item stops the session before any Tavus create; masked identifiers only | manual-only | Entry runbook grep in `aimee-40-01-PLAN.md` Task 2 (`test -f …-RUNBOOK-ENTRY.md && grep -c -i "tick" …`) | ❌ `aimee-40-01-RUNBOOK-ENTRY.md` absent | ⚠️ human_needed (owner verdict PROCEED / CALL-07-GAP / STOPPED not recorded) |
| 40-01-3 | 01 | 1 | CALL-02 (booking leg), MAIL-01 | T-40-01, T-40-02 | Scheduled + Start-now bookings deliver branded invitation with `/meeting/<cardToken>` link and working `.ics`; joined through emailed link | manual-only | Booking-observation grep in `aimee-40-01-PLAN.md` Task 3 | ❌ runbook entry absent | ⚠️ human_needed (live booking, invitation, greeting, disclosure, price refusal, camera-error not observed) |
| 40-01-U3B | 01 (Unit 3B local) | 3 | CALL-02 / MAIL-01 code legs (EC-04, EC-19, EC-20, EC-23) | T-40-01 | `/book` validation (missing/malformed email or missing consent → `422`, malformed body → `400`) before any Convex call; strict `convexCall` maps `ConvexUnavailable`/`ConvexTimeout` → `503`, never `200`, never retried; mail-leg failure persists the meeting, reports `emailed:false`, never claims "email sent"; PII-safe `{hop, error-name}` logs | route unit + DOM unit | `npx vitest run app/api/meetings/route.test.ts components/booking/BookingFlow.dom.test.tsx` (58 tests, per `aimee-40-SUMMARY.md`; re-run in the 96-test quick run above) | ✅ `app/api/meetings/route.test.ts`, `components/booking/BookingFlow.dom.test.tsx` | ✅ green |
| 40-02-1 | 02 | 2 | CALL-02 (mid-call), CALL-03, D-06 standing rules | T-40-05, T-40-07 | `swc_*` tools run live; beats land on draft card; plan-switch marker; whiteboard pin + ask; requested email + text each exactly once; agenda; Vercel OIDC AI scene; "You confirmed" row; price refused; standing rules (0.70 tint, SI never AI, no banned phrases) | manual-only | Mid-call grep in `aimee-40-02-PLAN.md` Task 1 (≥10 seen/not-seen verdicts) | ❌ `aimee-40-02-RUNBOOK-CALL.md` absent | ⚠️ human_needed (live call not observed; greeting grade pending) |
| 40-02-2 | 02 | 2 | CALL-04, CALL-05 | T-40-06, T-40-08 | Matching chapter on stage with Ming in PiP, no cue fight; voice link after aloud agreement only; audio-only voice room, no phone dialled; voice recap + analysis reaches Ove | manual-only | Slides/voice grep in `aimee-40-02-PLAN.md` Task 2 | ❌ runbook call file absent | ⚠️ human_needed (live chapter/voice legs not observed) |
| 40-03-1 | 03 | 3 | CALL-06, MAIL-02, MAIL-03 | T-40-09, T-40-10 | Meeting row via existing `meetings:get` (secret + id): `completed`, transcript stored, `candidateArchitecture`/`firstSlice` present, PDF send marker; Ove one recap email (discovery fields, "Draft proposal", confirmation, no banned phrase) + voice recap; attendee exactly one Build Plan PDF, Ove exactly one blind copy | manual-only + code-leg unit | Post-call grep in `aimee-40-03-PLAN.md` Task 1; code legs: `npx vitest run lib/meetings-recap.test.ts lib/mail-build-plan-pdf.test.ts lib/meetings-attendee.test.ts` (in the 96-test quick run) | ⚠️ partial: code-leg suites ✅; ❌ `aimee-40-03-RUNBOOK-POSTCALL.md` absent | ⚠️ human_needed (live row read + inbox counts not recorded; mocked recap/PDF/blind-copy legs green) |
| 40-03-2 | 03 | 3 | CALL-07 | T-40-11, T-40-12 | Email-A call 2 (emailed-link join) recalls a call-1 note; Join-now join and email-B control recall nothing; or CALL-07 recorded as gap when `HINDSIGHT_API_URL`/`HINDSIGHT_API_KEY` stayed unset (no allocation spent on a known-inert path) | manual-only | Memory-matrix grep in `aimee-40-03-PLAN.md` Task 2 | ❌ runbook post-call file absent | ⚠️ human_needed (Hindsight env names owner-supplied first; matrix not run) |
| 40-03-3 | 03 | 3 | CALL-02–CALL-07, MAIL-01–MAIL-03 (evidence) | T-40-09 | RESULTS file holds one filled row per requirement id with verdict, evidence reference and notes; every fail verdict routed to `/gsd-plan-phase 40 --gaps`; masked identifiers, booleans/counts only | gate | RESULTS grep in `aimee-40-03-PLAN.md` Task 3 (≥9 requirement-id rows) | ❌ `aimee-40-RESULTS.md` absent | ⚠️ human_needed (blocked on runbooks 01–03) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky / human_needed*

Rows: 9. Green: 2 code-leg rows (40-01-1 sources gate, 40-01-U3B booking
route). Partial: 1 (40-03-1 code legs green, live leg pending). Human-needed:
6 (all live owner legs + RESULTS). Requirements with code-leg coverage:
CALL-02, CALL-06, MAIL-01, MAIL-02, MAIL-03 (mocked paths only). Live
requirements CALL-02–CALL-07, MAIL-01–MAIL-03 remain owner-observed only, so
`nyquist_compliant: false`. The REQ-21/REQ-22 identifiers named in the
validation-gap brief do not appear in `REQUIREMENTS.md`; the mocked mailbox
legs above (`lib/meetings-recap.test.ts`, `lib/mail-build-plan-pdf.test.ts`)
are the code-path evidence for the MAIL-02/MAIL-03 send paths and are not
counted as live mail verdicts.

---
| Mid-call legs: `swc_*` tools, plan load, draft-card beats, plan-switch marker, whiteboard pin + ask, requested email + text (once each), agenda, Vercel OIDC AI scene, "You confirmed" row, price refusal, standing rules (D-06) | CALL-02, CALL-03 | Observable only on the owner's live call; never executor-run | `aimee-40-02-PLAN.md` Task 1. At least 10 seen/not-seen verdicts in `aimee-40-02-RUNBOOK-CALL.md`, each keyed to its requirement id. |
## Wave 0 Requirements

Existing infrastructure covers all code-leg requirements. No new test files
were created by this phase; the suites below predate it and pin exactly the
contracts the live run relies on:

- [x] `app/api/meetings/route.test.ts` — EC-04/REG-04 validation-before-Convex, EC-19/20 strict-path `503` mapping, EC-23/REG-22 `emailed` flag + no "email sent" claim, PII-safe logs
- [x] `components/booking/BookingFlow.dom.test.tsx` — client gates "We've emailed…" copy on `result.emailed`
- [x] `lib/meetings-attendee.test.ts` — `sendAttendeePdf` claim/confirm/release legs (mocked `convexCall` + `mailBuildPlanPdf`; the PDF leg)
- [x] `lib/meetings-recap.test.ts` — `sendRecap` / `sendVoiceRecap` mark + release legs (mocked mailers; the mailbox legs)
- [x] `lib/mail-build-plan-pdf.test.ts` — blind-copy (bcc) matrix over an isolated fetch stub; "no real mail"
- [x] No framework install; no new dependency (no plan adds one)

*If none: "Existing infrastructure covers all phase requirements."* — this is
the applicable line for code legs. The live runbook files are missing test
*artifacts* (not Wave 0 work): they are produced only by the owner session.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Entry prerequisites D-02 all ticked (phase 38 clean, phase 39 texts on, Hindsight names, emails A/B + phone/laptop, allocation decision) before any booking; verdict PROCEED / CALL-07-GAP / STOPPED recorded | CALL-02, MAIL-01 (entry gate, D-01/D-02) | Owner states prerequisites and the allocation decision; executor performs no live action | `/gsd-verify-work 40` → `aimee-40-01-PLAN.md` Task 2. Tick each D-02 item in `aimee-40-01-RUNBOOK-ENTRY.md`; any unticked item stops the session before allocation is spent. Owner spends the reserved Tavus allocation — never an executor act. |
| Scheduled + Start-now bookings on `/book` with email A deliver the branded invitation with `/meeting/<cardToken>` link and working `.ics`; Ming joins, greets by first name after the SI-host disclosure, says the call is transcribed, answers from the KB, proposes a draft Ove confirms in writing, refuses a price; denied camera shows the camera-error state | CALL-02, MAIL-01 | Only observable on a real booking + live Tavus call; spends the reserved allocation | `aimee-40-01-PLAN.md` Task 3. Book once scheduled and once Start now; open the room from the emailed link; record seen/not-seen per leg, identifiers masked, no transcript text. Evidence: `aimee-40-01-RUNBOOK-ENTRY.md`. |
| Mid-call legs: `swc_*` tools, plan load, draft-card beats, plan-switch marker, whiteboard pin + ask, requested email + text (once each), agenda, Vercel OIDC AI scene, "You confirmed" row, price refusal, standing rules (D-06) | CALL-02, CALL-03 | Hanya on the owner's live call; never executor-run | `aimee-40-02-PLAN.md` Task 1. At least 10 seen/not-seen verdicts in `aimee-40-02-RUNBOOK-CALL.md`, each keyed to its requirement id. |
| Chapter stage with Ming in PiP and no cue fight; aloud-agreed voice link on the draft card; audio-only voice room with no phone dialled; voice recap + analysis to Ove | CALL-04, CALL-05 | Live call + voice PAL; consent source (aloud agreement) is a live observation | `aimee-40-02-PLAN.md` Task 2. Record aloud agreement as the consent source; booking/SMS consent does not substitute. |
| Post-call row + emails: `meetings:get` booleans (completed/transcript/`candidateArchitecture`/`firstSlice`/PDF marker), one recap email to Ove, attendee Build Plan PDF exactly once + Ove one blind copy (inbox + Resend dashboard counts) | CALL-06, MAIL-02, MAIL-03 | Needs the finished live call; send counts have no repo query (D-05 manual stand-in) | `aimee-40-03-PLAN.md` Task 1. Name `SITE_SERVER_SECRET` by name only; booleans/counts only, masked, no transcript text. |
| Memory matrix: email-A call 2 (emailed-link join) recalls a call-1 note; Join-now join and email-B control recall nothing — or CALL-07 recorded as gap when Hindsight env names are unset | CALL-07 | HINDSIGHT_API_URL / HINDSIGHT_API_KEY are owner-supplied secrets; recall is observed in-call only (no repo query) | `aimee-40-03-PLAN.md` Task 2. If plan 01 recorded CALL-07-GAP, record the gap and run no memory leg. Otherwise record heard-note / heard-nothing per leg. |
| RESULTS file: one row per requirement id (CALL-02–CALL-07, MAIL-01–MAIL-03) with verdict, evidence reference, notes; failures routed to `/gsd-plan-phase 40 --gaps` | All nine | Depends on runbooks 01–03 being filled from the owner session | `aimee-40-03-PLAN.md` Task 3. Produces `aimee-40-RESULTS.md`; then `/gsd-plan-phase 40 --gaps` for any fail verdict. |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies (every plan task carries an `<automated>` verify; live tasks' verifies grep the runbook files the owner produces)
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (no test file missing; runbook/RESULTS files are live artifacts, listed above as human_needed)
- [x] No watch-mode flags (`vitest run`, `npm test`)
- [x] Feedback latency measured: 7.05 s for the 5-file phase code-leg suites (96 tests)
- [ ] `nyquist_compliant: true` set in frontmatter — intentionally NOT set: every live success criterion (SC1–SC5) is manual-only and unobserved, so the phase is validated-partial

**Approval:** validated 2026-11-26 (partial — code legs green, 96/96; live legs
CALL-02–CALL-07 / MAIL-01–MAIL-03 human_needed pending the owner session under
the D-02 entry gate; verification status remains `gaps_found`)
