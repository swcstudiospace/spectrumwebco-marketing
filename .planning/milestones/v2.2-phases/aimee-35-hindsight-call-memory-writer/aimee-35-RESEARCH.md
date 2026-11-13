# Phase 35: Hindsight Call Memory Writer - Research

**Researched:** 2026-10-13
**Domain:** Post-call memory write (Convex scheduled action to the Hindsight REST API), visitor-scoped recall, failure logging
**Confidence:** HIGH for the code seams and the documented Hindsight API; MEDIUM for the live Hindsight instance, which is not configured in production and whose version is unknown

## Summary

Hindsight recall already exists and is scoped to the visitor (phase 33, D-14): `swc_recall_hindsight` resolves the meeting from the Tavus conversation id, derives `participantTag(email)` and asks Hindsight for `tags: [tag]` with `tags_match: "any_strict"`. Nothing writes memories, so recall always answers "no note", and in production it is dormant because `HINDSIGHT_API_URL` and `HINDSIGHT_API_KEY` are unset. Phase 35 adds the writer and the failure logging that IN-05 deferred to it.

Hindsight's documented retain endpoint is `POST /v1/default/banks/{bank_id}/memories`, a Bearer-key call whose items carry item-level `tags`, an optional `document_id` (upsert: same id replaces the old document and its memories) and an optional `timestamp`, which can be the literal `"unset"`. Retain is synchronous by default and does not store the text verbatim: an LLM extracts facts from each chunk, and recall returns those facts. Banks are created by the first write; recall of a missing bank is a `404`. The default `tags_match` is `any`, which also returns untagged memories, so the existing `any_strict` is the correct choice for a shared bank.

The writer belongs in Convex, not in the Next.js webhook. `TAVUS_MEMORY`, the meeting email, the draft card and `participantTag` all live there. A `ctx.scheduler.runAfter(0, ...)` from the meet `transcription_ready` branch of `meetings:tavusEvent` is atomic with the transcript write and runs only after the mutation commits, so the recap and attendee emails, which the webhook route sends after awaiting only that mutation, can never wait on Hindsight.

**Primary recommendation:** add `convex/lib/hindsight.ts` (banks, config, note builder, retain, recall, failure reason) and an `internalAction` `memory:remember`, scheduled once per intro call on first `transcription_ready`. It writes only cleaned draft-card beats, one document per meeting per bank, tagged only with `participantTag(email)`, with `timestamp: "unset"`. It logs `{ id, reason }` on failure and retries a transient failure once after 5 minutes. The recall route logs the same shape and fails closed when memory is off.

## User Constraints

### Owner decisions (locked, 2026-10-13), verbatim from the phase brief
- Code fixes land before the live call.
- SMS double opt-in.
- Fix U-2b before launch.
- Dedicated SMS number.
- Reminder texts deferred.
- `intake:recentIntake` owner-deferred.
- No Supabase or Convex-auth work.
- No price, date, effort or team size on any surface; no invented clients; the brand says SI; nothing unguarded reaches the screen or speech; 0.70 glass.

### Phase decisions
`aimee-35-CONTEXT.md` is authoritative (auto-context, `skip_discuss` on). In brief:
- D-01: a Convex `memory:remember` action, scheduled from the meet `transcription_ready` first arrival.
- D-02: intro calls only.
- D-03: draft beats only, split by bank.
- D-04: `cleanBeat` plus an email drop, and fixed labels.
- D-05: the retain request shape (sync, `document_id` `call-<id>`, `timestamp: "unset"`).
- D-06: the tag is `participantTag` only, computed in a query.
- D-07: a `memoryOff()` helper.
- D-08: recall honours memory off, and `visitorTag` returns `{ tag, id }`.
- D-09: the shared `convex/lib/hindsight.ts`.
- D-10: logs carry `{ id, reason }` only.
- D-11: one transient retry.
- D-12: never blocking.
- D-13: a client-side tag filter on recall.
- D-14: env reuse and docs.
- D-15: no schema change and no new package.

### Deferred (out of scope)
- Voice-call note refresh.
- Transcript or recap retention.
- Per-visitor banks (LATER-04).
- An HMAC tag.
- A Hindsight retention job.
- Spelled-out dates in `BANNED`.
- Privacy-policy copy (owner-gated).

## Project Constraints (from CLAUDE.md)

- `CLAUDE.md` includes `AGENTS.md`: "This is NOT the Next.js you know ... Read the relevant guide in `node_modules/next/dist/docs/` ... before writing any code. Heed deprecation notices." This phase adds no route and no Next.js API. The only Next.js-adjacent option, `after()`, was read in `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/after.md` and rejected (D-01) [VERIFIED: that file, lines 50 and 250].
- Contract for this research: read-only on code; no provider calls; never touch `.mcp.json`, `SUPABASE-*.md`, `convex/_generated/` or `supabase/migrations/`. The plan must not regenerate `convex/_generated` (no `npx convex codegen`).

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| FIX-05 | After an intro call ends, that call's notes (passed through the banned-content guard, with no email address) are retained in the Hindsight bank that recall reads, tagged only with the visitor's participant tag, so a returning visitor's recall finds their own notes and never another visitor's; with `TAVUS_MEMORY=off` nothing is retained | Retain API and tags (Hindsight section); trigger (Architecture, Pattern 1); what is written and cleaned (Pattern 2); `memoryOff` (Pattern 3); round-trip proof (Validation) |
| FIX-06 | A failed Hindsight retain or recall is logged with the meeting id and the failure reason, never the visitor's email, tag or note text, and never blocks or delays the owner recap or the attendee emails (IN-05) | Logging shape and the 422-echo pitfall (Pattern 4, Pitfall 2); retry (Pattern 5); non-blocking proof (Pattern 1, Validation) |
</phase_requirements>

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Decide the call ended and schedule the write | Database / Storage (Convex mutation `meetings:tavusEvent`) | — | First `transcription_ready` is already detected here; scheduling is atomic with the write |
| Build the visitor tag and the cleaned notes | Database / Storage (Convex `internalQuery` `memory:notes`) | — | The email and draft live in Convex; the email never leaves it |
| Call Hindsight retain, log, retry | API / Backend (Convex `internalAction` `memory:remember`) | — | Side effects belong in actions; the scheduler gives the retry |
| Recall during a call | API / Backend (Next.js route `recall-hindsight`) | Convex query `draft:visitorTag` | Unchanged location; gains logging and the memory gate |
| Memory storage, fact extraction, tag filtering | External service (Hindsight) | — | Banks isolate; tags scope inside a bank |
| Recap and attendee emails | API / Backend (Next.js webhook and notify routes) | — | Untouched; must not wait on memory |

## Hindsight API (FIX-05 key question 1)

Sources: the OpenAPI spec at https://hindsight.vectorize.io/openapi.json (`info.version` 0.10.3) and https://hindsight.vectorize.io/llms-full.txt, both fetched 2026-10-13.

| Fact | Value | Provenance |
|------|-------|------------|
| Retain endpoint | `POST /v1/default/banks/{bank_id}/memories`, operationId `retain_memories`, responses `200`, `422` | [VERIFIED: openapi.json `paths["/v1/default/banks/{bank_id}/memories"].post`] |
| Recall endpoint (in use) | `POST /v1/default/banks/{bank_id}/memories/recall` | [VERIFIED: openapi.json; `app/api/tavus/tools/recall-hindsight/route.ts:17`] |
| Auth | `Authorization: Bearer <key>` when the server runs the API-key tenant extension (`HINDSIGHT_API_TENANT_EXTENSION=...ApiKeyTenantExtension`, `HINDSIGHT_API_TENANT_API_KEY`); otherwise auth is disabled. A wrong key is `401` | [CITED: hindsight.vectorize.io/llms-full.txt, configuration section, "Requests without a valid API key receive a `401 Unauthorized` response."] |
| Request body | `RetainRequest { items: MemoryItem[] (required), async?: boolean = false, document_tags? (deprecated), operation_id? }` | [VERIFIED: openapi.json `components.schemas.RetainRequest`] |
| Item fields | `content` (required), `timestamp`, `context`, `metadata` (string map), `document_id`, `entities`, `resolve_entities`, `tags`, `observation_scopes`, `strategy`, `update_mode` | [VERIFIED: openapi.json `components.schemas.MemoryItem`] |
| Tags | item-level `tags`: "Optional tags for visibility scoping. Memories with tags can be filtered during recall." `document_tags` is "Deprecated. Use item-level tags instead." | [VERIFIED: openapi.json MemoryItem.tags, RetainRequest.document_tags] |
| `tags_match` | enum `any`, `all`, `any_strict`, `all_strict`, `exact`; default `any`. "'any' (OR, includes untagged) ... 'any_strict' (OR, excludes untagged)" | [VERIFIED: openapi.json `RecallRequest.tags_match`] |
| Idempotency | `document_id`: "This field is the key to making retain idempotent ... if a document with that ID already exists in the bank, it and all its associated memories are deleted before the new content is processed". `update_mode` default `replace` | [CITED: llms-full.txt, developer/api/retain.mdx, `document_id` and `update_mode`] |
| Async idempotency | `operation_id`: client UUID; resubmitting returns the original operation; ignored for synchronous retain | [VERIFIED: openapi.json RetainRequest.operation_id] |
| Sync vs async | `async=false` (default) "Waits for processing to complete"; `async=true` "Returns immediately after queuing" | [VERIFIED: openapi.json retain description] |
| Not verbatim | "The content itself is never stored verbatim; what gets stored are the structured facts the LLM extracts from it." | [CITED: llms-full.txt, developer/api/retain.mdx] |
| `timestamp: "unset"` | "the prompt shows `Event Date: Unknown`, allowing the model to correctly return `N/A` for the `when` field of every extracted fact" | [CITED: llms-full.txt, retain.mdx `timestamp`] |
| Bank creation | "Only *writes* create a bank ... Reads of a bank that does not exist return `404`" | [CITED: llms-full.txt, memory-banks] |
| Size | Default `HINDSIGHT_API_RETAIN_CHUNK_SIZE` 3000 characters per extraction chunk; `HINDSIGHT_API_RETAIN_BATCH_TOKENS` 10000 for async auto-splitting. No documented request-body cap | [CITED: llms-full.txt, configuration table] |
| 422 body | `HTTPValidationError` of `ValidationError { ctx, input, loc, msg, type }`: echoes the offending input | [VERIFIED: openapi.json components.schemas.ValidationError] |
| Recall result | `RecallResult` keys include `id`, `text` (required) and `tags`, `document_id`, `metadata`, `type` | [VERIFIED: openapi.json RecallResult] |
| Observations | `observation_scopes` default `combined` tags the observation with the item's tags; `shared` makes one untagged observation across tags | [CITED: llms-full.txt, retain.mdx `observation_scopes`] |
| Recall `types` | `world`, `experience`, `observation`; the route asks for `["world", "experience"]` only | [VERIFIED: openapi.json RecallRequest.types; route.ts:20] |

Repo-side recall shape, quoted verbatim [VERIFIED: `app/api/tavus/tools/recall-hindsight/route.ts:7,15,17,20`]:
```ts
const BANKS = ["swc-customer-communication", "swc-solutions-architect"] as const;
  const timer = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(`${base}/v1/default/banks/${bank}/memories/recall`, {
      body: JSON.stringify({ query, types: ["world", "experience"], tags: [tag], tags_match: "any_strict" }),
```

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| convex | 1.46.0 (installed) | `internalAction`, `internalQuery`, `ctx.scheduler.runAfter` | Already the backend; the scheduler gives atomic hand-off [VERIFIED: `node -e require("convex/package.json").version`] |
| Web `fetch` plus `AbortSignal.timeout` | runtime built-in | Hindsight HTTP | Same idiom as `convex/lib/tavus.ts:133` (`signal: AbortSignal.timeout(30_000)`) [VERIFIED: that line] |

### Supporting (tests)
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| convex-test | 0.0.60 | Seed meetings, run the internal query and action, run scheduled functions | `convex/memory.test.ts` |
| vitest | 5.0.3 | Projects `convex` (edge-runtime) and `node` | All tests [VERIFIED: `vitest.config.mts`] |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Raw fetch | `@vectorize-io/hindsight-client` [ASSUMED name from docs, not registry-checked] | A new dependency for two POSTs; the Convex runtime footprint is unknown. Rejected (D-05, D-15) |
| Convex scheduled action | Next.js `after()` in the webhook | Runs inside the email invocation's `maxDuration` [CITED: after.md:50]; `TAVUS_MEMORY` would have to be duplicated in Vercel. Rejected (D-01) |

**Installation:** none.

## Package Legitimacy Audit

No external package is installed by this phase. The gate is not applicable; `package.json` and the lockfile must stay unchanged.

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none

## Architecture Patterns

### System Architecture Diagram

```
Tavus call ends
   |
   v
POST /api/tavus/webhook  (Next.js, unchanged)
   |  await convexCall("mutation","meetings:tavusEvent")
   v
meetings:tavusEvent (Convex mutation, meet branch, transcription_ready)
   |-- first arrival (!meeting.transcript): patch transcript + status completed + recapDueAt
   |-- NEW: scheduler.runAfter(0, memory:remember, { id })      [atomic with the patch]
   |-- returns { recap, duplicate, channel, meeting }
   v                                                   (mutation committed)
webhook continues: sendRecap / sendAttendeePdf  <-- never waits on memory
                                                       |
                                     Convex scheduler  v
                                 memory:remember (internalAction)
                                   |-- hindsightConfig() null? -> return (silent)
                                   |-- runQuery memory:notes(id) -> null (no meeting / no email / memoryOff)? -> return
                                   |      (inside the query: participantTag(email), callNotes(draft) -> cleanBeat, email drop)
                                   |-- for each { bank, content }:
                                   |      POST {base}/v1/default/banks/{bank}/memories  (Bearer, sync, 60 s)
                                   |      fail -> console.error("hindsight retain failed", { id, reason })
                                   |-- any transient failure and attempt 0 -> scheduler.runAfter(5 min, remember, { id, attempt: 1 })
                                   v
                                 Hindsight: bank swc-customer-communication / swc-solutions-architect
                                   document "call-<id>", tags [swc-<24 hex>], facts extracted by LLM

Next call (same email) -> swc_recall_hindsight -> POST /api/tavus/tools/recall-hindsight
   -> draft:visitorTag(conversationId) -> null if memoryOff / no meeting, else { tag, id }
   -> recallNotes(bank, query, tag): tags [tag], tags_match any_strict, keep results whose tags include tag
   -> failure -> console.error("hindsight recall failed", { id, reason }); visitor hears the FAIL line
   -> cleanBeat(text) -> "From the notes: ..."
```

### Recommended Project Structure
```
convex/
├── lib/hindsight.ts        # NEW: HINDSIGHT_BANKS, hindsightConfig, callNotes, retainNotes, recallNotes, failureReason
├── lib/hindsight.test.ts   # NEW: pure builder and reason mapping
├── lib/tavus.ts            # + memoryOff(), used at :137 and :213
├── memory.ts               # NEW: internalQuery notes, internalAction remember
├── memory.test.ts          # NEW: convex-test writer, gate, logging, retry, round trip, scheduling
├── meetings.ts             # + ref.remember; schedule in the meet transcription_ready branch
├── draft.ts                # visitorTag -> { tag, id }, null when memoryOff()
app/api/tavus/tools/recall-hindsight/route.ts  # uses HINDSIGHT_BANKS + recallNotes, logs { id, reason }
```

### Pattern 1: Schedule from the mutation, after the transcript lands (FIX-05, FIX-06)
**What:** one write per intro call, decoupled from the email path.
**Where:** `convex/meetings.ts:642-653`, verbatim today [VERIFIED: that range]:
```ts
    if (args.event === "application.transcription_ready") {
      const transcript = meeting.transcript ?? args.transcript ?? [];
      const analysed = Boolean(meeting.recap || meeting.recapError);
      const send = analysed && claimable(meeting);
      const fields = {
        ...(meeting.transcript ? {} : { transcript, status: "completed" as const }),
        ...(send ? { recapClaimedAt: now } : {}),
        ...(!meeting.transcript || send ? { recapDueAt: now + (analysed ? RECAP_RETRY_MS : RECAP_WAIT_MS) } : {}),
      };
      if (Object.keys(fields).length) await ctx.db.patch(meeting._id, fields);
      return { duplicate: Boolean(meeting.recapSentAt), recap: send, channel, meeting: { ...meeting, ...fields, transcript, status: "completed" as const } };
    }
```
Add, after the patch: `if (!meeting.transcript) await ctx.scheduler.runAfter(0, ref.remember, { id: meeting._id });`. Convex docs: "Scheduling functions from mutations is atomic with the rest of the mutation" and actions "will be executed at most once" [CITED: https://docs.convex.dev/scheduling/scheduled-functions]. The webhook awaits only this mutation before mailing [VERIFIED: `app/api/tavus/webhook/route.ts:16,22-33`].

### Pattern 2: Notes builder, cleaned and email-free (FIX-05)
`cleanBeat` and its limits, verbatim [VERIFIED: `convex/lib/draft.ts:19,130-135`]:
```ts
export const TEXT_MAX = 400;
export function cleanBeat(text: string, max = TEXT_MAX): { ok: true; text: string } | { ok: false; reason: "empty" | "blocked" } {
  const cleaned = text.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
  if (!cleaned) return { ok: false, reason: "empty" };
  if (BANNED.test(cleaned)) return { ok: false, reason: "blocked" };
  return { ok: true, text: cleaned };
}
```
Builder sketch (the names in the bank and label tables are decisions D-03/D-04 [ASSUMED until written]; the bank strings are verbatim from route.ts:7):
```ts
const EMAIL = /[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}/i;
const NOTE_LINES = {
  "swc-customer-communication": { header: "Notes from an intro call with Spectrum Web Co. Draft notes, not agreed scope.",
    lines: [["goal", "Goal"], ["constraints", "Constraints"], ["openQuestion", "Open question"], ["confirmed", "The visitor confirmed"]] },
  "swc-solutions-architect": { header: "Architecture notes from an intro call with Spectrum Web Co. Draft, not agreed scope.",
    lines: [["candidateArchitecture", "Candidate architecture"], ["firstSlice", "First slice"]] },
} as const;
export function callNotes(draft: DraftCard | undefined): { bank: HindsightBank; content: string }[] {
  // per bank: keep cleanBeat-ok beats that do not match EMAIL; skip the bank when none survive
}
```

### Pattern 3: One memory switch (FIX-05)
Today the check is inline twice [VERIFIED: `convex/lib/tavus.ts:137,213`]:
```ts
        ...(process.env.TAVUS_MEMORY === "off" ? {} : { participant_tags: [await participantTag(visit.email)] }),
```
Extract `export const memoryOff = () => process.env.TAVUS_MEMORY === "off";` with the same exact-match semantics, and use it at both sites, in `memory:notes` and in `draft:visitorTag`. The tag function, verbatim [VERIFIED: `convex/lib/tavus.ts:26-29`]:
```ts
export async function participantTag(email: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(email.trim().toLowerCase()));
  const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `swc-${hex.slice(0, 24)}`;
```
`visitorTag` today, verbatim [VERIFIED: `convex/draft.ts:228-236`]:
```ts
export const visitorTag = query({
  args: { secret: v.string(), conversationId: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const meeting = await byConversation(ctx, args.conversationId);
    if (!meeting?.email) return null;
    return { tag: await participantTag(meeting.email) };
  },
});
```

### Pattern 4: Failure logging with a closed reason set (FIX-06)
```ts
export type HindsightFailure = `status_${number}` | "timeout" | "network" | "bad_response";
export function failureReason(input: Response | unknown): HindsightFailure {
  if (input instanceof Response) return `status_${input.status}`;
  if (input instanceof Error && (input.name === "TimeoutError" || input.name === "AbortError")) return "timeout";
  return "network";
}
// writer:  console.error("hindsight retain failed", { id, reason });
// route:   console.error("hindsight recall failed", { id, reason });
```
This matches the repo's log style, e.g. `console.error("meetings notify failed", { id: args.id, error: errorText(err) })` [VERIFIED: `convex/meetings.ts:582`], minus the free-text `error`, which FIX-06 forbids. The recall route's 4-second `controller.abort()` raises `AbortError`; `AbortSignal.timeout` raises `TimeoutError`; both map to `timeout`.

### Pattern 5: One transient retry, idempotent by `document_id` (FIX-06)
Transient: `timeout`, `network`, `status_408`, `status_429`, `status_5xx`. On the first attempt, if any bank failed transiently: `await ctx.scheduler.runAfter(5 * 60_000, ref.remember, { id, attempt: 1 })`. On `attempt: 1`, never reschedule. Convex actions are not retried by the platform: "actions will be executed at most once, and permanently fail if there are transient errors" [CITED: https://docs.convex.dev/scheduling/scheduled-functions]. Action time limit: 30 minutes in the Convex runtime [CITED: https://docs.convex.dev/production/state/limits], well above the 60 s per-request timeout.

### Anti-Patterns to Avoid
- **Logging the Hindsight response body or `err.message`:** a 422 echoes `input` (the note text); a fetch error message can carry the URL.
- **`tags_match` left at the default `any`:** it returns untagged memories, which in a shared bank means other visitors' facts if anything was ever written untagged.
- **`observation_scopes: "shared"`:** it folds different visitors' facts into one untagged observation.
- **A real `timestamp`:** the extraction LLM anchors dates into facts; recall would then speak dates that `BANNED` misses when spelled out.
- **Passing the email to the action:** compute the tag in `memory:notes` so the action, its args and its logs never carry it.
- **Scheduling on every `transcription_ready`:** Tavus may resend; gate on `!meeting.transcript`.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Visitor identity | A new hash or HMAC | `participantTag` | Recall and Tavus `participant_tags` already use it; a second scheme would never match |
| Content guard | A new regex list | `cleanBeat` / `BANNED` | One guard for card, recall and memory |
| Write idempotency | A "retained" flag and lease in the schema | Hindsight `document_id` upsert | Server-side replace makes retries and duplicates safe |
| Retry plumbing | A sweep leg with attempts and due fields | `ctx.scheduler.runAfter` with `attempt` | Bounded and schema-free |
| Hindsight client | An SDK dependency | `fetch` (as the recall route does) | Two endpoints, a known shape |

**Key insight:** Hindsight already gives isolation (tags plus `any_strict`) and idempotency (`document_id`). The phase only has to send the right tag, the right document id and clean content, and to keep the call off the email path.

## Runtime State Inventory

Not a rename or migration phase; omitted.

## Common Pitfalls

### Pitfall 1: The scheduled module is missing from convex-test globs
**What goes wrong:** `meetings.test.ts` runs `finishAllScheduledFunctions` after `transcription_ready`, and `memory:remember` cannot resolve.
**Why:** `convex/meetings.test.ts:11` globs `["./meetings.ts", "./lib/*.ts", "./crons.ts", "./voice.ts", "./room.ts"]` [VERIFIED: that line].
**How to avoid:** add `"./memory.ts"` to that glob and to `convex/memory.test.ts`'s own glob, which must also include `./meetings.ts`.
**Warning signs:** module-not-found errors from convex-test in existing meetings tests.

### Pitfall 2: Log leakage through provider responses
**What goes wrong:** logging `await res.text()` on a 422 prints the note text; logging `err.message` can print the URL.
**How to avoid:** log only `{ id, reason }` from the closed set; a test spies on `console.error` and asserts the serialised calls contain no email, tag, query or note text.

### Pitfall 3: Env leakage into hermetic tests
**What goes wrong:** a developer shell with `HINDSIGHT_API_URL` set makes the existing meetings tests attempt Hindsight calls. They would get the stub's 500 (`convex/meetings.test.ts:148`) and log noise.
**How to avoid:** `memory.test.ts` sets and deletes `HINDSIGHT_*` and `TAVUS_MEMORY` in `beforeEach`; `meetings.test.ts` deletes `HINDSIGHT_API_URL` in its `beforeEach`.

### Pitfall 4: Recall of a bank that does not exist yet
**What goes wrong:** before the first write, every recall is a `404` and logs `status_404`.
**How to avoid:** accept it, because it is a correct operator signal that ends after the first retain. Document it in MEETINGS-SETUP.

### Pitfall 5: Facts are paraphrased, not stored text
**What goes wrong:** a test or live check expects the exact retained string back.
**How to avoid:** the round-trip test's fake Hindsight returns content verbatim (it tests our scoping, not extraction); the live CALL-07 check looks for the substance of the note. Recall keeps `cleanBeat` on what it speaks.

### Pitfall 6: The live instance may predate the documented fields
**What goes wrong:** an older Hindsight ignores item `tags` or does not return `tags` on results; with D-13's client filter, recall then returns nothing (fail closed). Without D-13 it could leak.
**How to avoid:** at CALL-07, if recall is empty on the same email, check the Hindsight version first. Item-level `tags`, `any_strict` and `"unset"` are documented in 0.10.3 [VERIFIED: openapi.json]; the live version is [ASSUMED].

### Pitfall 7: Draft beats changed after the write
**What goes wrong:** the voice follow-up's tools update the same meeting's draft after the intro write.
**How to avoid:** accepted and deferred (D-02); the same `document_id` makes a later refresh a one-line schedule.

## Code Examples

### Retain call (convex/lib/hindsight.ts)
```ts
// Source: openapi.json RetainRequest/MemoryItem; llms-full.txt retain.mdx (document_id, timestamp "unset")
export async function retainNotes(cfg: { base: string; key: string }, bank: HindsightBank, tag: string, documentId: string, content: string) {
  try {
    const res = await fetch(`${cfg.base}/v1/default/banks/${bank}/memories`, {
      method: "POST",
      headers: { Authorization: `Bearer ${cfg.key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ items: [{ content, context: "Spectrum Web Co intro call notes", tags: [tag], document_id: documentId, timestamp: "unset" }] }),
      signal: AbortSignal.timeout(60_000),
    });
    return res.ok ? { ok: true as const } : { ok: false as const, reason: failureReason(res) };
  } catch (err) {
    return { ok: false as const, reason: failureReason(err) };
  }
}
```

### The writer (convex/memory.ts)
```ts
export const remember = internalAction({
  args: { id: v.id("meetings"), attempt: v.optional(v.number()) },
  handler: async (ctx, { id, attempt = 0 }) => {
    const cfg = hindsightConfig();
    if (!cfg) return null;
    const notes = await ctx.runQuery(ref.notes, { id }); // null when no meeting, no email or memoryOff()
    if (!notes) return null;
    let retry = false;
    for (const item of notes.items) {
      const out = await retainNotes(cfg, item.bank, notes.tag, `call-${id}`, item.content);
      if (!out.ok) {
        console.error("hindsight retain failed", { id, reason: out.reason });
        retry ||= transient(out.reason);
      }
    }
    if (retry && attempt === 0) await ctx.scheduler.runAfter(RETAIN_RETRY_MS, ref.remember, { id, attempt: 1 });
    return null;
  },
});
```

### Env names, verbatim today [VERIFIED: `.env.example:62-64`; `scripts/convex-env.mjs:4-15`]
```
# Hindsight recall bank (optional; recall stays dormant until a writer exists)
HINDSIGHT_API_URL=
HINDSIGHT_API_KEY=
```
```js
const KEYS = [
  "SITE_SERVER_SECRET",
  "SITE_URL",
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "GOOGLE_REFRESH_TOKEN",
  "TAVUS_API_KEY",
  "TAVUS_PAL_ID",
  "TAVUS_OUTBOUND_PAL_ID",
  "TAVUS_FACE_ID",
  "TAVUS_MEMORY",
];
```
Add `"HINDSIGHT_API_URL"` and `"HINDSIGHT_API_KEY"` to `KEYS`; reword only the comment line in `.env.example`. `lib/env-example.test.ts` passes unchanged: both names are already listed and blank.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `document_tags` on the request | Item-level `tags` | Marked deprecated in the 0.10.3 spec | Use `items[].tags` [VERIFIED: openapi.json] |
| `tags_match` default `any` | `any_strict` for shared banks | Documented strict modes | Already used by recall |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | The Hindsight instance the owner configures supports item `tags`, `any_strict`, `timestamp: "unset"` and returns `tags` on recall results (documented at 0.10.3) | Hindsight API, Pitfall 6 | Recall empty at CALL-07 (fail closed), not a leak |
| A2 | A synchronous retain of a note under 3,000 characters finishes inside 60 s | Pattern 5 | A timeout logs and retries once; the replace upsert avoids duplicates |
| A3 | Draft beats are final when the intro `transcription_ready` arrives (mid-call tools stop at call end) | Pattern 1 | A beat stored after the event is missed until a later refresh (deferred) |
| A4 | With `timestamp: "unset"`, extracted facts carry no dates unless the visitor's own beat had one (beats already pass `BANNED`) | Anti-patterns | A spelled-out month could reach speech; recall still runs `cleanBeat` |
| A5 | The SDK name `@vectorize-io/hindsight-client` (only named as rejected) | Alternatives | None; not installed |

## Open Questions

1. **Where Hindsight runs, and the privacy policy (owner only).** (DEFERRED to live phase 38/40; code stays dormant-safe)
   - What we know: `lib/legal.ts:260-270` lists Vercel, Resend, Tavus, Google, X and an SMS provider as the only service providers, and `:278` the overseas disclosure. Hindsight is not named. No v2.2 requirement sets `HINDSIGHT_API_URL` or `HINDSIGHT_API_KEY` in Vercel and Convex, yet CALL-07 depends on them.
   - What's unclear: Hindsight Cloud or self-hosted, its region, and whether the owner wants the policy line added before production is configured.
   - Recommendation: the code ships dormant-safe. The owner names the instance; an operator sets the two names in both Vercel and Convex (`npm run convex:env -- --prod` after D-14); a copy change to `lib/legal.ts` lands before that. Attach this to phase 38 or 40 entry.
2. **Retention of memories.** (DEFERRED; `document_id` preserves future deletion) Hindsight keeps notes until deleted; the policy keeps transcripts up to 24 months (`lib/legal.ts:315`). Fallback: no retention job this phase; `document_id` `call-<meetingId>` keeps a later per-meeting deletion possible.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node / npm | tests, lint, build | yes | (repo toolchain) | — |
| convex, convex-test, vitest | tests | yes | 1.46.0, 0.0.60, 5.0.3 | — |
| Hindsight server | live only (CALL-07) | not configured | — | Tests use a stubbed fetch; code is dormant without env |

**Missing dependencies with no fallback:** none for this code phase.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | vitest 5.0.3 with convex-test 0.0.60 |
| Config file | `vitest.config.mts`: project `convex` (edge-runtime, `convex/**/*.test.ts`), project `node` (`lib/**`, `app/**`) |
| Quick run command | `npx vitest run <file...>` |
| Full suite command | `npm test` |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| FIX-05 | `callNotes` maps beats to the two banks; banned, empty and email-bearing beats are dropped; no name, email, company or topic; empty draft gives `[]`; output has no `BANNED` match | unit | `npx vitest run convex/lib/hindsight.test.ts` | no, Wave 0 |
| FIX-05 | `memory:remember` POSTs `/v1/default/banks/<bank>/memories` with Bearer and `items[0]` = `{ content, tags: [participantTag(email)], document_id: "call-<id>", timestamp: "unset" }`; the body has no `@` and no visitor name | convex-test | `npx vitest run convex/memory.test.ts` | no, Wave 0 |
| FIX-05 | `TAVUS_MEMORY=off`, and separately a blank URL or key: zero Hindsight fetches, no log | convex-test | `npx vitest run convex/memory.test.ts` | no, Wave 0 |
| FIX-05 | Meet first `transcription_ready` schedules exactly one write; a duplicate event and the voice event schedule none (count Hindsight calls after `finishAllScheduledFunctions`) | convex-test | `npx vitest run convex/memory.test.ts` | no, Wave 0 |
| FIX-05 | Round trip with a fake Hindsight: Ada's tag recalls only Ada's note, Grace's only Grace's, a stranger's tag returns `null`; recall sends `any_strict` | convex-test | `npx vitest run convex/memory.test.ts` | no, Wave 0 |
| FIX-05 | `memoryOff()` keeps Tavus `participant_tags` behaviour | unit | `npx vitest run convex/lib/tavus.test.ts` | yes (`:73-114`) |
| FIX-05 | `visitorTag` returns `{ tag, id }`, and `null` when `TAVUS_MEMORY=off` | convex-test | `npx vitest run convex/draft.test.ts` | yes, update `:404-408` |
| FIX-06 | A retain 503 logs exactly `("hindsight retain failed", { id, reason: "status_503" })` and schedules one retry; a 401 logs and does not retry; a timeout maps to `timeout`; serialised logs contain no email, tag or note text | convex-test | `npx vitest run convex/memory.test.ts` | no, Wave 0 |
| FIX-06 | Not blocking: `tavusEvent` returns its `recap` decision with zero Hindsight fetches before scheduled functions run; a failing or hanging Hindsight leaves recap fields untouched and the scheduled action resolves | convex-test | `npx vitest run convex/memory.test.ts convex/meetings.test.ts` | partial (meetings exists) |
| FIX-06 | A recall 500, a timeout and bad JSON each log `("hindsight recall failed", { id, reason })` with the meeting id and the visitor still hears FAIL; dormant, memory off and empty results do not log | route | `npx vitest run app/api/tavus/tools/recall-hindsight/route.test.ts` | yes, extend |
| FIX-05/06 | Env names stay listed and blank | static | `npx vitest run lib/env-example.test.ts` | yes |

### Sampling Rate
- **Per task commit:** `npx vitest run <the files the task touched>`
- **Per wave merge:** `npm test`
- **Phase gate:** `npx tsc --noEmit -p .`, `npm run lint`, `npm test` and `npm run build`, all green before `/gsd:verify-work`. The root tsconfig excludes `convex/` (`tsconfig.json` `exclude`), but it type-checks `convex/lib/hindsight.ts` through the route's import. `convex/memory.ts` is exercised by convex-test and type-checked by the Convex deploy. Do not run `npx convex codegen` (it writes `convex/_generated`).

### Wave 0 Gaps
- [ ] `convex/lib/hindsight.test.ts`: FIX-05 builder and reason mapping
- [ ] `convex/memory.test.ts`: FIX-05 writer, gate, scheduling, round trip; FIX-06 logging, retry, non-blocking
- [ ] `convex/meetings.test.ts:11`: add `"./memory.ts"` to the module glob; delete `HINDSIGHT_*` in `beforeEach`

## Security Domain

### Applicable ASVS Categories (level 1)

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | yes (outbound) | Bearer `HINDSIGHT_API_KEY` from env, never logged |
| V3 Session Management | no | — |
| V4 Access Control | yes | `internalAction`/`internalQuery` (not client-callable); recall route `authorised()`; `visitorTag` `guard(secret)`; tag isolation via `any_strict` plus the client filter (D-13) |
| V5 Input Validation | yes | `cleanBeat` / `BANNED` on write and on recall; email drop; `HINDSIGHT_BANKS` allowlist |
| V6 Cryptography | yes (existing) | SHA-256 `participantTag`; no new crypto |
| V7 Error Handling and Logging | yes | `{ id, reason }` only; never body, message, URL, tag, email or text |
| V8 Data Protection | yes | Email never leaves Convex; only cleaned beats leave; `timestamp: "unset"` |

### Known Threat Patterns

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Another visitor's notes recalled | Information disclosure | Item `tags: [participantTag]` only; recall `any_strict`; client-side tag check; banks never `shared` observations |
| PII in logs | Information disclosure | Closed reason set; no body or message (422 echoes `input`) |
| Email or name sent to Hindsight | Information disclosure | Tag computed in the query; builder drops email-shaped beats; never reads name, phone, company or topic |
| Prompt injection in a beat steering extraction or tags | Tampering | Tags and `document_id` are set by our request, not extracted; recall text still passes `cleanBeat` |
| Banned content reaching speech via memory | Tampering / policy | `cleanBeat` before write and after recall |
| Retry storm or duplicates | Denial of service | One retry, transient only; `document_id` replace |
| Unsalted email hash guessable by a holder of the Hindsight key who knows a candidate address | Information disclosure | Accepted residual (same tag Tavus already holds); HMAC tag deferred |

## Sources

### Primary (HIGH confidence)
- https://hindsight.vectorize.io/openapi.json (v0.10.3): `RetainRequest`, `MemoryItem`, `RetainResponse`, `RecallRequest.tags/tags_match/types`, `RecallResult`, `ValidationError`
- https://hindsight.vectorize.io/llms-full.txt: retain.mdx (`document_id`, `update_mode`, `timestamp`, `tags`, `observation_scopes`, not verbatim), memory-banks (bank auto-create, 404 on read), configuration (API-key tenant extension, chunk sizes)
- https://hindsight.vectorize.io/llms.txt: endpoint table
- https://docs.convex.dev/scheduling/scheduled-functions: atomic scheduling from mutations; actions at most once
- https://docs.convex.dev/production/state/limits: action execution time
- `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/after.md`: `after` duration bound (rejected option)
- Repo files read this session: `app/api/tavus/tools/recall-hindsight/route.ts` (+ test), `convex/draft.ts`, `convex/lib/draft.ts`, `convex/lib/tavus.ts`, `convex/lib/conversation.ts`, `convex/meetings.ts`, `convex/meetings.test.ts`, `convex/draft.test.ts`, `app/api/tavus/webhook/route.ts`, `app/api/meetings/notify/route.ts`, `lib/meetings.ts`, `lib/recap.ts`, `convex/lib/recap.ts`, `lib/tavus-tool-body.ts`, `.env.example`, `scripts/convex-env.mjs`, `lib/env-example.test.ts`, `vitest.config.mts`, `lib/legal.ts`, MEETINGS-SETUP.md, `docs/ming/09-tools-slides-and-voice.md`, `aimee-33-CONTEXT.md`, `aimee-33-RESEARCH.md`, `aimee-33-REVIEW.md` (IN-05)

### Secondary (MEDIUM confidence)
- None beyond the above.

### Tertiary (LOW confidence)
- The live Hindsight instance version and latency (not configured; A1, A2).

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH. No new dependency; installed versions read.
- Architecture: HIGH. Seams read line by line; Convex scheduling semantics cited.
- Hindsight API: HIGH for the documented contract, MEDIUM for the eventual live instance.
- Pitfalls: HIGH. Each traced to a file line or a spec field.

**Research date:** 2026-10-13
**Valid until:** 2026-11-12 (Hindsight is moving fast; re-check the OpenAPI version before CALL-07)
