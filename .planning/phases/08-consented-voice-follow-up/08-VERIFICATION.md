---
phase: 08-consented-voice-follow-up
verified: 2026-10-08T18:35:00Z
status: gaps_found
score: 4/5 must-haves verified
covered_files:
  - MEETINGS-SETUP.md
  - app/api/tavus/tools/voice-followup/route.test.ts
  - app/api/tavus/tools/voice-followup/route.ts
  - app/meetings/[token]/page.tsx
  - convex/draft.ts
  - convex/lib/draft.ts
  - convex/lib/tavus.ts
  - convex/meetings.test.ts
  - convex/schema.ts
  - convex/voice.ts
  - docs/aimee/07-sample-build-plans.md
  - docs/aimee/09-tools-slides-and-voice.md
  - scripts/tavus-pal.mjs
covered_digest: "v1:sha256:7dbca6c6044663c7fb834e14ef7e51abd7dd114b660fb42756c4ce036c0eab10"
behavior_unverified: 0
gaps:
  - truth: "Vitest covers the voice-followup route (missing meeting, duplicate, ready)."
    status: partial
    reason: "app/api/tavus/tools/voice-followup/route.test.ts has exactly one case (ready: no URL leak). The missing and duplicate outcomes are covered only at the action level in convex/meetings.test.ts; the route's SAY.missing / SAY.voiceDuplicate branches (route.ts lines 19-20) are never exercised through the handler."
    artifacts:
      - path: "app/api/tavus/tools/voice-followup/route.test.ts"
        issue: "Single 'does not return the room URL' case; no missing-meeting or duplicate route cases"
    missing:
      - "Route test case: unknown conversation_id returns { ok: false, say: SAY.missing }"
      - "Route test case: voice:startVoice returning duplicate:true returns { ok: true, duplicate: true, say: SAY.voiceDuplicate } with no URL"
human_verification:
  - test: "Provision the voice PAL and set the Convex env var"
    expected: "TAVUS_API_KEY=... TAVUS_OUTBOUND_PAL_ID=... node scripts/tavus-pal.mjs --outbound prints TAVUS_OUTBOUND_PAL_ID=<id>; npx convex env set TAVUS_OUTBOUND_PAL_ID <id> succeeds"
    why_human: "No live credentials exist here (no TAVUS_API_KEY, no CONVEX_DEPLOY_KEY); provisioning touches the live Tavus account and Convex deployment"
  - test: "Confirm the voice room is audio-only and not PSTN on the Tavus dashboard"
    expected: "The conversation created by swc_prepare_voice_followup shows audio_only with no phone number dialled"
    why_human: "Requires live Tavus state; no Tavus MCP or API key in this environment"
  - test: "Trigger swc_prepare_voice_followup on a live call for an existing meeting and check the draft card"
    expected: "Visitor hears the voiceReady line, the tool response carries no URL, and /meetings/[token] shows the Voice room section"
    why_human: "Requires a live call, a real meeting, and production card access"
---

# Phase 8: Consented Voice Follow-up Verification Report

**Phase Goal:** A visitor who already booked or asked to keep talking can be given a Tavus audio-only room from the call, provisioned by a separate voice PAL profile; no phone-network dialling and no cold calls anywhere in code or docs.
**Verified:** 2026-10-08T18:35:00Z
**Status:** gaps_found
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | convex/voice.ts startVoice creates an audio-only Tavus conversation for an existing meeting through startConsentedVoice, stores voiceUrl and voiceConversationId, and returns the existing url with duplicate:true on a second call. | ✓ VERIFIED | convex/voice.ts:50-76 — guard, meetings:get with `{ ok:false, reason:"missing" }`, `duplicate: true as const` early return (line 56), startConsentedVoice call, `voice:saveVoice` persist. convex/meetings.test.ts startVoice case passes (pal_id/audio_only body, duplicate:true with one Tavus call, unauthorized, missing) in the allowed targeted run: 2 files, 22 tests passed. |
| 2 | /api/tavus/tools/voice-followup resolves the meeting by conversation id, calls voice:startVoice, and never puts the room URL in the tool response. | ✓ VERIFIED | route.ts:11 `draft:meetingForVoice`, :15 `voice:startVoice`, :18-21 say-only branches; `started.value.url` never passed to speak. Route test asserts `body.url` undefined and serialised body contains no "http" — passed in targeted run. |
| 3 | scripts/tavus-pal.mjs --outbound builds the "Voice Architect" profile from TAVUS_OUTBOUND_PAL_ID with the voice preface, the same tools and the no_unsolicited_calls guardrail; --dry-run --outbound exits 0. | ✓ VERIFIED | Outbound dry run (allowed env) exit 0: `profile: voice`, `pal_name: Aimee Kim - Spectrum Web Co Voice Architect`, 8 `swc_*` tools, voicePreface present, `no_unsolicited_calls` guardrail (tavus-pal.mjs:360), `swc_prepare_voice_followup` path `voice-followup` (:536-540), ~4,638 tokens. |
| 4 | MEETINGS-SETUP.md "Voice follow-up" and docs/aimee/09 state audio_only, not the phone network, no cold calls, phone follow-up stays with Ove. | ✓ VERIFIED | MEETINGS-SETUP.md:142 "## Voice follow-up" + "audio_only", "not a phone-network call", "there are no cold calls"; route bullet at :138 notes the response excludes the URL. docs/aimee/09:55 "## Outbound voice" + "It is not PSTN.", "Aimee does not make cold calls", "A real phone call stays with Ove Govender". docs/aimee/07 consented-voice plan (:75-87) repeats audio_only / not phone network / Ove Govender. |
| 5 | Vitest covers the voice-followup route (missing meeting, duplicate, ready). | ✗ FAILED (partial) | route.test.ts contains ONE case only ("does not return the room URL" — the ready outcome). Missing (`SAY.missing`) and duplicate (`SAY.voiceDuplicate`) route branches are untested at the handler level; they are covered only at the action level in convex/meetings.test.ts (`{ ok:false, reason:"missing" }`, `duplicate: true`). See Gaps Summary. |

**Score:** 4/5 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `convex/voice.ts` | startVoice action + saveVoice mutation | ✓ EXISTS + SUBSTANTIVE | Exports both; guard, lookup, duplicate short-circuit, startConsentedVoice, saveVoice persist |
| `convex/lib/tavus.ts` | startConsentedVoice, audio_only, outbound PAL | ✓ EXISTS + SUBSTANTIVE | `startConsentedVoice` (:141), `TAVUS_OUTBOUND_PAL_ID` (:142) with `outbound_pal_missing`, `audio_only: true` (:149), `voiceGreeting`, voice channel "not a call on the phone network" (:69), `enable_recording: false` (:158), callback_url |
| `convex/schema.ts` | voiceConversationId + voiceUrl | ✓ EXISTS + SUBSTANTIVE | Both `v.optional(v.string())` (:49-50) |
| `convex/draft.ts` | meetingForVoice + publicCard voiceUrl | ✓ EXISTS + SUBSTANTIVE | `meetingForVoice` query (:112); `if (meeting.voiceUrl) card.voiceUrl = meeting.voiceUrl;` (:135) |
| `convex/lib/draft.ts` | SAY.voiceReady/Duplicate/Failed | ✓ EXISTS + SUBSTANTIVE | All three present (:38-42), each states audio-only/not-a-phone-call and link-on-card |
| `app/api/tavus/tools/voice-followup/route.ts` | say-only tool handler | ✓ EXISTS + SUBSTANTIVE | Auth, readToolBody, meetingForVoice, startVoice, four say branches, no URL in response |
| `app/api/tavus/tools/voice-followup/route.test.ts` | route coverage | ⚠️ PARTIAL | Exists and passes but covers ready only — see gap |
| `convex/meetings.test.ts` | startVoice action coverage | ✓ EXISTS + SUBSTANTIVE | pal_id/audio_only body, callback_url, duplicate, unauthorized, missing (:460-476) |
| `app/meetings/[token]/page.tsx` | Voice room section | ✓ EXISTS + SUBSTANTIVE | Voice room section with "Open the voice room" and "Audio only. Not a phone call." (:92-102) |
| `scripts/tavus-pal.mjs` | --outbound profile | ✓ EXISTS + SUBSTANTIVE | `--outbound` flag, TAVUS_OUTBOUND_PAL_ID, voicePreface, Voice Architect pal_name, swc_prepare_voice_followup, no_unsolicited_calls |
| `MEETINGS-SETUP.md` | Voice follow-up section | ✓ EXISTS + SUBSTANTIVE | "## Voice follow-up" + mid-call tools bullet |
| `docs/aimee/09-tools-slides-and-voice.md` | Outbound voice section | ✓ EXISTS + SUBSTANTIVE | "## Outbound voice", audio_only, not PSTN, no cold calls |
| `docs/aimee/07-sample-build-plans.md` | consented-voice plan | ✓ EXISTS + SUBSTANTIVE | Plan with audio_only, not phone network, Ove Govender |

**Artifacts:** 12/13 verified (1 partial)

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| route.ts | convex/draft.ts | `draft:meetingForVoice` | ✓ WIRED | route.ts:11 |
| route.ts | convex/voice.ts | `voice:startVoice` | ✓ WIRED | route.ts:15 |
| convex/voice.ts | convex/lib/tavus.ts | `startConsentedVoice({...})` | ✓ WIRED | voice.ts:58, import :5 |
| convex/lib/tavus.ts | tavusapi.com/v2/conversations | POST pal_id/audio_only/custom_greeting | ✓ WIRED | :144-158, `audio_only: true` present |
| convex/voice.ts | convex/voice.ts | `voice:saveVoice` persist | ✓ WIRED | saveVoice internalMutation (:38-44) patches voiceConversationId + voiceUrl |
| convex/draft.ts | page.tsx | `card.voiceUrl` render | ✓ WIRED | draft.ts:135 → page.tsx:92-102 |
| tavus-pal.mjs | route.ts | swc_prepare_voice_followup path voice-followup | ✓ WIRED | Body `{ conversation_id: "{tavus_conversation_id}" }` matches readToolBody `conversation_id` |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| voice.ts startVoice | conversation.url | startConsentedVoice → tavusapi POST | ✓ FLOWING | Returned url persisted via saveVoice, not hardcoded |
| route.ts | say line | startVoice outcome → SAY.* mapping | ✓ FLOWING | No static URL; url deliberately excluded |
| page.tsx Voice room | card.voiceUrl | publicCard → Convex meeting | ✓ FLOWING | Rendered only when set; no hollow prop |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| voice tests pass | `npx vitest run app/api/tavus/tools/voice-followup convex/meetings.test.ts` | 2 files, 22 tests passed | ✓ PASS |
| outbound profile builds | `node scripts/tavus-pal.mjs --dry-run --skip-documents --outbound` | exit 0, profile voice, Voice Architect, 8 swc tools, ~4,638 tokens | ✓ PASS |
| Full suite / lint | orchestrator-gated (178 tests, lint clean) | cited as given, not re-run | — |

Step 7b note: no servers started, no state mutated, no network calls made — per assignment constraints.

### Probe Execution

No phase-declared or conventional probes apply to this phase. Skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| VOICE-01 | 08-01-PLAN | Audio-only consented voice room for an existing meeting | ✓ SATISFIED | startVoice + startConsentedVoice + tests |
| VOICE-02 | 08-01-PLAN | Say-only tool response; link via draft card | ✓ SATISFIED | Route + route test + publicCard + page section |
| VOICE-03 | 08-01-PLAN | Separate Voice Architect PAL; no dialling/cold calls in code or docs | ✓ SATISFIED | --outbound profile + guardrail + docs sections |

No orphaned requirements found for Phase 8 beyond VOICE-01..03 (all claimed by 08-01-PLAN).

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| — | — | None found in phase files (no TODO/FIXME/placeholder/empty-return/console.log-only patterns) | — | — |

### Human Verification Required

1. **Provision the voice PAL and set the Convex env var** — Test: `TAVUS_API_KEY=... TAVUS_OUTBOUND_PAL_ID=... node scripts/tavus-pal.mjs --outbound`, then `npx convex env set TAVUS_OUTBOUND_PAL_ID <id>`. Expected: profile created, env set. Why human: no live credentials here; touches the live Tavus account and Convex deployment.
2. **Confirm the voice room is audio-only and not PSTN on the Tavus dashboard** — Test: inspect the conversation created via swc_prepare_voice_followup. Expected: audio_only, no number dialled. Why human: requires live Tavus state.
3. **Trigger swc_prepare_voice_followup on a live call and check the draft card** — Test: visitor asks to keep talking without video. Expected: voiceReady line spoken, no URL in tool response, Voice room section on /meetings/[token]. Why human: requires a live call and production access.

### Gaps Summary

One gap, and it is a test-coverage gap — not a behaviour gap. Criterion 5 requires the **route** test to cover missing, duplicate and ready. What exists:

- `route.test.ts`: **ready only** — one case asserting `{ ok: true, say: SAY.voiceReady }`, `body.url` undefined, no "http". This part passes.
- `convex/meetings.test.ts`: **missing + duplicate at the action level** — `{ ok: false, reason: "missing" }` and `duplicate: true` with one Tavus call, plus unauthorized. This part passes.

What is missing: the two route-handler branches that map those action outcomes to speech — `!found.value → SAY.missing` and `started.value.duplicate → SAY.voiceDuplicate` (route.ts:12, :20) — are never exercised through `POST`. The SUMMARY's own "Coverage note" concedes this split, but the roadmap criterion explicitly says "the voice-followup route (missing meeting, duplicate, ready)", so it is reported honestly as a partial truth. Fix: add two route test cases (unknown conversation_id → SAY.missing; startVoice returning duplicate → SAY.voiceDuplicate with no URL). Until then, status is `gaps_found`.

All live-state criteria (PAL field on Tavus, Convex production env var, real call) are human verification items, not failures.

---

_Verified: 2026-10-08T18:35:00Z_
_Verifier: Claude (gsd-verifier, VerifyPhase8)_
