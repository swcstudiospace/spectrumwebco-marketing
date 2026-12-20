---
phase: 08-consented-voice-follow-up
plan: 01
subsystem: meetings
tags: [tavus, convex, audio-only, voice-followup, mid-call-tool, pal-script, vitest]
provides:
  - voice:startVoice action and voice:saveVoice mutation (convex/voice.ts) storing voiceUrl and voiceConversationId on the meeting, idempotent with duplicate: true
  - startConsentedVoice in convex/lib/tavus.ts posting an audio_only conversation on TAVUS_OUTBOUND_PAL_ID with a voice-channel briefing and voiceGreeting
  - POST /api/tavus/tools/voice-followup resolving the meeting via draft:meetingForVoice and answering with a say line only (no URL)
  - publicCard voiceUrl and the "Voice room" section on /meetings/[token] ("Audio only. Not a phone call.")
  - scripts/tavus-pal.mjs --outbound profile "Aimee Kim - Spectrum Web Co Voice Architect", voicePreface, swc_prepare_voice_followup tool and no_unsolicited_calls guardrail
  - MEETINGS-SETUP.md "Voice follow-up", docs/aimee/09 "Outbound voice" and the consented-voice plan in docs/aimee/07
affects: [06-mid-call-tools-and-draft-card, 07-build-plans-decks-and-transcripts, meetings, tavus-pal]
actuals:
  tokens: 4200
  tasks: 5
  commits: 1
tech-stack:
  added: []
  patterns: [second PAL id per channel, say-only tool responses, link delivered via draft card not speech, constant-time secret guard, upsert Tavus tools by name]
key-files:
  created: [convex/voice.ts, app/api/tavus/tools/voice-followup/route.ts, app/api/tavus/tools/voice-followup/route.test.ts]
  modified: [convex/lib/tavus.ts, convex/schema.ts, convex/draft.ts, convex/lib/draft.ts, convex/meetings.test.ts, "app/meetings/[token]/page.tsx", scripts/tavus-pal.mjs, MEETINGS-SETUP.md, docs/aimee/09-tools-slides-and-voice.md, docs/aimee/07-sample-build-plans.md]
key-decisions:
  - "The voice room is a Tavus conversation with audio_only: true, never a PSTN or phone-network call; nothing dials a number"
  - "startVoice only runs for an existing meeting, i.e. someone who already booked or asked to keep talking; no cold calls anywhere in code or prompts"
  - "The room URL is never spoken or returned by the tool: the response carries only a say line and the link reaches the visitor through publicCard on the draft card"
  - "A separate PAL id (TAVUS_OUTBOUND_PAL_ID) hosts the voice profile so it cannot be mistaken for the Google Meet host; the script derives both profiles from one tool and guardrail set"
  - "startVoice is idempotent: a stored voiceUrl short-circuits with duplicate: true and no second Tavus call"
duration: 45min
completed: 2026-10-08
status: complete
commits: [c8ff18b]
---

# Phase 8: Consented Voice Follow-up Summary

**A visitor who already booked or asked to keep talking can be handed a Tavus audio-only room from the call, hosted by a separate Voice Architect PAL, with the link on their draft card and never on the phone network.**

## Performance
- **Duration:** ~45min (part of commit c8ff18b)
- **Tasks:** 5
- **Files modified:** 13

## Accomplishments
- `convex/voice.ts`: `startVoice` action guards `SITE_SERVER_SECRET`, loads the meeting via `meetings:get`, returns `{ ok: false, reason: "missing" }` for an unknown id, returns the stored url with `duplicate: true` when `voiceUrl` already exists, otherwise calls `startConsentedVoice` with the meeting brief, a webhook `callbackUrl` keyed by `siteKey("tavus")` and a `maxSeconds` clamped to 600–3600, then persists `voiceConversationId` and `voiceUrl` through the `saveVoice` internal mutation.
- `convex/lib/tavus.ts`: `startConsentedVoice` throws `outbound_pal_missing` without `TAVUS_OUTBOUND_PAL_ID`, then POSTs `https://tavusapi.com/v2/conversations` with `pal_id`, `audio_only: true`, `conversational_context: callContext({ ...visit, channel: "voice" })` ("voice-only follow-up … not a call on the phone network"), `custom_greeting: voiceGreeting(visit)`, `callback_url`, `max_call_duration`, `participant_left_timeout: 60`, `participant_absent_timeout: 600`, `enable_recording: false`; returns `{ id, url }`.
- `convex/schema.ts`: `voiceConversationId` and `voiceUrl` optional strings on `meetings`.
- `convex/draft.ts`: `meetingForVoice` query maps a Tavus conversation id to `{ id }`; `publicCard` appends `voiceUrl` after the `PUBLIC_KEYS` loop. `convex/lib/draft.ts` adds `SAY.voiceReady`, `SAY.voiceDuplicate`, `SAY.voiceFailed`.
- `app/api/tavus/tools/voice-followup/route.ts`: Tavus query-key auth, `conversation_id` from `readToolBody`, `draft:meetingForVoice` then `voice:startVoice`; action failure → `SAY.voiceFailed`, missing → `SAY.missing`, duplicate → `SAY.voiceDuplicate`, else `SAY.voiceReady`. The `url` from the action is never placed in the response.
- `app/meetings/[token]/page.tsx`: renders a "Voice room" section with "Open the voice room" and "Audio only. Not a phone call." when `card.voiceUrl` is set.
- `scripts/tavus-pal.mjs`: `--outbound` reads `TAVUS_OUTBOUND_PAL_ID`, prefixes the system prompt with `voicePreface`, names the PAL "Aimee Kim - Spectrum Web Co Voice Architect", registers `swc_prepare_voice_followup` (path `voice-followup`, body `{ conversation_id: "{tavus_conversation_id}" }`, `static_filler` "Let me look into that for you.") via `upsertTool` (lookup by name, PATCH or POST), attaches the `no_unsolicited_calls` guardrail, and prints `TAVUS_OUTBOUND_PAL_ID=<id>` plus the `npx convex env set` hint.
- Docs: MEETINGS-SETUP.md "Voice follow-up" and the voice-followup bullet under mid-call tools; docs/aimee/09-tools-slides-and-voice.md "Outbound voice" (audio_only, not PSTN, no cold calls, phone call stays with Ove Govender); docs/aimee/07-sample-build-plans.md `consented-voice` plan with the same constraints.

## Task Commits
1. **Task 1–5: voice action, Tavus client, tool route, outbound profile, docs** - `c8ff18b` (shipped together with Phase 6 and the first four Phase 7 plans in "feat(meetings): add Aimee's draft card and mid-call tools")

## Files Created/Modified
- `convex/voice.ts` - `startVoice` action and `saveVoice` internal mutation
- `convex/lib/tavus.ts` - `channel: "voice"` briefing branch, `voiceGreeting`, `startConsentedVoice`
- `convex/schema.ts` - `voiceConversationId`, `voiceUrl` on meetings
- `convex/draft.ts` - `meetingForVoice`; `publicCard` exposes `voiceUrl`
- `convex/lib/draft.ts` - `SAY.voiceReady` / `voiceDuplicate` / `voiceFailed`
- `convex/meetings.test.ts` - `startVoice` test: `pal_id`/`audio_only: true` body, `callback_url`, duplicate short-circuit, unauthorized, missing
- `app/api/tavus/tools/voice-followup/route.ts` - the tool route
- `app/api/tavus/tools/voice-followup/route.test.ts` - response is `{ ok: true, say }` with no URL and no "http"
- `app/meetings/[token]/page.tsx` - Voice room section on the draft card
- `scripts/tavus-pal.mjs` - `--outbound`, `voicePreface`, Voice Architect `pal_name`, `swc_prepare_voice_followup`, `no_unsolicited_calls`
- `MEETINGS-SETUP.md` - "Voice follow-up" section
- `docs/aimee/09-tools-slides-and-voice.md` - "Outbound voice" section
- `docs/aimee/07-sample-build-plans.md` - `consented-voice` plan

## Decisions & Deviations
- Audio-only Tavus room, not PSTN: every voice path sets `audio_only: true` and the prompts, guardrail and docs say it is not a call on the phone network.
- Only for someone who already asked: `startVoice` requires an existing meeting id and the system prompt allows `swc_prepare_voice_followup` only after the visitor asks to keep talking without video; `no_unsolicited_calls` forbids offering to dial, text or call anyone who did not ask.
- The URL is never spoken or returned by the tool; it is stored on the meeting and surfaced only by `publicCard` on `/meetings/[token]`.
- A separate PAL id (`TAVUS_OUTBOUND_PAL_ID`) hosts the voice profile so it cannot be mistaken for the Meet host; the same script builds both profiles from one tool list and guardrail set.
- Coverage note: `app/api/tavus/tools/voice-followup/route.test.ts` exercises the ready outcome and asserts no URL leaks; the missing-meeting and duplicate outcomes are exercised at the action level in `convex/meetings.test.ts` (`{ ok: false, reason: "missing" }` and `duplicate: true`) rather than through the route handler.

## Verification (as recorded by the orchestrator)
- `node scripts/tavus-pal.mjs --dry-run --skip-documents --outbound` exited 0, printed `profile: voice`, `pal_name: Aimee Kim - Spectrum Web Co Voice Architect`, listed eight `swc_*` tools and reported a system prompt of about 4,638 tokens.
- `npm test`: 178 tests green, including `convex/meetings.test.ts` startVoice and `app/api/tavus/tools/voice-followup/route.test.ts`.

## Next Phase Readiness
- Live provisioning of the voice PAL (`TAVUS_API_KEY=... SITE_SERVER_SECRET=... node scripts/tavus-pal.mjs --outbound`) and `npx convex env set TAVUS_OUTBOUND_PAL_ID <id>` in the Convex deployment are human steps; until then `startConsentedVoice` throws `outbound_pal_missing` and the tool answers with `SAY.voiceFailed`.
- No further phases depend on this one; the Meet host (Phases 3–6) runs unchanged without the outbound id.
