---
phase: aimee-44-just-ming-drop-the-repeated-si-host-phrasing
plan: aimee-44-02
subsystem: mail-calendar-copy
tags: [copy, ming, emails, calendar, word-01]
requires: []
provides:
  - ming-only host voice across confirmation, invitation and owner-notification emails
  - trimmed calendar invite description with consent gate byte-identical
  - trimmed render-emails fixture greeting matching shipped copy
affects: [plan-06 PAL re-provisioning after merge and deploy]
actuals:
  tokens: 3000
  tasks: 5
  commits: 0
tech-stack:
  added: []
  patterns: [anchor-quoted copy replacement, residual-phrase grep guard]
key-files:
  created: []
  modified: [emails/MeetingConfirmed.tsx, emails/MeetingInvite.tsx, emails/MeetingNotification.tsx, app/api/meetings/route.ts, scripts/render-emails.tsx]
key-decisions:
  - "Group B replacements only; disclaimers and consent gate untouched per D-02"
  - "No new SI host style phrase introduced in any file"
requirements-completed: [WORD-01]
coverage:
  - id: T1
    description: "Confirmation email host row and intro paragraph"
    requirement: "WORD-01"
    verification:
      - kind: grep
        ref: "grep -F 'Your intro call is hosted by {AGENT} in the embedded video room on this site.' emails/MeetingConfirmed.tsx (count 1); negated greps for 'our SI host' and 'our SI video host (powered by Tavus)' clean"
        status: pass
    human_judgment: false
  - id: T2
    description: "Invitation email call sentence and host row"
    requirement: "WORD-01"
    verification:
      - kind: grep
        ref: "grep -F 'a 30-minute call for you with {AGENT} in the interactive video room on this site.' emails/MeetingInvite.tsx (count 1); negated grep for 'our SI host' clean"
        status: pass
    human_judgment: false
  - id: T3
    description: "Owner notification joins sentence"
    requirement: "WORD-01"
    verification:
      - kind: grep
        ref: "grep -F '{AGENT} joins the video room on her own and runs the call.' emails/MeetingNotification.tsx (count 1); negated grep for 'our SI host' clean"
        status: pass
    human_judgment: false
  - id: T4
    description: "Calendar invite description"
    requirement: "WORD-01"
    verification:
      - kind: grep
        ref: "grep -F 'Hosted by ${AGENT} in the embedded video room on this site.' app/api/meetings/route.ts (count 1); negated grep for 'our SI video host' clean; git diff shows no hunk near lines 40-43"
        status: pass
    human_judgment: false
  - id: T5
    description: "Render-emails fixture greeting"
    requirement: "WORD-01"
    verification:
      - kind: grep
        ref: "grep -F \"I'm Ming. What are you hoping to build?\" scripts/render-emails.tsx (count 1); negated grep for \"I'm Ming, the SI host\" clean"
        status: pass
    human_judgment: false
duration: 10min
completed: 2026-10-14
status: complete
---

Group B mail and calendar copy now says Ming with no host restatement; disclaimers and the booking consent gate are untouched.

## Task 1: Confirmation email host row and intro paragraph

- `emails/MeetingConfirmed.tsx` line 54:
  - Before: `{ label: "Host", value: \`${AGENT}, our SI host\` }`
  - After: `{ label: "Host", value: AGENT }`
- `emails/MeetingConfirmed.tsx` line 60:
  - Before: `Your intro call is hosted by {AGENT}, our SI video host (powered by Tavus), in the embedded video room on this site.`
  - After: `Your intro call is hosted by {AGENT} in the embedded video room on this site.`
  - Rest of the paragraph unchanged. Layout, subject, buttons and ICS untouched.

## Task 2: Invitation email call sentence and host row

- `emails/MeetingInvite.tsx` line 32:
  - Before: `a 30-minute call for you with {AGENT}, our SI host, in the interactive video room on this site.`
  - After: `a 30-minute call for you with {AGENT} in the interactive video room on this site.`
- `emails/MeetingInvite.tsx` line 39:
  - Before: `${AGENT}, our SI host`
  - After: `AGENT`
  - Full line after: `{ label: "Host", value: AGENT },`. Layout, subject, buttons and ICS untouched.

## Task 3: Owner notification joins sentence

- `emails/MeetingNotification.tsx` line 58:
  - Before: `{AGENT}, our SI host, joins the video room on her own and runs the call.`
  - After: `{AGENT} joins the video room on her own and runs the call.`
  - Nothing else in the file differs.

## Task 4: Calendar invite description

- `app/api/meetings/route.ts` line 128:
  - Before: `Hosted by ${AGENT}, our SI video host, in the embedded video room on this site.`
  - After: `Hosted by ${AGENT} in the embedded video room on this site.`
  - Full line after: `description: \`Topic: ${need.label}. Hosted by ${AGENT} in the embedded video room on this site.${cardUrl ? \` Join and follow the draft notes (not a quote): ${cardUrl}\` : ""}\`,`
  - Consent gate (lines 40-43), mailMeeting call, validation and all other logic untouched; `git diff` shows no hunk near lines 40-43.

## Task 5: Render-emails fixture greeting

- `scripts/render-emails.tsx` line 83:
  - Before: `Hi Jordan, thanks for joining. I'm Ming, the SI host for Spectrum Web Co. What are you hoping to build?`
  - After: `Hi Jordan, thanks for joining. I'm Ming. What are you hoping to build?`
  - Nothing else in the file differs.

## Deviations

- None - plan executed exactly as written. All seven before-to-after replacements applied, nothing else changed.

## Decisions

- D-02 honored: no disclaimer edited; the consent story stays in the booking route.
- No new "SI host" style phrase introduced in any file.

## Self-Check

- Residual-phrase guard `git grep -n -i -E "SI host|SI video host|SI Solutions Architect host|SI-hosted|SI Solutions Architect powered|SI \(Super Intelligence\) host" -- <five files>` returns no match (exit 1).
- `git diff --stat` touches only the five plan files (7 insertions, 7 deletions).
- Gates (`npm test`, lint, build, preflight) not run per contract; owned by the orchestrator.

## Verify commands for the orchestrator

- Residual-phrase guard over the five files (expect no match).
- Consent check: `git diff -- app/api/meetings/route.ts` shows no hunk near lines 40-43.
- Gates: `npm test`, `npm run lint`, `npm run build`, `npm run preflight`.
