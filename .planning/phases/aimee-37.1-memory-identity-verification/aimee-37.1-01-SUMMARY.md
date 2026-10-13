---
phase: aimee-37.1-memory-identity-verification
plan: 1
subsystem: memory-identity-verification
tags: [convex, memory, tavus, hindsight, recall, email-verification, convex-test]
requires: []
provides:
  - per-meeting emailKey minted at insert, returned by book, never backfilled on repeat
  - claim-side idempotent emailVerifiedAt mark on open and claimed paths with Brief.verified
  - fail-closed participant_tags gates on startRoom, startConsentedVoice and the summon
  - fail-closed writer (memory:notes) and recall (draft:visitorTag) gates on numeric emailVerifiedAt
  - emailCardPath fragment-link builder for plan 02 with no ./room import cycle
affects: [aimee-37.1-02 visitor mail keying via emailCardPath and book emailKey return]
actuals:
  tokens: 52000
  tasks: 3
  commits: 0
tech-stack:
  added: []
  patterns: [insert-only raw secret with repeat reuse, claim-side idempotent mark before create, fail-closed verified !== true gates, shape pre-validation plus XOR compare, explicit field picks on public queries]
key-files:
  created: []
  modified: [convex/schema.ts, convex/meetings.ts, convex/room.ts, convex/lib/room.ts, convex/lib/tavus.ts, convex/voice.ts, convex/memory.ts, convex/draft.ts, convex/lib/draft.ts, convex/lib/room.test.ts, convex/lib/tavus.test.ts, convex/lib/draft.test.ts, convex/meetings.test.ts, convex/memory.test.ts, convex/draft.test.ts]
key-decisions:
  - "emailKey stored raw via second newToken() at insert only; repeat reuses, legacy repeats stay keyless per D-02"
  - "Verification mark lands inside claimRoom on open and claimed only; blocked, pending and missing never mark"
  - "Every participant_tags spread gates on verified !== true behind memoryOff, so a forgotten caller sends no tags"
  - "Writer and recall gates read numeric emailVerifiedAt at run time with no new log line"
  - "emailCardPath lives in convex/lib/draft.ts with an inline shape literal, never importing ./room (cycle)"
requirements-completed: [MEM-01, MEM-02]
coverage:
  - id: T1
    description: "Key mint, claim-side mark and tags on the new path"
    requirement: "MEM-01"
    verification:
      - kind: unit
        ref: "npx vitest run convex/meetings.test.ts (32-hex key distinct from cardToken reused on repeat; keyed new-path join marks with tags on the single create; keyless join identical result untagged unmarked)"
        status: not-run (executor contract: orchestrator runs gates)
    human_judgment: false
  - id: T2
    description: "Three-path verification, repeat semantics and leak pins"
    requirement: "MEM-01"
    verification:
      - kind: unit
        ref: "npx vitest run convex/meetings.test.ts (rejoin and adopted marks with no second create; idempotent stamp; early/over/pending never mark; wrong/malformed/missing identical; no key in failure logs; stranger differs; legacy repeat keyless and unverifiable; roomInfo/buildPlanForToken/joinResult leak neither field)"
        status: not-run (executor contract: orchestrator runs gates)
    human_judgment: false
  - id: T3
    description: "Summon, voice, writer, recall gates and the link builder"
    requirement: "MEM-02"
    verification:
      - kind: unit
        ref: "npx vitest run convex/meetings.test.ts convex/memory.test.ts convex/draft.test.ts convex/lib/room.test.ts convex/lib/tavus.test.ts convex/lib/draft.test.ts (summon gap pair; voice pair; writer null with zero fetches plus impersonation round trip; recall null on both ids plus publicCard absence; matcher/builder unit tables)"
        status: not-run (executor contract: orchestrator runs gates)
    human_judgment: false
duration: 90min
completed: 2026-10-13
status: complete
---

**Per-meeting email key with a claim-side verification mark, and fail-closed memory gates on every creator, the writer and recall — the impersonator's call joins untagged, retains nothing and recalls nothing.**

## Task 1: Key mint, claim-side mark and tags on the new path

- `convex/schema.ts`: `emailKey` (`v.optional(v.string())`) and `emailVerifiedAt` (`v.optional(v.number()))` right after `cardToken`, each with a one-line legacy-rows-fail-closed comment.
- `convex/lib/room.ts`: `EMAIL_KEY` 32-hex literal plus boolean `emailKeyMatches(stored, presented)` — false unless both match the shape, then the repo XOR loop, never throwing, no new imports.
- `convex/meetings.ts`: `emailKey: newToken()` at the create insert only (repeat branch untouched, legacy stays keyless); `book` returns `emailKey: final?.emailKey ?? ""`; `MeetingDoc` gains both optional fields; `CreateArgs` and the create validator untouched.
- `convex/room.ts`: `claimRoom` and `joinRoom` take `emailKey: v.optional(v.string())` (shape-checked in-handler, never a validator echo); `proven` computed once; open branch patches `emailVerifiedAt` when proven and unset; claimed branch folds it into the existing `roomClaimedAt` patch; `Brief` gains `verified: proven || numeric emailVerifiedAt`; new-path `startRoom` gets `verified: meeting.verified`. `JoinResult` byte-identical.
- `convex/lib/tavus.ts`: `Visit.verified?: boolean` with an absent-means-unverified comment; only the `startRoom` spread gated on `memoryOff() || visit.verified !== true`.
- `convex/meetings.test.ts`: `Booked`/`Doc` gain the key fields; `beforeEach` deletes `TAVUS_MEMORY`; `joinRoom` ref widened with `emailKey?`; flipped tags assertion now passes the key with a verified-mark assertion; three tracer cases (mint/reuse, keyed new-path with tags, keyless identical untagged unmarked).

## Task 2: Three-path verification, repeat semantics and leak pins

- All in `convex/meetings.test.ts` plus a `buildPlanForToken` ref: keyed rejoin of an untagged summon room marks with no second create; keyed adopted join marks with no second create; second verified join keeps the first stamp under fake timers; early/over/pending with the key never mark and create nothing; wrong/malformed/missing keys return per-iteration-identical results untagged and unmarked; failing keyed create logs no key; stranger gets a different key; seeded-keyless legacy repeat returns `""` and never verifies for any presented key; `roomInfo`, `buildPlanForToken` and the join result stringify without the key or either field name.

## Task 3: Summon, voice, writer, recall gates and the link builder

- `convex/meetings.ts`: summon `startRoom` gets `verified: typeof meeting.emailVerifiedAt === "number"` from the fresh `claimSummon` row.
- `convex/lib/tavus.ts`: `startConsentedVoice` spread gated identically to `startRoom`.
- `convex/voice.ts`: hand-written `Meeting` gains `verified`, computed numerically in the claimed return and passed into `startConsentedVoice`; the voice room never marks.
- `convex/memory.ts`: `notes` returns null without a numeric `emailVerifiedAt`, no new log line.
- `convex/draft.ts`: `visitorTag` widens the email check with the numeric verification check; guard order, recall route and `contactForResource` untouched.
- `convex/lib/draft.ts`: `emailCardPath(token, emailKey)` beside `cardPath` with an inline 32-hex literal, plain-path fallback, never a query string, no `./room` import.
- Tests: `lib/room.test.ts` matcher table (identical true; off-by-one, absent, uppercase, 31/33-char, k-prefixed, double-malformed false); `lib/tavus.test.ts` default-tags cases renamed to verified with `verified: true`, per-function unverified cases (absent and false), memory-off kept with `verified: true`; `lib/draft.test.ts` builder cases; `memory.test.ts` default seed verified, unverified write case (null notes, zero Hindsight fetches, silent logs) and impersonation round trip (unverified victim-email call retains nothing, verified victim recall intact); `draft.test.ts` seed and isolation inserts verified, unverified row null on both conversation ids, `publicCard` absence case; `meetings.test.ts` summon-gap pair (now-mode summon tagless, seeded-verified summon tagged) and voice pair (tagless unverified, tagged verified).

## Public (non-secret-guarded) meetings-row readers — Main's enumeration

Every query, mutation or action below is reachable with only the `cardToken` (or nothing) and reads a meetings row. Each was checked for row spreads; all use explicit field picks, and each is pinned by an absence test asserting the stringified result contains neither the key value nor the `emailKey` / `emailVerifiedAt` field names:

| # | Surface | Args | Returns | Why safe |
|---|---------|------|---------|----------|
| 1 | `draft:publicCard` | `token` | allowlisted `PUBLIC_KEYS` draft fields + `voiceUrl` | never touches row identity fields; pinned in `convex/draft.test.ts` ("keeps emailKey and emailVerifiedAt out of the public card", seeded row patched to carry a real key first) |
| 2 | `room:roomInfo` | `token` | `factsOf` spread (`status`, `startsAt`, `endsAt`, `hasRoom`) + `ready` | explicit pick, no row spread; pinned in `convex/meetings.test.ts` |
| 3 | `meetings:buildPlanForToken` | `token` | explicit `{ name, planId, draft, siteUrl }` | explicit pick; pinned in `convex/meetings.test.ts` |
| 4 | `room:joinRoom` | `token`, `emailKey?` | `JoinResult` only | exact `toEqual` assertions pin the shape on every path; absence loop in `convex/meetings.test.ts` |

Secret-guarded surfaces that do carry the key (server-to-server only, out of scope, no change): `meetings:get` returns the whole row to the booking/notify routes; `meetings:book` returns `emailKey` to the Next route for the visitor mail (plan 02 consumes it); `meetings:tavusEvent` spreads the row into `meeting` for our own webhook route behind the webhook secret. `claimRoom`/`claimVoice` are internal mutations, unreachable from the client. No public return spreads a row.

## Deviations

- **Swallowed `cardToken` line (repaired):** the insert edit replaced instead of inserting, dropping `cardToken: newToken()`; re-read raw caught it and the line was restored beside `emailKey: newToken()`, verified raw. Same failure mode as phase 33's warning.
- **Flipped `:1576` tags assertion fixed in Task 1:** the plan assigned it to Task 2, but the tracer cases needed the suite coherent first; the join now passes the key with a verified-mark assertion, and the keyless no-tags case sits beside it. Same end state.
- **`publicCard` absence pinned in `draft.test.ts`, not `meetings.test.ts`:** that suite's module glob lacks `./draft.ts`, and adding it would pull the draft module graph into the meetings suite (PATTERNS Gotcha 18). Main's required pin lives where the module is already loaded.
- **Wrong-key loop uses per-iteration conv ids:** `tavusSeq` increments across iterations in one test, so the literal `conv1` expectation only holds for the first case; each iteration now expects its own `convN` plus a total-create count.
- **Adopted marker uses literal `—`/`·`:** first draft used unicode escapes; normalized to the file's literal style.
- **Voice unverified loop variable renamed to `candidate`:** the first draft shadowed the outer `visit` fixture and passed the wrong variable; fixed before finishing.
- **No new dependency, no new env name, no key in any log/error/validator path; `contactForResource` and `JoinResult` shapes unchanged.**

## Verify commands for the orchestrator

- `npx vitest run convex/meetings.test.ts`
- `npx vitest run convex/meetings.test.ts convex/memory.test.ts convex/draft.test.ts convex/lib/room.test.ts convex/lib/tavus.test.ts convex/lib/draft.test.ts`
- Gates owned by the orchestrator: `tsc`, lint, full suite, build, harness.
