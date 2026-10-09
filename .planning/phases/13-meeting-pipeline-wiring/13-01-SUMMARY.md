# Phase 13 Plan 01: Meeting Pipeline Wiring Summary

**Phase:** 13-meeting-pipeline-wiring
**Plan:** 01
**Status:** complete
**Date:** 2026-10-09

## One-liner

Memory participant tags on both conversation creates, three header-authenticated tool routes storing to the draft card, perception analysis from callback to recap email, and the new draft/meeting fields on the card and recap.

## Tasks completed

All seven plan tasks executed (Tasks 1–7). No commits made (orchestrator owns gates and commits).

### Task 1: participantTag helper and TAVUS_MEMORY wiring

- `convex/lib/tavus.ts`: imports `createHash` from `node:crypto`; adds exported `participantTag(email)` returning `"swc-" + sha256(lowercased email).slice(0, 24)`; adds `email: string` to `Visit`; both `joinMeeting` and `startConsentedVoice` send `participant_tags: [participantTag(visit.email)]` unless `TAVUS_MEMORY === "off"`, when the key is omitted entirely.
- `convex/meetings.ts`: threads `meeting.email` into the `joinMeeting` Visit.
- `convex/voice.ts`: adds `email` to the internal `Meeting` type, threads it through `claimVoice` and the `startConsentedVoice` call site.

### Task 2: Draft and meeting schema fields, SAY lines, readbackSay

- `convex/schema.ts`: draft gains `observedOnScreen`, `preferredContact`, `preferredTimes` (optional strings); meetings gains `resourcesSent` (optional string array) and `perceptionAnalysis` (optional string).
- `convex/lib/draft.ts`: `DraftCard` gains the three fields; `SAY` gains `resourceSent`, `resourceDuplicate`, `resourceFailed`, `preferenceNoted`, `screenKind`, plus `screenObserved` as a `SAY` function entry delegating to the new exported `screenObserved(kind)` ("I can see your {kind}; I've noted the current state on the card…"); `readbackSay` appends "On screen you showed …" and "You'd like Ove to follow up by … around …" bits only when set.

### Task 3: Convex draft functions

- `convex/draft.ts`: `PUBLIC_KEYS` gains the three fields; adds `contactForResource` query (`{ secret, conversationId }` → `{ id, name, email, cardToken, resourcesSent, siteUrl }` with `resourcesSent ?? []`, or null), `markResourceSent` mutation (pushes plan), `notePreference` mutation (merges `preferredContact`/`preferredTimes`), `observeScreen` mutation (stores text verbatim as `observedOnScreen`).

### Task 4: Header auth everywhere

- `lib/tavus-tool-body.ts`: `authorised` accepts the `x-site-key` header OR the `key` query, each compared with `sameKey` against `siteKey("tavus")` and `legacyTavusKey()`.
- `app/api/tavus/tools/build-plan/route.ts` and `app/api/tavus/webhook/route.ts`: local `authorised` replaced with the shared import (planId parsing, unknown_plan 404, and webhook recap flow untouched; plans import specifier untouched).
- `app/api/tavus/tools/auth.test.ts`: routes array extended to ten; per-route mock for `contactForResource`; `@/lib/mailers` mocked; new header accept/reject cases.
- `app/api/tavus/webhook/route.test.ts`: header-authenticated acceptance plus 401 cases.

### Task 5: Three new tool routes with tests

- `app/api/tavus/tools/send-resource/route.ts` (POST, `authorised`/`readToolBody`/`loadTool`/`speak`): `isPlanId` check (`reason: "plan"`), `contactForResource` load (`reason: "missing"`), duplicate refusal (`duplicate: true`, `SAY.resourceDuplicate`, no mail), else `mailResource` with deck `${origin}/ming/presentations/${plan}.pdf` and card `${origin}${cardPath(cardToken)}` (origin = `meeting.siteUrl || site.url`), `markResourceSent`, `SAY.resourceSent`; mail failure → `reason: "mail"`, `SAY.resourceFailed`. No response carries an address.
- `app/api/tavus/tools/followup-preference/route.ts`: channel must be email|phone|video (`reason: "channel"`); `windows` through `cleanBeat(_, 160)` (ISO date/effort phrase → `SAY.blocked`); stores via `draft:notePreference`; answers `SAY.preferenceNoted`.
- `app/api/tavus/tools/screen-observed/route.ts`: kind must be dashboard|code|diagram|document|other (`reason: "kind"`, `SAY.screenKind`); summary through `cleanBeat`; stores `"<kind>: <summary>"` (sliced to `TEXT_MAX`) via `draft:observeScreen`; answers `{ ok: true, kind, say: SAY.screenObserved(kind) }`.

### Task 6: mailResource, MeetingResource email, perception parse and storage

- `lib/mailers.tsx`: `mailResource({ name, email, planId, deckUrl, cardUrl })` sends to the visitor via `sendEmail` with the `MeetingResource` component; subject resolves the human title with `lookupPlan`, falling back to the planId.
- `emails/MeetingResource.tsx` (new): subject helper plus default component (`{ name, planTitle, deckUrl, cardUrl }`) linking the chapter deck and draft card, stating the deck is a draft Ove confirms in writing; follows the existing React Email Shell/ui pattern.
- `lib/recap.ts`: `TavusEvent` gains `perception?: string`; callback properties accept `analysis?: unknown`; `application.perception_analysis` with a string analysis maps to `{ conversationId, event, perception }`; `canvas.interaction` is an explicit no-op returning `{ conversationId, event }`.
- `convex/meetings.ts`: `tavusEvent` accepts `perception`, stores it as `perceptionAnalysis` on the meet channel (first write wins), returns `{ duplicate: false, recap: false }`; voice channel stores nothing. `MeetingDoc` gains both meeting fields.

### Task 7: Recap rendering and the /meetings/[token] card rows

- `lib/meetings.ts`: `Meeting.draft` gains the three fields; `Meeting` gains `perceptionAnalysis?` and `resourcesSent?`.
- `lib/recap.ts`: `cardFrom` passes the three draft fields; `recapProps` passes `meeting.perceptionAnalysis`.
- `emails/MeetingRecap.tsx`: `perceptionAnalysis?` prop plus extended card type; "What Ming noticed" block (present-only), Draft card "Seen on screen" row and "Follow-up" row (`by {contact} {times}`, present-only).
- `app/meetings/[token]/page.tsx`: `Card` gains the three fields; "Seen on screen" and "Follow-up" sections for stored values; both feed the quiet-text check.

## Files changed

Modified: `convex/lib/tavus.ts`, `convex/schema.ts`, `convex/lib/draft.ts`, `convex/lib/draft.test.ts`, `convex/draft.ts`, `convex/draft.test.ts`, `convex/meetings.ts`, `convex/meetings.test.ts`, `convex/voice.ts`, `lib/tavus-tool-body.ts`, `lib/tavus-tool-body.test.ts`, `app/api/tavus/tools/build-plan/route.ts`, `app/api/tavus/tools/auth.test.ts`, `app/api/tavus/webhook/route.ts`, `app/api/tavus/webhook/route.test.ts`, `lib/mailers.tsx`, `lib/meetings.ts`, `lib/recap.ts`, `lib/recap.test.ts`, `emails/MeetingRecap.tsx`, `app/meetings/[token]/page.tsx`.
Created: `convex/lib/tavus.test.ts`, `app/api/tavus/tools/send-resource/route.ts`, `app/api/tavus/tools/send-resource/route.test.ts`, `app/api/tavus/tools/followup-preference/route.ts`, `app/api/tavus/tools/followup-preference/route.test.ts`, `app/api/tavus/tools/screen-observed/route.ts`, `app/api/tavus/tools/screen-observed/route.test.ts`, `emails/MeetingResource.tsx`.

Untouched per contract: `scripts/tavus-pal.mjs`, `lib/tavus-drift.ts`, `lib/tavus-drift.test.ts`, docs, `.mcp.json`, `supabase/migrations/`, `.planning/milestone.lock`. (Those paths show concurrent sibling-agent modifications in `git status`; none are mine.)

## New tests

- `convex/lib/tavus.test.ts`: "maps case and spacing variants to one tag with no address in it"; "joinMeeting sends participant_tags by default"; "joinMeeting omits participant_tags when TAVUS_MEMORY is off"; "startConsentedVoice sends participant_tags by default"; "startConsentedVoice omits participant_tags when TAVUS_MEMORY is off".
- `convex/lib/draft.test.ts`: "announces the new SAY lines without an address"; "reads back the screen and follow-up bits only when set".
- `convex/draft.test.ts`: "returns the six-field contact shape or null"; "appends the plan to resourcesSent without touching the draft"; "stores the follow-up preference and leaves other draft keys intact"; "stores the screen observation verbatim and exposes the new public keys".
- `lib/tavus-tool-body.test.ts` (`authorised`): "accepts the header carrier with either key"; "accepts the query carrier with either key"; "rejects a missing or wrong key in both carriers".
- `app/api/tavus/tools/auth.test.ts`: "accepts the x-site-key header with either key" (×10 routes); "rejects a missing or wrong header with an empty 401" (×10 routes).
- `send-resource/route.test.ts`: "rejects a missing or wrong key"; "refuses an unknown plan without touching Convex or mail"; "answers missing when no meeting backs the conversation"; "refuses a second send of the same plan without emailing"; "emails the deck and card link, marks the plan sent, and never leaks the address"; "answers mail when the send fails".
- `followup-preference/route.test.ts`: "rejects a missing or wrong key"; "refuses a channel outside email, phone and video"; "refuses an ISO date or an effort phrase with the blocked line"; "stores a plain window through draft:notePreference".
- `screen-observed/route.test.ts`: "rejects a missing or wrong key"; "asks what is on screen for an unknown kind"; "stores the kind-prefixed summary and names the kind in reply".
- `app/api/tavus/webhook/route.test.ts`: "accepts a header-authenticated request and still returns 401 for a missing key".
- `convex/meetings.test.ts`: "stores perception analysis on the meet channel and ignores it on the voice channel".
- `lib/recap.test.ts`: "maps perception analysis to its text and ignores canvas interactions"; "MeetingResource links the deck and the card with the draft-not-commitment line"; "passes perception, screen and follow-up fields from the meeting into the email props"; "renders What Ming noticed, Seen on screen and Follow-up only when present".

## Verification exercised

- `grep -n participant_tags convex/lib/tavus.ts` → 2 hits (both conversation creates).
- `grep -rn x-site-key lib/tavus-tool-body.ts app/api/tavus/tools/build-plan/route.ts app/api/tavus/webhook/route.ts` → hit in each (helper logic + contract comments at the routes, which import the shared helper and contain no local `authorised`).
- `grep -n perception_analysis lib/recap.ts convex/meetings.ts` → hit in both.
- `grep -n email` on the three new routes → only the `Contact` type field, the server-side `mailResource` argument, and the `"email"` channel enum value; no `speak()` response object contains an address (route tests assert `JSON.stringify(body)` has no `"@"`).
- No gates run and nothing committed, per contract (orchestrator runs tsc/lint/vitest/build).

## Deferred

Nothing. All seven tasks complete; existing recap/voice claim logic untouched.
