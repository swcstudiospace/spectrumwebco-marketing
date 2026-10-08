---
phase: 06-mid-call-tools-and-draft-card
plan: 01
subsystem: meetings
tags: [nextjs-route-handlers, convex, tavus-tools, draft-card, vitest]
provides:
  - Seven POST routes under app/api/tavus/tools/* (build-plan, compare-shapes, capture-beat, readback, pace, note-split, voice-followup) gated by the Tavus query key, six of them answering with a `say` line on every outcome
  - lib/tavus-tool-body.ts shared helper (readToolBody, authorised, speak, loadTool, toolSecret)
  - convex/draft.ts (captureBeat, readCard, chooseShape, noteSplit, meetingForVoice, publicCard) and convex/lib/draft.ts (BANNED regex, cleanBeat, SAY lines, readbackSay, paceLine, fillFromDraft)
  - cardToken minted in convex/meetings.ts create, returned by meetings:book, linked from the confirmation email and calendar description; /meetings/[token] draft card page with 8 s refresh
  - Draft card block in the recap email and fillFromDraft merge into the recap
  - swc_lookup_build_plan plus six swc_* mid-call tools defined and upserted by name in scripts/tavus-pal.mjs
  - docs/aimee/08-speech-and-edge-cases.md, docs/aimee/09-tools-slides-and-voice.md and MEETINGS-SETUP.md sections
affects: [07-build-plans-decks-and-transcripts, 08-consented-voice-follow-up, meetings, recap, tavus-pal]
actuals:
  tokens: 40000
  tasks: 5
  commits: 2
tech-stack:
  added: []
  patterns:
    - One shared tool-body helper; each route is a thin handler that maps Convex reasons to SAY lines
    - Convex functions guarded by a constant-time SITE_SERVER_SECRET compare and looked up by the by_conversation index
    - Public read model (publicCard) whitelists PUBLIC_KEYS plus voiceUrl; token is 32 hex chars with a dedicated by_card index
    - Banned-content regex applied before anything is written to the meeting row
    - Tavus tools registered with on_call static_filler and upserted by name (GET name_or_uuid, PATCH or POST)
key-files:
  created:
    - lib/tavus-tool-body.ts
    - lib/tavus-tool-body.test.ts
    - app/api/tavus/tools/build-plan/route.ts
    - app/api/tavus/tools/build-plan/route.test.ts
    - app/api/tavus/tools/compare-shapes/route.ts
    - app/api/tavus/tools/compare-shapes/route.test.ts
    - app/api/tavus/tools/capture-beat/route.ts
    - app/api/tavus/tools/capture-beat/route.test.ts
    - app/api/tavus/tools/readback/route.ts
    - app/api/tavus/tools/readback/route.test.ts
    - app/api/tavus/tools/pace/route.ts
    - app/api/tavus/tools/pace/route.test.ts
    - app/api/tavus/tools/note-split/route.ts
    - app/api/tavus/tools/note-split/route.test.ts
    - app/api/tavus/tools/voice-followup/route.ts
    - app/api/tavus/tools/voice-followup/route.test.ts
    - convex/draft.ts
    - convex/draft.test.ts
    - convex/lib/draft.ts
    - convex/lib/draft.test.ts
    - app/meetings/[token]/page.tsx
    - components/draft/RefreshDraft.tsx
    - docs/aimee/08-speech-and-edge-cases.md
    - docs/aimee/09-tools-slides-and-voice.md
  modified:
    - convex/schema.ts
    - convex/meetings.ts
    - convex/meetings.test.ts
    - lib/meetings.ts
    - lib/recap.ts
    - lib/recap.test.ts
    - app/api/meetings/route.ts
    - app/api/meetings/notify/route.ts
    - app/robots.ts
    - emails/MeetingConfirmed.tsx
    - emails/MeetingRecap.tsx
    - scripts/tavus-pal.mjs
    - docs/aimee/README.md
    - MEETINGS-SETUP.md
key-decisions:
  - "Every draft-card tool outcome returns a `say` line from convex/lib/draft.ts SAY, so Aimee always has something to speak, including on Convex failure (loadTool maps a throw to SAY.missing)"
  - "A single BANNED regex in convex/lib/draft.ts refuses $, price, rate, cost, week, ISO dates, 'team of' and 'N people/engineers/weeks/days' before any beat or split is stored; nothing on the card carries a price, date, effort or team size"
  - "publicCard whitelists PUBLIC_KEYS plus voiceUrl and requires a 32-hex token, so the card page never sees email, phone or secrets"
  - "voice-followup returns only a say line and a duplicate flag; the room URL reaches the visitor through the card, not the tool response"
  - "cardToken is minted in convex/meetings.ts create (and back-filled on a duplicate booking) and returned by meetings:book, so the confirmation email and the calendar description can link the card"
  - "Presentation slugs moved to a static record in app/aimee/presentations/[slug]/route.ts (7eb4338) so the route cannot be used for path traversal"
duration: n/a (retrospective record of committed work)
completed: 2026-10-08
status: complete
commits: [c8ff18b, 7eb4338]
---

# Phase 6: Mid-call Tools and Draft Card Summary

**Aimee gained seven key-gated mid-call tool routes backed by a Convex draft module, and every booking now carries a token-addressed draft card that shows only what she stored, labelled a draft rather than a quote.**

## Performance
- **Duration:** retrospective; work landed in commits c8ff18b and 7eb4338 on 2026-10-08
- **Tasks:** 5
- **Files modified:** 38 (plus Phase 7 and Phase 8 files in the same commit, recorded in their own summaries)

## Accomplishments
- `lib/tavus-tool-body.ts` centralises Tavus tool-call parsing (`arguments` as JSON string or object, `conversation_id`), key checks (`siteKey("tavus")` or `legacyTavusKey()`), the JSON `speak` response and a `loadTool` wrapper that turns a Convex throw into `{ ok: false }`.
- Seven `POST` routes under `app/api/tavus/tools/`: `build-plan` returns `lookupPlan` JSON or `{ error: "unknown_plan" }` 404; `capture-beat`, `readback`, `pace`, `compare-shapes`, `note-split` and `voice-followup` return 200 JSON with a `say` line on every outcome and 401 with an empty body when the key is missing or wrong.
- `convex/lib/draft.ts` holds the beat list, `PLAN_IDS`, `PACE_CUES`, the `BANNED` regex, `cleanBeat`, the `SAY` lines, `readbackSay`, `paceLine` and `fillFromDraft`. `convex/draft.ts` exposes `captureBeat`, `readCard`, `chooseShape`, `noteSplit`, `meetingForVoice` (all guarded by `SITE_SERVER_SECRET`) and the token-only `publicCard`.
- `convex/schema.ts` adds `cardToken`, `draft`, `voiceUrl`, `voiceConversationId` and the `by_card` index. `convex/meetings.ts create` mints the token; `book` returns it; `tavusEvent` fills recap gaps from the card with `fillFromDraft`.
- `app/meetings/[token]/page.tsx` renders the stored rows, the closer shape, two positions and a voice room link ("Audio only. Not a phone call."), with the line "This is a draft, not agreed scope. Ove confirms it in writing." `components/draft/RefreshDraft.tsx` refreshes every 8 s; `app/robots.ts` disallows `/meetings/`; the page sets `robots: noindex`.
- `app/api/meetings/route.ts` and `app/api/meetings/notify/route.ts` build `cardUrl` from `cardPath(cardToken)`; `emails/MeetingConfirmed.tsx` links "Open draft notes" with a not-a-quote note; `lib/recap.ts cardFrom` feeds a "Draft card" block in `emails/MeetingRecap.tsx`.
- `scripts/tavus-pal.mjs` defines `lookupTool` (`swc_lookup_build_plan`) and `midCallTool()` for `swc_capture_beat`, `swc_readback`, `swc_compare_shapes`, `swc_pace`, `swc_note_split` and `swc_prepare_voice_followup`, all with `static_filler: "Let me look into that for you."`, delivery to `${siteUrl}/api/tavus/tools/<path>` with the query key, upserted by name and attached with `POST /v2/pals/{id}/tools`. The system prompt tells Aimee when to call each tool.
- `docs/aimee/08-speech-and-edge-cases.md` (holding lines, one question at a time, declining a price or a date, tool delay and failure, talk-over, API keys, prompt injection, multiple people, unclear audio) and `docs/aimee/09-tools-slides-and-voice.md` (one section per tool, presentations, "Skills that stay off": memory, internet_search, magic_canvas). `MEETINGS-SETUP.md` gains "Build-plan tool", "Draft card and mid-call tools" and "Voice follow-up".

## Task Commits
1. **Task 1: Tool body helper and seven tool routes** - `c8ff18b`
2. **Task 2: Convex draft module, banned-content guard and schema fields** - `c8ff18b`
3. **Task 3: Draft card page and cardToken at booking** - `c8ff18b`
4. **Task 4: Register the mid-call tools on the PAL** - `c8ff18b`
5. **Task 5: Knowledge docs 08 and 09 and MEETINGS-SETUP sections** - `c8ff18b`

Follow-up fix: `7eb4338` replaced the dynamic slug lookup in `app/aimee/presentations/[slug]/route.ts` with a static record (route content itself is Phase 7).

## Files Created/Modified
- `lib/tavus-tool-body.ts` - readToolBody, toolText, authorised, unauthorised, speak, toolSecret, loadTool
- `app/api/tavus/tools/build-plan/route.ts` - key check, `lookupPlan`, 404 `unknown_plan`
- `app/api/tavus/tools/compare-shapes/route.ts` - two shapes or store choice a/b via `draft:chooseShape`
- `app/api/tavus/tools/capture-beat/route.ts` - one beat via `draft:captureBeat`, reasons missing/empty/blocked/beat mapped to SAY
- `app/api/tavus/tools/readback/route.ts` - `draft:readCard` + `readbackSay`
- `app/api/tavus/tools/pace/route.ts` - cue validation, `draft:readCard` + `paceLine`
- `app/api/tavus/tools/note-split/route.ts` - both positions and askNext via `draft:noteSplit`
- `app/api/tavus/tools/voice-followup/route.ts` - `draft:meetingForVoice` then `voice:startVoice`; URL never returned
- `convex/draft.ts` - secret-guarded mutations/queries and `publicCard`
- `convex/lib/draft.ts` - BANNED, cleanBeat, SAY, readbackSay, paceLine, fillFromDraft, cardPath
- `convex/schema.ts` - cardToken, draft, voiceUrl, voiceConversationId, by_card index
- `convex/meetings.ts` - newToken, cardToken on create and book, fillFromDraft in tavusEvent
- `lib/meetings.ts` - Meeting type gains cardToken, voiceUrl, draft, siteUrl
- `lib/recap.ts`, `emails/MeetingRecap.tsx` - "Draft card" block in the recap email
- `app/meetings/[token]/page.tsx`, `components/draft/RefreshDraft.tsx` - draft card page
- `app/api/meetings/route.ts`, `app/api/meetings/notify/route.ts`, `emails/MeetingConfirmed.tsx` - cardUrl in the confirmation email and calendar description
- `app/robots.ts` - disallow `/meetings/`
- `scripts/tavus-pal.mjs` - lookupTool, midCallTool, meetingTools, upsertTool, tools section in the system prompt
- `docs/aimee/08-speech-and-edge-cases.md`, `docs/aimee/09-tools-slides-and-voice.md`, `docs/aimee/README.md` - knowledge documents
- `MEETINGS-SETUP.md` - operator sections for the tools, card and voice follow-up
- Tests: `lib/tavus-tool-body.test.ts`, `app/api/tavus/tools/*/route.test.ts`, `convex/draft.test.ts`, `convex/lib/draft.test.ts`, `convex/meetings.test.ts`, `lib/recap.test.ts`

## Decisions & Deviations
- Every non-build-plan outcome carries a `say` line so Aimee is never left silent; Convex failures speak `SAY.missing` or `SAY.voiceFailed`.
- The banned-content guard is one regex (`$`, price, rate, cost, week, ISO date, "team of", "N people/engineers/weeks/days") applied in `cleanBeat` before any write; `noteSplit` reports `blocked` if any of the three parts trips it.
- `publicCard` and the page both check a 32-hex token; only `PUBLIC_KEYS` plus `voiceUrl` leave Convex.
- `7eb4338`: presentation slugs come from a static record rather than a computed lookup.
- Nothing stored on the card carries a price, date, effort or team size; the page and both emails repeat that it is a draft Ove confirms in writing.
- Route test coverage is uneven and is recorded as it exists (criterion 6 asks only that every route, the lib/tavus-tool-body.ts helpers and the convex/lib/draft helpers are covered): `build-plan` covers auth, 404 and happy paths; `capture-beat` covers auth, a blocked beat and the legacy key; `compare-shapes` covers an unknown plan and the two-shape response; `note-split`, `pace`, `readback` and `voice-followup` each have a single test (store both positions, unknown cue, speak only the stored draft, no URL in the response). `lib/tavus-tool-body.test.ts` covers `readToolBody` (Tavus arguments string and junk body); the shared `authorised` is exercised through the capture-beat 401 and legacy-key tests, not directly (build-plan has its own key check). `convex/lib/draft.test.ts` covers `cleanBeat`, `readbackSay` and `paceLine`; `convex/draft.test.ts` covers merge, team-size rejection, public card without email/phone, and shape a.

## Verification
- `npm test` was run by the orchestrator on this branch and was green: 176 tests, later 178. Not re-run for this record.
- Each tool route has a `route.test.ts` next to it; helper tests in `lib/tavus-tool-body.test.ts` and `convex/lib/draft.test.ts`; `convex/meetings.test.ts` asserts `book` returns a 32-hex `cardToken`.
- No lint, build or live Tavus check is recorded for this phase specifically.

## Next Phase Readiness
- Phase 7 (plans catalogue, chapter decks, transcripts) and Phase 8 (voice action, `--outbound` profile) build on `PLAN_IDS`, `draft:meetingForVoice` and the `voice-followup` route created here.
- Live attachment of the seven tools to the PAL still needs `node scripts/tavus-pal.mjs` run with `TAVUS_API_KEY`, `TAVUS_PAL_ID` and `SITE_SERVER_SECRET` (tools are skipped with a warning when the secret is unset); this is a human step, not yet recorded as done.
