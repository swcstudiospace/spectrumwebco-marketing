---
phase: 24-build-plan-pdf-diagrams-and-automatic-attendee-delivery
verified: 2026-10-12T04:30:00Z
status: human_needed
score: 7/7 must-haves verified
covered_files:
  - .planning/phases/24-build-plan-pdf-diagrams-and-automatic-attendee-delivery/24-01-PLAN.md
  - .planning/phases/24-build-plan-pdf-diagrams-and-automatic-attendee-delivery/24-01-SUMMARY.md
  - .planning/phases/24-build-plan-pdf-diagrams-and-automatic-attendee-delivery/24-02-PLAN.md
  - .planning/phases/24-build-plan-pdf-diagrams-and-automatic-attendee-delivery/24-02-SUMMARY.md
  - app/api/meetings/notify/route.ts
  - app/api/meetings/route.ts
  - app/api/tavus/tools/send-resource/route.test.ts
  - app/api/tavus/tools/send-resource/route.ts
  - app/api/tavus/webhook/route.ts
  - app/meeting/[token]/plan.pdf/route.test.ts
  - app/meeting/[token]/plan.pdf/route.ts
  - convex/meetings.test.ts
  - convex/meetings.ts
  - convex/schema.ts
  - convex/sms.test.ts
  - lib/build-plan-pdf.test.ts
  - lib/build-plan-pdf.tsx
  - lib/mailers.tsx
  - lib/meetings-attendee.test.ts
  - lib/meetings.ts
  - lib/sms.test.ts
  - lib/sms.ts
covered_digest: "v3:sha256:2d431635ad13975f381bc30bb9506459f03cf4193abd58ed6ed29d1374070542"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 7/7
  gaps_closed: []
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "Trigger a real post-call send (or staging Resend/SMS run) and confirm the attendee receives exactly one Build Plan email with the PDF attached plus at most one link text"
    expected: "One email with a readable PDF (diagram, patterns, marked confirmed alternative, confirmations, checklist outcome, draft-not-commitment footer); one SMS with the working /meeting/<token>/plan.pdf link only when plan consent exists"
    why_human: "All sends are mocked in tests by phase rule; real delivery, attachment rendering on devices, and provider idempotency cannot be verified in code"
  - test: "Open /meeting/<valid-token>/plan.pdf on desktop and a phone, and try a malformed token"
    expected: "Valid token downloads/displays the same PDF the email carries with noindex/no-store; malformed or unknown token shows 404 with no bytes"
    why_human: "Visual layout, inline disposition behaviour, and mobile readability need a browser check"
  - test: "Text STOP to the live number and confirm no further plan texts; send during Sydney quiet hours (20:00-08:00) and confirm hold"
    expected: "STOP blocks the plan text; quiet-hours send is held and retried inside the call-anchored window"
    why_human: "STOP and quiet-hours on a live number need a real provider round-trip"
audit_acknowledged:
  milestone: v2.1
  at: 2026-10-12
  status: human_needed
---

# Phase 24: Build Plan PDF Diagrams and Automatic Attendee Delivery Verification Report

**Phase Goal:** After a call the attendee automatically receives, once, a designed Build Plan PDF with architecture diagram, patterns, alternatives, confirmations and the checklist outcome, by email, plus an authorised link by text where consent exists; in-call requests keep working.
**Verified:** 2026-10-12T04:30:00Z
**Status:** human_needed
**Re-verification:** Yes — after Greptile rounds; previous report 2026-10-11 was human_needed 7/7 with no gaps. No regressions found; all prior truths still hold against the hardened code at HEAD 6ac56ff.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
| --- | --- | --- | --- |
| 1 | lib/build-plan-pdf.tsx renders the scene model (react-pdf diagram, patterns, alternatives with confirmed marked, open questions, confirmations, checklist outcome) with brand tokens, refuses BANNED content, draft line on every page | ✓ VERIFIED | `Svg` diagram + `PLAN_PATTERNS` map + `Confirmed` marker (`CONFIRMED_MARKER`, build-plan-pdf.tsx:60) + `sceneChecklistLine` sentences (`We covered all N…` / `We covered X of N…Still to cover with Ove:` / `We have not covered…To start with:`, lines 66-73) + `fixed` `BUILD_PLAN_PDF_DRAFT_LINE` footer on both documents (lines 292, 334); `buildScenePdfLines` block returns `{ok:false}` with zero bytes. Tests: `lib/build-plan-pdf.test.ts` 8/8 green incl. two-page-maximum parametric cases (line 248, 256) |
| 2 | Attendee gets exactly one Build Plan email after a qualifying end-of-call signal; retries/duplicates never resend; owner recap unchanged and never blocked by attendee failure | ✓ VERIFIED | Webhook fires attendee leg only on the recap-claimable end-of-call signal (`out?.recap && !out.duplicate`, webhook route:25-28; mid-call callbacks never reach it); `sendAttendeePdf` (lib/meetings.ts:147) skips without email/catalogue-planId/transcript-or-beat, claims `meetings:claimBuildPlanPdf` (exact-`claimedAt` release, WR-03), confirms `markBuildPlanPdfSent`, releases with `sent_unconfirmed` ambiguity on marker failure (WR-01, returns true, still attempts text). Notify `recap` kind returns owner `{ok}` only; attendee retries use `attendee-pdf` kind (notify route:30-39). Sweep attendee leg bounded by `MAX_RECAP_ATTEMPTS`, lease- and due-date-aware, skips sent/error-marked/contentless (convex/meetings.ts:705-714). Tests: attendee 22 + convex meetings suites green |
| 3 | Token PDF route serves the same scene document; malformed/unknown/blocked → 404 with privacy headers | ✓ VERIFIED | `app/meeting/[token]/plan.pdf/route.ts`: 32-hex check before any Convex call, `buildPlanForToken` returns only `{name, planId, draft, siteUrl}`, `buildPlanScene(planId, card.draft)` bound to the matching plan (line 32), scene path with text fallback, blocked → 404, headers `application/pdf` + `inline` + `noindex` + `no-store`. Tests: route test 5/5 green |
| 4 | Link text sends only with stored `plan` opt-in, outside quiet hours, within per-call budget incl. the automatic text, one GSM-7 segment; STOP honoured; bounded call-anchored retry | ✓ VERIFIED | `sendPlanLinkText` gates in order (lib/meetings.ts:233): `planSmsSentAt` → fresh-snapshot `sms:plan` in-call marker (CR-02) → stored supported plan via `isPlanId` before claiming → `auMobile` → `consentFor` kinds `plan` + `stopped` → quiet hours → `sms:`-prefix budget count (automatic text shares the two-text `SMS_MAX_PER_CALL` budget) → token → `smsFitsBudget(text,1)` → config → shared `${id}:plan-pdf` invite-claim key; claim transport-failure and rejection both log `{hop:"plan-sms"}` (claim failure reported as failure, never silent duplicate). Sweep `plan-sms` leg: email-landed gate pinned to sent/`sent_unconfirmed`, at-most-once claim-row skip, STOP/no-consent/budget hold without burning an attempt, call-anchored `PLAN_SMS_MAX_AGE_MS` window on sent/claim/call-end (convex/meetings.ts:733-773). Booking grants `["invite","plan"]`. Tests: sms + convex sms + attendee SMS gates green |
| 5 | send-resource plan-pdf/sms-plan kinds use the same renderer/gates; claim failure reported as failure | ✓ VERIFIED | `mailBuildPlanPdf` builds `buildPlanScene(visitor.planId, …)` internally, renders scene path with `checklistProgress(draft)`; signature/idempotency/subject/filename/false-on-blocked unchanged (mailers.tsx:147). `sms-plan` joins `SMS_KINDS` as `{key:"sms:plan", smsKind:"plan"}`; refuses before claiming when no stored supported plan (`SAY.smsPlanMissing`, send-resource:182); claim transport-failure → `SAY.smsFailed`, only duplicate → `SAY.smsDuplicate`; confirm-on-send/release-on-failure. Tests: send-resource suite green |
| 6 | All Greptile-round hardenings are in the merged code with no regression | ✓ VERIFIED | End-of-call gating (webhook:25-28); `attendee-pdf`/`plan-sms` notify kinds (notify:35-46); bounded plan-text retry with call-anchored window (convex/meetings.ts:733-773); at-most-once smsInvites claim skip (line 744-749); sms-plan stored-plan gate (send-resource:182); claim-failure-as-failure both paths (lib/meetings.ts:273-281, send-resource:220); automatic text in two-text budget (lib/meetings.ts:263); buildPlanScene bound to matching plan both callers; checklist sentences; two-page guard tests. All read at HEAD |
| 7 | Targeted tests pass; no live email/SMS/Tavus call | ✓ VERIFIED | 10 suites / 194 tests green at HEAD: build-plan-pdf 8, attendee 22, plan.pdf route 5, sms 14, send-resource + convex meetings/sms + meetings route + notify route + webhook route 137. Orchestrator's integrated gate (tsc 0, build pass, 907 tests, lint 0 errors) already ran on this tree. Greps confirm no live sends; all sends mocked |

**Score:** 7/7 truths verified (0 present-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | --------- | ------ | ------- |
| `lib/build-plan-pdf.tsx` | Scene-driven PDF document + guarded render | ✓ VERIFIED | Substantive, wired (mailers + plan.pdf route), data flows from `buildPlanScene` + draft card |
| `convex/meetings.ts` | buildPlanPdf claim/confirm/release + sweep legs + buildPlanForToken + markPlanSmsSent | ✓ VERIFIED | attendee-pdf + plan-sms sweep legs with bounded attempts and call-anchored window |
| `convex/schema.ts` | buildPlanPdf*/planSms* fields | ✓ VERIFIED | Additive only, no renames |
| `lib/meetings.ts` | sendAttendeePdf + sendPlanLinkText | ✓ VERIFIED | Wired from webhook + notify; never throws; owner-isolated |
| `lib/meetings-attendee.test.ts` | Once-only, isolation, skip, SMS gate tests | ✓ VERIFIED | 22/22 green |
| `app/meeting/[token]/plan.pdf/route.ts` | Token PDF route | ✓ VERIFIED | 5/5 green; strict validation + privacy headers |
| `lib/sms.ts` | smsPlanPdfText one-segment copy | ✓ VERIFIED | GSM-7 + budget tested |
| `app/api/tavus/tools/send-resource/route.ts` | sms-plan kind | ✓ VERIFIED | Gated identically; shared claim key; stored-plan gate |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | --- | --- | ------ | ------- |
| lib/mailers.tsx | lib/ming-build-plan-scene.ts | mailBuildPlanPdf builds scene from visitor.planId internally | ✓ WIRED | mailers.tsx:147 |
| lib/meetings.ts | convex/meetings.ts | claim/confirm/release + markPlanSmsSent | ✓ WIRED | Exact `claimedAt` release; invite-claim key for SMS |
| app/api/tavus/webhook/route.ts | lib/meetings.ts | Attendee send on end-of-call signal, meet channel only | ✓ WIRED | Lines 25-28; response untouched |
| app/api/meetings/notify/route.ts | lib/meetings.ts | recap/attendee-pdf/plan-sms kinds | ✓ WIRED | Lines 30-46; owner ok isolated |
| app/meeting/[token]/plan.pdf/route.ts | convex/meetings.ts | Public-safe buildPlanForToken only | ✓ WIRED | No secret; four fields only |
| app/api/meetings/route.ts | convex/sms.ts | Booking grants [invite, plan] | ✓ WIRED | Unchanged since prior report |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| lib/build-plan-pdf.tsx | scene nodes/edges/patterns | buildPlanScene(planId, draft) catalogue + stored beats | ✓ FLOWING | Null scene falls back to guarded text layout, never static |
| mailBuildPlanPdf | pdf bytes | renderSceneBuildPlanPdf(scene) | ✓ FLOWING | Blocked → false, no bytes |
| plan.pdf route | card {name, planId, draft} | buildPlanForToken query | ✓ FLOWING | Never email/phone/transcript/recap |
| sendPlanLinkText | pdf URL | cardPath(token) + /plan.pdf | ✓ FLOWING | Validated 32-hex token only |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| PDF + attendee + route + sms tests | `npx vitest run lib/build-plan-pdf.test.ts lib/meetings-attendee.test.ts app/meeting/[token]/plan.pdf/route.test.ts lib/sms.test.ts` | 57 passed | ✓ PASS |
| Send-resource + convex + booking + notify + webhook tests | `npx vitest run app/api/tavus/tools/send-resource/route.test.ts convex/meetings.test.ts convex/sms.test.ts app/api/meetings/route.test.ts app/api/meetings/notify/route.test.ts app/api/tavus/webhook/route.test.ts` | 137 passed | ✓ PASS |

### Probe Execution

No phase-declared or conventional probes for this phase. Skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ---------- | ----------- | ------ | -------- |
| PDF-01 | 24-01 | Scene PDF with diagram, BANNED refusal | ✓ SATISFIED | Truth 1 |
| PDF-02 | 24-01 | Once-only attendee email, owner isolation | ✓ SATISFIED | Truth 2 |
| DLV-01 | 24-01 | Same renderer for in-call plan-pdf | ✓ SATISFIED | Truth 5 |
| PDF-03 | 24-02 | Token route serving same document | ✓ SATISFIED | Truth 3 |
| DLV-02 | 24-02 | Plan-kind SMS gating + booking grant | ✓ SATISFIED | Truth 4 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| — | — | None | — | No TODO/FIXME/XXX/placeholder/stub in phase-owned source files at HEAD |

### Human Verification Required

### 1. Real attendee delivery

**Test:** Trigger a real post-call send (or staging Resend/SMS run) and confirm the attendee receives exactly one Build Plan email with the PDF attached plus at most one link text
**Expected:** One email with a readable PDF (diagram, patterns, marked confirmed alternative, confirmations, checklist outcome, draft-not-commitment footer); one SMS with the working /meeting/\<token\>/plan.pdf link only when plan consent exists
**Why human:** All sends are mocked in tests by phase rule; real delivery, attachment rendering on devices, and provider idempotency cannot be verified in code

### 2. PDF route in a browser

**Test:** Open /meeting/\<valid-token\>/plan.pdf on desktop and a phone, and try a malformed token
**Expected:** Valid token downloads/displays the same PDF the email carries with noindex/no-store; malformed or unknown token shows 404 with no bytes
**Why human:** Visual layout, inline disposition behaviour, and mobile readability need a browser check

### 3. STOP and quiet hours on a live number

**Test:** Text STOP to the live number and confirm no further plan texts; send during Sydney quiet hours (20:00-08:00) and confirm hold
**Expected:** STOP blocks the plan text; quiet-hours send is held and retried inside the call-anchored window
**Why human:** STOP and quiet-hours on a live number need a real provider round-trip

### Gaps Summary

No code gaps. All five roadmap success criteria hold at HEAD 6ac56ff against the Greptile-hardened delivery code, with 194/194 targeted tests green across the ten phase-24 suites. Status is `human_needed` solely because criteria 2–3 depend on real email/SMS delivery, a real PDF opened on a phone, and STOP/quiet-hours on a live number, which the phase rules forbid automating.

---
_Verified: 2026-10-12T04:30:00Z_
_Verifier: Claude (gsd-verifier)_
