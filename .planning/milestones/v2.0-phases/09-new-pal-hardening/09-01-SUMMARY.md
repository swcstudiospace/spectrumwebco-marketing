---
phase: 09-new-pal-hardening
plan: 01
subsystem: tavus-provisioning
tags: [tavus, convex, voice, drift-check, tests]
provides:
  - by_voice_conversation index and findMeetingByConversation so mid-call tools and webhook events resolve audio-only rooms
  - Voice follow-up recap email (voiceTranscript, voiceRecap, voiceRecapError, voiceRecapSentAt) with markVoiceRecapSent
  - scripts/tavus-pal.mjs --check read-only drift report backed by lib/tavus-drift.ts
  - Conferencing-username collision message, separate default username for the voice profile, Convex cutover hints after a create
  - Auth matrix test across the seven tool routes
  - Wider cleanBeat BANNED regex shared with lib/aimee-plans.test.ts
  - meetings:status and bookingStatus report voice readiness
  - New-PAL cutover runbook in MEETINGS-SETUP.md and 05-USER-SETUP.md
affects: [phase 3 live run, phase 5 human gate, phase 8 voice follow-up]
actuals:
  tokens: 36000
  tasks: 5
  commits: 3
tech-stack:
  added: []
  patterns:
    - "Shared conversation lookup (Meet first, voice second) instead of index-specific queries in each caller"
    - "Pure diff module (lib/tavus-drift.ts) consumed by the CLI through tsImport so the comparison is unit-tested"
    - "Parametrised it.each auth matrix over route handlers"
key-files:
  created:
    - convex/lib/conversation.ts
    - lib/tavus-drift.ts
    - lib/tavus-drift.test.ts
    - app/api/tavus/tools/auth.test.ts
    - app/api/tavus/webhook/route.test.ts
  modified:
    - convex/schema.ts
    - convex/draft.ts
    - convex/meetings.ts
    - convex/lib/tavus.ts
    - convex/lib/draft.ts
    - app/api/tavus/webhook/route.ts
    - lib/meetings.ts
    - lib/recap.ts
    - emails/MeetingRecap.tsx
    - scripts/tavus-pal.mjs
    - lib/aimee-plans.test.ts
    - MEETINGS-SETUP.md
    - .planning/phases/05-verification/05-USER-SETUP.md
key-decisions:
  - "A fresh PAL is created from the script instead of patching pf4fee2148aa; the cutover is the TAVUS_PAL_ID swap in Convex and the old PAL is retired only after a live call"
  - "Voice events never touch the Meet transcript, recap or status; the first voice transcript sends one labelled email and a mail failure keeps the send pending for Tavus's retry"
  - "--check reports fields the API does not return as '?' rather than drift, so an API change cannot produce a false alarm"
  - "The voice profile defaults to conferencing username spectrumweb-aimee-voice so both PALs can exist side by side"
duration: 25min
completed: 2026-10-08
status: complete
---

# Phase 9: New PAL Hardening Summary

**The codebase can now create a fresh Tavus PAL, prove it matches the script, and keep the audio-only follow-up room wired to the meeting.**

## Performance
- **Duration:** about 25 minutes wall clock (five parallel units)
- **Tasks:** 5
- **Files modified:** 19 (5 created)

## Accomplishments
- `convex/lib/conversation.ts` resolves a Tavus conversation id through `tavusConversationId` first and the new `by_voice_conversation` index second; `convex/draft.ts` and `meetings:tavusEvent` both use it, so the seven mid-call tools work inside the voice room.
- Voice events are stored as `voiceTranscript`, `voiceRecap` and `voiceRecapError`; the webhook sends one "Voice follow-up recap" email (`sendVoiceRecap`, `voiceRecapEmail`, `MeetingRecapProps.channel`) and `markVoiceRecapSent` stops repeats. The Meet transcript, recap and status are untouched by voice events.
- `node scripts/tavus-pal.mjs --check [--outbound]` compares the live PAL with the script field by field (pal_name, system prompt fingerprint, greeting, disclosures, face, document tag, conferencing identity, objectives, guardrails, detached skills, presentation skill), prints one line per field and exits 1 on drift; the comparison is `lib/tavus-drift.ts` with vitest coverage. It makes no write request.
- Creating a PAL whose conferencing username is taken now explains that an existing PAL holds it and suggests `TAVUS_CONFERENCING_USERNAME=<name>-2`; the voice profile defaults to `spectrumweb-aimee-voice`; a create prints `Next: npx convex env set --prod ...` and `Then: node scripts/tavus-pal.mjs --check`.
- `app/api/tavus/tools/auth.test.ts` proves all seven routes reject a missing or wrong key with an empty 401 and accept both the current and legacy key.
- `cleanBeat` also rejects currency words, `50k`-style amounts, per-hour/day/week/month/year rates, number-prefixed months/hours/sprints/fortnights (digits or spelled numbers) and "ballpark"; every BUILD_PLANS line still passes and `lib/aimee-plans.test.ts` uses the shared regex.
- `meetings:status` returns `voice` (`voiceReady()`), surfaced by `bookingStatus`.
- MEETINGS-SETUP.md and 05-USER-SETUP.md describe the new-PAL path (fresh username, `--check`, Convex cutover, retiring pf4fee2148aa); PROJECT.md and STATE.md record the superseded in-place decision.

## Task Commits
1. **Merge origin/main (/deck)** - `91625e0`
2. **Tasks 1-4: code** - `e6f1e1c`
3. **Task 5: docs and planning** - `4d1dac8`

## Files Created/Modified
- `convex/lib/conversation.ts` - findMeetingByConversation
- `convex/schema.ts` - by_voice_conversation index, voice fields
- `convex/meetings.ts` - voice branch of tavusEvent, markVoiceRecapSent, status.voice
- `convex/draft.ts` - byConversation delegates to the shared lookup
- `convex/lib/tavus.ts` - voiceReady
- `app/api/tavus/webhook/route.ts` - channel routing to sendVoiceRecap
- `lib/meetings.ts`, `lib/recap.ts`, `emails/MeetingRecap.tsx` - voice recap email
- `scripts/tavus-pal.mjs`, `lib/tavus-drift.ts` - --check, collision message, username defaults, cutover hints
- `convex/lib/draft.ts` - wider BANNED
- Tests: `app/api/tavus/tools/auth.test.ts`, `app/api/tavus/webhook/route.test.ts`, `lib/tavus-drift.test.ts`, plus extended `convex/meetings.test.ts`, `convex/draft.test.ts`, `lib/recap.test.ts`, `convex/lib/draft.test.ts`, `lib/aimee-plans.test.ts`

## Decisions & Deviations
- The AuthMatrix unit first mocked `convexCall` as `null`, which four handlers dereference after a valid key; the orchestrator changed the mock to one benign document shape. An unused binding in `lib/tavus-drift.test.ts` was also removed by the orchestrator.
- The BannedGuard unit extended the number prefix to spelled-out numbers (one to ninety, hundred, thousand, million) beyond the digit-only contract; kept because the catalogue still passes and "two sprints" / "fifty k" are the spoken forms Aimee would hear.

## Verification
- `npm run lint` clean; `npm test` 26 files, 229 tests passed; `npx tsc --noEmit` clean; `npm run build` compiled.
- Dry runs exit 0 for both profiles; the meet profile keeps `spectrumweb-aimee`, the voice profile now shows `spectrumweb-aimee-voice`.
- `node scripts/tavus-pal.mjs --check` without credentials prints usage and exits 1; the check path contains no POST/PATCH/PUT/DELETE call.
- Not verifiable here: `--check` against a live PAL and the voice recap email on a real audio-only session (human steps in 05-USER-SETUP.md).

## Next Phase Readiness
Live steps for the milestone now follow the new-PAL runbook: create with a fresh username, `--check`, Convex `TAVUS_PAL_ID` swap, `--outbound` create, live call, retire pf4fee2148aa.
