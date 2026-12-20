---
phase: aimee-39-production-sms-enablement
verified: 2026-11-26T17:56:57Z
status: gaps_found
score: 4/7 must-haves verified
covered_files: [".planning/milestones/v2.2-phases/aimee-39-production-sms-enablement/aimee-39-01-PLAN.md", ".planning/milestones/v2.2-phases/aimee-39-production-sms-enablement/aimee-39-01-SUMMARY.md", ".planning/milestones/v2.2-phases/aimee-39-production-sms-enablement/aimee-39-02-PLAN.md", ".planning/milestones/v2.2-phases/aimee-39-production-sms-enablement/aimee-39-CONTEXT.md", ".planning/milestones/v2.2-phases/aimee-39-production-sms-enablement/aimee-39-STARTING-POINT.md", "app/api/auth/sms-hook/route.ts", "app/api/sms/inbound/route.ts", "convex/draft.ts", "convex/lib/sms.ts", "convex/meetings.ts", "lib/meetings.ts", "lib/sms.ts"]
covered_digest: "v4:sha256:7bf4362f3ba2ff877b28f86571f10cd81cbed2a5954f0d697357c53c46e00263"
behavior_unverified: 0
overrides_applied: 0
re_verification: yes
gaps:
  - truth: "SC1 (SMS-01): production sends from a dedicated Australian Twilio mobile set as TWILIO_FROM, with TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN set server-side, login codes via the Send SMS hook on the same account, and consent texts ending Reply STOP to opt out"
    status: failed
    reason: "Code leg VERIFIED at HEAD 996564a (Fix39 included); live leg unobserved. aimee-39-STARTING-POINT.md (2026-10-21) records all three TWILIO_* names absent in Vercel Production and production SMS off. No later record shows the names present, no owner redeploy confirmation, no aimee-39-02-SUMMARY.md, and no production send observed. Plans 01 tasks 2-3 and all of plan 02 remain unexecuted per aimee-39-01-SUMMARY.md (checkpoint after task 1)."
    artifacts:
      - path: "lib/sms.ts"
        issue: "Code leg: smsConfig() at lines 115-118 reads TWILIO_ACCOUNT_SID/TWILIO_AUTH_TOKEN/TWILIO_FROM via auMobile; authSmsConfig() at lines 147-151 falls back to TWILIO_FROM; SMS_OPTOUT_SUFFIX at line 62 used by smsInviteText:71, smsOptinText:80, smsPlanPdfText:87 — substantive and wired; live env presence unobserved"
      - path: "app/api/auth/sms-hook/route.ts"
        issue: "Code leg: POST uses authSmsConfig() and sendSms() on the same Twilio account (lines 68-70) — wired; production delivery unobserved"
      - path: ".planning/milestones/v2.2-phases/aimee-39-production-sms-enablement/aimee-39-STARTING-POINT.md"
        issue: "Latest env record: all three names absent 2026-10-21; no superseding names-present record exists in the phase dir"
    missing:
      - "Owner (operator): dedicated AU mobile on Twilio; TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM set in Vercel Production as Secret, names only in any record"
      - "Owner: redeploy production so the values reach runtime; report redeployed plus deployment id, then agent re-checks vercel env ls production lists all three names"
  - truth: "SC2 (SMS-02): https://<site>/api/sms/inbound is the number's inbound SMS webhook with no key in the URL, and a real reply from a phone passes X-Twilio-Signature verification"
    status: failed
    reason: "Code leg VERIFIED and improved by Fix39 (d6bf6c1): route binds signature to request.url (query included, drifted-host tolerant) with timingSafeEqual fail-closed 401. Live leg unobserved: no Twilio webhook registration recorded, no real-phone reply observed. Plan 01 task 3 not started."
    artifacts:
      - path: "app/api/sms/inbound/route.ts"
        issue: "Present: fail-closed token check lines 27-28, twilioSignature(request.url, params, token) line 59, timingSafeEqual lines 61-63, empty 401 via unauthorised(); STOP/YES dispatch to sms:recordStop / sms:confirmOptin lines 88-89 — code leg VERIFIED; live registration unobserved"
      - path: ".planning/milestones/v2.2-phases/aimee-39-production-sms-enablement/aimee-39-SMS-PROOF.md"
        issue: "Missing; produced only by unexecuted plan 02"
    missing:
      - "Owner (operator): set Twilio number Messaging webhook to POST https://www.spectrumweb.co/api/sms/inbound (no key in URL)"
      - "Owner: one real reply from a phone passing X-Twilio-Signature verification, recorded with message id only"
  - truth: "SC3 (SMS-03): on a real phone a booking with the box ticked receives the confirmation text and nothing else; after the YES reply the meeting link text arrives exactly once"
    status: failed
    reason: "Code leg VERIFIED at HEAD (opt-in copy, yesCode/confirmOptin wiring, idempotency keys, SMS_MAX_PER_CALL budget including sms:invite, shared SMS_QUIET_* constants). Live leg unobserved: plan 02 has not run, no real-phone double opt-in recorded, aimee-39-SMS-PROOF.md does not exist."
    artifacts:
      - path: "lib/sms.ts"
        issue: "smsOptinText (link-free, Spectrum Web Co, YES + 4-digit code) at lines 79-80, yesCode at lines 105-108, smsIdempotencyKey at lines 110-112 — code leg VERIFIED"
      - path: "lib/meetings.ts"
        issue: "Invite budget guard line 602 and sms:invite mark line 657 (Fix39) — code leg VERIFIED; live exactly-once arrival unobserved"
      - path: ".planning/milestones/v2.2-phases/aimee-39-production-sms-enablement/aimee-39-SMS-PROOF.md"
        issue: "Missing; plan 02 strategy (D-07 scheduled-booking summon, slot release, no Start now) plus masked observations and Convex booleans/counts for phases 40-42"
    missing:
      - "Owner (real phone, 08:00-20:00 Sydney): booking with box ticked gets exactly one link-free confirmation text naming Spectrum Web Co, nothing else; after YES exactly one meeting link text arrives"
      - "Record masked results in aimee-39-SMS-PROOF.md (strategy with file/symbol evidence, booleans/counts only, no number/secret/email)"
audit_acknowledged:
  milestone: v2.3
  at: 2026-12-20
  status: gaps_found
---

# Phase 39: Production SMS Enablement Verification Report

**Phase Goal:** Production sends texts from a dedicated number and verifies replies, and a real phone completes the double opt-in end to end
**Verified:** 2026-11-26T17:56:57Z at HEAD `996564a` (Fix39 `d6bf6c1` in history)
**Status:** gaps_found
**Re-verification:** Yes — fresh derivation at HEAD after Fix39; prior verdict not inherited. Code legs re-checked file:line, fingerprint recomputed.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 (SMS-01) production send from dedicated AU mobile, env names server-side, hook same account, STOP suffix | ✗ FAILED (live leg) | Code: `lib/sms.ts:115-118` smsConfig, `:147-151` authSmsConfig, `:62` suffix used `:71,80,87`; `app/api/auth/sms-hook/route.ts:68-70` same account. Live: `aimee-39-STARTING-POINT.md` 2026-10-21 all three names absent; no redeploy/02-SUMMARY/send record |
| 2 | SC2 (SMS-02) keyless inbound webhook, real reply passes signature | ✗ FAILED (live leg) | Code: `app/api/sms/inbound/route.ts:27-28` fail-closed, `:59` request-URL signature (Fix39), `:61-63` timingSafeEqual 401. Live: no webhook registration or reply record; `aimee-39-SMS-PROOF.md` missing |
| 3 | SC3 (SMS-03) real-phone double opt-in exactly once each | ✗ FAILED (live leg) | Code: `lib/sms.ts:79-80,105-112`; `lib/meetings.ts:602,657`; `convex/lib/sms.ts:8,12-13`. Live: plan 02 unexecuted, no phone result recorded |
| 4 | Fix39-A: signature binds the request URL (query included; drifted host cannot 401 legitimate replies; forged/canonical-elsewhere still 401) | ✓ VERIFIED | `app/api/sms/inbound/route.ts:59`; tests `app/api/sms/inbound/route.test.ts` canonical-elsewhere 401, query-string signed 200, drifted-host 200 — 258 passed in targeted run |
| 5 | Fix39-B: shared quiet constants + invite SMS budget (sweep uses SMS_QUIET_START/END_HOUR; sms:invite counts against SMS_MAX_PER_CALL) | ✓ VERIFIED | `convex/lib/sms.ts:8,12-13` single source; `lib/sms.ts:31-32` re-export; `convex/meetings.ts:945` shared compare; `convex/draft.ts:178` sms:invite key; `lib/meetings.ts:602,657`; `convex/meetings.test.ts` quiet-boundary test; `convex/draft.test.ts` sms:invite test |
| 6 | Plan-01 record + hygiene: starting-point commit + names recorded names-only, no secret/number/email in artifacts, no Tavus spend, no agent deploy/send | ✓ VERIFIED | `aimee-39-STARTING-POINT.md` records deployment `dpl_F6Dh...`, commit `c57ed6a...`, table absent/absent/absent, no values; secrets grep clean on SMS paths; plan hard boundaries forbid agent send/deploy |
| 7 | Plan-02 prerequisites present in code: redeploy gate, names re-check shape, D-07 strategy inputs, masked-results shape | ✓ VERIFIED | `aimee-39-02-PLAN.md` tasks + `aimee-39-01-SUMMARY.md` checkpoint state define the exact owner sequence; code inputs (smsConfig, twilioSignature, yesCode, smsAllowed) all present so plan 02 can run without code changes — execution itself is the gap, already counted in truths 1-3 |

**Score:** 4/7 truths verified (3 live truths failed). Code-leg truths 4-7 verified; live truths 1-3 failed on unexecuted owner/provider steps, not on code defects.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/sms.ts` | config, signature, texts, budgets | ✓ VERIFIED | substantive (191 lines), wired by route/hook/meetings |
| `app/api/sms/inbound/route.ts` | fail-closed request-URL signature | ✓ VERIFIED | substantive, wired to Convex mutations |
| `app/api/auth/sms-hook/route.ts` | login codes same Twilio account | ✓ VERIFIED | substantive, wired to authSmsConfig/sendSms |
| `lib/meetings.ts` | invite/opt-in/plan sends + budget | ✓ VERIFIED | substantive, wired to sendSms + draft ledger |
| `convex/meetings.ts`, `convex/draft.ts`, `convex/lib/sms.ts` | budget + shared quiet constants | ✓ VERIFIED | substantive, Fix39 wired |
| `.planning/.../aimee-39-STARTING-POINT.md` | commit + three names | ✓ VERIFIED | present, names-only, absent x3 (2026-10-21) |
| `.planning/.../aimee-39-SMS-PROOF.md` | masked phone proof | ✗ MISSING | plan 02 artifact, not produced |
| `.planning/.../aimee-39-02-SUMMARY.md` | redeploy + re-check verdict | ✗ MISSING | plan 02 artifact, not produced |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `app/api/auth/sms-hook/route.ts` | Twilio Messages API | `authSmsConfig()` + `sendSms()` | WIRED | route lines 68-70; test stubs same account |
| `app/api/sms/inbound/route.ts` | Convex `sms:recordStop` / `sms:confirmOptin` | `convexCall` after signature | WIRED | route lines 88-89; tests assert exact mutation args |
| `lib/meetings.ts` sendInviteText | per-call SMS budget | `sms:` filter vs `SMS_MAX_PER_CALL` + `draft:markResourceSent sms:invite` | WIRED | lines 602, 657; draft key `convex/draft.ts:178` |
| `convex/meetings.ts` sweep | quiet hours | `SMS_QUIET_START/END_HOUR` shared constants | WIRED | line 945; boundary test pins 20/8 |
| Production env → runtime | `smsConfig()` | Vercel Production env + owner redeploy | NOT_WIRED | names absent per latest record; no redeploy record |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| Inbound route | `params.From/Body/MessageSid` | Twilio webhook POST body | Live source unobserved | ⚠️ STATIC until webhook registered |
| sendSms | `To/From/Body` | `smsConfig()` env + caller text | Env absent in prod per record | ⚠️ STATIC until env + redeploy |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Targeted SMS suite (inbound, sms, optin, hook, draft, meetings) | `npx vitest run app/api/sms/inbound/route.test.ts lib/sms.test.ts lib/meetings-optin.test.ts app/api/auth/sms-hook/route.test.ts convex/draft.test.ts convex/meetings.test.ts` | 6 files, 258 tests passed | ✓ PASS |

### Probe Execution

No `scripts/*/tests/probe-*.sh` probes declared for this live-operator phase; skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| SMS-01 | 39-01 | Dedicated AU mobile, env server-side names-only, hook same account, STOP suffix | BLOCKED (live) | Code verified; env/redeploy/send unobserved |
| SMS-02 | 39-01 | Keyless inbound webhook, real reply passes signature | BLOCKED (live) | Code verified (Fix39 request-URL); registration/reply unobserved |
| SMS-03 | 39-02 | Real-phone double opt-in exactly once each | BLOCKED (live) | Code verified; phone result missing |

No orphaned phase-39 requirements: SMS-04/SMS-05 belong to phase 42 and are out of scope here.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| lib/sms.ts, inbound route, hook, meetings, convex SMS | — | TODO/FIXME/XXX/TBD/placeholder grep | — | None — scan clean at HEAD |

### Human Verification Required

None beyond the structured gaps: the live legs cannot be verified programmatically without the owner/provider surfaces (Vercel env, Twilio console, real Australian mobile). The owner sequence in plans 01-02 is the verification path.

### Gaps Summary

Fix39 (`d6bf6c1`) genuinely fixes three code defects at HEAD `996564a`, all verified fresh: (1) signature now binds `request.url` so query strings and drifted webhook hosts no longer 401 legitimate replies while forged/canonical-elsewhere signatures still 401; (2) quiet-hours boundaries are shared constants (`convex/lib/sms.ts:12-13`) consumed by both the Convex sweep (`convex/meetings.ts:945`) and the app (`lib/sms.ts:31-32`), pinned by a boundary test; (3) the invite text counts against the per-call SMS budget via the `sms:invite` ledger key (`convex/draft.ts:178`, `lib/meetings.ts:602,657`), pinned by a draft test. All 258 targeted tests pass.

The phase goal, however, is the live outcome ("Production sends texts from a dedicated number and verifies replies, and a real phone completes the double opt-in"), and every live leg is still an unexecuted owner/provider item: the latest env record shows all three `TWILIO_*` names absent in Vercel Production (2026-10-21), no redeploy confirmation, no keyless webhook registration, no real-phone reply, and no `aimee-39-SMS-PROOF.md` / `aimee-39-02-SUMMARY.md`. Therefore status is gaps_found with SC1/SC2/SC3 live gaps above. Closure requires the owner sequence: credentials + webhook (plan 01 tasks 2-3), owner redeploy, names re-check, then the real-phone double opt-in (plan 02) — after which this file should be re-verified against the new records. Reporting `passed` on code legs alone would fabricate the live outcome, so it is not reported.

---
_Verified: 2026-11-26T17:56:57Z_
_Verifier: gsd-verifier_
