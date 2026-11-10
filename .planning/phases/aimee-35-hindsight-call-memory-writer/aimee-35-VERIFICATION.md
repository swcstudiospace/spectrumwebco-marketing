---
phase: aimee-35-hindsight-call-memory-writer
verified: 2026-11-10T18:55:51Z
status: human_needed
score: 4/4 roadmap success criteria code-verified at HEAD a0104f6; 4 human items open (live CALL-07 recall, owner-named Hindsight instance and API contract, operator env set, owner privacy-policy decision)
covered_files: [".env.example", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-01-PLAN.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-01-SUMMARY.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-02-PLAN.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-02-SUMMARY.md", "MEETINGS-SETUP.md", "app/api/tavus/tools/recall-hindsight/route.ts", "convex/draft.ts", "convex/lib/hindsight.ts", "convex/lib/tavus.ts", "convex/meetings.ts", "convex/memory.ts", "docs/ming/09-tools-slides-and-voice.md", "scripts/convex-env.mjs"]
covered_digest: "v3:sha256:57164036515e58d97448b964f43e1225eca3f689384fb11dfce8437a96ec36db"
behavior_unverified: 1
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 4/4 roadmap success criteria code-verified at HEAD 69d2a54 (digest v3:sha256:4ef8ece8...)
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  note: "Re-derived at HEAD a0104f6 (merge of upstream 2de9701 onto 1d4517d). Between 69d2a54 and a0104f6 exactly five files changed in the covered or phase-adjacent set: .env.example (AUDIT_BASE and AUDIT_CONTROL_CSS blank names added), MEETINGS-SETUP.md (SMS confirmation text, phase 36 copy), convex/lib/tavus.ts (firstName now strips at the first space with a regex, equivalent output; participant_tags sites unchanged), convex/meetings.ts (plan-SMS sweep now pages ended calls with a saved cursor; the memory schedule moved from :639 to :640 by a one-line insert and is otherwise unchanged), lib/env-example.test.ts (matches the .env.example change). convex/memory.ts, convex/lib/hindsight.ts, convex/draft.ts, app/api/tavus/tools/recall-hindsight/route.ts and scripts/convex-env.mjs are byte-identical to 69d2a54. None of the changes alters a phase-35 truth. The status stays human_needed because the owner-gated live proofs and the privacy-policy decision remain open."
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
**Verified:** 2026-11-10T18:55:51Z
**Verified against:** HEAD `a0104f6` (merge of `2de9701` onto `1d4517d`)
**Status:** human_needed. Every roadmap success criterion is code-verified at HEAD. Four human items stay open: the live CALL-07 recall, the Hindsight contract on the owner's instance, the production env set, and the owner privacy-policy decision.
**Re-verification:** Yes. The prior verdict at `69d2a54` was re-derived here and not copied.

## Evidence basis

- **Whole-tree run at HEAD (supplied):** offline preflight `env -u CONVEX_DEPLOY_KEY node scripts/preflight.mjs` passed at `a0104f6`: lint, Convex typecheck, 4469 of 4469 Vitest tests (this includes the phase's seven suites: `convex/memory.test.ts`, `convex/lib/hindsight.test.ts`, `convex/lib/tavus.test.ts`, `convex/draft.test.ts`, `convex/meetings.test.ts`, `app/api/tavus/tools/recall-hindsight/route.test.ts`, `lib/env-example.test.ts`), and a keyless Next build (298 pages). The phase's own suites were not run separately for this report, per the assignment.
- **Static reads at HEAD `a0104f6`:** every file:line below was re-read at this HEAD.
- **Covered digest:** `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/phases/aimee-35-hindsight-call-memory-writer` with the ten non-`.planning` covered implementation files. Output `v3:sha256:57164036515e58d97448b964f43e1225eca3f689384fb11dfce8437a96ec36db`.
- **Not run:** live Hindsight, Tavus, Resend, Mobile Message, Daily or Supabase calls; any deploy or env write; any build or test in this pass.

## Goal Achievement

### Roadmap Success Criteria

| # | Success criterion | Status | Evidence |
|---|-------------------|--------|----------|
| 1 | After an intro call ends, that call's notes, through the banned-content guard and with no email address, are retained in the Hindsight bank that recall reads, tagged only with the visitor's participant tag | ✓ VERIFIED (code + stubbed-fetch test); live retention is human items 1 and 2 | Trigger: `convex/meetings.ts:640` `if (!meeting.transcript) await ctx.scheduler.runAfter(0, ref.remember, { id: meeting._id })`, in the intro branch after the voice early return at `:588`. Query: `convex/memory.ts` `notes` returns null on `memoryOff()` (`:26`), no email (`:28`), unverified email (`:29`), or no items (`:31`); otherwise `{ tag: participantTag(email), items }`. Cleaning: `convex/lib/hindsight.ts` `callNotes` reads the six draft beats and drops labelled lines carrying the email. Retain: `convex/lib/hindsight.ts:89-101` one retain per bank with `tags: [tag]`, `document_id`, `timestamp: "unset"`. |
| 2 | A recall for the same participant tag returns those notes, and a recall for another visitor's tag returns none of them | ✓ VERIFIED (stubbed-fetch round trip); live recall is human item 1 | `convex/lib/hindsight.ts:116-156` `recallNotes`: body `tags: [tag]`, `tags_match: "any_strict"` (`:128`); keeps only results whose `tags` array includes the requested tag (`:146`); drops results without tags (fail closed); caps at two results. Route passes the visitor's tag: `app/api/tavus/tools/recall-hindsight/route.ts:20-26` via `draft:visitorTag`. Isolation test: `convex/memory.test.ts:342` "isolates visitors by tag on a fake-Hindsight round trip". |
| 3 | With `TAVUS_MEMORY=off`, nothing is retained after a call | ✓ VERIFIED | Single switch: `convex/lib/tavus.ts:9` `memoryOff = () => process.env.TAVUS_MEMORY === "off"`. Used at both `participant_tags` sites: `convex/lib/tavus.ts:144` and `:243`. Writer: `convex/memory.ts:26` returns null before any DB read; `remember` returns before `ctx.runQuery` when `hindsightConfig()` is null. Recall: `convex/draft.ts:226` `visitorTag` returns null when `memoryOff()`, so the route speaks FAIL without a fetch. Tests: `convex/memory.test.ts` (off yields null from `notes`), `convex/draft.test.ts:420` "returns null when memory is off". |
| 4 | A failed retain or recall is logged with the meeting id and the failure reason only (never the visitor's email, tag or note text), and never blocks the recap or the attendee emails | ✓ VERIFIED (code + tests); no live failure exercised | Writer: `convex/memory.ts` `remember` logs `console.error("hindsight retain failed", { id, reason })`, retries once at `RETAIN_RETRY_MS` only for transient reasons, never throws, never patches the meeting. Scheduling is `runAfter(0)` from the mutation at `convex/meetings.ts:640`, so the recap and emails never await Hindsight. Recall: `route.ts:28` logs `{ id, reason }` only. Non-blocking tests: `convex/memory.test.ts:322` "never blocks the recap path and the action always resolves null" (see anti-patterns). |

### Plan must-haves

| Plan item | Status | Evidence |
|-----------|--------|----------|
| 35-01.1 Retain under the participant tag, one call per bank, with `document_id` upsert (D-05/D-06) | ✓ | `convex/lib/hindsight.ts:89-101`; `convex/memory.test.ts` retain-body assertions |
| 35-01.2 Only verified meetings are read by the writer (MEM-02) | ✓ | `convex/memory.ts:29` |
| 35-01.3 Writer scheduled once per intro call, after the voice early return (D-01/D-02) | ✓ | `convex/meetings.ts:640`, voice early return `:588`; `convex/memory.test.ts:296-320` |
| 35-01.4 Failure log `{ id, reason }` from closed set, one transient retry, never throws or patches, recap not waiting (D-10/D-11/D-12) | ✓ | `convex/memory.ts` `remember`; `convex/memory.test.ts:182-253, 322` |
| 35-01.5 Fake-Hindsight round trip isolates by tag, stranger null (D-06/D-13) | ✓ | `convex/memory.test.ts:342` |
| 35-02.1 Recall route on shared helper, fails closed when dormant or memory off, keeps tag-matching results, FAIL line unchanged (D-08/D-09/D-13) | ✓ | `route.ts:20-31`, `convex/lib/hindsight.ts:146`; `app/api/tavus/tools/recall-hindsight/route.test.ts` |
| 35-02.2 Failed recall logs `{ id, reason }` with meeting id from `visitorTag` (D-08/D-10) | ✓ | `route.ts:28`; `convex/draft.ts:229` |
| 35-02.3 `draft:visitorTag` returns `{ tag, id }`, null when off (D-08) | ✓ | `convex/draft.ts:226,229`; `convex/draft.test.ts:420` |
| 35-02.4 Env names synced and documented (D-14) | ✓ for `.env.example` (`HINDSIGHT_API_URL`, `HINDSIGHT_API_KEY` present and blank, `.env.example:99-100`; `lib/env-example.test.ts`); ✓ for docs text (`MEETINGS-SETUP.md`, `docs/ming/09-tools-slides-and-voice.md:9`). Behavioural check of the `scripts/convex-env.mjs` KEYS sync: none (see behavior_unverified_items). | `scripts/convex-env.mjs:16-17`; `lib/env-example.test.ts` |

### Prior review findings at HEAD (`aimee-35-REVIEW.md`)

- WR-01 (valid-JSON wrong-shape recall body mapped to `network`): resolved. `convex/lib/hindsight.ts:140-141` returns `bad_response`.
- IN-01 (setup doc said "no timestamp" while the request carries `timestamp: "unset"`): resolved. `MEETINGS-SETUP.md` now reads `timestamp: "unset"`.
- IN-02 (`recallNotes` bank typed `string`): resolved. `convex/lib/hindsight.ts` takes `bank: HindsightBank`; the route narrows with `isHindsightBank`.

### Requirements coverage

| Requirement | Source plan | Status | Evidence |
|-------------|-------------|--------|----------|
| FIX-05 | 35-01, 35-02 | ✓ code-verified; live recall is human item 1 | SC1-SC3 |
| FIX-06 (IN-05) | 35-01, 35-02 | ✓ code-verified | SC4 |
| CALL-07 | later phase (40) | OUT OF SCOPE for phase 35; human item 1 | Owner check, live round trip, not counted as passed |

### Anti-patterns

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `convex/memory.ts` | `return null` lines | Dormancy and fail-closed gates | Info | Intentional, not stubs; each is covered by a test |
| `convex/memory.test.ts` | 322 (test "never blocks the recap path...") | Test name is stronger than its assertions | Info | The test shows the mutation returns before any fetch and that the action resolves null. The non-blocking property holds structurally (`convex/meetings.ts:640` `runAfter(0)`; `memory.ts` never patches or awaits from the mutation). Not a gap; the owner may add a seeded-recap test. |
| `convex/memory.test.ts` | retry tests | Retry asserted by call count, not by the `RETAIN_RETRY_MS` delay | Info | The single retry and its count are proven. Not a gap. |

No TODO, FIXME, placeholder or stub in the covered implementation files.

### Changes since the prior verified commit (`69d2a54` to `a0104f6`)

`git diff --stat 69d2a54 a0104f6` over the covered paths shows five changed files. None alters a phase-35 truth:

- `convex/meetings.ts`: the plan-SMS sweep now pages ended calls with a saved cursor (`sweepCursors`). The memory schedule at `:640` is the only memory line, and it is unchanged apart from the one-line shift from `:639`.
- `convex/lib/tavus.ts`: `firstName` now strips at the first space with a regex instead of `split(" ")[0]`; output is the same. `memoryOff` (`:9`) and both `participant_tags` sites (`:144`, `:243`) are unchanged.
- `.env.example`: `AUDIT_BASE` and `AUDIT_CONTROL_CSS` blank names added. Not phase 35; the `HINDSIGHT_*` names are unchanged.
- `MEETINGS-SETUP.md`: SMS confirmation copy (phase 36 scope). The Hindsight setup text is unchanged.
- `lib/env-example.test.ts`: updated to match the `.env.example` change.

`convex/memory.ts`, `convex/lib/hindsight.ts`, `convex/draft.ts`, `app/api/tavus/tools/recall-hindsight/route.ts` and `scripts/convex-env.mjs` are byte-identical to `69d2a54`.

### Data-flow trace (Level 4)

| Artifact | Data variable | Source | Status |
|----------|---------------|--------|--------|
| retain body | six draft beats | `meeting.draft` via `ctx.db.get` (`convex/memory.ts`) | ✓ FLOWING, verified meetings only |
| retain body | cleaned labelled lines | `callNotes` (`convex/lib/hindsight.ts`) | ✓ FLOWING, no email in bodies |
| recall spoken note | Hindsight results | `recallNotes` tag filter (`convex/lib/hindsight.ts:146`) then `cleanBeat` (`route.ts`) | ✓ FLOWING, tag-filtered and capped |

### Behavioral spot-checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Phase 35 suites at HEAD `a0104f6` | Covered by the whole-tree Vitest run (4469/4469) in the supplied preflight | Pass, no separate run in this pass | ✓ PASS (inherited from whole-tree run) |
| Convex env set accepts a value from stdin | `convex env set --help` (offline, prior pass) | Consistent with `scripts/convex-env.mjs` stdin piping; production write not run | ? SKIP (human item 3) |

## Human Verification Required

1. **CALL-07 live recall (phase 40, owner).** Test: on the owner-named Hindsight instance, complete an intro call as a verified visitor, then join again through the emailed link and ask for the earlier note. Expected: the second call's `swc_recall_hindsight` speaks substance of the first call's note. A join from the booking reply or a different address hears no note. Why human: live Hindsight, live Tavus, real returning visitor. Not run here.
2. **Hindsight API contract on the owner's instance (RESEARCH A1).** Test: one retain per bank with `items[].tags`, `document_id` and `timestamp: "unset"`, then a recall with `tags_match: "any_strict"`. Expected: retain returns 2xx; recall returns each tagged item with its `tags` array; a stranger tag returns no text. Why human: external live service; request shape cited from the 0.10.3 docs, not observed.
3. **Operator env set.** Test: set `HINDSIGHT_API_URL` and `HINDSIGHT_API_KEY` in Vercel and in Convex deployment `loyal-scorpion-703` via `npm run convex:env -- --prod`. Expected: both names set in both places; blank values keep both paths dormant. Why human: production env write, owner-gated until the instance is named.
4. **Privacy-policy line (owner decision).** Test: owner decides the wording for Hindsight as a service provider in `lib/legal.ts`. Expected: approved wording or an explicit deferral. Why human: owner-gated copy and legal decision. Not a phase-35 success criterion.

### Behavioral unverified count

`behavior_unverified: 1`. The one truth with no behavioural test is 35-02.4's `scripts/convex-env.mjs` KEYS entry (names are listed, but no test runs the sync script). It is routed to human item 3 above.

### Gaps Summary

No code gaps. Every code criterion passes at HEAD `a0104f6`. Nothing is owed for the code itself. The remaining work is owner-gated and listed as human items; CALL-07 and the privacy-policy line stay open.

---

_Verified: 2026-11-10T18:55:51Z_
_Verifier: Claude (gsd-verifier), against HEAD `a0104f6`_
