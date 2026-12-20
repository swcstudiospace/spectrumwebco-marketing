---
phase: 09-new-pal-hardening
verified: 2026-10-08T21:00:00Z
status: human_needed
score: 7/7 must-haves verified
covered_files: [".planning/phases/05-verification/05-USER-SETUP.md", ".planning/phases/09-new-pal-hardening/09-01-PLAN.md", ".planning/phases/09-new-pal-hardening/09-01-SUMMARY.md", "MEETINGS-SETUP.md", "app/api/tavus/tools/auth.test.ts", "app/api/tavus/webhook/route.ts", "convex/draft.ts", "convex/lib/conversation.ts", "convex/lib/draft.ts", "convex/lib/tavus.ts", "convex/meetings.ts", "convex/schema.ts", "emails/MeetingRecap.tsx", "lib/meetings.ts", "lib/recap.ts", "lib/tavus-drift.ts", "scripts/tavus-pal.mjs"]
covered_digest: "v3:sha256:8260907a5e193fcf708df3202f5804b8083a8ac329711a10ad0cf9f32cd63f60"
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "Run node scripts/tavus-pal.mjs --check against the live new PAL (and --check --outbound for the voice PAL) after creating it"
    expected: "Every row ok, summary line 0 drift; any ? row means the API did not report that field, not drift"
    why_human: "No Tavus credentials exist in this environment; drift can only be proven against the live GET /v2/pals/{id} payload"
  - test: "Place a live audio-only voice follow-up call, then check Ove's inbox"
    expected: "One 'Voice follow-up recap' email arrives on the first voice transcript; no second send; the Meet transcript/recap are untouched"
    why_human: "Requires a real Tavus voice room and Resend delivery; unit tests prove routing and one-shot logic, not end-to-end delivery"
audit_acknowledged:
  milestone: v2.0
  at: 2026-10-13
  status: human_needed
---

# Phase 9: New PAL Hardening Verification Report

**Phase Goal:** A fresh Tavus PAL can be created from the script and cut over safely: voice-room conversations resolve to their meeting and produce a labelled recap, live PAL drift from the script is detectable without a dashboard, the create path explains the conferencing-username collision, every tool route proves its key check, the banned-content guard catches currency and effort phrasing, booking status reports voice readiness, and the runbook describes the cutover from pf4fee2148aa.
**Verified:** 2026-10-08T21:00:00Z
**Status:** human_needed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Shared lookup resolves conversation id Meet-first, voice-second; draft.ts and tavusEvent use it | ✓ VERIFIED | convex/lib/conversation.ts findMeetingByConversation queries by_conversation then by_voice_conversation; convex/draft.ts byConversation delegates (5 call sites); convex/meetings.ts tavusEvent uses it (line 479); convex/schema.ts has by_voice_conversation index (line 91) |
| 2 | Voice events stored as voiceTranscript/voiceRecap/voiceRecapError; one-shot Voice follow-up recap email; voiceRecapSentAt stops resend | ✓ VERIFIED | meetings.ts voice branch returns early, never touches Meet fields (lines 482-500); markVoiceRecapSent mutation (line 535); webhook routes channel to sendVoiceRecap (route.ts line 27); lib/meetings.ts deliverRecap + sendVoiceRecap; lib/recap.ts voiceRecapEmail with channel voice; MeetingRecap subject/eyebrow/VOICE_NOTE voice variants |
| 3 | --check reads live PAL, reports drift per field, never writes, exits 1 on drift; comparison in lib/tavus-drift.ts with tests | ✓ VERIFIED | checkDrift only calls api GET (pals, objectives, guardrails); prints ok/DRIFT/? per row + summary; process.exit(hasDrift?1:0); --check without creds prints usage, exits 1 (observed CHECK_EXIT:1); diffPal covers all 15 contract fields incl. objectives_id presence, fingerprint prompt; lib/tavus-drift.test.ts passes |
| 4 | Username collision message names user, existing PAL, TAVUS_CONFERENCING_USERNAME + suffix; create prints Convex env line | ✓ VERIFIED | tavus-pal.mjs lines 772-775: names username, existing PAL (prev Aimee pf4fee2148aa on replacement), suggests TAVUS_CONFERENCING_USERNAME=<name>-2; lines 833/845-846 print TAVUS_PAL_ID=/TAVUS_OUTBOUND_PAL_ID=, Next convex env set, Then --check |
| 5 | One vitest file over seven tool routes: 401 empty on missing/wrong key, both keys accepted | ✓ VERIFIED | auth.test.ts imports all 7 POST handlers (build-plan, compare-shapes, capture-beat, readback, pace, note-split, voice-followup); 4 it.each blocks assert empty-401 / not-401 with siteKey("tavus") and legacyTavusKey(); passes in allowed run |
| 6 | cleanBeat rejects currency/effort phrasing; catalogue and plain beats pass; shared BANNED import | ✓ VERIFIED | BANNED covers $, price/rate/cost/week/dollars/AUD/USD/bucks/ballpark, ISO dates, team of, NUMBER-prefixed people/weeks/hours/sprints/fortnights, N+k/m amounts, per hour/day/week/month/year; NUMBER accepts digits + spelled numbers; lib/aimee-plans.test.ts imports BANNED from @/convex/lib/draft and asserts every plan line passes |
| 7 | status.voice + bookingStatus.voice; runbooks describe new-PAL creation, not in-place update | ✓ VERIFIED | voiceReady()=Boolean(TAVUS_API_KEY&&TAVUS_OUTBOUND_PAL_ID); meetings:status returns voice (line 139); bookingStatus surfaces voice incl. db-false path; MEETINGS-SETUP.md create/--check/cutover/retire sections; 05-USER-SETUP.md steps 3-4 create/check/swap/retire; defaults spectrumweb-aimee / spectrumweb-aimee-voice confirmed in dry runs |

**Score:** 7/7 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| convex/lib/conversation.ts | findMeetingByConversation with channel | ✓ VERIFIED | Substantive (17 lines), imported by draft.ts + meetings.ts |
| convex/schema.ts | by_voice_conversation + voice fields | ✓ VERIFIED | Index line 91; voiceTranscript/voiceRecap/voiceRecapError/voiceRecapSentAt lines 79-84 |
| convex/meetings.ts | voice branch, markVoiceRecapSent, status.voice | ✓ VERIFIED | Wired to webhook via tavusEvent channel result |
| lib/tavus-drift.ts | diffPal pure comparison | ✓ VERIFIED | Consumed by script via tsImport-equivalent; unit-tested |
| scripts/tavus-pal.mjs | --check, collision message, env hint | ✓ VERIFIED | --check read-only; both dry runs exit 0; syntax ok |
| app/api/tavus/tools/auth.test.ts | 7-route auth matrix | ✓ VERIFIED | 7 handlers x 4 cases, all passing |
| convex/lib/draft.ts | wider BANNED | ✓ VERIFIED | Shared import in aimee-plans.test.ts confirmed |
| 05-USER-SETUP.md | cutover runbook | ✓ VERIFIED | Steps 3-4: fresh username, --check, Convex swap, retire pf4fee2148aa |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| webhook route.ts | meetings:tavusEvent | channel selects sendRecap/sendVoiceRecap | WIRED | route.ts line 27 ternary on out.channel |
| convex/draft.ts | conversation.ts | byConversation delegates | WIRED | 5 call sites via byConversation |
| tavus-pal.mjs | lib/tavus-drift.ts | --check builds expected, diffs live payload | WIRED | diffPal + hasDrift consumed in checkDrift |
| lib/meetings.ts bookingStatus | meetings:status | voice flag in action result | WIRED | s.voice surfaced; fallback false |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| webhook route | out.meeting + channel | meetings:tavusEvent mutation result | ✓ FLOWING | Voice transcript/recap from Tavus event payload via fillFromDraft |
| MeetingRecap email | voiceTranscript/voiceRecap | meeting record voice fields | ✓ FLOWING | voiceRecapEmail feeds transcript+analysis+channel into template |
| bookingStatus | s.voice | meetings:status action | ✓ FLOWING | voiceReady() reads live env |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Phase test subset | npx vitest run convex lib/recap.test.ts lib/tavus-drift.test.ts app/api/tavus | 14 files, 110 tests passed | ✓ PASS |
| Meet dry run | --dry-run --skip-documents (meet) | exit 0, ~4575 tokens, spectrumweb-aimee | ✓ PASS |
| Voice dry run | --dry-run --skip-documents --outbound | exit 0, conferencing username spectrumweb-aimee-voice | ✓ PASS |
| --check without creds | node scripts/tavus-pal.mjs --check | usage printed, exit 1 | ✓ PASS |
| Script syntax | node --check scripts/tavus-pal.mjs | ok | ✓ PASS |

### Probe Execution

No phase-declared probes. Step 7c: SKIPPED (no probe-*.sh declared in PLAN/SUMMARY).

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| HARD-01 | 09-01 | Voice-room continuity (index + shared lookup) | ✓ SATISFIED | Truth 1 |
| HARD-02 | 09-01 | Voice recap storage + one-shot email | ✓ SATISFIED | Truth 2 |
| HARD-03 | 09-01 | --check drift report + lib comparison | ✓ SATISFIED | Truth 3 |
| HARD-04 | 09-01 | Create-path guidance | ✓ SATISFIED | Truth 4 |
| HARD-05 | 09-01 | Tool auth matrix test | ✓ SATISFIED | Truth 5 |
| HARD-06 | 09-01 | Wider banned guard + shared regex | ✓ SATISFIED | Truth 6 |
| HARD-07 | 09-01 | Voice readiness + cutover docs | ✓ SATISFIED | Truth 7 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| scripts/tavus-pal.mjs | dry-run printer | console.log | ℹ️ Info | Expected: CLI output is the interface |
| lib/recap.ts | 56,74,85 | return null | ℹ️ Info | Expected: parse guards returning null on invalid input |
| lib/meetings.ts | 71 | return [] | ℹ️ Info | Expected: empty-slot fallback, not a stub |

No TODO/FIXME/XXX/TBD, no placeholder text, no hardcoded empty props in changed files. checkDrift contains only GET calls (all POST/PATCH/PUT/DELETE matches belong to the create/update path in main()).

### Human Verification Required

### 1. Live --check against the new PAL

**Test:** After creating the new PAL, run `TAVUS_PAL_ID=<new id> node scripts/tavus-pal.mjs --check` (and the --outbound equivalent).
**Expected:** Every row `ok`, summary 0 drift (`?` = API did not report the field, not drift).
**Why human:** No Tavus credentials in this environment.

### 2. Voice follow-up recap email on a live call

**Test:** Place a live audio-only voice follow-up call; check Ove's inbox.
**Expected:** One "Voice follow-up recap" email on the first voice transcript; no second send; Meet transcript/recap untouched.
**Why human:** Requires a real Tavus voice room and Resend delivery.

### Gaps Summary

No gaps. All seven roadmap success criteria hold in the codebase with substantive, wired artifacts; the allowed test subset (110 tests), both dry runs, and the --check usage path all pass. The two human items are live-credential steps that cannot be exercised here — they are recorded above, never FAILED.

---

_Verified: 2026-10-08T21:00:00Z_
_Verifier: Claude (gsd-verifier)_
