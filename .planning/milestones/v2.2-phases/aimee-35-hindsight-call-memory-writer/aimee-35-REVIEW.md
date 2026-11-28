---
phase: aimee-35-hindsight-call-memory-writer
reviewed: 2026-11-26T00:00:00Z
depth: deep
files_reviewed: 16
files_reviewed_list:
  - .env.example
  - MEETINGS-SETUP.md
  - app/api/tavus/tools/recall-hindsight/route.test.ts
  - app/api/tavus/tools/recall-hindsight/route.ts
  - convex/draft.test.ts
  - convex/draft.ts
  - convex/lib/hindsight.test.ts
  - convex/lib/hindsight.ts
  - convex/lib/tavus.test.ts
  - convex/lib/tavus.ts
  - convex/meetings.test.ts
  - convex/meetings.ts
  - convex/memory.test.ts
  - convex/memory.ts
  - docs/ming/09-tools-slides-and-voice.md
  - scripts/convex-env.mjs
findings:
  critical: 1
  warning: 3
  info: 2
  total: 6
status: issues_found
---

# Phase 35: Code Review Report

**Reviewed:** 2026-11-26
**Depth:** deep
**Files Reviewed:** 16 (phase 35 source changes at HEAD, against
`aimee-35-01-PLAN.md` / `aimee-35-02-PLAN.md` and their SUMMARYs;
the pre-existing `aimee-35-REVIEW.md` / `aimee-35-VERIFICATION.md` were
treated as stale inputs, not authority — every claim below was re-verified
against the current source)
**Status:** issues_found (1 CRITICAL, 3 WARNING, 2 INFO)

## Summary

Reviewed the Hindsight call-memory writer end to end at HEAD:
`convex/lib/hindsight.ts` (shared helper) and its tests, `convex/memory.ts`
(scheduled writer) and its convex-test round trip, the `tavusEvent` schedule
in `convex/meetings.ts`, `draft:visitorTag` in `convex/draft.ts`, `memoryOff`
in `convex/lib/tavus.ts`, the recall route on `recallNotes`, env sync
(`.env.example`, `scripts/convex-env.mjs`) and both doc surfaces. Cross-module
call chains were traced (`tavusEvent` ↔ `memory:remember` ↔ `memory:notes`;
recall route ↔ `visitorTag` ↔ `recallNotes` ↔ `cleanBeat`).

Verified sound at HEAD (no findings): the prior stale-review findings are all
fixed in the current source — `recallNotes` rejects non-array `results` and
null items as `bad_response` (`convex/lib/hindsight.ts:140-141`),
MEETINGS-SETUP.md now says `timestamp: "unset"`, `recallNotes` takes the
narrow `HindsightBank` with the `isHindsightBank` predicate at the route call
site (`app/api/tavus/tools/recall-hindsight/route.ts:14`), and the
obfuscated-address (`<>`) email-drop runs on both raw and cleaned text
(`convex/lib/hindsight.ts:78`). Log hygiene holds: both failure logs emit
exactly `{ id, reason }` from the closed set, `failureReason` never reads
`res.text()`, the tag is computed inside `memory:notes` so the email never
leaves Convex, and dormant config / `memoryOff()` return before any `fetch`.
Isolation holds: retain sends exactly one tag per bank and recall re-checks
every result's `tags` fail-closed. The `draft` schema is strict (all string
fields, `convex/schema.ts:134-151`), so `callNotes` cannot be fed a
non-string beat through the database. `loadTool` catches internally
(`lib/tavus-tool-body.ts`), so the recall route's un-guarded await is safe.

## Critical Issues

### CR-01 (BLOCKER): Whitespace-split email addresses escape the D-03/D-04 drop and are retained

**File:** `convex/lib/hindsight.ts:40`, `convex/lib/hindsight.ts:78`
**Issue:** The email drop tests `EMAIL =
/[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}/i` against the raw beat and the cleaned
beat. `cleanBeat` (`convex/lib/draft.ts`) collapses every whitespace run to
a single space before the test runs, so any address whose characters are
split by whitespace in the stored beat becomes `ada@ example.com` (or
`ada @example.com`) after cleaning — and neither form matches `EMAIL`,
because the pattern requires the local part, `@`, and domain to be
contiguous non-space characters. The beat survives and is retained to
Hindsight, directly violating D-03 ("Never written: … email") and the
summary's own "no address ever leaves Convex" claim. The `<>` variant of
this bypass was already treated as a security fix in plan 02; the
whitespace variant is the same class of escape and remains open. A
full-width `@` (`ada＠example.com`) is a second variant of the same hole.
**Fix:**
```ts
// Test a normalised copy: remove whitespace and fold full-width separators,
// so a split address cannot survive cleaning in a reconstructable form.
const EMAIL_PROBE = (text: string) =>
  EMAIL.test(text.replace(/\s+/g, "").replace(/＠/g, "@"));
if (EMAIL_PROBE(raw) || EMAIL_PROBE(cleaned.text)) continue;
```
Removing all whitespace can only add drops (fail-closed), never retain
more. Add unit cases: `reach ada@\nexample.com`, `ada @example.com`,
`ada＠example.com` all drop whole, with the retained content asserted to
contain no `@`.

## Warnings

### WR-01: The single retry re-POSTs banks that already succeeded and re-logs failures that were already final

**File:** `convex/memory.ts:47-57`
**Issue:** `remember` folds all per-bank outcomes into one `retry` boolean
(`retry = retry || isTransientHindsightFailure(out.reason)`), then on a
transient failure re-runs the whole action, re-POSTing every bank —
including banks whose retain just succeeded (idempotent via `document_id`,
so no duplicate data) and banks whose failure was non-transient. Consequences:
a bank that succeeded on attempt 0 gets a second `hindsight retain failed`
log line if its retry POST then fails, misattributing a failure to a call
that was in fact retained; and a coexisting non-transient failure (e.g.
`status_401`) is logged twice while the retry is caused only by the other
bank's transient failure. FIX-06's log fidelity ("logs every failed retain
with { id, reason }") is degraded into per-call noise that an operator
cannot trust. The mixed outcome (one bank succeeds, one transient-fails)
is not covered by any test — `convex/memory.test.ts:182` seeds a
single-beat draft (one bank only), so the re-POST path is unexercised.
**Fix:** Track per-bank outcomes and, on retry, retain only the failed
banks; or pass the failed bank set through the retry args
(`{ id, attempt, banks: [...] }`) and skip banks already retained.
```ts
const failed: { bank: HindsightBank; reason: HindsightFailure }[] = [];
for (const item of found.items) {
  const out = await retainNotes(config, item.bank, found.tag, `call-${id}`, item.content);
  if (!out.ok) {
    console.error("hindsight retain failed", { id, reason: out.reason });
    failed.push({ bank: item.bank, reason: out.reason });
  }
}
const retry = failed.some((f) => isTransientHindsightFailure(f.reason));
if (retry && attempt === 0) {
  await ctx.scheduler.runAfter(RETAIN_RETRY_MS, ref.remember, { id, attempt: 1 });
}
```
with the retry path retaining only banks in `failed`.

### WR-02: `hindsightConfig` strips exactly one trailing slash and accepts a plain-http base, sending the bearer key in cleartext

**File:** `convex/lib/hindsight.ts:17`
**Issue:** `process.env.HINDSIGHT_API_URL?.trim().replace(/\/$/, "")`
strips one trailing slash, not all. A value copied with a doubled slash
(`https://hindsight.example.test//`) normalises to
`https://hindsight.example.test/`, and every request goes to
`//v1/default/banks/...`, which answers `status_404`. That failure is the
worst possible kind: MEETINGS-SETUP.md documents a 404 as "expected until
the first call is retained", so a misconfigured URL presents as expected
dormancy-then-something and is easily misread as healthy. Separately, no
scheme is enforced: `HINDSIGHT_API_URL=http://...` is accepted and the
`Authorization: Bearer <key>` header is then sent over cleartext HTTP, with
no warning at config time. There is no test for either case.
**Fix:**
```ts
const rawBase = process.env.HINDSIGHT_API_URL?.trim();
const base = rawBase?.replace(/\/+$/, "");
const key = process.env.HINDSIGHT_API_KEY?.trim();
if (!base || !key || !base.startsWith("https://")) return null;
```
Add `hindsightConfig` unit cases for `//` suffix and `http://` base.

### WR-03: Beats captured after the first `transcription_ready` are never retained — no re-read after the writer runs

**File:** `convex/meetings.ts:656`, `convex/memory.ts:31-41`
**Issue:** The writer runs once per call, scheduled on the first
`transcription_ready` that stores a transcript (`if (store)`), and reads
the draft as it stands at action-run time. Draft beats are written by
`captureBeat` tool calls during the conversation; a tool call already in
flight when the call ends (or any late `confirmCard`/shape edit) can land
after the writer has read the draft. That beat is then silently never
retained: a duplicate `transcription_ready` does not reschedule
(`store` is false once a non-empty transcript exists), `notes` returns
null on an empty draft without scheduling any retry, and nothing re-reads
the draft after `remember` runs. The stored bank copy is frozen at a
possibly-incomplete snapshot while FIX-05's truth promises "that call's
draft-card beats … are POSTed". D-01 chose first-arrival-only, so this is
accepted by design — but it is a real data-loss path with no compensating
mechanism (no post-call sweep leg, no draft-change reschedule), and it
should be dispositioned explicitly rather than left implicit.
**Fix (one of):** on `captureBeat`/`confirmCard`/`setPlan`/`chooseShape`
mutations for a meeting whose transcript already exists, schedule
`ref.remember` again (upsert makes it cheap); or accept and document the
snapshot semantics in MEETINGS-SETUP.md ("beats captured after the
transcript lands are not retained") with a follow-up ticket.

## Info

### IN-01: The `memory:remember` function reference is defined twice

**File:** `convex/meetings.ts:53`, `convex/memory.ts:20`
**Issue:** Both modules define `remember: makeFunctionReference<"action",
{ id: Id; attempt?: number }, null>("memory:remember")` independently.
Renaming the action or changing its args requires editing both, and a
missed site fails only at scheduler runtime, not at compile time.
**Fix:** Export the ref from `convex/memory.ts` and import it in
`convex/meetings.ts` (or accept as-is, since the duplication is two
identically-typed lines and already drifted once).

### IN-02: Array items pass the recall shape check, then vanish without a `bad_response`

**File:** `convex/lib/hindsight.ts:141`
**Issue:** `results.some((item) => typeof item !== "object" || item === null)`
rejects nulls and scalars but not arrays (`typeof [] === "object"`). An
array item then survives the `bad_response` gate and is silently dropped by
`isTagged` (no `"tags"` key), yielding `text: null` instead of the
`bad_response` the comment at line 139-140 promises for "any shape
problem". Fail-closed either way, so this is a consistency defect only.
**Fix:**
```ts
if (results.some((item: unknown) => typeof item !== "object" || item === null || Array.isArray(item))) {
  return { ok: false, reason: "bad_response" };
}
```

---

_Reviewed: 2026-11-26_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: deep_
_Scope: phase-35 source changes at HEAD, re-verified against current source (stale REVIEW/VERIFICATION treated as inputs only)_
