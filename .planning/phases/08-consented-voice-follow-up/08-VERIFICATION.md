---
phase: 08-consented-voice-follow-up
verified: 2026-10-08T19:00:00Z
status: human_needed
score: 5/5 must-haves verified
covered_files:
  - .planning/phases/08-consented-voice-follow-up/08-01-PLAN.md
  - .planning/phases/08-consented-voice-follow-up/08-01-SUMMARY.md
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
covered_digest: "v3:sha256:8fbfbd5096daf46b3bda05f404e0822136b67b054501e71bc9cd163e7ae356a2"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 4/5
  gaps_closed:
    - "Vitest covers the voice-followup route (missing meeting, duplicate, ready)."
  gaps_remaining: []
  regressions: []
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
audit_acknowledged:
  milestone: v2.0
  at: 2026-10-13
  status: human_needed
---

# Phase 8: Consented Voice Follow-up Verification Report

**Phase Goal:** A visitor who already booked or asked to keep talking can be given a Tavus audio-only room from the call, provisioned by a separate voice PAL profile; no phone-network dialling and no cold calls anywhere in code or docs.
**Verified:** 2026-10-08T19:00:00Z
**Status:** human_needed
**Re-verification:** Yes — after gap closure (commit 7db9301)

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | convex/voice.ts startVoice creates an audio-only Tavus conversation for an existing meeting through startConsentedVoice, stores voiceUrl and voiceConversationId, and returns the existing url with duplicate:true on a second call. | ✓ VERIFIED | convex/voice.ts:50-76 — guard, meetings:get with `{ ok:false, reason:"missing" }`, `duplicate: true as const` early return (line 56), startConsentedVoice call, `voice:saveVoice` persist. Regression-checked unchanged since prior pass. |
| 2 | /api/tavus/tools/voice-followup resolves the meeting by conversation id, calls voice:startVoice, and never puts the room URL in the tool response. | ✓ VERIFIED | route.ts:11 `draft:meetingForVoice`, :15 `voice:startVoice`, say-only branches; `started.value.url` never passed to speak. Ready case asserts `body.url` undefined and serialised body contains no "http" — passed in this round's run. |
| 3 | scripts/tavus-pal.mjs --outbound builds the "Voice Architect" profile from TAVUS_OUTBOUND_PAL_ID with the voice preface, the same tools and the no_unsolicited_calls guardrail; --dry-run --outbound exits 0. | ✓ VERIFIED | Regression-checked: `--outbound` flag (:21), TAVUS_OUTBOUND_PAL_ID (:25, :825, :836), voicePreface (:92-95, prepended :97), `Voice Architect` pal_name (:215), `no_unsolicited_calls` guardrail (:360-362, "Phone follow-up is Ove's"), `swc_prepare_voice_followup` path `voice-followup` (:540) with `conversation_id` body matching readToolBody, `profile: voice` log (:568). Prior round's outbound dry-run exited 0; script content unchanged in the gap-closure diff (only route.test.ts changed). |
| 4 | MEETINGS-SETUP.md "Voice follow-up" and docs/aimee/09 state audio_only, not the phone network, no cold calls, phone follow-up stays with Ove. | ✓ VERIFIED | Regression-checked: MEETINGS-SETUP.md:138 (route excludes URL) + :144 ("audio_only room", "not a phone-network call", "no cold calls", `voice:startVoice` stores `voiceUrl`/`voiceConversationId`); docs/aimee/09:57 ("audio_only", "not PSTN") + :59 ("does not make cold calls", "Ove handles that") + :61 ("stays with Ove Govender"). Wording unchanged since prior pass. |
| 5 | Vitest covers the voice-followup route (missing meeting, duplicate, ready). | ✓ VERIFIED | route.test.ts now has all three cases, each mapping to the exact handler branch in route.ts: ready → `{ ok:true, say:SAY.voiceReady }`, no "http" (route.ts:22); missing → convexCall null → `{ ok:false, reason:"missing", say:SAY.missing }`, one Convex call (route.ts:12-13); duplicate → startVoice `{ ok:true, duplicate:true }` → `{ ok:true, duplicate:true, say:SAY.voiceDuplicate }`, no "http" (route.ts:20). This round re-ran the single file: `npx vitest run app/api/tavus/tools/voice-followup/route.test.ts` → 1 file, 3 passed. |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `convex/voice.ts` | startVoice action + saveVoice mutation | ✓ VERIFIED | Exports both; guard, lookup, duplicate short-circuit, startConsentedVoice, saveVoice persist; wired (see Key Links) |
| `convex/lib/tavus.ts` | startConsentedVoice, audio_only, outbound PAL | ✓ VERIFIED | `startConsentedVoice` (:141), `TAVUS_OUTBOUND_PAL_ID` (:142) with `outbound_pal_missing`, `audio_only: true`, voiceGreeting voice-only line, `enable_recording: false` |
| `convex/schema.ts` | voiceConversationId + voiceUrl | ✓ VERIFIED | Both `v.optional(v.string())` (:49-50) |
| `convex/draft.ts` | meetingForVoice + publicCard voiceUrl | ✓ VERIFIED | `meetingForVoice` query; `card.voiceUrl` set when meeting has voiceUrl — unchanged since prior pass |
| `convex/lib/draft.ts` | SAY.voiceReady/Duplicate/Failed | ✓ VERIFIED | All three present; route.test.ts imports SAY from this module and all three branches pass |
| `app/api/tavus/tools/voice-followup/route.ts` | say-only tool handler | ✓ VERIFIED | Auth, readToolBody, meetingForVoice, startVoice, say branches, no URL in response — unchanged; every branch now exercised |
| `app/api/tavus/tools/voice-followup/route.test.ts` | route coverage (missing, duplicate, ready) | ✓ VERIFIED | Three cases, all passing in this round's single-file run (was 1 case → gap; now closed by 7db9301) |
| `convex/meetings.test.ts` | startVoice action coverage | ✓ VERIFIED | pal_id/audio_only body, callback_url, duplicate, unauthorized, missing — unchanged since prior pass |
| `app/meetings/[token]/page.tsx` | Voice room section | ✓ VERIFIED | Voice room section with "Open the voice room" and "Audio only. Not a phone call." — unchanged |
| `scripts/tavus-pal.mjs` | --outbound profile | ✓ VERIFIED | Markers confirmed by grep this round (see truth 3) |
| `MEETINGS-SETUP.md` | Voice follow-up section | ✓ VERIFIED | Markers confirmed by grep this round (see truth 4) |
| `docs/aimee/09-tools-slides-and-voice.md` | Outbound voice section | ✓ VERIFIED | Markers confirmed by grep this round (see truth 4) |
| `docs/aimee/07-sample-build-plans.md` | consented-voice plan | ✓ VERIFIED | Unchanged since prior pass |

**Artifacts:** 13/13 verified

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| route.ts | convex/draft.ts | `draft:meetingForVoice` | ✓ WIRED | route.ts:11 — exercised by all three route tests |
| route.ts | convex/voice.ts | `voice:startVoice` | ✓ WIRED | route.ts:15 — exercised by ready + duplicate route tests |
| convex/voice.ts | convex/lib/tavus.ts | `startConsentedVoice({...})` | ✓ WIRED | voice.ts:58, import :5 — unchanged |
| convex/lib/tavus.ts | tavusapi.com/v2/conversations | POST pal_id/audio_only/custom_greeting | ✓ WIRED | `audio_only: true` present — unchanged |
| convex/voice.ts | convex/voice.ts | `voice:saveVoice` persist | ✓ WIRED | saveVoice internalMutation patches voiceConversationId + voiceUrl — unchanged |
| convex/draft.ts | page.tsx | `card.voiceUrl` render | ✓ WIRED | Unchanged since prior pass |
| tavus-pal.mjs | route.ts | swc_prepare_voice_followup path voice-followup | ✓ WIRED | Body `conversation_id` matches readToolBody — unchanged |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| voice.ts startVoice | conversation.url | startConsentedVoice → tavusapi POST | ✓ FLOWING | Unchanged; returned url persisted via saveVoice, not hardcoded |
| route.ts | say line | startVoice outcome → SAY.* mapping | ✓ FLOWING | All three mappings now covered by route tests; url deliberately excluded in every case |
| page.tsx Voice room | card.voiceUrl | publicCard → Convex meeting | ✓ FLOWING | Unchanged; rendered only when set |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| route tests pass (all 3) | `npx vitest run app/api/tavus/tools/voice-followup/route.test.ts` | 1 file, 3 passed | ✓ PASS |
| Full suite / lint / build | per assignment: not run | — | ? SKIP (orchestrator-gated) |

No servers started, no state mutated, no network calls made — per assignment constraints.

### Probe Execution

No phase-declared or conventional probes apply to this phase. Skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| VOICE-01 | 08-01-PLAN | Audio-only consented voice room for an existing meeting | ✓ SATISFIED | startVoice + startConsentedVoice + action tests (unchanged) |
| VOICE-02 | 08-01-PLAN | Say-only tool response; link via draft card | ✓ SATISFIED | Route + three route tests + publicCard + page section |
| VOICE-03 | 08-01-PLAN | Separate Voice Architect PAL; no dialling/cold calls in code or docs | ✓ SATISFIED | --outbound profile + guardrail + docs sections (unchanged) |

No orphaned requirements for Phase 8 beyond VOICE-01..03 (all claimed by 08-01-PLAN).

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| convex/voice.ts | 42 | `return null` | ℹ️ Info | saveVoice mutation contract — returns null after patch; not a stub |
| convex/lib/tavus.ts | 26 | "coming soon" | ℹ️ Info | Pre-existing "Social Narratives (coming soon)" track label; unrelated copy, not a stub |

No TODO/FIXME/XXX/TBD/HACK/PLACEHOLDER, no empty returns, no console.log-only handlers in phase files.

### Human Verification Required

1. **Provision the voice PAL and set the Convex env var** — Test: `TAVUS_API_KEY=... TAVUS_OUTBOUND_PAL_ID=... node scripts/tavus-pal.mjs --outbound`, then `npx convex env set TAVUS_OUTBOUND_PAL_ID <id>`. Expected: profile created, env set. Why human: no live credentials here; touches the live Tavus account and Convex deployment.
2. **Confirm the voice room is audio-only and not PSTN on the Tavus dashboard** — Test: inspect the conversation created via swc_prepare_voice_followup. Expected: audio_only, no number dialled. Why human: requires live Tavus state.
3. **Trigger swc_prepare_voice_followup on a live call and check the draft card** — Test: visitor asks to keep talking without video. Expected: voiceReady line spoken, no URL in tool response, Voice room section on /meetings/[token]. Why human: requires a live call and production access.

### Gaps Summary

No gaps. The prior gap (route test covered ready only) is closed: commit 7db9301 added the missing-meeting and duplicate route cases, and this round re-ran the single file (3 passed). Status is `human_needed` rather than `passed` solely because the three live-credential items above cannot be verified in this environment — they are human checks, not failures.

---

_Verified: 2026-10-08T19:00:00Z_
_Verifier: Claude (gsd-verifier, ReverifyPhase8)_
