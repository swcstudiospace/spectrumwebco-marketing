---
phase: 35-hindsight-call-memory-writer
verified: 2026-10-31T11:15:51Z
status: passed
score: 4/4 roadmap success criteria verified
covered_files: [".env.example", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-01-PLAN.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-01-SUMMARY.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-02-PLAN.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-02-SUMMARY.md", "MEETINGS-SETUP.md", "app/api/tavus/tools/recall-hindsight/route.ts", "convex/draft.ts", "convex/lib/hindsight.ts", "convex/lib/tavus.ts", "convex/meetings.ts", "convex/memory.ts", "docs/ming/09-tools-slides-and-voice.md", "scripts/convex-env.mjs"]
covered_digest: "v3:sha256:7d43a32ea85c9a6faca3372cac6a821201d0dca459ddbd32d690555aec7d8c17"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 10/10
  gaps_closed: []
  gaps_remaining: []
  regressions: []
human_verification: []
---

# Phase 35: Hindsight Call Memory Writer Verification Report

**Phase Goal:** A returning visitor's recall finds their own notes from earlier calls and never another visitor's, and a memory failure never holds up the recap or the emails (FIX-05, FIX-06; IN-05 is the parenthetical alias of FIX-06 in REQUIREMENTS.md and of the same criterion in ROADMAP.md).
**Verified:** 2026-10-31T11:15:51Z
**Status:** passed
**Re-verification:** Yes. Prior report (verified 2026-10-15, passed 10/10, covered_digest `v3:sha256:39446f7a…`) is stale. Verified against HEAD `dea6f92`, clean working tree on all covered paths.

## Why the digest is stale

The stored digest is reproducible. `verification.fingerprint` over the same 10 implementation inputs, run on a `git archive` of the prior commit `084577d`, returns `v3:sha256:39446f7a5fdd3502d3a702699a079b47083512f1d5e705de66bc6aa2c3e5f197`. The same command at HEAD returns `v3:sha256:7d43a32ea85c9a6faca3372cac6a821201d0dca459ddbd32d690555aec7d8c17`. The fingerprint algorithm and file set are therefore unchanged; the mismatch is caused by source changes to covered files between `084577d` and `dea6f92` (195 commits on the branch, including `46b708a`, `941c74c`, `a44de80`, `dc7a53d`, `1cdf374`, `4e1f2e0`).

Covered files that changed (`git diff 084577d HEAD`):
- `convex/meetings.ts`: +45/-43. The `sweep` plan-SMS retry was refactored and now reads ended outbound calls. The phase-35 schedule site at `:637` is unchanged.
- `convex/lib/tavus.ts`: +7/-3. Added `TAVUS_REQUEST_MS`, changed the Social Narratives track text, and changed the timeouts. The `memoryOff` helper and both `participant_tags` sites (`:145`, `:221`) keep the same logic.
- `app/api/tavus/tools/recall-hindsight/route.ts`: +4/-2. Body read moved to `readToolRequest` with a 413 `too_large` path. The FAIL line is byte-identical.
- `MEETINGS-SETUP.md`: +49/-10 (setup text; the Hindsight section is present and matches).
- `.env.example`: +58/-13 (env text; both Hindsight names are present and blank at `:98-100`).
- `docs/ming/09-tools-slides-and-voice.md`: +5/-5 (emailed-link wording).

Covered files that did not change: `convex/draft.ts`, `convex/lib/hindsight.ts`, `convex/memory.ts`, `scripts/convex-env.mjs`, and the four phase-35 PLAN/SUMMARY files. The report itself (`aimee-35-VERIFICATION.md`) is excluded from the digest by the v3 report filter.

The prior report's statement that "no phase-35 logic changed" holds for the memory logic it cites. It does not hold for the file-level digest, because the covered files above moved.

## Evidence basis

- **Cited gate log (not re-run):** `local://ut-mvvqwxsa-84f89805-post-review-preflight.log`, marked `gated commit dea6f92`. Lines 1455-1456: `Test Files 196 passed (196)`, `Tests 4032 passed (4032)`. Phase suites in that log: `convex/memory.test.ts` 10 passed (line 156), `convex/lib/hindsight.test.ts` 16 (159), `convex/draft.test.ts` 29 (155), `convex/lib/tavus.test.ts` 12 (158), `convex/meetings.test.ts` 116 (151), `app/api/tavus/tools/recall-hindsight/route.test.ts` 13 (1325). The log is file-level, so individual phase test names are cited by source line, not by log line.
- **Static source reads at HEAD:** every file:line below was read in the working tree, which equals `dea6f92` for all covered paths.
- **Not relied upon:** `/tmp/phase-reverify-test.log`, cited by the prior report. It was not read in this pass.
- No commands were run beyond the read-only fingerprint and the self-check.

## Goal Achievement

### Roadmap Success Criteria

| # | Success criterion | Status | Evidence |
|---|-------------------|--------|----------|
| 1 | After an intro call ends, that call's notes, passed through the banned-content guard and with no email address, are retained in the Hindsight bank that recall reads, tagged only with the visitor's participant tag | ✓ VERIFIED (narrowed by MEM-02) | `convex/memory.ts:23-34` `notes`: null if `memoryOff()` (`:26`), no meeting or email (`:28`), or `emailVerifiedAt` not a number (`:29`); otherwise `callNotes` items plus `tag: participantTag(email)` (`:32`). `convex/lib/hindsight.ts:5,44,54` two banks, the same two that `isHindsightBank` accepts for recall. `:66-84` `callNotes` reads only the six draft beats, runs `cleanBeat`, and drops beats matching `EMAIL` on raw or cleaned text (`:78`). `:101` body carries `tags: [tag]`, `document_id`, `timestamp: "unset"`. `memory.ts:49` one retain per bank. Test: `convex/memory.test.ts:140` (one POST per surviving bank, tag, document id, unset timestamp). The verified-meeting gate is the phase 37.1 MEM-02 requirement (`REQUIREMENTS.md:41`), which the owner set deliberately. It narrows retention to email-verified meetings and is not a defect against this criterion. |
| 2 | A recall for the same participant tag returns those notes, and a recall for another visitor's tag returns none of them | ✓ VERIFIED | `convex/lib/hindsight.ts:128` `tags: [tag]`, `tags_match: "any_strict"`. `:142-152` keeps only results whose `tags` include the requested tag (fail-closed on missing tags), capped at two results and 500 characters. The isolation therefore does not rest only on the provider. Test: `convex/memory.test.ts:341-374` "isolates visitors by tag on a fake-Hindsight round trip". Ada's tag returns Ada's note and not Grace's; Grace's tag the reverse; a stranger tag returns `{ ok: true, text: null }`. The Hindsight server is stubbed in this test. `app/api/tavus/tools/recall-hindsight/route.ts:26` passes `found.value.tag` from `draft:visitorTag` (`convex/draft.ts:236`). |
| 3 | With `TAVUS_MEMORY=off`, nothing is retained after a call | ✓ VERIFIED | `convex/lib/tavus.ts:9` `memoryOff` is exact `"off"`. `:145` and `:221` omit `participant_tags` when it is set. `convex/memory.ts:26` `notes` returns null; `:43-44` `remember` returns before any DB read or fetch when `hindsightConfig()` is null. `convex/draft.ts:233` `visitorTag` returns null, so the recall route fails closed before any fetch. Test: `convex/memory.test.ts:254-293` "fetches and logs nothing when memory is off or env is blank": zero Hindsight calls, no `console.error` for off, missing URL and blank key. |
| 4 | A failed retain or recall is logged with the meeting id and the failure reason only (never the visitor's email, tag or note text), and the owner recap and attendee emails still go out without delay | ✓ VERIFIED | Retain log: `convex/memory.ts:51` `console.error("hindsight retain failed", { id, reason: out.reason })`. Recall log: `app/api/tavus/tools/recall-hindsight/route.ts:28` `console.error("hindsight recall failed", { id: found.value.id, reason: out.reason })`. The reason is a closed set (`convex/lib/hindsight.ts:12,25-29`); `res.text()` is never read (`:105`). Tests: `convex/memory.test.ts:181-238` assert the exact `{ id, reason }` arguments and that serialised logs contain no email, bank, URL or note text. `app/api/tavus/tools/recall-hindsight/route.test.ts:180,203,210` assert `{ id: "meet1", reason }`. Non-blocking: `convex/meetings.ts:633` patches the meeting, then `:637` schedules `memory:remember` with `runAfter(0)`, so the write runs after commit. `convex/memory.ts:57-59` never patches and always returns null. No other file in `convex/`, `app/` or `lib/` references `memory:remember`. Test: `convex/memory.test.ts:321-339` "never blocks the recap path": the mutation returns before any Hindsight fetch, with recap fields unset. |

**Score:** 4/4 roadmap success criteria verified (0 present-but-behavior-unverified)

### Plan must-haves (re-checked; mapped onto the criteria above)

- 35-01 truths 1-5 map to SC1, SC3, SC4 (`:637` guarded by `!meeting.transcript`, first arrival only, `:606` voice branch schedules nothing), SC4 (retry on transient reasons only, `memory.ts:52,57`, with `document_id` upsert), and SC2 (fake round trip).
- 35-02 truths 1-4 map to SC2 and SC3 (recall route reads the shared helper, `route.ts:2,17,24`; fails closed when dormant, `:24-25`; keeps tag-matching results; the FAIL line is unchanged), SC4 (`draft.ts:232-236`, `route.test.ts:170-215`), and SC3 (`.env.example:98-100`, `scripts/convex-env.mjs:16-17`, `MEETINGS-SETUP.md:138`).

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| FIX-05 | 35-01, 35-02 | Notes retained under the visitor tag; recall finds own notes, never another's; off retains nothing | ✓ SATISFIED | SC1-SC3 above |
| FIX-06 (IN-05) | 35-01, 35-02 | Failures logged with meeting id and reason only; never block recap or emails | ✓ SATISFIED | SC4 above. `REQUIREMENTS.md:24` carries the `(IN-05)` alias; there is no separate IN-05 entry in REQUIREMENTS.md. |
| CALL-07 | Phase 40 | Live recall of a real returning visitor | OUT OF SCOPE | Owner check, phase 40 (`ROADMAP.md:246,252`). Not a phase-35 success criterion and not counted here. |

### Review finding status

- `aimee-35-REVIEW.md` WR-01 (valid-JSON wrong-shape recall body mapped to `network`): resolved. `convex/lib/hindsight.ts:140-141` validates `results` as an array of objects and returns `bad_response`. Test: `convex/lib/hindsight.test.ts:252`.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| Covered files | — | TBD / FIXME / XXX / TODO / HACK / PLACEHOLDER | — | None found by grep |
| `convex/memory.ts` | 26-44 | `return null` dormancy gates | ℹ️ Info | Fail-closed gates, not stubs |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `memory:notes` items | six draft beats | `meeting.draft` via `ctx.db.get` (`memory.ts:27`) | ✓ FLOWING | Verified meetings only |
| retain POST body | cleaned labelled lines | `callNotes` (`hindsight.ts:66-84`) | ✓ FLOWING | No `@` in bodies |
| recall spoken note | Hindsight results | `recallNotes` (`hindsight.ts:142-152`) then `cleanBeat` (`route.ts:32`) | ✓ FLOWING | Tag-filtered, capped |

### Behavioral Spot-Checks

No commands were run by this verifier. The behaviour evidence is the cited preflight log (`gated commit dea6f92`, 196 files / 4032 tests passed) plus the named tests cited per criterion. Step 7b's single named test is not separately run.

| Behavior | Evidence | Result | Status |
|----------|----------|--------|--------|
| Phase suites green at HEAD | preflight log lines 1455-1456, 151-159, 1325 | 196/196 files, 4032/4032 tests | ✓ PASS (cited, not re-run) |

### Probe Execution

No phase-declared `probe-*.sh` files. No MISSING_PROBE.

### Human Verification Required

None for phase 35. Every success criterion is proven in code and by the cited tests with a stubbed Hindsight fetch. The live round trip (CALL-07) is a phase-40 owner check, not a phase-35 criterion, and is not counted as passed here.

### Gaps Summary

No gaps. All four roadmap success criteria pass at HEAD `dea6f92`. The stale digest is caused only by source changes to six covered files since `084577d`; the fingerprint algorithm and the four unchanged covered files reproduce the prior digest exactly.

---

_Verified: 2026-10-31T11:15:51Z_
_Verifier: Claude (gsd-verifier)_
