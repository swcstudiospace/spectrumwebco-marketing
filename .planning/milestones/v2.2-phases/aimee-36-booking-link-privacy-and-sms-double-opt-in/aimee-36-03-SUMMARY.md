---
phase: aimee-36-booking-link-privacy-and-sms-double-opt-in
plan: aimee-36-03
subsystem: sms-docs
tags: [sms, double-opt-in, docs, ming, knowledge-base, operator-setup]
requires: []
provides:
  - MEETINGS-SETUP.md consent and setup sections describing shipped double opt-in
  - docs/ming consent copy with byte-exact D-14 hint and D-06/A1 confirmation quotes
affects: [aimee-36-02 code sources quoted by these docs, phase-38 recrawl of docs/ming, phase-39 SMS-01 to SMS-03 operator setup]
actuals:
  tokens: 9000
  tasks: 2
  commits: 0
tech-stack:
  added: []
  patterns: [byte-exact locked-string quotes, confirmation-then-link consent copy, sticky-STOP wording]
key-files:
  created: []
  modified: [MEETINGS-SETUP.md, docs/ming/00-ming-brief.md, docs/ming/09-tools-slides-and-voice.md, docs/ming/26-meeting-invites.md, docs/ming/27-call-visuals.md, docs/ming/README.md]
key-decisions:
  - "Docs quote the D-14 hint and both D-06/A1 confirmation variants byte for byte; behaviour around them is paraphrased, locked strings never are"
  - "STOP is documented as sticky everywhere: no later booking clears it, replacing the old opt-in-again wording"
  - "The 09 Brief-amendment express opt-in bullet now quotes the shipped booking hint instead of the retired Two-texts-at-most copy"
  - "Plan-02-owned code strings (lib/content.ts hint, lib/sms.ts variants) were not touched; docs quote the UI-SPEC-locked literals"
requirements-completed: [OPTIN-01, OPTIN-02, OPTIN-03]
coverage:
  - id: T1
    description: "MEETINGS-SETUP.md consent, setup and QA step describe shipped double opt-in"
    requirement: "OPTIN-01, OPTIN-02, OPTIN-03"
    verification:
      - kind: grep
        ref: "grep -F -c 'text this number once' MEETINGS-SETUP.md returns 1; grep -rF 'Two texts at most' and 'recordConsent' return no match"
        status: pass
    human_judgment: false
  - id: T2
    description: "Five docs/ming files carry shipped consent copy with byte-exact quotes"
    requirement: "OPTIN-01, OPTIN-02, OPTIN-03"
    verification:
      - kind: grep
        ref: "grep -F -c 'text this number once' docs/ming/09-tools-slides-and-voice.md docs/ming/26-meeting-invites.md returns 2 and 1; full D-14 literal greps 4 hits total; both confirmation variants grep exact; stale greps return no match"
        status: pass
    human_judgment: false
duration: 30min
completed: 2026-10-13
status: complete
---

# Phase 36 Plan 03: Operator and Knowledge Docs Summary

Operator and knowledge docs now describe the shipped SMS double opt-in: one link-free confirmation asking for YES, link texts only after the YES, sticky STOP, the 08:00 to 20:00 Sydney window, and the dedicated-number sender requirement.

## Tasks completed

### Task 1: MEETINGS-SETUP.md consent, setup and QA step

- Rewrote `### The plan SMS consent kind`: consent counts only after a verified YES to one link-free confirmation naming Spectrum Web Co (custom_ref `swc-optin`, `{optout}` token carried); quotes the D-14 hint and both confirmation variants byte for byte; texts wait for the 08:00 to 20:00 Sydney window; STOP or provider unsubscribe records via `sms:recordStop` and no later booking clears it or sends to it; at most one confirmation per 24 h with at most 3 unanswered in 30 days; rows with `kinds` but no `confirmedAt` read as unconfirmed. Removed the `sms:recordConsent` name and the old Two-texts-at-most hint. Kept the plan-kind mechanics tail verbatim, with `stored, confirmed plan consent`.
- Rewrote setup step 1: sender must be the dedicated number because an alphanumeric sender cannot receive YES (so nothing could ever confirm) and its opt-out expansion is a link.
- Rewrote setup step 4: the inbound webhook is required for both YES (`original_custom_ref` `swc-optin` via `sms:confirmOptin`) and STOP.
- QA script step 1 now reads "separately from the text link after replying YES to the confirmation text".

### Task 2: docs/ming consent copy with byte-exact quotes

- `00-ming-brief.md` line 34 now reads "has not confirmed by replying YES".
- `09-tools-slides-and-voice.md`: rewrote the Text messages section as double-opt-in-only with the D-14 hint and both confirmation variants quoted exactly, including the send-time condition for the plan-only variant (no pending meeting still active, e.g. a night-time "Start now" whose call ended before the morning window); sticky STOP replaces "opt in again"; dedicated-number sender requirement added. Updated the two `stored plan consent` mentions to confirmed-after-YES, and the Brief-amendment express opt-in bullet now quotes the shipped booking hint.
- `26-meeting-invites.md`: prerequisites and the booking-time invite paragraph describe confirmation-then-link with the D-14 quote, the Sydney window wait, and sticky STOP; no `sms:recordConsent` reference.
- `27-call-visuals.md`: send line requires a number confirmed by replying YES, quiet-hours bound, never after STOP.
- `README.md`: document-26 catalogue line reads "SMS links only after a YES reply".

## Verification

- `grep -F -c 'text this number once' MEETINGS-SETUP.md` returns 1.
- `grep -F -c 'text this number once' docs/ming/09-tools-slides-and-voice.md docs/ming/26-meeting-invites.md` returns 2 and 1.
- Full D-14 literal (curly apostrophe bytes `e2 80 99` verified) greps 4 hits across the three quoting files; both confirmation variants grep exact in MEETINGS-SETUP.md and 09.
- `grep -rF 'Two texts at most'` and `grep -rF 'recordConsent'` over MEETINGS-SETUP.md and docs/ming/ return no match.
- `git status` confirms only the six plan files modified by this executor (convex/* changes present are the parallel plan-01 executor's work, untouched here).

## Deviations from Plan

None - plan executed exactly as written. No auto-fixes, no auth gates, no architectural questions.

Note: `lib/content.ts:1161` still carries the old hint at the time of writing; it is owned by the parallel plan-01/02 executor and outside this plan's file list, so it was intentionally left alone.
