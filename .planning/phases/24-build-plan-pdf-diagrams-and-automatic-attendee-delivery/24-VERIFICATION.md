---
phase: 24-build-plan-pdf-diagrams-and-automatic-attendee-delivery
verified: 2026-10-11T22:05:00Z
status: human_needed
score: 7/7 must-haves verified
covered_files:
  - .planning/phases/24-build-plan-pdf-diagrams-and-automatic-attendee-delivery/24-01-PLAN.md
  - .planning/phases/24-build-plan-pdf-diagrams-and-automatic-attendee-delivery/24-02-PLAN.md
  - .planning/phases/24-build-plan-pdf-diagrams-and-automatic-attendee-delivery/24-01-SUMMARY.md
  - .planning/phases/24-build-plan-pdf-diagrams-and-automatic-attendee-delivery/24-02-SUMMARY.md
  - .planning/phases/24-build-plan-pdf-diagrams-and-automatic-attendee-delivery/24-REVIEW.md
  - app/api/meetings/notify/route.ts
  - app/api/meetings/route.ts
  - app/api/tavus/tools/send-resource/route.ts
  - app/api/tavus/webhook/route.ts
  - app/meeting/[token]/plan.pdf/route.ts
  - app/meeting/[token]/plan.pdf/route.test.ts
  - convex/meetings.ts
  - convex/schema.ts
  - lib/build-plan-pdf.tsx
  - lib/mailers.tsx
  - lib/meetings-attendee.test.ts
  - lib/meetings.ts
  - lib/sms.ts
covered_digest: "v3:sha256:ae701e741d482c38d2418a05b083dbc03e5654190746e592e2b02eb591adf2e7"
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "Trigger a real post-call send (or staging Resend/SMS run) and confirm the attendee receives exactly one Build Plan email with the PDF attached plus at most one link text"
    expected: "One email with a readable PDF (diagram, patterns, marked confirmed alternative, confirmations, checklist outcome, draft-not-commitment footer); one SMS with the working /meeting/<token>/plan.pdf link only when plan consent exists"
    why_human: "All sends are mocked in tests by phase rule; real delivery, attachment rendering on devices, and provider idempotency cannot be verified in code"
  - test: "Open /meeting/<valid-token>/plan.pdf on desktop and a phone, and try a malformed token"
    expected: "Valid token downloads/displays the same PDF the email carries with noindex/no-store; malformed or unknown token shows 404 with no bytes"
    why_human: "Visual layout, inline disposition behaviour, and mobile readability need a browser check"
---

# Phase 24: Build Plan PDF Diagrams and Automatic Attendee Delivery Verification Report

**Phase Goal:** After a call the attendee automatically receives, once, a designed Build Plan PDF with architecture diagram, patterns, alternatives, confirmations and the checklist outcome, by email, plus an authorised link by text where consent exists; in-call requests keep working.
**Verified:** 2026-10-11T22:05:00Z
**Status:** human_needed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
| --- | --- | --- | --- |
| 1 | lib/build-plan-pdf.tsx renders the scene model (react-pdf diagram, patterns, alternatives with confirmed marked, open questions, confirmations, checklist outcome) with brand tokens, refuses BANNED content, draft line on every page | ✓ VERIFIED | `Svg`/`Line`/`Polyline` diagram + `PLAN_PATTERNS` map + `Confirmed` marker + `sceneChecklistLine` (`of N answered`) + `fixed` `BUILD_PLAN_PDF_DRAFT_LINE` footer on both documents; `renderSceneBuildPlanPdf` returns `{ok:false}` on `buildScenePdfLines` block with zero bytes. Tests: `lib/build-plan-pdf.test.ts` green (scene render, Confirmed marker, blocked priced node/effort confirmation refusal) |
| 2 | Attendee gets exactly one Build Plan email after a qualifying meet-channel call; retries/duplicates never resend; owner recap unchanged and never blocked by attendee failure | ✓ VERIFIED | `sendAttendeePdf` (lib/meetings.ts:143) skips without email/planId/transcript-or-beat, claims `meetings:claimBuildPlanPdf` (lease + `claimedAt` return), confirms `markBuildPlanPdfSent`, releases with `sent_unconfirmed` ambiguity on marker failure (WR-01); webhook runs it after owner send without touching response; notify computes owner `{ok}` first. Sweep attendee leg (convex/meetings.ts:663-673) bounded by `MAX_RECAP_ATTEMPTS`, lease- and due-date-aware, skips sent/error-marked docs (CR-01). Tests: `lib/meetings-attendee.test.ts` + `convex/meetings.test.ts` green |
| 3 | Token PDF route serves the same scene document; malformed/unknown/blocked → 404 with privacy headers | ✓ VERIFIED | `app/meeting/[token]/plan.pdf/route.ts`: 32-hex check before any Convex call, `buildPlanForToken` returns only `{name, planId, draft, siteUrl}`, scene path with text fallback, blocked → 404, headers `application/pdf` + `inline` + `noindex` + `no-store`. Tests: route test 5 cases green (valid serves `%PDF-`, malformed skips Convex, unknown/plan-less/blocked 404) |
| 4 | Link text sends only with stored `plan` opt-in, outside quiet hours, within per-call budget, one GSM-7 segment; STOP honoured | ✓ VERIFIED | `sendPlanLinkText` gates in order: `planSmsSentAt` → fresh-snapshot `sms:plan` in-call marker (CR-02) → `auMobile` → `consentFor` kinds `plan` + `stopped` → quiet hours → `sms:` budget → token → `smsFitsBudget(text,1)` → config → shared `${id}:plan-pdf` invite-claim key. Booking grants `["invite","plan"]` only on explicit opt-in (app/api/meetings/route.ts:50). Tests: `lib/sms.test.ts`, `convex/sms.test.ts`, attendee SMS gates all green |
| 5 | send-resource plan-pdf kind uses the same renderer with no route change | ✓ VERIFIED | `mailBuildPlanPdf` builds `buildPlanScene(planId, draft)` internally and renders the scene path with `checklistProgress(draft)`; signature/idempotency/subject/filename/false-on-blocked unchanged; null scene falls back to guarded text layout. `sms-plan` joins `SMS_KINDS` as `{key:"sms:plan", smsKind:"plan"}` sharing the plan-claim key with the automatic path. Tests: `send-resource/route.test.ts` (31+) green |
| 6 | All 24-REVIEW.md fixes (CR-01, CR-02, WR-01–WR-04) are in the merged code | ✓ VERIFIED | CR-01: `buildPlanPdfAttempts`/`buildPlanPdfDueAt` schema fields + sweep attendee leg present. CR-02: automatic path skips on fresh `resourcesSent sms:plan`; in-call `sms-plan` claims shared `${meeting.id}:plan-pdf` key. WR-01: marker-failure releases with `sent_unconfirmed` error arg, returns `true`, still attempts link text. WR-03: `claimBuildPlanPdf` returns `claimedAt`, failure paths release exactly it. WR-04: `sendPlanLinkText` re-reads via `getMeeting`. IN-01–IN-03 left as flagged per summary |
| 7 | npm test, lint pass; no live email/SMS/Tavus call | ✓ VERIFIED | Targeted runs: 44/44 (attendee, plan.pdf route, pdf, sms) + 108/108 (send-resource, convex meetings/sms, meetings route). Full-suite claim 773–784 in summary (not re-run per assignment). `npm run lint`: 0 errors, 4 pre-existing `_generated` warnings. Greps confirm no live sends; all sends mocked in tests |

**Score:** 7/7 truths verified (0 present-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | --------- | ------ | ------- |
| `lib/build-plan-pdf.tsx` | Scene-driven PDF document + guarded render | ✓ VERIFIED | Substantive (~350 lines), wired (mailers + plan.pdf route), data flows from `buildPlanScene` + draft card |
| `convex/meetings.ts` | buildPlanPdf claim/confirm/release + sweep leg + buildPlanForToken + markPlanSmsSent | ✓ VERIFIED | All mutations present with secret guard; sweep leg verified by reading lines 660-673 |
| `convex/schema.ts` | buildPlanPdf*/planSmsSentAt/attempts/dueAt fields | ✓ VERIFIED | Optional additive fields, no renames |
| `lib/meetings.ts` | sendAttendeePdf + sendPlanLinkText | ✓ VERIFIED | Wired from webhook + notify; never throws; owner-isolated |
| `lib/meetings-attendee.test.ts` | Once-only, isolation, skip, SMS gate tests | ✓ VERIFIED | Green; covers duplicate-claim, quiet/budget/consent skips, shared claim |
| `app/meeting/[token]/plan.pdf/route.ts` | Token PDF route | ✓ VERIFIED | Green tests; strict validation + privacy headers |
| `lib/sms.ts` | smsPlanPdfText one-segment copy | ✓ VERIFIED | `Your Spectrum Web Co build plan is ready: <url> Reply STOP to end.`, GSM-7 + budget tested |
| `app/api/tavus/tools/send-resource/route.ts` | sms-plan kind | ✓ VERIFIED | Gated identically; shared claim key; no new SAY lines |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | --- | --- | ------ | ------- |
| lib/mailers.tsx | lib/ming-build-plan-scene.ts | mailBuildPlanPdf builds scene internally | ✓ WIRED | `buildPlanScene(visitor.planId, visitor.draft ?? undefined)` at mailers.tsx:147 |
| lib/meetings.ts | convex/meetings.ts | claim/confirm/release + markPlanSmsSent | ✓ WIRED | `meetings:claimBuildPlanPdf`, `markBuildPlanPdfSent`, `releaseBuildPlanPdf` with exact `claimedAt`; invite-claim key for SMS |
| app/api/tavus/webhook/route.ts | lib/meetings.ts | Attendee send after owner recap, meet-channel only | ✓ WIRED | Line 31; response untouched |
| app/api/meetings/notify/route.ts | lib/meetings.ts | Recap branch runs sendAttendeePdf, returns owner ok | ✓ WIRED | Lines 21-23 |
| app/meeting/[token]/plan.pdf/route.ts | convex/meetings.ts | Public-safe buildPlanForToken only | ✓ WIRED | No secret; four fields only |
| app/api/meetings/route.ts | convex/sms.ts | Booking grants [invite, plan] | ✓ WIRED | Line 50; Phase 25 owns checkbox copy |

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
| Attendee + route + pdf + sms tests | `npm test -- lib/meetings-attendee.test.ts app/meeting/[token]/plan.pdf/route.test.ts lib/build-plan-pdf.test.ts lib/sms.test.ts` | 44 passed | ✓ PASS |
| Send-resource + convex + booking tests | `npm test -- app/api/tavus/tools/send-resource/route.test.ts convex/meetings.test.ts convex/sms.test.ts app/api/meetings/route.test.ts` | 108 passed | ✓ PASS |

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
| — | — | None | — | No TODO/FIXME/XXX/placeholder/stub in the four phase-owned source files; lint 0 errors |

### Human Verification Required

### 1. Real attendee delivery

**Test:** Trigger a real post-call send (or staging Resend/SMS run) and confirm the attendee receives exactly one Build Plan email with the PDF attached plus at most one link text
**Expected:** One email with a readable PDF (diagram, patterns, marked confirmed alternative, confirmations, checklist outcome, draft-not-commitment footer); one SMS with the working /meeting/\<token\>/plan.pdf link only when plan consent exists
**Why human:** All sends are mocked in tests by phase rule; real delivery, attachment rendering on devices, and provider idempotency cannot be verified in code

### 2. PDF route in a browser

**Test:** Open /meeting/\<valid-token\>/plan.pdf on desktop and a phone, and try a malformed token
**Expected:** Valid token downloads/displays the same PDF the email carries with noindex/no-store; malformed or unknown token shows 404 with no bytes
**Why human:** Visual layout, inline disposition behaviour, and mobile readability need a browser check

### Gaps Summary

No code gaps. All five roadmap success criteria plus all six 24-REVIEW.md fixes are verified in the merged code with green targeted tests (152/152 across the eight phase-24 suites). Status is `human_needed` solely because criteria 2–3 depend on real email/SMS delivery and a visual browser check, which the phase rules forbid automating — listed above per the assignment.

---
_Verified: 2026-10-11T22:05:00Z_
_Verifier: Claude (gsd-verifier)_
