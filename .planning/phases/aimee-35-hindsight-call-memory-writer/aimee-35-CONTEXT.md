# Phase 35: Hindsight Call Memory Writer - Context

**Gathered:** 2026-10-13
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss). The decisions below are made from the owner's locked v2.2 decisions (2026-10-13), requirements FIX-05 and FIX-06, the v2.0 audit item IN-05 (`aimee-33-REVIEW.md`), the phase 33 recall work (D-14 in `aimee-33-CONTEXT.md`), a read-only pass over the code and the public Hindsight docs (OpenAPI 0.10.3 and `llms-full.txt`). File:line evidence, quotes and sources are in `aimee-35-RESEARCH.md`.

<domain>
## Phase Boundary

After an intro call ends, write that call's draft-card notes into the Hindsight banks that `swc_recall_hindsight` already reads, tagged only with the visitor's `participantTag`, so a returning visitor's recall finds their own notes and never another visitor's (FIX-05). Log every failed Hindsight retain or recall with the meeting id and a failure reason only, and keep both off the recap and email path (FIX-06, closes IN-05).

In scope: code, tests and docs in this repo: a new Convex writer, a shared Hindsight helper module, the recall route's logging and visitor gate, the `TAVUS_MEMORY` helper, env documentation and the convex env sync list.

Out of scope:
- Any live provider call (Hindsight, Tavus, Resend, Mobile Message, Daily). Tests stub `fetch`.
- Setting `HINDSIGHT_API_URL` or `HINDSIGHT_API_KEY` in Vercel or Convex production (an operator step; see the owner question in RESEARCH).
- The live round trip, which is CALL-07 in phase 40.
- Supabase and Convex-auth work, `intake:recentIntake` (owner-deferred), reminder texts (deferred).
</domain>

<decisions>
## Implementation Decisions

### Where and when the writer runs

- **D-01 [research] (FIX-05, FIX-06):** The writer is a Convex `internalAction` `remember` in a new module `convex/memory.ts`. The meet branch of `meetings:tavusEvent` schedules it with `ctx.scheduler.runAfter(0, ref.remember, { id: meeting._id })` on `application.transcription_ready`, only when `!meeting.transcript` (the same first-arrival condition that stores the transcript and sets `status: "completed"`). A duplicate `transcription_ready` therefore never schedules a second write.
  - Scheduling from the mutation is atomic with the transcript write, and the action runs only after the mutation commits, so the webhook route's recap and attendee sends never wait on Hindsight.
  - Add `remember: makeFunctionReference<"action", { id: Id; attempt?: number }, null>("memory:remember")` to the `ref` table in `convex/meetings.ts`, in the existing style.
  - Rejected: Next.js `after()` in the webhook route (`TAVUS_MEMORY` lives in Convex, the work would share the email invocation's duration budget, and the tag would have to cross to Vercel); the recap event `spectrum.intro_call_recap` (it may never arrive); `markRecapSent` or the `recap` notify kind (memory would depend on email success); a sweep leg (needs new schema fields for no gain).
- **D-02 [research] (FIX-05):** Intro calls only. The voice branch of `tavusEvent` does not schedule a write. Rejected: writing after the voice follow-up too (FIX-05 scopes the intro call; the per-meeting `document_id` in D-05 makes adding it later a one-line schedule).

### What is written

- **D-03 [research] (FIX-05):** Only draft-card beats are retained, split by the bank the recall tool already names:
  - `swc-customer-communication` (what the visitor said): `goal`, `constraints`, `openQuestion`, `confirmed`.
  - `swc-solutions-architect` (architecture notes): `candidateArchitecture`, `firstSlice`.
  - Never written: the transcript (either role), the recap analysis (`who`, `decisionMakers`, `timeline` and `budget` are personal or banned by nature), name, email, phone, company, topic, booking notes, `planId`, `shapeChoice`, `askNext`, `splitA`/`splitB` (two people's positions), `observedOnScreen` (screen contents), `preferredContact`/`preferredTimes` (stale by the next call), perception, `voiceUrl`, `cardToken`.
  - Rejected: visitor transcript turns (unbounded PII and third-party names, and they bypassed the card guard); the recap summary (model text that can carry names); one bank only (the `swc-solutions-architect` choice would always come back empty); the same note in both banks (duplication).
- **D-04 [research] (FIX-05):** Cleaning, in a pure `callNotes(draft)` in `convex/lib/hindsight.ts`:
  - Each beat goes through `cleanBeat(text, TEXT_MAX)`; a `blocked` or `empty` result drops that beat.
  - A beat containing an email-shaped token (`/[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}/i`) is dropped whole, never redacted and kept.
  - Each surviving beat becomes one labelled line under a fixed header. Customer bank: header `Notes from an intro call with Spectrum Web Co. Draft notes, not agreed scope.`, labels `Goal:`, `Constraints:`, `Open question:`, `The visitor confirmed:`. Architect bank: header `Architecture notes from an intro call with Spectrum Web Co. Draft, not agreed scope.`, labels `Candidate architecture:`, `First slice:`. Headers and labels contain no `BANNED` match.
  - A bank with no surviving beat gets no request; a call with none gets no request at all.
  - Returns `{ bank, content }[]`; at most 4 x 400 characters plus labels, under Hindsight's default 3,000-character extraction chunk.
- **D-05 [research] (FIX-05):** Retain request, one per bank: `POST ${base}/v1/default/banks/${bank}/memories` with `Authorization: Bearer ${key}` and `Content-Type: application/json`, body `{ items: [{ content, context: "Spectrum Web Co intro call notes", tags: [tag], document_id: "call-" + meetingId, timestamp: "unset" }] }`.
  - Synchronous (no `async` key), so a 2xx means the facts exist and a failure is visible. Timeout `AbortSignal.timeout(60_000)`, the idiom `convex/lib/tavus.ts` already uses.
  - `document_id` makes every write an upsert (Hindsight deletes and reprocesses the old document), so a retry or a duplicate never adds a second copy, and a per-meeting deletion stays possible.
  - `timestamp: "unset"` keeps event dates out of the extracted facts (no date on any surface).
  - No `metadata`, `entities`, `observation_scopes`, `update_mode` or `strategy`; never `observation_scopes: "shared"` (it would merge different visitors' observations into one untagged scope).
  - Rejected: the `@vectorize-io/hindsight-client` SDK (a new dependency for two POSTs; the recall route already uses raw `fetch`); `async: true` with `operation_id` (hides extraction failures from FIX-06's log, needs a UUID per attempt).

### Visitor identity and the memory switch

- **D-06 [owner] (FIX-05):** The only tag is `participantTag(meeting.email)` from `convex/lib/tavus.ts`, the tag recall reads and Tavus `participant_tags` carry. It is computed inside a new `internalQuery` `memory:notes({ id })` that returns `null` or `{ tag, items }`; the action never sees the email. Nothing else is tagged (no meeting or session tag).
- **D-07 [owner] (FIX-05):** One switch. Add `export const memoryOff = () => process.env.TAVUS_MEMORY === "off"` to `convex/lib/tavus.ts` and use it at both `participant_tags` sites (`startRoom`, `startConsentedVoice`) and in `memory:notes` (returns `null`), keeping today's exact-match semantics. A missing or blank `HINDSIGHT_API_URL` or `HINDSIGHT_API_KEY` also means no fetch. Neither case logs.
- **D-08 [research] (FIX-05):** Recall honours the same switch. `draft:visitorTag` returns `null` when `memoryOff()`, so the recall route fails closed without a fetch, and MEETINGS-SETUP's "every call stateless" stays true. `visitorTag` now returns `{ tag, id }` (the meeting `_id`) so the recall route can log the meeting id (D-10). Rejected: leaving recall live while memory is off.

### Shared helper and recall

- **D-09 [research] (FIX-05, FIX-06):** New `convex/lib/hindsight.ts`, imported by `convex/memory.ts` and by the recall route (the route already imports `@/convex/lib/draft`):
  - `HINDSIGHT_BANKS`: the route's `BANKS` tuple moved verbatim. The route imports it; `scripts/tavus-pal.mjs` keeps its literal enum, because the script cannot import TypeScript.
  - `hindsightConfig()`: the existing blank-safe read (`?.trim()`, trailing slash stripped), returning `null` when either value is missing.
  - `callNotes(draft)` (D-04), `retainNotes(...)` (D-05) and `recallNotes(config, bank, query, tag)`, which is the route's `recallHindsight` moved over with the 4-second timeout, `types`, `tags` plus `tags_match: "any_strict"`, the two-result and 500-character caps, and a typed result `{ ok: true; text: string | null } | { ok: false; reason }`.
  - `failureReason(...)`, mapping a response or error to the closed set in D-10.
- **D-10 [research] (FIX-06):** Failure logging.
  - Retain: `console.error("hindsight retain failed", { id, reason })`, once per failed bank request.
  - Recall: `console.error("hindsight recall failed", { id, reason })` in the route, with `id` from `visitorTag`.
  - `reason` is one of `status_<http code>`, `timeout`, `network`, plus `bad_response` for recall (unparseable JSON).
  - Never logged: the response body (Hindsight's 422 `ValidationError` echoes `input`, the note text), the error message, the URL, the bank, the tag, the query, the email or any note text.
  - A dormant config, memory off, no visitor and an empty result are not failures and do not log. A recall `404` (no bank exists before the first write) logs as `status_404`.
  - The visitor-facing recall reply is unchanged: the existing `FAIL` line.
- **D-11 [research] (FIX-06):** Retry. At most one retry per call, scheduled by the action after `RETAIN_RETRY_MS = 5 * 60_000` as `{ id, attempt: 1 }`, and only when a bank request failed with a transient reason: `timeout`, `network`, `status_408`, `status_429` or `status_5xx`. Any other `4xx` (auth, missing bank, validation) is not retried. The retry re-reads the meeting and re-checks the switch and config, and both banks are rewritten (idempotent through `document_id`).
  - Rejected: no retry (a single 502 loses the call's notes, and CALL-07 tests it live); sweep-driven retries with schema fields; Convex auto-retry (actions are at most once).
- **D-12 [research] (FIX-06):** Never blocking. `memory:remember` never patches the meeting, never throws (every path returns `null`), and is not referenced by the webhook route, the notify route, `lib/meetings.ts` or the sweep. The owner recap and attendee sends are untouched.
- **D-13 [research] (FIX-05):** Defence in depth on recall. `recallNotes` keeps a result only when its `tags` array contains the requested tag. The server filter (`any_strict`) stays the primary control, and a result without `tags` is dropped (fail closed). Recall output still passes `cleanBeat` in the route, as today.

### Env, schema, docs

- **D-14 [research] (FIX-05):** No new env names. `HINDSIGHT_API_URL` and `HINDSIGHT_API_KEY` are read in Vercel (recall) and in Convex (writer).
  - Add both to `KEYS` in `scripts/convex-env.mjs`.
  - Reword the `.env.example` comment to: optional, set in Vercel for recall and in Convex for the post-call writer, blank keeps both dormant.
  - Document in MEETINGS-SETUP.md: a Hindsight section next to `### TAVUS_MEMORY`, saying what is written, which bank, the tag, that `off` also stops the writer and recall, and the failure log lines.
  - Add one sentence to `docs/ming/09-tools-slides-and-voice.md`: after an intro call, the card's notes are written to these banks under the same hashed tag.
- **D-15 [research]:** No schema change and no new npm package.

### Claude's Discretion

- Plan split. Recommended: two plans in two waves, because `convex/lib/hindsight.ts` is shared.
  - Plan 01 (wave 1): `convex/lib/hindsight.ts` (`HINDSIGHT_BANKS`, config, `callNotes`, `retainNotes`, `failureReason`, `recallNotes`), `convex/lib/tavus.ts` `memoryOff`, `convex/memory.ts`, the `tavusEvent` schedule and `ref` entry, and tests (`convex/lib/hindsight.test.ts`, `convex/memory.test.ts`, the `meetings.test.ts` glob).
  - Plan 02 (wave 2): the recall route on `recallNotes` with logging, `draft:visitorTag` `{ tag, id }` plus the memory gate, and their tests, then `.env.example`, `scripts/convex-env.mjs`, MEETINGS-SETUP.md and docs/ming/09.
  - A single plan is also acceptable.
- Exact helper signatures and test names, following the repo's convex-test and vitest conventions. Tests prove behaviour; no source-text scans.
- Whether `retainNotes` takes a config object or reads env itself (prefer passing the config once from the action).
</decisions>

<code_context>
## Existing Code Insights

### Reusable assets
- `participantTag(email)` at `convex/lib/tavus.ts:26-29`: `swc-` plus 24 hex characters of SHA-256 over the trimmed, lowercased email. It uses SubtleCrypto, so it works in queries.
- `cleanBeat`, `TEXT_MAX` (400) and `BANNED` in `convex/lib/draft.ts:19-37,130-135`.
- The recall request shape in `app/api/tavus/tools/recall-hindsight/route.ts:7-36`: `BANKS`, the blank-safe env read, the URL `/v1/default/banks/${bank}/memories/recall`, and the body `{ query, types: ["world", "experience"], tags: [tag], tags_match: "any_strict" }`.
- `draft:visitorTag` at `convex/draft.ts:228-236`, through `findMeetingByConversation` (both intro and voice ids).
- `meetings:getInternal` at `convex/meetings.ts:299-302`.
- The `makeFunctionReference` `ref` table at `convex/meetings.ts:31-47`.
- The log style `console.error("<what> failed", { id, ... })` used at `convex/meetings.ts:580-582` and in `lib/meetings.ts`.

### Integration points
- `convex/meetings.ts:642-653`: meet `application.transcription_ready`. Schedule inside `if (!meeting.transcript)`, in the same mutation.
- `app/api/tavus/webhook/route.ts`: unchanged. It awaits only the `meetings:tavusEvent` mutation, then sends the recap and attendee PDF.
- `convex/meetings.test.ts:11`: the module glob must add `"./memory.ts"`, or the scheduled `memory:remember` cannot resolve when tests run scheduled functions. Its fetch stub answers unknown URLs with 500 (`:148`), and the writer stays dormant there because no `HINDSIGHT_*` env is set.

### Established patterns
- convex-test suites seed rows with `t.run(ctx => ctx.db.insert("meetings", {...}))` (`convex/draft.test.ts:46-71`), call internal functions through `makeFunctionReference`, stub `fetch` with `vi.stubGlobal`, and set `process.env` directly (edge-runtime project). Route tests mock `convexCall` and use `vi.stubEnv`.
- Server env is read `?.trim()` and blank-safe; `.env.example` stays names only (`lib/env-example.test.ts`).
</code_context>

<specifics>
## Specific Ideas

- Gates after each wave: `npx tsc --noEmit -p .`, `npm run lint`, `npm test`, `npm run build`. No prompt or tool-schema change, so the PAL dry runs are unaffected (FIX-08 re-checks them in phase 37).
- The round-trip proof uses an in-memory fake Hindsight behind the stubbed `fetch`: retain stores `{ bank, document_id, content, tags }`; recall returns stored items whose tags intersect the request's tags under `any_strict` (untagged excluded), each with its `tags`. Seed Ada and Grace, run `memory:remember` for both, then `recallNotes` with Ada's tag returns only Ada's note, Grace's only Grace's, and a stranger's tag returns `null`.
- Live confirmation is CALL-07 (phase 40). It needs `HINDSIGHT_API_URL` and `HINDSIGHT_API_KEY` set in both Vercel and the Sydney Convex deployment `loyal-scorpion-703`.
</specifics>

<deferred>
## Deferred Ideas

- Refreshing the notes after the voice follow-up call (same `document_id`, one schedule line).
- Retaining visitor transcript turns or recap fields.
- Per-visitor Hindsight banks for hard isolation (LATER-04).
- A keyed (HMAC) visitor tag. Changing `participantTag` would break Tavus memory continuity for existing visitors.
- A Hindsight retention or deletion job aligned with the 24-month transcript retention in `lib/legal.ts`. `document_id` `call-<meetingId>` keeps per-meeting deletion possible.
- Spelled-out dates (month names) passing `BANNED`. This is an existing guard scope, not this phase's.
- Listing Hindsight as a service provider in the privacy policy. This is owner-gated; see the open question in RESEARCH.
</deferred>

---

*Phase: 35-hindsight-call-memory-writer*
*Context gathered: 2026-10-13*
