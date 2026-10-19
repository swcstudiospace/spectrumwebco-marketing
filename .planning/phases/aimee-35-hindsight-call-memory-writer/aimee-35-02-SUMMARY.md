---
phase: aimee-35-hindsight-call-memory-writer
plan: 2
subsystem: hindsight-recall
tags: [convex, hindsight, recall, tavus-tool, env, docs, vitest, convex-test]
requires: [aimee-35-01]
provides:
  - recall route on the shared helper with meeting-id failure logging and dormant fail-closed
  - draft:visitorTag returning { tag, id } with the memory-off gate
  - Hindsight env names synced and call-memory behaviour documented
affects: []
actuals:
  tokens: 22000
  tasks: 3
  commits: 0
tech-stack:
  added: []
  patterns: [shared-helper recall with client tag filter, meeting-id failure logging, secret-guarded visitor identity, names-only env docs]
key-files:
  created: []
  modified: [app/api/tavus/tools/recall-hindsight/route.ts, app/api/tavus/tools/recall-hindsight/route.test.ts, convex/draft.ts, convex/draft.test.ts, scripts/convex-env.mjs, .env.example, MEETINGS-SETUP.md, docs/ming/09-tools-slides-and-voice.md]
key-decisions:
  - "Recall fails closed on dormant config without a fetch and without a log; memory-off reaches the route as a null visitor, so the route reads no switch itself"
  - "Recall failure keeps the existing FAIL reply with reason empty while the log carries the meeting id and closed-set reason"
  - "visitorTag returns the meeting id alongside the tag with the memory gate placed after the secret guard, so a wrong secret still throws"
requirements-completed: [FIX-05, FIX-06]
coverage:
  - id: T1
    description: "Gated recall end to end from visitorTag to spoken note"
    requirement: "FIX-05"
    verification:
      - kind: unit
        ref: "npx vitest run app/api/tavus/tools/recall-hindsight/route.test.ts convex/draft.test.ts (tagged fake result speaks the cleaned note; blank config speaks FAIL with zero fetches; memory-off visitorTag is null and the route speaks FAIL with zero fetches; untagged results never spoken)"
        status: pass
    human_judgment: false
  - id: T2
    description: "Recall failure logging, tag filter and visitorTag identity"
    requirement: "FIX-06"
    verification:
      - kind: unit
        ref: "npx vitest run app/api/tavus/tools/recall-hindsight/route.test.ts convex/draft.test.ts (500/timeout/bad-JSON each log { id, reason } with FAIL spoken; wrong-tag and untagged stay silent; dormant, null-visitor and empty paths log nothing and leak nothing; visitorTag carries the meeting id and is null when memory is off)"
        status: pass
    human_judgment: false
  - id: T3
    description: "Env sync entries and call-memory docs"
    requirement: "FIX-05"
    verification:
      - kind: unit
        ref: "npx vitest run lib/env-example.test.ts (both Hindsight names listed and blank; setup guide names both banks, tag, document_id shape, off behaviour, both log lines and the expected 404; tools doc names both banks under the same hashed tag)"
        status: pass
    human_judgment: false
duration: 45min
completed: 2026-10-13
status: complete
---

# Phase 35 Plan 02: Hindsight Recall on the Shared Helper Summary

**The recall route now reads banks and config from the shared helper, logs failures with the meeting id, and fails closed when dormant or memory is off — with the visitor identity, env sync and operator docs to match.**

## Tracer: end-to-end gated recall, one path only (D-08, D-09, D-13)

- `convex/draft.ts`: `visitorTag` imports `memoryOff` alongside `participantTag`, returns null right after the secret guard when memory is off, and returns `{ tag, id }` from the resolved meeting. The guard stays first so a wrong secret still throws.
- `app/api/tavus/tools/recall-hindsight/route.ts`: local `BANKS` and `recallHindsight` deleted; imports `HINDSIGHT_BANKS`, `hindsightConfig` and `recallNotes` through the existing `@/convex/lib` alias style. The visitor load is typed `{ tag, id } | null`; null config speaks the existing FAIL line with reason `empty` and no fetch; `recallNotes` failures log `hindsight recall failed` with `{ id: found.value.id, reason }` once and speak FAIL; the `cleanBeat` pass before speaking is unchanged. `scripts/tavus-pal.mjs` keeps its literal bank enum untouched.
- `app/api/tavus/tools/recall-hindsight/route.test.ts`: default visitor mock is `{ tag: "swc-fixture-tag", id: "meet1" }`; every success fixture carries `tags: [tag]` so the D-13 filter keeps it; the per-visitor mock returns `{ tag, id }` pairs.

## Task 2: Recall failure logging, tag filter and visitorTag cases (D-08, D-10, D-13)

- Route test: recall 500 logs `{ id: "meet1", reason: "status_500" }` exactly once while the visitor still hears FAIL; an `AbortError` rejection logs `timeout`; a non-JSON body logs `bad_response`; another visitor's tag and an untagged result are never spoken; dormant config, null visitor and empty results log nothing, and stringified log calls contain neither the tag, the query nor any note text.
- `convex/draft.test.ts`: `visitorTag` ref type is `{ tag, id } | null`; the either-conversation test uses `toMatchObject` for the tag plus an id assertion with both ids resolving to the same meeting; the cross-meeting equality compares `tag` only (different meetings carry different ids); the no-`@` assertion stays; `TAVUS_MEMORY` is deleted in `beforeEach` and a new case proves `visitorTag` is null when memory is off.

## Task 3: Env sync entries and call-memory docs (D-14)

- `scripts/convex-env.mjs`: `KEYS` gains `HINDSIGHT_API_URL` and `HINDSIGHT_API_KEY` after `TAVUS_MEMORY`; the skip-unset loop already handles them.
- `.env.example`: only the Hindsight comment reworded to the D-14 wording (optional, Vercel for recall plus Convex for the writer, blank keeps both dormant); both values stay blank.
- `MEETINGS-SETUP.md`: new `### Hindsight call memory` section right after `TAVUS_MEMORY` naming the written beats, both banks, the participant tag, the `call-<meetingId>` document id, the off behaviour, both `{ id, reason }` log lines and the expected `status_404` before the first write; the Convex env block gains both `npx convex env set` lines with a note that both names are also set in Vercel for recall.
- `docs/ming/09-tools-slides-and-voice.md`: one sentence appended to the `memory` paragraph naming both banks under the same hashed tag. No price, date, effort or team-size wording on any touched surface.

## Deviations

- **None — plan executed as written.** No new dependency; `package.json` and the lockfile untouched. No live provider calls; all Hindsight traffic stays behind the stubbed fetch. Tests prove behaviour, never source text. No `process.env.NAME`-style illustrative literals in comments, keeping the env-example scanner green.
- **Out of scope, left for its owner:** `lib/legal.ts` still does not list Hindsight as a service provider (RESEARCH open question, owner-gated); the live CALL-07 check stays in phase 40.

## Review fixes (WR-01, IN-01, IN-02)

- **WR-01 malformed recall results fail closed as bad_response:** `recallNotes` now validates `Array.isArray(results)` after parsing and rejects any non-object or null item with `bad_response`, so a 200 with null, object or scalar `results` (or null items) no longer throws a TypeError into the transport catch and logs `network`. Item filtering uses an `in`-narrowed `isTagged` guard instead of inline casts. New unit cases pin null `results`, object `results` and a null item, each asserting `bad_response` and no note.
- **IN-01 timestamp wording:** the MEETINGS-SETUP.md call-memory section now says the request sends `timestamp: "unset"` (no event date), matching `retainNotes`.
- **IN-02 narrowed bank type:** `recallNotes` takes `HindsightBank` (not `HindsightBank | string`); new exported `isHindsightBank` predicate guards the recall route's call site, replacing the inline tuple check with identical allowlist behaviour. Unit tests cover the predicate; all existing bank arguments were already valid literals.

## Security advisory fix

- **Obfuscated-address leak closed:** `callNotes` checked the email shape on the raw beat before `cleanBeat` stripped `<>`, so `ada@<x>example.com` passed the check and was retained as a real address. The drop now runs on the cleaned text as well as the raw beat. New unit case proves `reach me at ada@<x>example.com` is dropped entirely and no retained line contains an address.

## Verify commands for the orchestrator

- `npx vitest run app/api/tavus/tools/recall-hindsight/route.test.ts convex/draft.test.ts`
- `npx vitest run lib/env-example.test.ts`
- Gates owned by the orchestrator: `tsc`, lint, full suite, build, harness.
