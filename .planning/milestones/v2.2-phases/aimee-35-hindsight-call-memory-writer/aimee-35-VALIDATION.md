---
phase: "35"
slug: "hindsight-call-memory-writer"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-13"
---

# Phase 35 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 5.0.3 with convex-test 0.0.60 |
| **Config file** | `vitest.config.mts`: project `convex` (edge-runtime, `convex/**/*.test.ts`), project `node` (`lib/**`, `app/**`) |
| **Quick run command** | `npx vitest run <file...>` |
| **Full suite command** | `npm test` |
| **Estimated runtime** | 8.01 s for the full suite (`/tmp/v22-mid3/test.log`, 1,257 tests). `/tmp/v35-validation-evidence.txt` has no Duration line. |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run <the files the task touched>`
- **After every plan wave:** Run `npm test`
- **Before `/gsd:verify-work`:** `npx tsc --noEmit -p .`, `npm run lint`, `npm test` and `npm run build`, all green. Last full gate at a0000ea: GREEN (`/tmp/v22-mid3/`)
- **Max feedback latency:** 8.01 s, measured on the full suite. The quick run is a subset of it.
- **Type-check note:** the root tsconfig excludes `convex/`, but it type-checks `convex/lib/hindsight.ts` through the recall route's import. `convex/memory.ts` is exercised by convex-test and type-checked by the Convex deploy.
- **Never run:** `npx convex codegen` (it writes `convex/_generated`).

---

## Per-Task Verification Map

Evidence: `/tmp/v35-validation-evidence.txt` (HEAD, 7 files, 161/161 pass). Task ids are `<plan>-<task>`, taken from `aimee-35-01-PLAN.md` (wave 1) and `aimee-35-02-PLAN.md` (wave 2). Threat refs come from `aimee-35-SECURITY.md`. Test titles are quoted as `file > describe > it`.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 35-01-02 | 01 | 1 | FIX-05 | T-35-01-03, T-35-01-04 | `callNotes` maps beats to the two banks. Banned, empty and email-bearing beats are dropped, including an address hidden in angle brackets. No name, email, company or topic. An empty draft gives `[]`. The output has no `BANNED` match. | unit | `convex/lib/hindsight.test.ts` > callNotes > "splits the six beats across the two banks under fixed headers", "drops banned, empty and email-bearing beats whole", "drops an address obfuscated with angle brackets before cleaning", "yields no item for a bank with no surviving beat and none for an empty draft", "emits no BANNED match" | ✅ | ✅ green |
| 35-01-01 | 01 | 1 | FIX-05 | T-35-01-01, T-35-01-03, T-35-01-06 | `memory:remember` POSTs `/v1/default/banks/<bank>/memories` with a Bearer key and `items[0]` = `{ content, tags: [participantTag(email)], document_id: "call-<id>", timestamp: "unset" }`. The body has no `@` and no visitor name. The tag is computed inside `memory:notes`. | convex-test | `convex/memory.test.ts` > memory writer > "retains one POST per surviving bank with tag, document id and unset timestamp", "computes the visitor tag inside notes and stays dormant when memory is off"; `convex/lib/hindsight.test.ts` > retainNotes > "posts one item with tag, document id and unset timestamp, never throwing" | ✅ | ✅ green |
| 35-01-03 | 01 | 1 | FIX-05 | T-35-01-02 | With `TAVUS_MEMORY=off`, and separately with a blank URL or key, there are zero Hindsight fetches and no log. | convex-test | `convex/memory.test.ts` > memory writer > "fetches and logs nothing when memory is off or env is blank"; `convex/lib/hindsight.test.ts` > hindsightConfig > "returns null when either value is missing or blank", "reads the blank-safe env and strips a trailing slash" | ✅ | ✅ green |
| 35-01-03 | 01 | 1 | FIX-05 | T-35-01-05 | The first Meet `transcription_ready` schedules exactly one write. A duplicate event and the voice event schedule none. | convex-test | `convex/memory.test.ts` > memory writer > "schedules nothing for a duplicate event or the voice branch" | ✅ | ✅ green |
| 35-01-03 | 01 | 1 | FIX-05 | T-35-01-01, T-35-02-01 | Round trip against a fake Hindsight: Ada's tag recalls only Ada's note and Grace's only Grace's. A stranger's tag returns `null`. Recall sends `any_strict`. | convex-test | `convex/memory.test.ts` > memory writer > "isolates visitors by tag on a fake-Hindsight round trip"; `convex/lib/hindsight.test.ts` > recallNotes > "sends any_strict and keeps only tag-matching results" | ✅ | ✅ green |
| 35-01-02 | 01 | 1 | FIX-05 | — | `memoryOff()` is true only for the exact value `off`. Both Tavus `participant_tags` sites keep their behaviour. | unit | `convex/lib/tavus.test.ts` > memoryOff > "is true only for exact off"; startConsentedVoice > "sends participant_tags by default", "omits participant_tags when TAVUS_MEMORY is off"; startRoom > "omits participant_tags when TAVUS_MEMORY is off" | ✅ | ✅ green |
| 35-02-01, 35-02-02 | 02 | 2 | FIX-05 | T-35-02-03 | `visitorTag` returns `{ tag, id }` through either conversation id. It returns `null` when `TAVUS_MEMORY=off` and rejects a wrong secret. | convex-test | `convex/draft.test.ts` > draft card > "resolves the same visitor tag through either conversation id", "returns null when memory is off", "returns null for an unknown conversation and rejects a wrong secret" | ✅ | ✅ green |
| 35-01-03 | 01 | 1 | FIX-06 | T-35-01-02, T-35-01-05 | A retain 503 logs exactly `("hindsight retain failed", { id, reason: "status_503" })` and schedules one retry. A 401 logs and does not retry. A timeout maps to `timeout`. Serialised logs contain no email, bank, URL or note text. | convex-test | `convex/memory.test.ts` > memory writer > "logs a 503 with one retry and a 401 with none", "maps a timeout to the timeout reason with a retry"; `convex/lib/hindsight.test.ts` > failureReason > "maps responses and errors to the closed set", "marks only transient reasons for the single retry"; retainNotes > "maps failure to a reason instead of throwing" | ✅ | ✅ green |
| 35-01-01, 35-01-03 | 01 | 1 | FIX-06 | T-35-01-05 | Non-blocking: `tavusEvent` returns its `recap` decision with zero Hindsight fetches before scheduled functions run. A failing Hindsight (503) or a hanging one (TimeoutError) leaves the recap fields untouched, and the scheduled action resolves `null`. The recap path stays green with `./memory.ts` loaded. | convex-test | `convex/memory.test.ts` > memory writer > "never blocks the recap path and the action always resolves null", "maps a timeout to the timeout reason with a retry"; `convex/meetings.test.ts` > meetings > "stores the transcript once and sends the recap when the Tavus analysis arrives" | ✅ | ✅ green |
| 35-02-02 | 02 | 2 | FIX-06 | T-35-02-01, T-35-02-02 | A recall 500, a timeout and bad JSON each log `("hindsight recall failed", { id, reason })` with the meeting id, and the visitor still hears FAIL. A null visitor (the memory-off path) and empty or wrong-tag results do not log. | route | `app/api/tavus/tools/recall-hindsight/route.test.ts` > recall-hindsight > "logs a recall 500 with the meeting id while the visitor still hears FAIL", "maps an aborted recall to timeout and bad JSON to bad_response", "never speaks another visitor's note or an untagged one, and logs nothing on silent paths"; `convex/lib/hindsight.test.ts` > recallNotes > "maps status and transport failures to reasons", "fails closed with bad_response on null, non-array or null-item results" | ✅ | ✅ green |
| 35-02-02 | 02 | 2 | FIX-06 | T-35-02-02 | Dormant config (blank URL and key): the visitor hears FAIL, with no fetch and no log. | route | `app/api/tavus/tools/recall-hindsight/route.test.ts` > recall-hindsight > "says it does not have the note when Hindsight is not configured, and logs nothing" | ✅ | ✅ green: orchestrator run 2026-10-13, 181/181. This was a gap: the test in the original evidence never spied on `console.error`, so the validation pass added blank env stubs and a `console.error` not-called assertion. |
| 35-02-03 | 02 | 2 | FIX-05 / FIX-06 | T-35-02-05 | The env names stay listed and blank. | static | `lib/env-example.test.ts` > env example coverage > "lists every code-read env name", "carries values only for the documented non-secret defaults" | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Rows:** 12. **Green:** 12. **Gaps:** none. The one gap, the dormant recall no-log row, was closed by an added assertion that passed in the orchestrator run on 2026-10-13 (181/181).

---

## Wave 0 Requirements

- [x] `convex/lib/hindsight.test.ts`: landed with 16 tests covering callNotes, isHindsightBank, failureReason, hindsightConfig, retainNotes and recallNotes (FIX-05 builder, FIX-06 reason mapping).
- [x] `convex/memory.test.ts`: landed with 8 tests under `memory writer` (FIX-05 writer, gate, scheduling and round trip; FIX-06 logging, retry and non-blocking).
- [x] `convex/meetings.test.ts`: line 11 now includes `"./memory.ts"` in the convex-test module glob, and lines 166-167 delete `HINDSIGHT_API_URL` and `HINDSIGHT_API_KEY` in `beforeEach`.

No framework install was needed: vitest and convex-test were already present.

---

## Manual-Only Verifications

Every behaviour in this phase has an automated test. The tests use a stubbed fetch. No Hindsight server is configured, and the code is dormant without `HINDSIGHT_API_URL` and `HINDSIGHT_API_KEY`.

The following check belongs to a later phase and is not a gate here:

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| On a live Hindsight instance, a returning visitor's recall finds the substance of their own retained note | CALL-07 (later phase) | It needs a configured Hindsight server and a live call. Hindsight extracts facts, so the exact retained string does not come back. | The owner names the instance and an operator sets both env names in Vercel and Convex. Then run the CALL-07 live check, looking for the note's substance rather than the verbatim text. |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 10 s (8.01 s measured)
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated 2026-10-13
