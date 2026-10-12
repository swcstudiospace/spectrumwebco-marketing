---
phase: 29-milestone-audit-gap-closure
verified: 2026-10-12T07:15:00Z
status: passed
score: 8/8 must-haves verified
covered_files: [".env.example", ".planning/phases/29-milestone-audit-gap-closure/29-01-PLAN.md", ".planning/phases/29-milestone-audit-gap-closure/29-01-SUMMARY.md", ".planning/phases/29-milestone-audit-gap-closure/29-02-PLAN.md", ".planning/phases/29-milestone-audit-gap-closure/29-02-SUMMARY.md", ".planning/phases/29-milestone-audit-gap-closure/29-03-PLAN.md", ".planning/phases/29-milestone-audit-gap-closure/29-03-SUMMARY.md", ".planning/phases/29-milestone-audit-gap-closure/29-04-PLAN.md", ".planning/phases/29-milestone-audit-gap-closure/29-04-SUMMARY.md", ".planning/phases/29-milestone-audit-gap-closure/29-05-PLAN.md", ".planning/phases/29-milestone-audit-gap-closure/29-05-SUMMARY.md", ".planning/phases/29-milestone-audit-gap-closure/29-06-PLAN.md", ".planning/phases/29-milestone-audit-gap-closure/29-06-SUMMARY.md", ".planning/phases/29-milestone-audit-gap-closure/29-07-PLAN.md", ".planning/phases/29-milestone-audit-gap-closure/29-07-SUMMARY.md", ".planning/phases/29-milestone-audit-gap-closure/29-08-PLAN.md", ".planning/phases/29-milestone-audit-gap-closure/29-08-SUMMARY.md", "CONVEX-SETUP.md", "MEETINGS-SETUP.md", "README.md", "app/api/meetings/route.ts", "app/api/sms/inbound/route.ts", "app/api/tavus/tools/send-resource/route.ts", "app/meeting/[token]/plan.pdf/route.ts", "app/ming/presentations/[slug]/route.ts", "components/draft/CallAgenda.tsx", "components/draft/MingRoom.tsx", "content/blog/introducing-spectrum-web-co.md", "convex/draft.ts", "convex/meetings.ts", "convex/schema.ts", "docs/ming/09-tools-slides-and-voice.md", "docs/ming/26-meeting-invites.md", "docs/ming/27-call-visuals.md", "docs/ming/28-question-checklist.md", "docs/ming/31-build-plan-and-checklist.md", "docs/ming/README.md", "emails/MeetingRecap.tsx", "lib/build-plan-pdf.tsx", "lib/call-agenda.ts", "lib/call-scene.ts", "lib/content.ts", "lib/discovery-checklist.ts", "lib/meetings.ts", "lib/ming-build-plan-scene.ts", "lib/recap.ts", "lib/sms.ts", "next.config.ts", "scripts/convex-env.mjs", "scripts/tavus-pal.mjs"]
covered_digest: "v3:sha256:8ffdec028002dbc9534cf17ab58e4900bc08584ea53caa9e2df92ebbe672380a"
behavior_unverified: 0
overrides_applied: 0
---

# Phase 29: Milestone Audit Gap Closure Verification Report

**Phase Goal:** The two milestone audits (2026-10-12) found real defects that unit tests and per-phase verification missed; they are fixed in code, content and docs so both milestones can close with only live, human-only checks open.
**Verified:** 2026-10-12T07:15:00Z
**Status:** passed
**Re-verification:** No — initial verification (review fixes in 29-REVIEW-FIX.md confirmed present in code)

## Goal Achievement

### Observable Truths

| # | Truth (roadmap success criterion) | Status | Evidence |
|---|-----------------------------------|--------|----------|
| 1 | Consent texts end with the provider `{optout}` token; budgets run on expanded text; nothing hard-codes Reply STOP; sign-in texts unchanged | ✓ VERIFIED | `lib/sms.ts:65` exports `SMS_OPTOUT_TOKEN="{optout}"`; `:81-82` invite and `:90-91` plan text end with the token, single-parameter builders; `:73-74` `expandOptOutToken` 20-char stand-in; `lib/meetings.ts:279-280` and `send-resource/route.ts:203-205` budget the expanded form; grep `Reply STOP` over lib/app/convex/components/emails/scripts non-test hits only the provider-expansion comment at `lib/sms.ts:60`; `smsText` (`lib/sms.ts:15`) untouched |
| 2 | Inbound webhook verifies provider HMAC signature, records STOP, ignores the rest | ✓ VERIFIED | `app/api/sms/inbound/route.ts`: secret-unset 401 (`:20`), bounded streaming read + 413 (`:27-51`), numeric timestamp + 5-min freshness (`:55-60`), lowercase-hex HMAC over `timestamp.rawBody` with `timingSafeEqual` (`:65-72`), `sender`-only via `auMobile` (`:88`), ack paths, hop-only log (`:93`); `isStopMessage` punctuation-tolerant (`lib/sms.ts:103-106`); route test covers BOM/non-ASCII/uppercase-hex/multi-chunk-413 (per 29-REVIEW-FIX.md, commits `39393b6`, `68f834e`) |
| 3 | Plan text requires this booking's opt-in; invite says booked; hint states hours; sms-card/sms-deck gone; budgets ≤ 5,000 | ✓ VERIFIED | `convex/schema.ts:59` `smsOptIn` optional boolean; route forwards explicit boolean (`app/api/meetings/route.ts:140,186`); stored incl. latest-wins repeat patch (`convex/meetings.ts:248-252`); required in `lib/meetings.ts:252`, sweep leg (`convex/meetings.ts:786`), notify via `sendPlanLinkText` (`notify/route.ts:39-46`), in-call via `meetings:get` (`send-resource/route.ts:180-182`); invite `is booked` (`lib/sms.ts:82`); hint two-texts + 8am–8pm (`lib/content.ts:1160`); `SMS_KINDS` only `sms-plan` (`send-resource/route.ts:27-29`), enum only 5 kinds (`tavus-pal.mjs:811`), dead builders grep-clean; dry runs 4,989 / 4,979 tokens (run 2026-10-12) |
| 4 | No Meet/Calendar venue claims; decks equal catalogue; blog fixed; parity/tracing/404 hardening | ✓ VERIFIED | Venue guard scans docs/ming + blog (`lib/ming-venue.test.ts:13`, 35 tests); deck guard vs catalogue (`lib/ming-decks.test.ts`); key-parity test exists (`lib/site-key-parity.test.ts`); presentations 404s carry `KB_HEADERS` (`presentations/[slug]/route.ts:11-12`); tracing include (`next.config.ts:12`); full suite green pins all guards |
| 5 | Plan switch clears plan-bound fields; sent-but-unconfirmed never re-claimed | ✓ VERIFIED | Shared `withPlan` helper used by both `setPlan` and `chooseShape` (`convex/draft.ts:37-42`, deletes `shapeChoice` + `confirmed` on plan change); `claimBuildPlanPdf` duplicate on `sent_unconfirmed` (`convex/meetings.ts:632`); callers fall through to link text (`:741-755`) |
| 6 | Owner recap shows confirmation + shape; plan.pdf equals emailed PDF; Your pick; fallback beats; one next question; topics-noted wording | ✓ VERIFIED | `cardFrom.confirmed` (`lib/recap.ts:219`), `You confirmed` + `Chosen shape` rows (`MeetingRecap.tsx:238-239`); `CONFIRMED_MARKER="Your pick:"` (`build-plan-pdf.tsx:60`); same `cardUrl` in route (`plan.pdf/route.ts:34,43,58`) with byte-parity test; fallback `beats: card` (`MingRoom.tsx:389`); index-comparison agreement test (`lib/next-question-agreement.test.ts`); D-09 sentences verbatim (`build-plan-pdf.tsx:67-74`, total from `checklist.total`); agenda `topics noted` (`CallAgenda.tsx:34`) |
| 7 | Env names, SMS setup, publication note, superseded runbooks, docs match code | ✓ VERIFIED | Guard `lib/env-example.test.ts` (5 tests; `GOOGLE_CALENDAR_ID` absence `:85-87`); `.env.example` names-only incl. `MOBILE_MESSAGE_WEBHOOK_SECRET`, no `OPT_OUT_URL`/`SMS_INBOUND_SECRET`; SMS setup as unrun operator steps with keyless URL + sender choice (`MEETINGS-SETUP.md:231-236`); publication/recrawl/provisioning marked unrun (`:247-248`); superseded banners in `mutation-plan.md:5,123`, `05-USER-SETUP.md:9`; docs 09 (`{optout}` + signed webhook, `:65,77`) and 26 (booked + token + hours, `:21`) match code; old hint grep-clean per plan acceptance |
| 8 | npm test, tsc pass; no provider write / Tavus call / live message | ✓ VERIFIED | `npm test`: 74 files, 1021 tests, all passed (run 2026-10-12); `npx tsc --noEmit --incremental false`: exit 0; provider `fetch` in `lib/sms.ts:121` unreachable without env creds (tests stub-free of secrets); tests use fixture URLs only; PAL script ran `--dry-run` only; no live email/SMS/Tavus/network I/O in tests |

**Score:** 8/8 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/sms.ts` token + builders + `isStopMessage` | `{optout}` token, expanded budgets, punctuated STOP | ✓ VERIFIED | Substantive, wired by all three senders |
| `app/api/sms/inbound/route.ts` signed webhook | HMAC/freshness/bounded-read/sender-only | ✓ VERIFIED | Matches CR-01 + WR-01 fixes byte-for-byte with the review prescription |
| `convex/schema.ts` + `convex/meetings.ts` `smsOptIn` | Stored per-booking opt-in, latest-wins, sweep gate | ✓ VERIFIED | Optional field (deploy-safe), four type surfaces, gates use `!== true` |
| `convex/draft.ts` `withPlan` | Shared plan-switch rule | ✓ VERIFIED | Supersedes the wrong 29-05 "no hazard" claim (recorded in 29-REVIEW-FIX.md) |
| `lib/recap.ts` + `emails/MeetingRecap.tsx` | Confirmation + chosen shape | ✓ VERIFIED | Guard chain extended, catalogue-titled shape |
| `lib/build-plan-pdf.tsx` | `Your pick:` + D-09 sentences + total from data | ✓ VERIFIED | IN-04 fix present (counts from `checklist.total`) |
| Docs + `.env.example` + guard tests | D-13 + IN-06 + doc-side D-01/D-02/D-04 | ✓ VERIFIED | Venue guard covers blog; env guard pins names |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| Booking checkbox | `meetings.smsOptIn` | route → `meetings:book` → `create` + repeat-patch | WIRED | Explicit boolean both directions; U-2 phone-match guard present (`convex/meetings.ts:248`) |
| `smsOptIn` | all three plan-text senders | `sendPlanLinkText`, sweep leg, notify (inherited), in-call `meetings:get` | WIRED | Every path requires `=== true` |
| Inbound event | `sms:recordStop` | verified signature → sender-only → mutation | WIRED | Convex touched only after auth; idempotent |
| `setPlan`/`chooseShape` clearing | PDF without false marker | `withPlan` + scene `planId` binding | WIRED | Regression tests in `convex/draft.test.ts` + scene test |
| `plan.pdf` route | mailed PDF | same `cardUrl` both renders | WIRED | Byte-equality test |
| Deck live question | agenda next question | derived from `checklistProgress.next` | WIRED | Index-comparison test over beat combinations |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Full suite green | `npm test` | 74 files, 1021 tests passed | ✓ PASS |
| Types clean | `npx tsc --noEmit --incremental false` | exit 0, zero errors | ✓ PASS |
| Meet prompt budget | `node scripts/tavus-pal.mjs --dry-run --skip-documents` | exit 0, ~4,989 tokens | ✓ PASS |
| Voice prompt budget | `node scripts/tavus-pal.mjs --dry-run --skip-documents --outbound` | exit 0, ~4,979 tokens | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plans | Description | Status | Evidence |
|-------------|--------------|-------------|--------|----------|
| GAP-01 | 29-01, 29-08 | Provider `{optout}` token on consent texts; sign-in texts unchanged | ✓ SATISFIED | Criterion 1 evidence; both plans claim GAP-01, 29-08 supersedes 29-01 design |
| GAP-02 | 29-02, 29-08 | Signed inbound STOP webhook | ✓ SATISFIED | Criterion 2 evidence; 29-08 supersedes 29-02 URL-secret auth |
| GAP-03 | 29-01, 29-03 | Per-booking opt-in stored + required; sms-card/deck removed | ✓ SATISFIED | Criterion 3 evidence |
| GAP-04 | 29-04 | Venue claims gone; decks equal catalogue; guards | ✓ SATISFIED | Criterion 4 evidence |
| GAP-05 | 29-03, 29-05 | Plan-switch clearing; no re-claim of sent email | ✓ SATISFIED | Criterion 5 evidence |
| GAP-06 | 29-05, 29-06 | Recap/PDF parity, wording, one next question | ✓ SATISFIED | Criterion 6 evidence |
| GAP-07 | 29-07 | Env names, SMS setup docs, superseded runbooks | ✓ SATISFIED | Criterion 7 evidence |

Every GAP-01..GAP-07 is claimed in PLAN frontmatter (`requirements:`) and listed in SUMMARY `requirements-completed`. No orphaned or missing IDs.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `send-resource/route.ts` | 25 | Comment names removed kinds `sms-card`/`sms-deck` | ℹ️ Info | Historical explanation only; test at `route.test.ts:535` pins the unknown-kind path intentionally |
| — | — | `TBD`/`FIXME`/`XXX`/stub returns in phase files | None found | Review + security audit confirm no stubs |

Review findings disposition confirmed in code: CR-01, WR-01, WR-02, IN-01/02/03/04/06/07, T-29-18, U-2 fixes present; IN-05, U-1, U-4 declined with recorded rationale (29-REVIEW-FIX.md, 29-REVIEW-DISPOSITION.md). Security audit `threats_open: 0`, status verified (29-SECURITY.md).

### Prior-Phase Regression

`npm test` green (74 files / 1021 tests) exercises every prior phase's committed vitest suite, including venue, deck, mock-meeting, checklist, agenda, drift and auth-matrix tests. No prior VERIFICATION.md reported gaps that this phase reopens; the suite passing is the regression signal.

### Not Part of This Phase, Still Operator-Run (informational, NOT human_needed)

Enabling texts in production (provider credentials, sender, `MOBILE_MESSAGE_WEBHOOK_SECRET`, webhook URL registration), Tavus recrawl, PAL provisioning, web publication beyond the 6ac56ff deploy, and any live call/email/text. None is needed to prove the criteria above; all are documented as unrun operator steps in MEETINGS-SETUP.md.

### Gaps Summary

None. All 8 success criteria hold with code evidence; all 7 requirements accounted for; review and security findings closed or dispositioned; gates green.

---
_Verified: 2026-10-12T07:15:00Z_
_Verifier: Claude (gsd-verifier, Phase29Verifier)_
