---
phase: 13-meeting-pipeline-wiring
verified: 2026-10-09T00:00:00Z
status: passed
score: 5/5 must-haves verified
---

# Phase 13: Meeting Pipeline Wiring Verification Report

**Phase Goal:** The app side of the pipeline carries the new PAL: conversations opt into memory with a stable participant tag, perception analysis lands in the recap, the three new tools have routes that store to the draft card and send email, header auth is accepted everywhere, and the card and recap show the new fields.
**Verified:** 2026-10-09
**Status:** passed
**Re-verification:** No — initial verification

All five plan must_haves (covering ROADMAP.md Phase 13 success criteria 1–5, PIPE-01..PIPE-06) verify against the working tree. Gate results below are cited from the orchestrator per assignment (tsc 0 errors, eslint 0 problems, vitest 31 files / 332 tests pass, next build ok serving `/ming/*` and the three new `/api/tavus/tools/*` routes, both script dry runs exit 0 — meet 4,872 tokens, voice 4,935 tokens, eleven tools, capabilities/connectors/dictionary blocks); the verifier ran no gates itself.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `joinMeeting` and `startConsentedVoice` send `participant_tags: ["swc-" + first 24 hex of sha256(lowercased email)]` unless env `TAVUS_MEMORY` is `"off"`; the Convex tests assert the tag and its absence | ✓ VERIFIED | `convex/lib/tavus.ts:11-13` `participantTag` (`"swc-" + sha256(trim().toLowerCase()).slice(0,24)`); `:124` joinMeeting `...(TAVUS_MEMORY === "off" ? {} : { participant_tags: [participantTag(visit.email)] })`; `:152` identical line in startConsentedVoice; `convex/meetings.ts:323` threads `email: meeting.email` into the joinMeeting Visit; `convex/voice.ts:61` threads email through `claimVoice`, `:119` into the `startConsentedVoice` call site; `convex/lib/tavus.test.ts` asserts case/spacing variants map to one `/^swc-[0-9a-f]{24}$/` tag with no `@`, both creates send the tag by default and both omit the key entirely when off |
| 2 | The draft gains `observedOnScreen`, `preferredContact` and `preferredTimes` (schema, DraftCard, PUBLIC_KEYS, readbackSay, the /meetings/[token] card rows); the meeting gains `resourcesSent` (string array) and `perceptionAnalysis` (string) | ✓ VERIFIED | `convex/schema.ts:67-69` draft optionals, `:92-93` `resourcesSent` string array + `perceptionAnalysis`; `convex/lib/draft.ts` DraftCard + `SAY.resourceSent/resourceDuplicate/resourceFailed/preferenceNoted/screenKind` (`:66-70`, no `@` anywhere in file) + `screenObserved(kind)` naming the kind + `readbackSay` `:114-115` ("On screen you showed …" / "follow up by … around …" bits only when set); `convex/draft.ts:29-41` PUBLIC_KEYS, `:116-165` contactForResource/markResourceSent/notePreference/observeScreen; `lib/meetings.ts:37-41`, `lib/recap.ts:209-211,235`, `emails/MeetingRecap.tsx:45,54-56,140-145,228-245`, `app/meetings/[token]/page.tsx:26-28,66-67,110-118` (Seen on screen + Follow-up rows, quiet-text aware) |
| 3 | Routes `send-resource`, `followup-preference`, `screen-observed` exist with tests and match Phase 12's `body_template`; send-resource emails deck + card via `mailResource`, refuses duplicates, never returns the address; prefs/screen store through `draft:notePreference` / `draft:observeScreen`; `authorised` accepts the `x-site-key` header or the `key` query (both keys), as do build-plan and webhook; `auth.test.ts` covers all ten tool routes + header | ✓ VERIFIED | Request keys match `scripts/tavus-pal.mjs:703-735` exactly (`conversation_id` + `plan` / `channel, windows` / `kind, summary`); `send-resource/route.ts` `isPlanId` → `reason: "plan"`, `contactForResource` → `reason: "missing"`, duplicate → `SAY.resourceDuplicate` no mail, success `mailResource` with deck `${origin}/ming/presentations/${plan}.pdf` + card `${origin}${cardPath}` then `markResourceSent` → `SAY.resourceSent`, mail failure → `reason: "mail"`; `followup-preference` channel allowlist (`reason: "channel"`) + `cleanBeat(_,160)` blocked-line refusals → `draft:notePreference`; `screen-observed` kind allowlist (`reason: "kind"`, `SAY.screenKind`) + `"<kind>: <summary>"` via `draft:observeScreen`, reply `SAY.screenObserved(kind)` naming the kind; `grep -n "@"` on the three routes → imports/mail-arg/`"email"` enum only, no address in any `speak()` body (tests assert `JSON.stringify(body)` has no `"@"`); `lib/tavus-tool-body.ts:36-45` header OR query × siteKey/legacy; build-plan `:2,22` + webhook `:4,10` import the shared helper, no local `authorised`; `auth.test.ts:23-34` ten routes, `:108-115` header accept/reject ×10 |
| 4 | The webhook parses `application.perception_analysis` (`properties.analysis`) into `{ event, perception }`, `meetings:tavusEvent` stores it as `perceptionAnalysis` on the meet channel, and `emails/MeetingRecap.tsx` renders a "What Ming noticed" block when present; `lib/recap.test.ts` covers the parse and the render | ✓ VERIFIED | `lib/recap.ts:21,30,113-118` (`analysis?: unknown`, string analysis → `{ conversationId, event, perception }`; `canvas.interaction` → `{ conversationId, event }` no-op); `convex/meetings.ts:483,546-549` accepts `perception`, first-write-wins patch on the meet channel, `{ duplicate: false, recap: false }`; voice channel early-returns before the perception branch so nothing is stored; `emails/MeetingRecap.tsx:140-145` "What Ming noticed" present-only; `lib/recap.test.ts:142-150` parse + ignore-canvas, render tests for noticed/seen/follow-up present-only; `convex/meetings.test.ts` meet-store + voice-ignore |
| 5 | `npm run lint`, `npm test` and `npm run build` pass | ✓ VERIFIED | Cited from the orchestrator per assignment: tsc 0 errors, eslint 0 problems, vitest 31 files / 332 tests pass, next build ok (routes `/ming/*`, `/api/tavus/tools/{send-resource,followup-preference,screen-observed}`) — not re-run by the verifier |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `convex/lib/tavus.ts` | `participantTag` helper + memory opt-in on both creates | ✓ VERIFIED | Helper + both spread lines + `email` on `Visit`; call sites in `meetings.ts`/`voice.ts` thread `meeting.email` |
| `app/api/tavus/tools/send-resource/route.ts` | Deck-email tool route with duplicate refusal | ✓ VERIFIED | Full flow above; `mailResource` in `lib/mailers.tsx:87-93` via `sendEmail` + `MeetingResource`, subject from `lookupPlan` with planId fallback |
| `app/api/tavus/tools/followup-preference/route.ts` | Follow-up preference tool route | ✓ VERIFIED | Channel allowlist + `cleanBeat` windows → `draft:notePreference` → `SAY.preferenceNoted` |
| `app/api/tavus/tools/screen-observed/route.ts` | Vision screen-observation tool route | ✓ VERIFIED | Kind allowlist + `cleanBeat` summary → `draft:observeScreen` → kind-naming say line |
| `emails/MeetingResource.tsx` | Visitor deck email component | ✓ VERIFIED | Subject helper + deck/card links + "This deck is a draft, not a commitment. Ove confirms the plan in writing." |
| `emails/MeetingRecap.tsx` | "What Ming noticed" + follow-up + seen-on-screen rendering | ✓ VERIFIED | Present-only blocks `:140-145,228-245`; `recapProps` passes all four fields |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `app/api/tavus/tools/send-resource/route.ts` | `convex/draft.ts` | `draft:contactForResource` query then `draft:markResourceSent` mutation | ✓ WIRED | Route calls both by name; query returns the six-field contact (`id, name, email, cardToken, resourcesSent ?? [], siteUrl`), mutation appends the plan |
| `app/api/tavus/webhook/route.ts` | `convex/meetings.ts` | `readTavusEvent` spread into `meetings:tavusEvent` including perception | ✓ WIRED | Webhook `:11,16` spreads the parsed event (which carries `perception`) into the mutation; mutation stores it |
| `lib/mailers.tsx` | `emails/MeetingResource.tsx` | `mailResource` renders `MeetingResource` through `sendEmail` | ✓ WIRED | `:7,87-93` import + render + send to the visitor address |
| `lib/recap.ts` | `emails/MeetingRecap.tsx` | `recapProps` passes `perceptionAnalysis` and draft follow-up fields | ✓ WIRED | `:209-211,235` cardFrom + recapProps; email renders each present-only |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| send-resource email | `deckUrl`, `cardUrl` | `${origin}/ming/presentations/${plan}.pdf` + `${origin}${cardPath(cardToken)}`, origin = `meeting.siteUrl \|\| site.url` | Yes — test asserts deck suffix and `/meetings/` card path; cardToken regex-guarded | ✓ FLOWING |
| Webhook → recap email | `perceptionAnalysis` | `properties.analysis` string → `tavusEvent` → `meeting.perceptionAnalysis` → `recapProps` → "What Ming noticed" | Yes — parse test + store test + render test each cover their hop | ✓ FLOWING |
| Card page rows | `observedOnScreen`, `preferredContact/Times` | `draft:observeScreen` / `draft:notePreference` → `publicCard` (PUBLIC_KEYS) → page sections | Yes — mutations store verbatim/merged, `publicCard` exposes the keys, page renders rows | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| tsc / eslint / vitest / next build / dry runs | orchestrator gates | tsc 0, eslint 0, 31 files / 332 tests, build ok, both dry runs exit 0 (cited, not re-run per assignment) | ✓ PASS (cited) |

No independent spot-checks were runnable under the assignment's allowed-commands contract (no test/build/lint runners for the verifier); behavior is instead evidenced by the suites the orchestrator ran green, sampled below for quality.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| PIPE-01 | 13-01 | Memory participant tags on both creates, off-switch, Convex tests | ✓ SATISFIED | Truth 1 above |
| PIPE-02 | 13-01 | Draft + meeting schema fields, SAY lines, readbackSay, card rows | ✓ SATISFIED | Truth 2 above |
| PIPE-03 | 13-01 | Three tool routes + mailResource + header auth everywhere + auth matrix | ✓ SATISFIED | Truth 3 above |
| PIPE-04 | 13-01 | Perception parse/store/render with tests | ✓ SATISFIED | Truth 4 above |
| PIPE-05 | 13-01 | Recap email rendering + /meetings/[token] card rows | ✓ SATISFIED | Truth 2 + Data-Flow above |
| PIPE-06 | 13-01 | Lint, tests, build pass | ✓ SATISFIED | Truth 5 above (cited gates) |

### Test Quality (behavioural vs wiring-only)

Sampled suites invoke the real handlers/mutations/parsers and assert observable outcomes, not symbol presence: `convex/lib/tavus.test.ts` stubs `fetch` and asserts on the parsed request body (tag value + key absence); `send-resource/route.test.ts` drives `POST` and asserts response shapes, `mailResource` call args (deck suffix, `/meetings/` card), `markResourceSent` dispatch, and no-`@` bodies; `convex/draft.test.ts` runs mutations against the convex-test runtime and reads back state; `lib/recap.test.ts` asserts parse outputs and rendered email content. No wiring-only or tautological test found — no gap raised.

### Anti-Patterns Found

None. No TODO/FIXME/XXX, stubs, placeholders, empty handlers, hardcoded empty render data, or address-bearing SAY/response lines in phase files. `grep -n "@"` hits are confined to the `Contact` type field, the server-side `mailResource` argument, and the `"email"` channel enum value.

### Human Verification Required

1. **Live call behaviour on a real Tavus call**
   **Test:** Place a live intro call, share a screen, ask Ming to email a deck and record a follow-up preference; end the call and open the recap email and the `/meetings/[token]` card.
   **Expected:** Beats, screen observation, deck email, follow-up preference and "What Ming noticed" all land; memory carries over on a second call from the same email.
   **Why human:** No live Tavus/Convex credentials in this environment; stubbed `fetch` and mocked `convexCall` prove the code paths, not the Tavus round-trip (participant_tags acceptance, perception_analysis delivery, tool delivery to the routes).

### Gaps Summary

No gaps. All five ROADMAP success criteria (five plan must_haves, PIPE-01..PIPE-06) hold in the working tree with file-read and grep evidence gathered by the verifier and gate results cited from the orchestrator. The single human item above is the live-call behaviour the assignment explicitly defers; it blocks no code criterion. Status is `passed`; Phase 14 may proceed.

---

_Verified: 2026-10-09_
_Verifier: Claude (gsd-verifier)_
