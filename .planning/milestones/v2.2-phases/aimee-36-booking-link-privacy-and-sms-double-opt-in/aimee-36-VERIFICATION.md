---
phase: aimee-36-booking-link-privacy-and-sms-double-opt-in
verified: 2026-11-26T17:32:55Z
status: gaps_found
score: 5/5 roadmap success criteria verified in code at HEAD 7976e0c; 1 open blocking security gap (T-36-02-03, threats_open 1) and 5 liveness items unautomatable
covered_files:
  - .planning/milestones/v2.2-phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-01-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-01-SUMMARY.md
  - .planning/milestones/v2.2-phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-02-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-02-SUMMARY.md
  - .planning/milestones/v2.2-phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-03-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-03-SUMMARY.md
  - MEETINGS-SETUP.md
  - app/api/meetings/notify/route.ts
  - app/api/meetings/route.ts
  - app/api/sms/inbound/route.test.ts
  - app/api/sms/inbound/route.ts
  - app/api/tavus/tools/send-resource/route.ts
  - components/booking/BookingFlow.tsx
  - convex/lib/draft.ts
  - convex/lib/sms.ts
  - convex/meetings.ts
  - convex/schema.ts
  - convex/sms.test.ts
  - convex/sms.ts
  - docs/ming/00-ming-brief.md
  - docs/ming/09-tools-slides-and-voice.md
  - docs/ming/26-meeting-invites.md
  - docs/ming/27-call-visuals.md
  - docs/ming/README.md
  - lib/content.ts
  - lib/meetings-optin.test.ts
  - lib/meetings.ts
  - lib/sms.test.ts
  - lib/sms.ts
covered_digest: "v3:sha256:b911aefe16114eed138aec0ce4338d02d3f3eab9cfe8695a15b491cd3ab02c54"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: "5/5 roadmap criteria; 3 plan-02 must-have truths unmet at 6eaa6b3 (GAP-1, GAP-2, GAP-3)"
  previous_verified: 2026-11-04T21:57:05Z
  previous_covered_digest: "v3:sha256:da2f06a327505d23b979cfebe3e10f2882a66d2ffc60c22a101270b327b710dd"
  gaps_closed:
    - "GAP-1 (YES reference binding): closed in code by owner option A (CONTEXT D-06/D-08 amendment). smsOptinText asks for YES <four-digit code> (lib/sms.ts:79), yesCode accepts only yes-or-y plus four digits (lib/sms.ts:109), a bare YES is ignored (app/api/sms/inbound/route.ts:63), a YES without MessageSid is ignored (route.ts:67-69), requestOptin issues a per-request optinCode (convex/sms.ts:117,140), confirmOptin requires the live code, withdraws it at the 5th wrong digit, clears it on confirm and on STOP, enforces the 24h window and applies each MessageSid once (convex/sms.ts:146-190,260). Commits eaa11d4 + 856a86d, landed via a5ea4cf. Tests: convex/sms.test.ts:616,688,715,739; app/api/sms/inbound/route.test.ts:245,251. T-36-02-01 is closed on this control (SECURITY re-audit 2026-11-26); bounded-replay residual logged as AR-36-03."
    - "GAP-2 (shorten_urls/customRef): superseded in code by owner option A. sendSms posts only To, From and Body (lib/sms.ts:176), pinned by lib/sms.test.ts:97 ('sends only To, From and Body, so no shortening or reference field reaches Twilio'). Code half closed."
    - "GAP-3 (inbound timestamp window): superseded in code by owner option A. The Twilio signature carries no timestamp, so the 24h OPTIN_TTL_MS window (convex/sms.ts:182-184) plus per-MessageSid once-only apply (convex/sms.ts:162-180) replace the +-300s check. Code half closed."
    - "GAP-4 (SECURITY re-opened): partially closed. Register re-cited at HEAD 7976e0c by the 2026-11-26 re-audit (uncommitted working-tree edit, read as of this run): 16 rows (not 17), 15 closed, 1 open; audit counts corrected; T-36-02-01 closed; AR-36-03 logged. T-36-02-03 remains open (below)."
    - "GAP-5 (test name): remains closed (lib/meetings-optin.test.ts)."
  gaps_remaining:
    - "T-36-02-03 (high, blocking): sendSms link-shortening control unattested. No shorten_urls pin, custom_ref or Messaging Service send in lib/app/convex, and no dated operator check of the live Twilio account/sender setting is recorded. SECURITY.md: threats_open 1, status open as of 2026-11-26T17:32Z."
    - "5 liveness items (handset receipt, signed live reply, link-once live, quiet-hour live clock, live repeat booking) not run — see human_verification."
  regressions: []
  note: "Re-verified at committed HEAD 7976e0c3887748da84aafb3aeb11f241fa6d9fde in a clean worktree (/tmp/swc-verify-36-r3, node_modules symlinked). Test run there: 9 files, 398 passed, exit 0. Fingerprint over the 29 covered files in that worktree: v3:sha256:b911aefe.... The main working tree also carries uncommitted edits (app/api/meetings/route.ts, components/booking/BookingFlow.tsx, aimee-36-SECURITY.md); the two code edits add an emailed flag and error-log hygiene and do not touch the repeat/opt-in/SMS paths, and the SECURITY.md edit is the 2026-11-26 re-audit cited below. SECURITY.md state below is the working tree as of this run, not committed HEAD."
gaps:
  - truth: "The link-shortening control on texts to confirmed numbers is attested (SECURITY T-36-02-03 closed, threats_open 0)"
    status: failed
    reason: "T-36-02-03 remains open (high, blocking) at HEAD 7976e0c. sendSms posts only To/From/Body (lib/sms.ts:160,176) but there is no shorten_urls pin, custom_ref, or Messaging Service send, and no dated operator check of the live Twilio account/sender shortening setting is recorded. A To/From/Body-only body is not a positive shortening-off control and mock tests do not establish live account behaviour (SECURITY.md re-audit 2026-11-26). SECURITY.md: status open, threats_open 1, 16 rows / 15 closed / 1 open."
    artifacts:
      - path: "lib/sms.ts"
        issue: "sendSms posts only To/From/Body (line 160, body at 176) with no shortening pin; live-account behaviour unverified"
      - path: ".planning/milestones/v2.2-phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-SECURITY.md"
        issue: "T-36-02-03 open (high, blocking); threats_open 1; status open; sign-off unchecked"
    missing:
      - "A recorded operator check of the live Twilio account/sender shortening setting (account + sender + date), or a code-level control, then a security re-audit closing T-36-02-03 and setting threats_open 0 / status verified"
human_verification:
  - test: "Handset receipt of the confirmation text for a ticked booking to a real Australian mobile"
    expected: "Exactly one text naming Spectrum Web Co, asking for YES <four-digit code>, with no link, ending ' Reply STOP to opt out'"
    why_human: "Carrier delivery on a real handset; no live text was sent in this pass"
  - test: "Signed reply from a real phone"
    expected: "X-Twilio-Signature validates against smsInboundUrl(); a YES echoing the code confirms; the response is 200"
    why_human: "Requires live Twilio and a real phone"
  - test: "Link text after YES, once"
    expected: "One link text to the confirmed number; a second YES sends nothing"
    why_human: "Requires a live send"
  - test: "Quiet hours on a live clock"
    expected: "A YES near 19:59 Sydney delivers the link text once"
    why_human: "Requires a real clock and delivery"
  - test: "Live repeat booking"
    expected: "Pending copy with no card link; the email carries the keyed link; after YES the confirmed number gets the link text once"
    why_human: "Requires a live booking, email and SMS"
audit_acknowledged:
  milestone: v2.3
  at: 2026-12-20
  status: gaps_found
---

# Phase 36: Booking Link Privacy and SMS Double Opt-in Verification Report

**Phase Goal:** The meeting link reaches only the booker's email and a number that confirmed by reply, and no text goes to a number that has not replied YES or has said STOP (FIX-07, OPTIN-01 to OPTIN-05).
**Roadmap type:** Code (executable now; no live text sent)
**Verified:** 2026-11-26T17:32:55Z
**Status:** gaps_found
**Re-verification:** Yes. Previous record: gaps_found (5/5 roadmap criteria; GAP-1, GAP-2, GAP-3 unmet) at 6eaa6b3 (2026-11-04T21:57:05Z).

**Scope.** Committed HEAD `7976e0c3887748da84aafb3aeb11f241fa6d9fde`, verified in clean worktree `/tmp/swc-verify-36-r3` at 7976e0c. The main working tree's uncommitted edits were excluded from code/test evidence: `app/api/meetings/route.ts` and `components/booking/BookingFlow.tsx` (adds an `emailed` field to the fresh-booking reply, tightens error logging; the repeat branch, the `requestOptin` call and all SMS paths are untouched by the hunks), and `aimee-36-SECURITY.md` (the 2026-11-26 re-audit, read and cited as the SECURITY state as of this run). No live provider, paid service, SMS or email was used. Nothing was changed in the owner repository. Lint, typecheck, the full suite, Playwright and the build were not run (orchestrator wave gate owns them).

**Evidence basis.** Code claims are file:line reads in the clean worktree at 7976e0c. Tests: `npx vitest run convex/sms.test.ts convex/meetings.test.ts lib/meetings-optin.test.ts lib/sms.test.ts app/api/sms/inbound/route.test.ts app/api/meetings/route.test.ts app/api/meetings/notify/route.test.ts app/api/tavus/tools/send-resource/route.test.ts lib/meetings-attendee.test.ts` — **9 files, 398 passed, exit 0** (assignment cited 382; actual at HEAD is 398). Fingerprint: `gsd-tools query verification.fingerprint` over the 29 files in `covered_files` → `v3:sha256:b911aefe16114eed138aec0ce4338d02d3f3eab9cfe8695a15b491cd3ab02c54`.

## Goal Achievement

### Roadmap Success Criteria (ROADMAP.md phase 36, 1-5)

| # | Criterion | Status | Evidence at 7976e0c (clean worktree) |
|---|---|---|---|
| 1 | Existing booking gets no card token and no `/meeting/<cardToken>` link in the HTTP reply; the link reaches only the booker's email and, after double opt-in, its confirmed number | ✓ VERIFIED (code, test) | Repeat reply `app/api/meetings/route.ts:183` `if (result.existing) return reply({ ok: true, message: booking.states.pending })`, no cardUrl/status/when. Repeat detection `convex/meetings.ts:239` (`existing: true`), forwarded at `:548`. Card mail to the booker with the keyed URL; post-YES link text to the stored phone only (`lib/meetings.ts:592` gate). Tests in the 9-file run (app/api/meetings/route.test.ts, convex/meetings.test.ts). |
| 2 | Ticked booking with a valid AU mobile sends exactly one link-free confirmation naming Spectrum Web Co, asking YES, stored as pending (not consented) | ✓ VERIFIED (code, test) | Label/hint `lib/content.ts:1304-1307` (hint carries the D-14 wording). `smsOptinText({code})` `lib/sms.ts:79` asks `YES <code>`, names Spectrum Web Co, no link. `convex/sms.ts:117` issues `optinCode` with the pending row (`consentedAt: 0`, no `confirmedAt`); repeat requests hold (`:131`). |
| 3 | A YES from that number, verified through the signed inbound webhook, records consent for `invite` and `plan` and sends the meeting link text once | ✓ VERIFIED (code, test) | Signature first: `app/api/sms/inbound/route.ts:58` timing-safe compare against `twilioSignature` (`lib/sms.ts:193`, HMAC-SHA1 over URL + sorted params). STOP first (`:62`), YES only with `yesCode` (`:63`, `lib/sms.ts:109` exact yes-or-y + four digits); bare YES ignored; YES without `MessageSid` ignored (`:67-69`). `confirmOptin` (`convex/sms.ts:146`) applies each MessageSid once, requires the live code, withdraws at the 5th wrong digit, enforces the 24h window (`OPTIN_TTL_MS`, `convex/lib/sms.ts:18`), clears the code on confirm/STOP (`:190`, `:260`), records `invite`+`plan`, schedules one `invite-sms` per pending meeting. Tests: `convex/sms.test.ts:616,644,688,715,739,797`; `app/api/sms/inbound/route.test.ts:222,245,251`. |
| 4 | A number that has not replied YES receives no meeting, plan or mid-call `sms-plan` text; Ming's mid-call request says a text needs a confirmed number | ✓ VERIFIED (code, test) | `smsAllowed` (`convex/lib/sms.ts`) requires non-stopped + numeric `confirmedAt` + kind. Gates: sweep `convex/meetings.ts:939`, plan `lib/meetings.ts:316`, invite `lib/meetings.ts:592`, in-call `app/api/tavus/tools/send-resource/route.ts:181`. Ming line `convex/lib/draft.ts:154` is the D-13 string. Legacy kinds-without-confirmedAt refused (tested). |
| 5 | STOP or provider unsubscribe, before or after confirmation, records opt-out; no further text; a later ticked booking neither clears STOP nor requests confirmation | ✓ VERIFIED (code, test) | `recordStop` (`convex/sms.ts:260`) sets `stopped: true`, clears `optinCode`, never clears STOP. `requestOptin` returns `stopped` before any write; `confirmOptin`/`markOptinSent`/`releaseOptin` early-return on stopped. Provider `blocked` (code 21610, `lib/sms.ts`) records STOP on every send path. Tests in the 9-file run. |

**Score:** 5/5 roadmap criteria verified in code as worded (0 behavior-unverified).

### Plan must-haves (aimee-36-02-PLAN.md) — at 7976e0c, under the CONTEXT option-A amendment

The plan's literal truths 6, 8 and 13 (original_custom_ref `swc-optin`; `shorten_urls` + `custom_ref`; ±300s timestamp window) were superseded by the owner decision of 2026-11-04 (CONTEXT amendment, D-06/D-08; commits `eaa11d4` + `856a86d` via `a5ea4cf`). They are recorded as **superseded**, not failed; their option-A equivalents below are verified. All other plan truths verified in the previous record remain verified (same code paths, re-run and green at 7976e0c).

| Must-have | Status | Evidence |
|---|---|---|
| A signed inbound YES carrying `original_custom_ref` `swc-optin` confirms | SUPERSEDED (owner option A) → equivalent VERIFIED | Option-A equivalent: a signed YES echoing the four-digit code confirms; a bare YES, wrong-code YES or missing-MessageSid YES does not. `lib/sms.ts:109`; `app/api/sms/inbound/route.ts:63,67-69`; `convex/sms.ts:146-190`. Tests `convex/sms.test.ts:616,715`, `app/api/sms/inbound/route.test.ts:245,251`. T-36-02-01 closed (see SECURITY below). |
| `sendSms` posts `shorten_urls: false` + `customRef` | SUPERSEDED (owner option A) → code half VERIFIED; attestation OPEN | Option-A equivalent: `sendSms` posts only `To`/`From`/`Body` (`lib/sms.ts:160,176`), pinned by `lib/sms.test.ts:97`. No shortening pin exists for the Twilio path, and the live-account setting is unattested — SECURITY T-36-02-03 remains open (the sole code-adjacent gap in this report). |
| Timestamp window ±300s/301s deterministic | SUPERSEDED (owner option A) → equivalent VERIFIED | Twilio's signature carries no timestamp; replaced by the 24h `OPTIN_TTL_MS` window (`convex/sms.ts:182-184`) + once-per-MessageSid apply with rewound memory of the last 20 (`convex/sms.ts:162-164`, `convex/lib/sms.ts:26`). Replay residual documented as AR-36-03. |
| Every other plan 01/02/03 truth (checkbox copy, exact-one link-free confirmation, pending store, repeat privacy, invite-once, legacy gates, in-call order, empty 503 on Convex failure, number-free logs, `isYesMessage`/`reply stop`, D-13/D-14, plan-03 docs) | ✓ VERIFIED (code and test) | `convex/sms.test.ts`; `lib/sms.test.ts:97,229`; `lib/meetings-optin.test.ts`; `app/api/sms/inbound/route.test.ts`; `app/api/meetings/route.test.ts`; `convex/meetings.test.ts`; `lib/meetings-attendee.test.ts`; `app/api/tavus/tools/send-resource/route.test.ts`. All in the 9-file / 398-test green run. |

### SECURITY state as of this run (2026-11-26T17:32Z) — uncommitted re-audit

The concurrent auditor (Secure36) landed an uncommitted re-audit of `aimee-36-SECURITY.md` during this run. Read at 17:31Z, the register states:

- `status: open`, `threats_open: 1` (was 2).
- Table: 16 rows (corrected from 17), **15 closed, 1 open**. Audit trail: 2026-10-13 16/16/0, 2026-11-04 16/14/2, **2026-11-26 16/15/1** (re-audit at 7976e0c).
- **T-36-02-01 (YES attribution, high): CLOSED** on owner option-A code (`smsOptinText`/`yesCode`, inbound signature + bare-YES + missing-Sid ignores, per-request `optinCode`, `confirmOptin` once-per-Sid + 5th-wrong-digit withdrawal + 24h window + code-clearing on confirm/STOP). Bounded-replay residual logged as **AR-36-03** (accepted owner option-A trade-off; closes nothing beyond documenting the residual).
- **T-36-02-03 (link shortening, high): OPEN (blocking)** — no `shorten_urls` pin, `custom_ref` or Messaging Service send anywhere in `lib`/`app`/`convex`, and no dated operator check of the live Twilio account/sender setting on record. "A To/From/Body-only body is not a positive shortening-off control and mock tests do not establish live account behaviour."
- Sign-off: "threats_open: 0 not confirmed at 7976e0c: 1 threat is open (T-36-02-03, high, blocking)"; "status: verified not set".

This is the honest basis for `gaps_found`: all code-gap rows (GAP-1/2/3) are closed in code, T-36-02-01 is closed by the re-audit, but the register still carries an open blocking threat, so the phase cannot be `passed`.

### Required Artifacts (checked at 7976e0c, clean worktree)

| Artifact | Status | Details |
|---|---|---|
| `convex/schema.ts` | ✓ | `smsConsents` with `optinCode`, `inboundSids`, `optinFailures`, `optinDueAt`, `confirmedAt`, `stopped` (option-A fields present) |
| `convex/lib/sms.ts` | ✓ | `normalizeAuMobile`, `sydneyHour`, `nextSmsWindow`, `smsAllowed` (fail-closed on missing `confirmedAt`), `OPTIN_TTL_MS = 24h`, `OPTIN_SID_MEMORY = 20`, `OPTIN_MAX_FAILURES = 5` |
| `convex/sms.ts` | ✓ | `optinCodeFor`, `requestOptin` (pending, per-request code), `confirmOptin` (signed, coded, 24h, once-per-Sid), `markOptinSent`, `releaseOptin`, `recordStop` (clears code, sticky) |
| `convex/meetings.ts` | ✓ | Repeat `existing: true` (`:239`), forwarded (`:548`), sweep gate (`:939`) |
| `lib/sms.ts` | ✓ | `smsOptinText({code})` (`:79`), `yesCode` (`:109`), STOP words, `sendSms` To/From/Body only (`:160,176`), `twilioSignature` HMAC-SHA1 (`:193`) |
| `lib/meetings.ts` | ✓ | Gate-then-send plan/invite/optin paths (`:316`, `:592`, optin via `optinCodeFor` + `smsOptinText`) |
| `lib/content.ts` | ✓ | Checkbox label + D-14 hint (`:1304-1307`) |
| `convex/lib/draft.ts` | ✓ | `SAY.smsConsent` = D-13 (`:154`) |
| `app/api/meetings/route.ts` | ✓ | Repeat pending reply (`:183`), `requestOptin` best-effort with meetingId only |
| `app/api/meetings/notify/route.ts` | ✓ | Dispatches `optin-sms` / `invite-sms`; unknown kinds 400 (tested) |
| `app/api/sms/inbound/route.ts` | ✓ | Signature (`:58`), STOP-first (`:62`), coded YES (`:63`), missing-Sid ignore (`:67-69`), empty 503 on deadline/Convex failure, number-free logs |
| `app/api/tavus/tools/send-resource/route.ts` | ✓ | Stopped + `smsAllowed` gates (`:177-181`), blocked→STOP |
| `components/booking/BookingFlow.tsx` | ✓ | Pending title, no card branch; checkbox with accessible name |
| `convex/sms.test.ts` | ✓ | Extended set at 7976e0c (added to covered_files) |
| `lib/sms.test.ts` | ✓ | To/From/Body pin (`:97`) (added to covered_files) |
| `app/api/sms/inbound/route.test.ts` | ✓ | Bare-YES / missing-Sid ignores (`:245,251`) (added to covered_files) |
| SECURITY register | ⚠️ OPEN | `threats_open: 1`, T-36-02-03 open — see gap |

### Key Link Verification

| From | To | Via | Status |
|---|---|---|---|
| repeat booking | HTTP reply without card | `result.existing` `route.ts:183` + `convex/meetings.ts:239,548` | WIRED |
| booking route | `requestOptin` | meetingId-only mutation | WIRED |
| inbound YES | `confirmOptin` | signed webhook → `yesCode` → phone + code + MessageSid | WIRED |
| `confirmedAt` | every link-text gate | `smsAllowed` on sweep/plan/invite/in-call | WIRED |
| `blocked` (21610) | STOP recorded | every send path records STOP on blocked | WIRED |

### Data-Flow Trace

`optinCode` is generated per request (`convex/sms.ts` `newOptinCode`), embedded in the only confirmation text (`lib/sms.ts:79` via `optinCodeFor` read at send time), echoed by the handset, parsed by `yesCode`, and matched in `confirmOptin`. The chain is real end-to-end (no static literal terminates it; wrong-code and replay cases are test-pinned). No hollow props or disconnected renders were found on these paths.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| SMS/booking test files green at HEAD | `npx vitest run` (9 files, clean worktree at 7976e0c) | 9 files, 398 passed, exit 0 | ✓ PASS |
| Bare/wrong-code YES ignored | Covered by `convex/sms.test.ts:616`, `route.test.ts:245` in the same run | Pass | ✓ PASS |
| No full suite / lint / build | Not run — orchestrator wave gate owns them (per instruction) | Skipped honestly | — |

### Requirements Coverage

| Requirement | Description | Status | Evidence |
|---|---|---|---|
| FIX-07 | Repeat booking gets no card token/link; link only to booker's email + confirmed number | ✓ SATISFIED (code) | Route `:183`; convex `:239,548`; 9-file run |
| OPTIN-01 | Checkbox copy: one YES-asking text, nothing until then | ✓ SATISFIED (code) | `lib/content.ts:1304-1307` |
| OPTIN-02 | Exactly one link-free confirmation naming Spectrum Web Co, pending not consented | ✓ SATISFIED (code) | `lib/sms.ts:79`; `convex/sms.ts:117` |
| OPTIN-03 | Signed YES → `invite`+`plan` consent, link text once | ✓ SATISFIED (code) | Inbound `:58,63,67-69`; `confirmOptin` |
| OPTIN-04 | No YES → no meeting/plan/`sms-plan` text; Ming says a text needs a confirmed number | ✓ SATISFIED (code) | `smsAllowed` gates; `draft.ts:154` |
| OPTIN-05 | STOP/unsubscribe → opt-out, no further text, no re-request | ✓ SATISFIED (code) | `recordStop`; sticky STOP; blocked→STOP |

### Anti-Patterns Found

No TODO/FIXME/placeholder/empty-stub patterns on the covered SMS/booking paths in the clean worktree. Two pre-existing notes carried forward (info, non-blocking): the quiet-hour return in `lib/meetings.ts` is silent on a clock-edge YES (R-1, live-clock item), and the repeat-booking existence signal (AR-36-02) remains a documented residual. The covered_digest in the previous record (`da2f06a3...`) is stale pre-option-A; the fresh digest above supersedes it, and the three sms test files the previous record omitted are now in the covered set.

### Human Verification Required

The 5 liveness items in `human_verification` above (handset receipt, signed live reply, link-once live, quiet-hour live clock, live repeat booking). Phase 39 owns the live items; none was run here and none is passed by this record.

### Gaps Summary

One blocking gap: **T-36-02-03** — the link-shortening control on texts to confirmed numbers is unattested. The code sends only `To`/`From`/`Body`, but there is no positive shortening-off pin and no dated operator check of the live Twilio account/sender. Closure path: record the operator check (account + sender + date) or add a code-level control, then have the security auditor re-audit to `threats_open: 0` / `status: verified`. Everything else in the phase goal — link privacy on repeats, coded double opt-in with once-only signed YES attribution inside a 24h window, fail-closed gates, sticky STOP — is verified in code and green tests at HEAD `7976e0c`.

_Verified: 2026-11-26T17:32:55Z (committed HEAD 7976e0c, clean worktree /tmp/swc-verify-36-r3)_
_Verifier: gsd-verifier (Verify36Retry)_
