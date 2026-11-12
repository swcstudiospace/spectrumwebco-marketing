---
phase: aimee-35-hindsight-call-memory-writer
verified: 2026-11-12T08:18:04Z
status: human_needed
score: 4/4 roadmap success criteria code-verified at HEAD b8ab49f; plan truths 8/9 verified (1 present, behavior-unverified: 35-02.4 scripts/convex-env.mjs sync); 4 human items open (live CALL-07 recall, owner-named Hindsight instance and API contract, operator env set, owner privacy-policy decision)
covered_files: [".env.example", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-01-PLAN.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-01-SUMMARY.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-02-PLAN.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-02-SUMMARY.md", "MEETINGS-SETUP.md", "app/api/tavus/tools/recall-hindsight/route.ts", "convex/draft.ts", "convex/lib/hindsight.ts", "convex/lib/tavus.ts", "convex/meetings.ts", "convex/memory.ts", "docs/ming/09-tools-slides-and-voice.md", "scripts/convex-env.mjs"]
covered_digest: "v3:sha256:75355311ce8e317eaebdb33da28fa37361f438eb3a4c55c87cde911079b55a9c"
behavior_unverified: 1
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 4/4 roadmap success criteria code-verified at HEAD a0104f6 (digest v3:sha256:57164036515e58d97448b964f43e1225eca3f689384fb11dfce8437a96ec36db)
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  note: "Re-derived at HEAD b8ab49f; the prior verdict at a0104f6 was not copied. Covered-file changes since a0104f6: MEETINGS-SETUP.md (one line), convex/lib/tavus.ts (memoryOff and both participant_tags sites read at HEAD, unchanged in logic), convex/meetings.ts (the intro schedule and the voice early return read at HEAD). convex/memory.ts, convex/lib/hindsight.ts, convex/draft.ts, app/api/tavus/tools/recall-hindsight/route.ts, scripts/convex-env.mjs and docs/ming/09-tools-slides-and-voice.md were re-read at HEAD. The digest moved because covered contents changed. None of the changes alters a phase-35 truth. The status stays human_needed because the owner-gated live proofs and the privacy-policy decision remain open."
human_verification:
  - test: "CALL-07 live recall: on the owner-named Hindsight instance, complete an intro call as a verified visitor, then join again through the emailed link and ask for the earlier note."
    expected: "The second call's swc_recall_hindsight returns substance of the first call's retained note; a join from the booking reply or a different address hears no note."
    why_human: "Needs a configured live Hindsight server, a live Tavus call and a real returning visitor. Phase 40 owner check. Not run here; no live calls made."
  - test: "Hindsight API contract on the owner's instance (RESEARCH assumption A1): one retain per bank with items[].tags, document_id and timestamp \"unset\", then a recall with tags_match any_strict that returns tags on each result."
    expected: "Each retain returns 2xx; the recall returns the tagged item with its tags array; a stranger tag returns no text. Any 4xx on retain is logged as status_<code> and must be fixed before CALL-07."
    why_human: "External live service; the 0.10.3 OpenAPI shape is cited from docs, not observed. Owner names the instance. Not run here."
  - test: "Operator sets HINDSIGHT_API_URL and HINDSIGHT_API_KEY in Vercel (recall) and in the Sydney Convex deployment loyal-scorpion-703 (writer) via npm run convex:env -- --prod."
    expected: "Both names set in both places; blank values keep both paths dormant (no fetch, no log)."
    why_human: "Operator write to production env, owner-gated until the instance is named. The stdin value handling in scripts/convex-env.mjs was checked offline against the Convex CLI help; the production write itself was not run."
  - test: "Owner decision on the privacy-policy line for Hindsight as a service provider in lib/legal.ts."
    expected: "Approved wording, or an explicit deferral recorded by the owner."
    why_human: "Owner-gated copy and legal decision. Not a phase-35 success criterion; RESEARCH open question 1 defers it to the phase 38/40 entry."
overrides: []
behavior_unverified_items:
  - truth: "35-02.4 env names synced by scripts/convex-env.mjs KEYS (HINDSIGHT_API_URL, HINDSIGHT_API_KEY)"
    test: "Run the operator sync (npm run convex:env -- --prod) once the instance is named, and confirm both names land in Vercel and Convex."
    expected: "Both names set in both deployments; no value appears in the logs."
    why_human: "No test runs the sync script; the .env.example names and the docs text are covered statically."
---

# Phase 35: Hindsight Call Memory Writer — Verification Report

**Phase Goal:** A returning visitor's recall finds their own notes from earlier calls and never another visitor's, and a memory failure never holds up the recap or the emails (FIX-05, FIX-06; IN-05 is the parenthetical alias of FIX-06).
**Verified:** 2026-11-12T08:18:04Z
**Verified against:** HEAD `b8ab49f`
**Status:** human_needed. Every roadmap success criterion is code-verified at HEAD, and the seven phase suites pass (210/210). Four human items stay open: the live CALL-07 recall, the Hindsight contract on the owner's instance, the production env set, and the owner privacy-policy decision.
**Re-verification:** Yes. The prior verdict at `a0104f6` was re-derived from the code at HEAD, not copied.

## Evidence basis

- **Targeted suites at HEAD (this pass):** `npx vitest run` over the seven phase suites (`convex/memory.test.ts`, `convex/lib/hindsight.test.ts`, `convex/lib/tavus.test.ts`, `convex/draft.test.ts`, `convex/meetings.test.ts`, `app/api/tavus/tools/recall-hindsight/route.test.ts`, `lib/env-example.test.ts`). Exit 0; 7 files, 210 tests passed. The full workspace suite was not run in this pass.
- **Static reads at HEAD `b8ab49f`:** every file:line below was read at this HEAD.
- **Covered digest:** `gsd-tools.cjs query verification.fingerprint .planning/phases/aimee-35-hindsight-call-memory-writer` over the ten non-planning covered files. Output `v3:sha256:75355311ce8e317eaebdb33da28fa37361f438eb3a4c55c87cde911079b55a9c`.
- **verify.artifacts / verify.key-links:** both plans return `total: 0` (the must_haves artifacts and key_links are prose, not structured entries), so Steps 4 and 5 were evaluated by hand.
- **Not run:** live Hindsight, Tavus, Resend, Mobile Message, Daily or Supabase calls; any deploy or env write; `scripts/convex-env.mjs` against a real deployment; any build.

## Goal Achievement

### Roadmap Success Criteria

| # | Success criterion | Status | Evidence |
|---|-------------------|--------|----------|
| 1 | After an intro call ends, that call's notes, through the banned-content guard and with no email address, are retained in the Hindsight bank that recall reads, tagged only with the visitor's participant tag | ✓ VERIFIED (code + stubbed-fetch test); live retention is human items 1 and 2 | Trigger: `convex/meetings.ts:643` `if (!meeting.transcript) await ctx.scheduler.runAfter(0, ref.remember, { id: meeting._id })`, in the intro `transcription_ready` branch; the voice branch returns at `:591-612` before it. Query: `convex/memory.ts` `notes` returns null on `memoryOff()`, no email, unverified email, or no items; otherwise `{ tag: participantTag(email), items }`. Cleaning: `convex/lib/hindsight.ts` `callNotes` reads the six draft beats and drops any beat whose raw or cleaned text carries an email-shaped token. Retain: `convex/lib/hindsight.ts` `retainNotes` POSTs one item per bank with `tags: [tag]`, `document_id: call-<id>`, `timestamp: "unset"`. |
| 2 | A recall for the same participant tag returns those notes, and a recall for another visitor's tag returns none of them | ✓ VERIFIED (stubbed-fetch round trip); live recall is human item 1 | `convex/lib/hindsight.ts` `recallNotes`: body `tags: [tag]`, `tags_match: "any_strict"`; keeps only results whose `tags` array includes the requested tag; drops untagged results (fail closed); caps at two. Route passes the visitor's tag from `draft:visitorTag` (`app/api/tavus/tools/recall-hindsight/route.ts`). Isolation test: `convex/memory.test.ts` "isolates visitors by tag on a fake-Hindsight round trip". |
| 3 | With `TAVUS_MEMORY=off`, nothing is retained after a call | ✓ VERIFIED | `convex/lib/tavus.ts:9` `memoryOff`. Used at both `participant_tags` sites (`convex/lib/tavus.ts:148`, `:254`). Writer: `convex/memory.ts` `notes` returns null before any DB read. Recall: `convex/draft.ts:226` `visitorTag` returns null when off, so the route speaks FAIL with no fetch. Tests: `convex/memory.test.ts`, `convex/draft.test.ts`. |
| 4 | A failed retain or recall is logged with the meeting id and the failure reason only (never the visitor's email, tag or note text), and the owner recap and attendee emails still go out without delay | ✓ VERIFIED (code + tests); no live failure exercised | Writer: `convex/memory.ts` `remember` logs `console.error("hindsight retain failed", { id, reason })`, retries once after `RETAIN_RETRY_MS` only for transient reasons, never throws, never patches the meeting. Scheduled with `runAfter(0)` from the mutation, so the recap and emails never await Hindsight. Recall: route logs `{ id, reason }` only. `failureReason` maps to a closed set and `res.text()` is never read. |

### Plan must-haves

| Plan item | Status | Evidence |
|-----------|--------|----------|
| 35-01.1 Retain under the participant tag, one call per bank, `document_id` upsert (D-03/D-04/D-05) | ✓ VERIFIED | `convex/lib/hindsight.ts` `callNotes`, `retainNotes`; `convex/memory.test.ts` retain-body assertions |
| 35-01.2 Only verified meetings are read by the writer (MEM-02) | ✓ VERIFIED | `convex/memory.ts` `notes` (`emailVerifiedAt` check) |
| 35-01.3 Writer scheduled once per intro call, after the voice early return (D-01/D-02) | ✓ VERIFIED | `convex/meetings.ts:643`; voice early return `:591-612`; `convex/memory.test.ts` scheduling tests |
| 35-01.4 Failure log `{ id, reason }` from closed set, one transient retry, never throws/patches, recap not waiting (D-10/D-11/D-12) | ✓ VERIFIED | `convex/memory.ts` `remember`; `convex/lib/hindsight.ts` `isTransientHindsightFailure`; `convex/memory.test.ts` |
| 35-01.5 Fake-Hindsight round trip isolates by tag, stranger null (D-06/D-13) | ✓ VERIFIED | `convex/memory.test.ts` "isolates visitors by tag on a fake-Hindsight round trip" |
| 35-02.1 Recall route on shared helper, fails closed when dormant or memory off, keeps tag-matching results, FAIL line unchanged (D-08/D-09/D-13) | ✓ VERIFIED | `route.ts`, `convex/lib/hindsight.ts` `recallNotes`; `app/api/tavus/tools/recall-hindsight/route.test.ts` |
| 35-02.2 Failed recall logs `{ id, reason }` with meeting id from `visitorTag` (D-08/D-10) | ✓ VERIFIED | `route.ts` `console.error("hindsight recall failed", …)`; `convex/draft.ts:229` returns `id` |
| 35-02.3 `draft:visitorTag` returns `{ tag, id }`, null when off (D-08) | ✓ VERIFIED | `convex/draft.ts:226,229`; `convex/draft.test.ts` |
| 35-02.4 Env names synced and documented (D-14) | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Docs and `.env.example` verified statically (`.env.example:99-100`, `lib/env-example.test.ts`, `MEETINGS-SETUP.md:195-196`, `docs/ming/09-tools-slides-and-voice.md`). `scripts/convex-env.mjs:16-17` lists both names, but no test runs the sync. See behavior_unverified_items. |

Score: 4/4 roadmap success criteria verified; 8/9 plan truths verified, 1 present but behavior-unverified.

### Prior review findings

- WR-01 (valid-JSON wrong-shape recall body mapped to `network`): resolved. `convex/lib/hindsight.ts` `recallNotes` returns `bad_response` for non-array or null-item results.

## Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `convex/lib/hindsight.ts` | HINDSIGHT_BANKS, hindsightConfig, callNotes, retainNotes, recallNotes, failureReason | ✓ VERIFIED | All exports present; wired from `memory.ts` and the route |
| `convex/memory.ts` | internalQuery `notes`, internalAction `remember`, RETAIN_RETRY_MS | ✓ VERIFIED | Both exports present; `RETAIN_RETRY_MS = 5 * 60_000` |
| `convex/meetings.ts` | `ref.remember` entry and first-arrival schedule | ✓ VERIFIED | `:53` ref, `:643` schedule |
| `app/api/tavus/tools/recall-hindsight/route.ts` | imports HINDSIGHT_BANKS/hindsightConfig/recallNotes; meeting-id logging | ✓ VERIFIED | Imports `hindsightConfig, isHindsightBank, recallNotes`; logs `{ id, reason }` |
| `convex/draft.ts` | visitorTag returns `{ tag, id }`, memory gate after secret guard | ✓ VERIFIED | `guard` at `:224`, `memoryOff` at `:226` |
| `scripts/convex-env.mjs` | KEYS lists both Hindsight names | ✓ VERIFIED (static) | `:16-17`; sync not executed |
| `.env.example` | blank HINDSIGHT_* names with D-14 comment | ✓ VERIFIED | `:99-100` |

## Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `meetings.ts` intro transcription_ready | `memory:remember` | `ctx.scheduler.runAfter(0, ref.remember, { id })` | ✓ WIRED | `convex/meetings.ts:643` |
| `memory:remember` | `memory:notes` | `ctx.runQuery(ref.notes, { id })` | ✓ WIRED | `convex/memory.ts` |
| `memory:notes` | `participantTag` | tag computed inside the query | ✓ WIRED | `convex/memory.ts`; `convex/lib/tavus.ts:33` |
| `retainNotes` | Hindsight `/memories` | fetch with `tags: [tag]`, `document_id` | ✓ WIRED | `convex/lib/hindsight.ts` |
| `draft:visitorTag` | recall route | returns `{ tag, id }` consumed by `route.ts` | ✓ WIRED | `route.ts`; `convex/draft.ts:229` |
| `memoryOff` | writer + recall | `tavus.ts:9` read in `notes`, `visitorTag`, `participant_tags` | ✓ WIRED | `convex/memory.ts`, `convex/draft.ts:226`, `convex/lib/tavus.ts:148,254` |

## Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `convex/memory.ts` `remember` | `found.items` | `ctx.runQuery(notes)` reads `meeting.draft` | Yes (DB query) | ✓ FLOWING |
| `route.ts` | `out.text` | `recallNotes` fetch response `results[].text` | Yes (live fetch; stubbed in tests) | ✓ FLOWING |

## Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Phase suites pass at HEAD | `npx vitest run` on the seven phase test files | 7 files, 210 tests passed | ✓ PASS |
| Operator env sync (`scripts/convex-env.mjs --prod`) | not run | — | ? SKIP (needs a production deployment; routed to human) |

## Probe Execution

No probe scripts declared or implied for this phase. Skipped.

## Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| FIX-05 | 35-01, 35-02 | Intro-call notes retained under the visitor tag; recall returns own notes only; memory off retains nothing | ✓ SATISFIED (code + stubbed round trip); live proof is CALL-07 (owner) | Criteria 1–3 above; `REQUIREMENTS.md` marks FIX-05 complete |
| FIX-06 | 35-01, 35-02 | Failures logged with meeting id and reason only; never blocks recap or emails | ✓ SATISFIED (code + tests) | Criterion 4 above; `REQUIREMENTS.md` marks FIX-06 complete |

No orphaned requirements: REQUIREMENTS.md maps only FIX-05 and FIX-06 to Phase 35, and both appear in both plans. CALL-07 is a Phase 40 owner check and is not counted as passed here.

## Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `convex/memory.ts` | `return null` lines | Dormancy and fail-closed gates | Info | Intentional, not stubs; each is covered by a test |
| `convex/memory.test.ts` | "never blocks the recap path..." | Test name is stronger than its assertions | Info | Shows the mutation returns before any fetch and the action resolves null. Non-blocking holds structurally (`runAfter(0)`). Not a gap. |

No TODO, FIXME, XXX, TBD or placeholder markers in the covered implementation files.

## Human Verification Required

1. **CALL-07 live recall (phase 40, owner).** Test: on the owner-named Hindsight instance, complete an intro call as a verified visitor, then join again through the emailed link and ask for the earlier note. Expected: the second call's `swc_recall_hindsight` speaks substance of the first call's note. A join from the booking reply or a different address hears no note. Not run here.
2. **Hindsight API contract on the owner's instance (RESEARCH A1).** Test: one retain per bank with `items[].tags`, `document_id` and `timestamp: "unset"`, then a recall with `tags_match: "any_strict"`. Expected: retain returns 2xx; recall returns each tagged item with its tags; a stranger tag returns no text. Any 4xx is logged as `status_<code>` and must be fixed before CALL-07.
3. **Operator env set.** Test: set `HINDSIGHT_API_URL` and `HINDSIGHT_API_KEY` in Vercel and in Convex deployment `loyal-scorpion-703` via `npm run convex:env -- --prod`. Expected: both names set in both places; blank values keep both paths dormant. Owner-gated.
4. **Privacy-policy line (owner decision).** Test: owner decides the wording for Hindsight as a service provider in `lib/legal.ts`. Expected: approved wording or an explicit deferral. Not a phase-35 success criterion; RESEARCH open question 1 defers it to phase 38/40.

### Behavioral unverified count

`behavior_unverified: 1`. The one truth with no behavioural test is 35-02.4's `scripts/convex-env.mjs` KEYS entry. Routed to human item 3.

### Gaps Summary

No code gaps. Every code criterion passes at HEAD `b8ab49f` and the targeted suites pass. The remaining work is owner-gated and listed as human items; CALL-07 and the privacy-policy line stay open.

---

_Verified: 2026-11-12T08:18:04Z_
_Verifier: Claude (gsd-verifier), against HEAD `b8ab49f`_

## Historical evidence from the incoming branch

The following excerpts preserve the incoming branch’s conflicting report text as historical evidence. Dates, commits, digests, findings and any approvals in these excerpts apply only to their original context; they do not verify the merged tree or close any outstanding human or security gate.

### Incoming report excerpt (original conflict at line 3)

````````text
verified: 2026-11-04T21:25:38Z
status: human_needed
score: 4/4 roadmap success criteria code-verified at HEAD 69d2a54; 4 human items open (live CALL-07 recall, owner-named Hindsight instance and API contract, operator env set, owner privacy-policy decision)
covered_files: [".env.example", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-01-PLAN.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-01-SUMMARY.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-02-PLAN.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-02-SUMMARY.md", "MEETINGS-SETUP.md", "app/api/tavus/tools/recall-hindsight/route.ts", "convex/draft.ts", "convex/lib/hindsight.ts", "convex/lib/tavus.ts", "convex/meetings.ts", "convex/memory.ts", "docs/ming/09-tools-slides-and-voice.md", "scripts/convex-env.mjs"]
covered_digest: "v3:sha256:4ef8ece8c0f1187603daebd2fdd0fd20797e850917020d2ba18bf18648bdccbb"
behavior_unverified: 1
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 4/4 roadmap success criteria verified (verified against dea6f92; digest v3:sha256:7d43a32e...)
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  note: "Fresh re-derivation at committed HEAD 69d2a54 in a clean worktree. The prior verdict was not copied. The digest moved because covered files changed after dea6f92 (draft.ts guard import, convex-env.mjs value piping, tavus.ts reformat and TAVUS_REQUEST_MS). Every phase-35 code path re-read at HEAD is unchanged in behaviour, and all 205 targeted tests pass. The status is downgraded from passed to human_needed because the phase's live recall proof and operator steps are owner-gated and now recorded as open human items."
````````

### Incoming report excerpt (original conflict at line 43)

````````text
    why_human: "Operator write to production env, owner-gated (instance not yet named). The stdin value handling in scripts/convex-env.mjs was checked offline against the installed Convex CLI help (`convex env set <name>` with value omitted reads stdin); the production write itself was not run."
  - test: "Owner decision on the privacy-policy line for Hindsight as a service provider (lib/legal.ts), before production is configured."
    expected: "Owner approves wording or defers. Not a phase-35 success criterion; RESEARCH open question 1 defers it to the phase 38/40 entry."
    why_human: "Owner-gated legal and copy decision."
````````

### Incoming report excerpt (original conflict at line 65)

````````text

**Verified at:** committed HEAD `69d2a54`, detached clean worktree `/tmp/swc-verify-35`. This record covers committed HEAD only. The owner's uncommitted working-tree edits (`app/globals.css`, `app/news/news.css`, `lib/motion/reveal.ts`, `lib/motion/spine.ts`) are excluded. Nothing was written to the owner repo, and no code was changed.

**Status:** human_needed. Every roadmap success criterion is code-verified and test-backed at HEAD. Four human items remain open. Three of them are the owner-gated live proofs and operator steps the assignment keeps out of scope: the live CALL-07 recall, the Hindsight contract on the owner's instance, and the production env set. The fourth is an owner copy decision that the RESEARCH deferred.

## Evidence basis

- **Targeted suites re-run at HEAD (one run, the phase's own files):** `env -u CONVEX_DEPLOY_KEY npx vitest run convex/memory.test.ts convex/lib/hindsight.test.ts convex/lib/tavus.test.ts convex/draft.test.ts convex/meetings.test.ts app/api/tavus/tools/recall-hindsight/route.test.ts lib/env-example.test.ts`. Exit 0. `Test Files 7 passed (7)`, `Tests 205 passed (205)`. Log at `/tmp/swc-verify-out/35/vitest-targeted.log`.
- **Covered digest:** `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/phases/aimee-35-hindsight-call-memory-writer` with the ten non-`.planning` covered files. Printed verbatim above. The earlier record's digest (`7d43a32e…`) was taken at `dea6f92` and is superseded.
- **Static reads at HEAD:** every file:line below was read in the clean worktree.
- **Not run:** live Hindsight, Tavus, Resend, Mobile Message, Daily or Supabase calls; lint, typecheck, full suite, Playwright, build; any deploy or env write. The Convex CLI was consulted offline (`--help` only).
````````

### Incoming report excerpt (original conflict at line 97)

````````text
| 1 | After an intro call ends, that call's notes, through the banned-content guard and with no email address, are retained in the Hindsight bank that recall reads, tagged only with the visitor's participant tag | ✓ VERIFIED (code + stubbed-fetch test); live retention is human item 1/2 | Trigger: `convex/meetings.ts:639` `if (!meeting.transcript) await ctx.scheduler.runAfter(0, ref.remember, { id })`, inside the meet branch after the voice early-return at `:587`. Query: `convex/memory.ts:23-32` `notes` returns null on `memoryOff()` (`:26`), no email (`:28`), unverified email (`:29`), or no items (`:31`); otherwise `{ tag: participantTag(email), items }` (`:32`). Cleaning: `convex/lib/hindsight.ts:66-84` `callNotes` reads only the six D-03 beats, runs `cleanBeat(raw, TEXT_MAX)` (`:74`), drops a beat matching `EMAIL` on raw or cleaned text (`:78`), returns one labelled block per bank. Retain: `convex/lib/hindsight.ts:89-106` POSTs `${base}/v1/default/banks/${bank}/memories` with Bearer key (`:99`), body `tags: [tag]`, `document_id`, `timestamp: "unset"` (`:101`), `AbortSignal.timeout(60_000)` (`:103`). Two banks are the same two the recall route accepts (`hindsight.ts:5`). Tests: `convex/memory.test.ts:141-170` (two POSTs, tag equals `participantTag("ada@example.com")`, `document_id` `call-<id>`, `timestamp` `unset`, serialised body has no `@`, no name, no split/on-screen text); `convex/lib/hindsight.test.ts:45-97` (split, drops banned/empty/email beats, obfuscated-address drop at `:75`, no BANNED match). |
| 2 | A recall for the same participant tag returns those notes, and a recall for another visitor's tag returns none of them | ✓ VERIFIED (stubbed-fetch round trip); live recall is human item 1 | `convex/lib/hindsight.ts:116-156` `recallNotes`: body `tags: [tag]`, `tags_match: "any_strict"` (`:128`); keeps only results whose `tags` array includes the requested tag (`:146`), drops results without tags (fail closed, `:140-141`), caps at two results and 500 characters. Route passes the visitor's tag: `app/api/tavus/tools/recall-hindsight/route.ts:26`. Isolation test: `convex/memory.test.ts:342-375` "isolates visitors by tag on a fake-Hindsight round trip": Ada's tag returns Ada's note and not Grace's; Grace's the reverse; a stranger tag returns `{ ok: true, text: null }`; every recall body asserted `tags_match: "any_strict"`. Also `convex/memory.test.ts:396-415` impostor (unverified email) retains nothing and cannot pollute Ada's recall. Route tests: `app/api/tavus/tools/recall-hindsight/route.test.ts:126` (asks only for the resolved tag), `:216` (another visitor's or untagged result never spoken). |
| 3 | With `TAVUS_MEMORY=off`, nothing is retained after a call | ✓ VERIFIED | Single switch: `convex/lib/tavus.ts:9` `memoryOff = () => process.env.TAVUS_MEMORY === "off"` (exact match). Used at both `participant_tags` sites: `convex/lib/tavus.ts:144` (`startRoom`) and `:243` (`startConsentedVoice`). Writer: `convex/memory.ts:26` returns null before any DB read; `:43-44` `remember` returns before `ctx.runQuery` when `hindsightConfig()` is null (missing or blank `HINDSIGHT_API_URL`/`HINDSIGHT_API_KEY`, `convex/lib/hindsight.ts:16-21`). Recall: `convex/draft.ts:226` `visitorTag` returns null when `memoryOff()`, so the route speaks FAIL without a fetch (`route.ts:20-21`). Tests: `convex/memory.test.ts:172-180` (off yields null from `notes`), `:255-294` (off, empty URL and blank key: zero Hindsight calls and zero `console.error`); `convex/draft.test.ts:421-425` "returns null when memory is off"; `convex/lib/tavus.test.ts:58-67` (exact-off semantics, `OFF` and blank are not off), `:99` and `:165` (`participant_tags` omitted when off). |
| 4 | A failed retain or recall is logged with the meeting id and the failure reason only (never the visitor's email, tag or note text), and the owner recap and attendee emails still go out without delay | ✓ VERIFIED (logging, retry and non-blocking structure; live failure modes are human item 2) | Retain log: `convex/memory.ts:51` `console.error("hindsight retain failed", { id, reason: out.reason })`. Recall log: `app/api/tavus/tools/recall-hindsight/route.ts:28` `console.error("hindsight recall failed", { id: found.value.id, reason: out.reason })`. Closed reason set: `convex/lib/hindsight.ts:12`; `failureReason` `:25-29` maps Response to `status_<code>`, TimeoutError/AbortError to `timeout`, else `network`; `res.text()` is never called (no occurrence in the file). Recall `bad_response` at `:136`, `:140-141`. Single transient retry: `convex/memory.ts:52` (`isTransientHindsightFailure`, `hindsight.ts:32-38`: timeout, network, 408, 429, 5xx) and `:57` (`attempt === 0` gate, `RETAIN_RETRY_MS` = 5 min at `:12`, retry carries `attempt: 1`). Never patches the meeting and never throws: `memory.ts` has no `ctx.db.patch`; `remember` returns null on every path. Non-blocking: the writer runs via `scheduler.runAfter(0)` at `meetings.ts:639`, so the mutation returns its recap decision before any fetch (`meetings.ts:626-660`); the webhook route, notify route, `lib/meetings.ts` and the sweep do not reference `memory:remember` (grep, non-test sources). Tests: `convex/memory.test.ts:182-239` ("logs a 503 with one retry and a 401 with none": exact `{ id, reason: "status_503" }`, two POSTs, then silence; 401 logs once, no retry; serialised logs carry no email, bank, URL or note text), `:241-253` (timeout), `:322-340` (recap decision returned before any fetch, action resolves null on failure); `app/api/tavus/tools/recall-hindsight/route.test.ts:170-187` (500 logs `{ id: "meet1", reason: "status_500" }` while FAIL is still spoken; tag and query absent from logs), `:189-214` (AbortError to timeout, bad JSON to bad_response), `:216-250` (silent paths log nothing); `convex/lib/hindsight.test.ts:108-128` (closed set and transient marking), `:253` (malformed results fail closed as bad_response). |

**Score:** 4/4 roadmap success criteria code-verified at HEAD. Four human items open (see below).

### Plan must-haves (35-01 truths 1-5, 35-02 truths 1-4)

| Truth | Status | Evidence |
|-------|--------|----------|
| 35-01.1 Retain POST per surviving bank, tag, `call-<meetingId>`, `timestamp` unset (D-03/D-04/D-05) | ✓ | `hindsight.ts:66-106`; `memory.test.ts:141` |
| 35-01.2 Zero fetch and zero log when off or config blank (D-07) | ✓ | `tavus.ts:9`, `memory.ts:26,43-44`; `memory.test.ts:255` |
| 35-01.3 Meet first `transcription_ready` schedules one `memory:remember`; duplicate and voice schedule none (D-01/D-02) | ✓ | `meetings.ts:639` (inside `!meeting.transcript`), voice early return `:587-`; `memory.test.ts:296-320` |
| 35-01.4 Failure log `{ id, reason }` from closed set, one transient retry, never throws or patches, recap not waiting (D-10/D-11/D-12) | ✓ | `memory.ts:44-59`; `memory.test.ts:182-253, 322` |
| 35-01.5 Fake-Hindsight round trip isolates by tag, stranger null (D-06/D-13) | ✓ | `memory.test.ts:342-375` |
| 35-02.1 Recall route on shared helper, fails closed when dormant or memory off, keeps tag-matching results, FAIL line unchanged (D-08/D-09/D-13) | ✓ | `route.ts:2,20-31`, `hindsight.ts:146`; `route.test.ts:80, 97, 108, 126, 216` |
| 35-02.2 Failed recall logs `{ id, reason }` with meeting id from `visitorTag` (D-08/D-10) | ✓ | `route.ts:28`, `draft.ts:229` (`id: meeting._id`); `route.test.ts:170, 189` |
| 35-02.3 `draft:visitorTag` returns `{ tag, id }`, null when off (D-08) | ✓ | `draft.ts:226,229`; `draft.test.ts` "resolves the same visitor tag through either conversation id" and "returns null when memory is off" (`:421-425`) |
| 35-02.4 Env names synced and documented (D-14) | ✓ for `.env.example` (names present and blank, `.env.example:98-100`, covered by `lib/env-example.test.ts`); ✓ for docs text (`MEETINGS-SETUP.md:138-139, 195-198`, `docs/ming/09-tools-slides-and-voice.md:9`). Behavioural check of `scripts/convex-env.mjs` KEYS: none (see behavior_unverified). | `scripts/convex-env.mjs:16-17`; `lib/env-example.test.ts:66-96` |

### Prior review findings at HEAD (`aimee-35-REVIEW.md`)

- WR-01 (valid-JSON wrong-shape recall body mapped to `network`): resolved. `convex/lib/hindsight.ts:140-141` returns `bad_response`; test `convex/lib/hindsight.test.ts:253`.
- IN-01 (setup doc said "no timestamp" while the request carries `timestamp: "unset"`): resolved. `MEETINGS-SETUP.md:139` now reads `timestamp: "unset"` (no event date).
- IN-02 (`recallNotes` bank typed `string`): resolved. `convex/lib/hindsight.ts:116-118` takes `bank: HindsightBank`; the route narrows with `isHindsightBank` at `route.ts:17`.

### Requirements coverage

| Requirement | Source plan | Status | Evidence |
|-------------|-------------|--------|----------|
| FIX-05 | 35-01, 35-02 | ✓ code-verified; live recall is human item 1 | SC1-SC3 |
| FIX-06 (IN-05) | 35-01, 35-02 | ✓ code-verified | SC4 |
| CALL-07 | later phase (40) | OUT OF SCOPE for phase 35; human item 1 | Owner check, live round trip, not counted as passed |
````````

### Incoming report excerpt (original conflict at line 172)

````````text
| `convex/memory.ts` | 26, 29, 31, 44 | `return null` dormancy and fail-closed gates | Info | Intentional, not stubs; each is covered by a test |
| `convex/memory.test.ts` | 336-339 (test "never blocks the recap path...") | Test name is stronger than its assertions | Info | The test shows the mutation returns before any fetch and that the action resolves null. It does not seed an analysed recap to prove the recap send is unaffected while Hindsight hangs. The non-blocking property holds structurally (`meetings.ts:639` `runAfter(0)`, and `memory.ts` never patches or awaits from the mutation). Not a gap; the owner may add that seeded test. |
| `convex/memory.test.ts` | 57-62, 182-239 | Retry asserted by call count, not by the `RETAIN_RETRY_MS` delay | Info | The single retry and its exact count are proven. The 5-minute delay constant is not asserted. Not a gap. |

No TODO, FIXME, placeholder or stub in the covered implementation files.

### Data-flow trace (Level 4)

| Artifact | Data variable | Source | Status |
|----------|---------------|--------|--------|
| retain body | six draft beats | `meeting.draft` via `ctx.db.get` (`memory.ts:27`) | ✓ FLOWING, verified meetings only |
| retain body | cleaned labelled lines | `callNotes` (`hindsight.ts:66-84`) | ✓ FLOWING, no `@` in bodies (`memory.test.ts:165`) |
| recall spoken note | Hindsight results | `recallNotes` tag filter (`hindsight.ts:146`) then `cleanBeat` (`route.ts:32`) | ✓ FLOWING, tag-filtered and capped |

### Behavioral spot-checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Phase 35 targeted suites at HEAD (7 files) | `npx vitest run convex/memory.test.ts convex/lib/hindsight.test.ts convex/lib/tavus.test.ts convex/draft.test.ts convex/meetings.test.ts app/api/tavus/tools/recall-hindsight/route.test.ts lib/env-example.test.ts` | exit 0; 7/7 files, 205/205 tests | ✓ PASS |
| Convex env set accepts a value from stdin | `./node_modules/.bin/convex env set --help` (offline) | Help documents `npx convex env set NAME` with the value piped on stdin | ✓ consistent with `scripts/convex-env.mjs` change; production write not run |

### Changes since the prior verified commit (`dea6f92` to `69d2a54`)

Covered files changed (`git diff --stat dea6f92 69d2a54`): `convex/draft.ts` (guard moved into `./lib/guard`; `visitorTag` at `:221-231` unchanged in logic), `convex/lib/tavus.ts` (`TAVUS_REQUEST_MS` added at `:5`; `participant_tags` sites re-indented, logic unchanged), `convex/meetings.ts` (the diff does not touch the memory schedule; `:639` is present), `scripts/convex-env.mjs` (value now piped by stdin; quoted-value parsing), `MEETINGS-SETUP.md` (text). No covered-file change alters a phase-35 code path, and the targeted suites pass at HEAD.

### Gaps Summary

No code gaps. Every code criterion passes at HEAD, and the targeted tests pass. Nothing is owed by the owner for the code itself. The remaining work is owner-gated and listed as human items.

### Human Verification Required

1. **CALL-07 live recall (phase 40, owner).** Test: on the owner-named Hindsight instance, complete an intro call as a verified visitor, then join again through the emailed link and ask for the earlier note. Expected: the second call's `swc_recall_hindsight` speaks substance of the first call's note. A join from the booking reply or a different address hears no note. Why human: live Hindsight, live Tavus, real returning visitor. Owner action: none until the instance is named. Not run here.
2. **Hindsight API contract on the owner's instance (RESEARCH A1).** Test: one retain per bank with `items[].tags`, `document_id` and `timestamp: "unset"`, then a recall with `tags_match: "any_strict"`. Expected: retain returns 2xx; recall returns each tagged item with its `tags` array; a stranger tag returns no text. Any retain 4xx shows in logs as `status_<code>` and must be fixed before CALL-07. Why human: external live service; the request shape is cited from the 0.10.3 docs, not observed. Owner names the instance. Not run here.
3. **Operator env set.** Test: set `HINDSIGHT_API_URL` and `HINDSIGHT_API_KEY` in Vercel (recall) and in Convex deployment `loyal-scorpion-703` (writer) via `npm run convex:env -- --prod`. Expected: both names set in both places. Blank values keep both paths dormant (no fetch, no log). Why human: production env write, owner-gated until the instance is named.
4. **Privacy-policy line (owner decision).** Test: owner decides the wording for Hindsight as a service provider in `lib/legal.ts`, before production is configured. Expected: approved wording or an explicit deferral. Not a phase-35 success criterion; RESEARCH open question 1 defers it to the phase 38/40 entry. Why human: owner-gated copy and legal decision.

### Behavioral unverified count

`behavior_unverified: 1`. The one truth with no behavioural test is 35-02.4's `scripts/convex-env.mjs` KEYS entry (names are listed, but no test runs the sync script). The `.env.example` names are covered by `lib/env-example.test.ts`, and the docs text is static.

---

_Verified: 2026-11-04T21:25:38Z_
_Verifier: Claude (gsd-verifier), method per context; worktree `/tmp/swc-verify-35` at `69d2a54`_
````````

