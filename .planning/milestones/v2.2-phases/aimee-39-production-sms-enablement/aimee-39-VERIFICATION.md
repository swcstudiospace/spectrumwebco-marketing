---
phase: aimee-39-production-sms-enablement
verified: 2026-11-26T17:35:00Z
status: gaps_found
score: 3/7 must-haves verified
covered_files: [".planning/milestones/v2.2-phases/aimee-39-production-sms-enablement/aimee-39-01-PLAN.md", ".planning/milestones/v2.2-phases/aimee-39-production-sms-enablement/aimee-39-01-SUMMARY.md", ".planning/milestones/v2.2-phases/aimee-39-production-sms-enablement/aimee-39-02-PLAN.md", ".planning/milestones/v2.2-phases/aimee-39-production-sms-enablement/aimee-39-CONTEXT.md", ".planning/milestones/v2.2-phases/aimee-39-production-sms-enablement/aimee-39-STARTING-POINT.md", "app/api/auth/sms-hook/route.ts", "app/api/sms/inbound/route.test.ts", "app/api/sms/inbound/route.ts", "lib/meetings.ts", "lib/sms.test.ts", "lib/sms.ts"]
covered_digest: "v3:sha256:23a621b3080fdbb121babb7e9c9c87c6acb12864ee7fbcaed08e227e4639595b"
behavior_unverified: 0
overrides_applied: 0
re_verification: yes
gaps:
  - truth: "LIVE SC1 (SMS-01): dedicated Australian Twilio mobile is TWILIO_FROM with TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN set in Vercel Production, and a production send is observed"
    status: failed
    reason: "Code leg passes but live leg unobserved. Latest record aimee-39-STARTING-POINT.md (2026-10-21) shows all three TWILIO_* names absent in Vercel Production. No later record shows them present; no redeploy confirmation exists; no production send observed. Plan 01 tasks 2-3 and all of plan 02 remain unexecuted per aimee-39-01-SUMMARY.md."
    artifacts:
      - path: "lib/sms.ts"
        issue: "smsConfig() reads the three TWILIO_* names server-side (lines 118-124) — code leg VERIFIED; live env presence unobserved"
      - path: ".planning/milestones/v2.2-phases/aimee-39-production-sms-enablement/aimee-39-STARTING-POINT.md"
        issue: "Records the three TWILIO_* names absent in production as of 2026-10-21; no superseding record"
    missing:
      - "Owner (operator): dedicated AU mobile on Twilio; set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM in Vercel Production as Secret (names only in any record)"
      - "Owner: redeploy production so new env values reach runtime, then report 'done' with the three env names only"
      - "Names re-check: vercel env ls production lists all three names under Production"
  - truth: "LIVE SC2 (SMS-02): https://<site>/api/sms/inbound is the Twilio number's inbound webhook with no key in the URL, and a real reply from a phone passes X-Twilio-Signature verification"
    status: failed
    reason: "Code leg passes (route verifies signature fail-closed) but no Twilio number webhook registration is recorded and no real-phone reply has been observed passing verification. Plan 01 task 3 not started."
    artifacts:
      - path: "app/api/sms/inbound/route.ts"
        issue: "Present; X-Twilio-Signature checked with timingSafeEqual against TWILIO_AUTH_TOKEN (lines 54-58), fail-closed empty 401 when token unset — code leg VERIFIED; live registration unobserved"
      - path: ".planning/milestones/v2.2-phases/aimee-39-production-sms-enablement/aimee-39-SMS-PROOF.md"
        issue: "Missing; produced only by unexecuted plan 02"
    missing:
      - "Owner (operator): set Twilio number Messaging webhook to POST https://www.spectrumweb.co/api/sms/inbound (no key in URL)"
      - "Owner: one real reply from a phone passing X-Twilio-Signature verification, recorded with message id only, no number or secret"
  - truth: "LIVE SC3 (SMS-03): on a real phone a booking with the box ticked receives the confirmation text and nothing else; after the YES reply the meeting link text arrives exactly once"
    status: failed
    reason: "Depends on LIVE SC1 and SC2. Plan 02 has not run; no real-phone double opt-in result is recorded and aimee-39-SMS-PROOF.md does not exist. Code leg passes (opt-in confirmation copy, YES-to-link wiring, idempotency keys) but live arrival counts unobserved."
    artifacts:
      - path: "lib/meetings.ts"
        issue: "Opt-in/invite/plan send paths wired via sendSms with smsIdempotencyKey at lines 361, 521, 618 — code leg VERIFIED; live exactly-once unobserved"
      - path: ".planning/milestones/v2.2-phases/aimee-39-production-sms-enablement/aimee-39-SMS-PROOF.md"
        issue: "Missing; records strategy, masked observations and Convex booleans/counts for phases 40-42"
    missing:
      - "Owner (real phone, 08:00-20:00 Sydney): booking with box ticked gets exactly one link-free confirmation text naming Spectrum Web Co, nothing else; after YES exactly one meeting link text arrives"
      - "Record masked results in aimee-39-SMS-PROOF.md (no phone number, secret, or email)"
  - truth: "LIVE CONSENT: GROUP_SUBSCRIPTION consent opt-in/opt-out state is enabled on the provider side and a real consent reply (YES opt-in / STOP opt-out) is recorded"
    status: failed
    reason: "No code reference to GROUP_SUBSCRIPTION or a messaging service exists in lib/, app/ or convex/ (grep clean at HEAD). Consent handling in code (yesCode/confirmOptin, recordStop) is local logic only; the provider-side consent enrolment on the dedicated number is an owner/provider item with no recorded evidence."
    artifacts:
      - path: "app/api/sms/inbound/route.ts"
        issue: "YES/STOP branches call convex sms:confirmOptin / sms:recordStop at lines 78-80 — local handling VERIFIED; provider-side GROUP_SUBSCRIPTION enrolment unobserved"
    missing:
      - "Owner (provider dashboard): enable GROUP_SUBSCRIPTION consent on the Twilio messaging service/number of record (names/ids only)"
      - "Owner: one real YES and one real STOP reply recorded with ids only, no number or secret"
---

# Phase 39: Production SMS Enablement Verification Report

**Phase Goal:** Production sends texts from a dedicated number and verifies replies, and a real phone completes the double opt-in end to end
**Verified:** 2026-11-26T17:35:00Z
**Status:** gaps_found
**Re-verification:** Yes — prior VERIFICATION.md (2026-10-31, gaps_found, 0/3) re-assessed from HEAD 7976e0c; no gap-closure materials (aimee-39-SMS-PROOF.md, aimee-39-02-SUMMARY.md) exist in the phase dir, so verification rests on code facts. Prior verdict not inherited.
**Head:** 7976e0c3887748da84aafb3aeb11f241fa6d9fde

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | CODE SC1: secret-by-name config + same-account send wiring (smsConfig reads TWILIO_ACCOUNT_SID/TWILIO_AUTH_TOKEN/TWILIO_FROM, validates AU mobile, fails closed when absent; login codes via Send SMS hook and meeting texts via sendSms share the account; consent texts end with ` Reply STOP to opt out`) | ✓ VERIFIED | `lib/sms.ts:63` SMS_OPTOUT_SUFFIX used at :72/:81/:88; `:118-124` smsConfig; `app/api/auth/sms-hook/route.ts:85` sendSms; `lib/meetings.ts:336,361,453,521,599,618` sendSms paths. Targeted tests 56 passed (see Spot-Checks) |
| 2 | LIVE SC1 (SMS-01): dedicated AU number + production env + observed production send | ✗ FAILED | Starting-point record absent (2026-10-21); no redeploy/re-check record; no send observed |
| 3 | CODE SC2: keyless inbound route verifies X-Twilio-Signature (base64 HMAC-SHA1 over canonical URL + sorted params, keyed with TWILIO_AUTH_TOKEN), fail-closed 401 when token unset, no number/text logged | ✓ VERIFIED | `lib/sms.ts:193` twilioSignature; `app/api/sms/inbound/route.ts:27-28,54-58` timingSafeEqual check; `:85,91` log hygiene. Targeted tests 56 passed |
| 4 | LIVE SC2 (SMS-02): webhook registered on number + real reply passes signature | ✗ FAILED | No registration record; no real reply observed; SMS-PROOF missing |
| 5 | CODE SC3: opt-in confirmation copy (link-free, names Spectrum Web Co, YES + code) and YES-to-link wiring with idempotency (exactly-once discipline in code) | ✓ VERIFIED | `lib/sms.ts:81` opt-in copy; `lib/meetings.ts:521,618` sendSms with smsIdempotencyKey; route YES branch `:78-80` |
| 6 | LIVE SC3 (SMS-03): real-phone double opt-in — one confirmation only, YES, exactly one meeting link text | ✗ FAILED | Depends on 2+4; plan 02 unrun; SMS-PROOF missing |
| 7 | LIVE CONSENT: GROUP_SUBSCRIPTION consent opt-in/opt-out enabled provider-side and exercised by real replies | ✗ FAILED | No GROUP_SUBSCRIPTION/messaging-service reference in code; no enrolment record |

**Score:** 3/7 truths verified (3 code legs genuine at HEAD; 4 live legs owner/provider items unobserved)
**behavior_unverified:** 0

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/sms.ts` | Config, suffix, signature, send | ✓ VERIFIED | Substantive (9.1KB), wired from sms-hook, meetings, send-resource, inbound |
| `app/api/sms/inbound/route.ts` | Signed keyless webhook | ✓ VERIFIED | Substantive, wired to Convex confirmOptin/recordStop |
| `app/api/auth/sms-hook/route.ts` | Login codes same account | ✓ VERIFIED | Wired via authSmsConfig + sendSms |
| `lib/meetings.ts` | Meeting texts same account | ✓ VERIFIED | Opt-in/invite/plan sendSms paths with idempotency |
| `lib/sms.test.ts`, `route.test.ts` | Behavioural evidence | ✓ VERIFIED | 56 tests pass targeted run |
| `.planning/.../aimee-39-STARTING-POINT.md` | Baseline record | ✓ VERIFIED | Present; three names absent (2026-10-21) |
| `aimee-39-SMS-PROOF.md` | Real-phone proof | ✗ MISSING | Produced only by unexecuted plan 02 |
| `aimee-39-02-SUMMARY.md` | Redeploy + proof summary | ✗ MISSING | Plan 02 unrun |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| Vercel Production env | lib/sms.ts smsConfig | TWILIO_* names | ✗ NOT_WIRED (live) | Names absent per latest record; code leg wired |
| Twilio number Messaging webhook | app/api/sms/inbound/route.ts | POST https://www.spectrumweb.co/api/sms/inbound | ✗ NOT_WIRED (live) | No registration recorded; route leg wired |
| Inbound YES reply | meeting link send | sms:confirmOptin → sendSms | ✓ WIRED (code) | Route :78-80; meetings :521 idempotent send |
| Send SMS hook | Twilio account | authSmsConfig + sendSms | ✓ WIRED (code) | sms-hook :6,:85 same-account leg |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Real Data | Status |
|----------|---------------|--------|-----------|--------|
| sms-hook route | smsText(otp) | Supabase hook payload | ✓ Live at runtime once env set (unobserved) | ✓ FLOWING (code) |
| meetings opt-in/invite/plan | meetingUrl/pdfUrl | Convex meeting record | ✓ Real query path | ✓ FLOWING (code) |
| inbound route | Body/Sid/Code | Twilio signed form params | ✓ Live reply path (unexercised live) | ✓ FLOWING (code) |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| SMS config/signature/suffix + inbound verification (targeted only; full gates owned by orchestrator) | `PATH="$HOME/.local/node24/bin:$PATH" npx vitest run app/api/sms/inbound/route.test.ts lib/sms.test.ts` | Test Files 2 passed, Tests 56 passed, exit 0 | ✓ PASS |
| GROUP_SUBSCRIPTION provider enrolment | grep lib/ app/ convex/ for GROUP_SUBSCRIPTION/messaging-service | No matches | ✗ FAIL (live item) |
| Real-phone double opt-in | SMS-PROOF.md existence | Missing | ✗ FAIL (live item) |

### Probe Execution

No phase-declared `scripts/*/tests/probe-*.sh` probes. SKIPPED.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| SMS-01 | aimee-39-01 | Dedicated AU mobile TWILIO_FROM + server-side TWILIO_* names; same-account send; STOP suffix | ? NEEDS HUMAN (owner part) | Code leg VERIFIED at HEAD; live env/send unobserved |
| SMS-02 | aimee-39-01 | Keyless inbound webhook + real reply passes X-Twilio-Signature | ? NEEDS HUMAN (owner part) | Route leg VERIFIED; registration + real reply unobserved |
| SMS-03 | aimee-39-02 | Real phone: confirmation only, YES, link exactly once | ? NEEDS HUMAN (owner part) | Send wiring VERIFIED; arrival counts unobserved; SMS-PROOF missing |

### Anti-Patterns Found

No TODO/FIXME/XXX/TBD/placeholder markers in lib/sms.ts, inbound route, or meetings send paths. No stub returns on the SMS paths. Code-leg anti-pattern scan clean.

### Human Verification Required

1. **Production env + redeploy (SMS-01)**
   **Test:** Owner sets the three TWILIO_* names in Vercel Production (Secret), redeploys; agent re-runs `vercel env ls production`.
   **Expected:** All three names listed under Production; only names recorded.
   **Why human:** Secrets live only in owner-held Vercel/Twilio surfaces; no read-back exists.

2. **Inbound webhook + real reply (SMS-02)**
   **Test:** Owner registers `POST https://www.spectrumweb.co/api/sms/inbound` (no key) on the number; one real reply from a phone.
   **Expected:** Reply passes X-Twilio-Signature; recorded with ids only.
   **Why human:** Provider dashboard + real phone required.

3. **Real-phone double opt-in (SMS-03)**
   **Test:** Booking with box ticked (08:00-20:00 Sydney); reply YES.
   **Expected:** Exactly one link-free confirmation text, nothing else; after YES exactly one meeting link text. Masked results in aimee-39-SMS-PROOF.md.
   **Why human:** Requires a real Australian mobile.

4. **GROUP_SUBSCRIPTION consent (provider)**
   **Test:** Owner enables consent enrolment on the Twilio messaging service/number of record; real YES and real STOP replies.
   **Expected:** Consent opt-in/opt-out recorded; ids only, no number/secret.
   **Why human:** Provider-side configuration; no code surface to inspect.

### Gaps Summary

Code legs for all three Success Criteria are genuinely VERIFIED at HEAD 7976e0c (targeted 56 tests pass; config/signature/suffix/send wiring all substantive and wired). The phase goal, however, is the live outcome, and every live leg remains an unexecuted owner/provider item: production TWILIO_* names absent per the latest record, no webhook registration, no GROUP_SUBSCRIPTION enrolment, and no real-phone double opt-in (no redeploy, no names re-check, no SMS-PROOF). Therefore status is gaps_found with four structured gaps above. Closure requires the owner sequence in plans 01-02 (credentials, webhook, redeploy, re-check, phone proof, consent replies) — after which this file should be re-verified against the new records. Full FOR gates were not run (orchestrator owns).

---
_Verified: 2026-11-26T17:35:00Z_
_Verifier: gsd-verifier_
