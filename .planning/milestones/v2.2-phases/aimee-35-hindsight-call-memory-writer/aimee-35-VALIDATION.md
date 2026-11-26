---
phase: "35"
slug: "hindsight-call-memory-writer"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: false
wave_0_complete: true
created: "2026-10-13"
---

# Phase 35 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Refreshed 2026-11-26 over the current tree at HEAD `c9628b8`. The prior
> pass (2026-10-13, 181/181) predated the MEM-02 hardening that now gates the
> writer, `visitorTag` and both `participant_tags` sites on email verification.
> This pass re-ran the seven phase suites against HEAD and re-checked every
> test title in the map below against the current files. One gap is
> escalated: no behavioural test executes `scripts/convex-env.mjs`, so the
> Hindsight env-name sync is present but unverified at runtime.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 5.1.1 with convex-test 0.0.60 |
| **Config file** | `vitest.config.mts`: project `convex` (edge-runtime, `convex/**/*.test.ts`), project `node` (`lib/**`, `app/**`) |
| **Quick run command** | `npx vitest run <file...>` |
| **Full suite command** | `npm test` |
| **Estimated runtime** | 7.34 s for the seven phase suites at HEAD `c9628b8` (219 tests). The full workspace suite is not run by this pass. |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run <the files the task touched>`
- **After every plan wave:** Run `npm test`
- **Before `/gsd-verify-work`:** `npx tsc --noEmit -p .`, `npm run lint`, `npm test` and `npm run build`, all green. Those gates belong to the orchestrator; this pass ran only the targeted suites below.
- **Max feedback latency:** 7.34 s, measured on the seven phase suites at HEAD.
- **Type-check note:** the root tsconfig excludes `convex/`, but it type-checks `convex/lib/hindsight.ts` through the recall route's import. `convex/memory.ts` is exercised by convex-test and type-checked by the Convex deploy.
- **Never run:** `npx convex codegen` (it writes `convex/_generated`).

Targeted verification run for this pass (2026-11-26, HEAD `c9628b8`):

```text
npx vitest run convex/lib/hindsight.test.ts convex/memory.test.ts convex/lib/tavus.test.ts convex/draft.test.ts convex/meetings.test.ts app/api/tavus/tools/recall-hindsight/route.test.ts lib/env-example.test.ts
Test Files  7 passed (7)
Tests  219 passed (219)
Duration  7.34s
```

---

## Per-Task Verification Map

Evidence: targeted run above (HEAD `c9628b8`, 7 files, 219/219 pass). Task ids are `<plan>-<task>`, taken from `aimee-35-01-PLAN.md` (wave 1) and `aimee-35-02-PLAN.md` (wave 2). Threat refs come from `aimee-35-SECURITY.md`. Test titles are quoted as `file > describe > it` and were re-checked against the current tree on 2026-11-26.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 35-01-02 | 01 | 1 | FIX-05 | T-35-01-03, T-35-01-04 | `callNotes` maps beats to the two banks. Banned, empty and email-bearing beats are dropped, including an address hidden in angle brackets. No name, email, company or topic. An empty draft gives `[]`. The output has no `BANNED` match. | unit | `convex/lib/hindsight.test.ts` > callNotes > "splits the six beats across the two banks under fixed headers", "drops banned, empty and email-bearing beats whole", "drops an address obfuscated with angle brackets before cleaning", "yields no item for a bank with no surviving beat and none for an empty draft", "emits no BANNED match" | ✅ | ✅ green |
| 35-01-01 | 01 | 1 | FIX-05 | T-35-01-01, T-35-01-03, T-35-01-06 | `memory:remember` POSTs `/v1/default/banks/<bank>/memories` with a Bearer key and `items[0]` = `{ content, tags: [participantTag(email)], document_id: "call-<id>", timestamp: "unset" }`. The body has no `@` and no visitor name. The tag is computed inside `memory:notes`. | convex-test | `convex/memory.test.ts` > memory writer > "retains one POST per surviving bank with tag, document id and unset timestamp", "computes the visitor tag inside notes and stays dormant when memory is off"; `convex/lib/hindsight.test.ts` > retainNotes > "posts one item with tag, document id and unset timestamp, never throwing" | ✅ | ✅ green |
| 35-01-03 | 01 | 1 | FIX-05 | T-35-01-02 | With `TAVUS_MEMORY=off`, and separately with a blank URL or key, there are zero Hindsight fetches and no log. | convex-test | `convex/memory.test.ts` > memory writer > "fetches and logs nothing when memory is off or env is blank"; `convex/lib/hindsight.test.ts` > hindsightConfig > "returns null when either value is missing or blank", "reads the blank-safe env and strips a trailing slash" | ✅ | ✅ green |
| 35-01-03 | 01 | 1 | FIX-05 | T-35-01-05 | The first Meet `transcription_ready` schedules exactly one write. A duplicate event and the voice event schedule none. | convex-test | `convex/memory.test.ts` > memory writer > "schedules nothing for a duplicate event or the voice branch" | ✅ | ✅ green |
| 35-01-03 | 01 | 1 | FIX-05 | T-35-01-01, T-35-02-01 | Round trip against a fake Hindsight: Ada's tag recalls only Ada's note and Grace's only Grace's. A stranger's tag returns `null`. Recall sends `any_strict`. | convex-test | `convex/memory.test.ts` > memory writer > "isolates visitors by tag on a fake-Hindsight round trip"; `convex/lib/hindsight.test.ts` > recallNotes > "sends any_strict and keeps only tag-matching results" | ✅ | ✅ green |
| 35-01-02 | 01 | 1 | FIX-05 | — | `memoryOff()` is true only for the exact value `off`. Both Tavus `participant_tags` sites keep their behaviour. | unit | `convex/lib/tavus.test.ts` > memoryOff > "is true only for exact off"; startConsentedVoice > "sends participant_tags for a verified meeting", "omits participant_tags for an unverified meeting", "omits participant_tags when TAVUS_MEMORY is off"; startRoom > "omits participant_tags for an unverified meeting", "omits participant_tags when TAVUS_MEMORY is off" | ✅ | ✅ green |
| 35-02-01, 35-02-02 | 02 | 2 | FIX-05 | T-35-02-03 | `visitorTag` returns `{ tag, id }` through either conversation id. It returns `null` when `TAVUS_MEMORY=off` and rejects a wrong secret. | convex-test | `convex/draft.test.ts` > draft card > "resolves the same visitor tag through either conversation id", "returns null when memory is off", "returns null for an unknown conversation and rejects a wrong secret" | ✅ | ✅ green |
| 35-01-03 | 01 | 1 | FIX-06 | T-35-01-02, T-35-01-05 | A retain 503 logs exactly `("hindsight retain failed", { id, reason: "status_503" })` and schedules one retry. A 401 logs and does not retry. A timeout maps to `timeout`. Serialised logs contain no email, bank, URL or note text. | convex-test | `convex/memory.test.ts` > memory writer > "logs a 503 with one retry and a 401 with none", "maps a timeout to the timeout reason with a retry"; `convex/lib/hindsight.test.ts` > failureReason > "maps responses and errors to the closed set", "marks only transient reasons for the single retry"; retainNotes > "maps failure to a reason instead of throwing" | ✅ | ✅ green |
| 35-01-01, 35-01-03 | 01 | 1 | FIX-06 | T-35-01-05 | Non-blocking: `tavusEvent` returns its `recap` decision with zero Hindsight fetches before scheduled functions run. A failing Hindsight (503) or a hanging one (TimeoutError) leaves the recap fields untouched, and the scheduled action resolves `null`. The recap path stays green with `./memory.ts` loaded. | convex-test | `convex/memory.test.ts` > memory writer > "never blocks the recap path and the action always resolves null", "maps a timeout to the timeout reason with a retry"; `convex/meetings.test.ts` > meetings > "stores the transcript once and sends the recap when the Tavus analysis arrives" | ✅ | ✅ green |
| 35-02-02 | 02 | 2 | FIX-06 | T-35-02-01, T-35-02-02 | A recall 500, a timeout and bad JSON each log `("hindsight recall failed", { id, reason })` with the meeting id, and the visitor still hears FAIL. A null visitor (the memory-off path) and empty or wrong-tag results do not log. | route | `app/api/tavus/tools/recall-hindsight/route.test.ts` > recall-hindsight > "logs a recall 500 with the meeting id while the visitor still hears FAIL", "maps an aborted recall to timeout and bad JSON to bad_response", "never speaks another visitor's note or an untagged one, and logs nothing on silent paths"; `convex/lib/hindsight.test.ts` > recallNotes > "maps status and transport failures to reasons", "fails closed with bad_response on null, non-array or null-item results" | ✅ | ✅ green |
| 35-02-02 | 02 | 2 | FIX-06 | T-35-02-02 | Dormant config (blank URL and key): the visitor hears FAIL, with no fetch and no log. | route | `app/api/tavus/tools/recall-hindsight/route.test.ts` > recall-hindsight > "says it does not have the note when Hindsight is not configured, and logs nothing" | ✅ | ✅ green |
| 35-02-03 | 02 | 2 | FIX-05 / FIX-06 | T-35-02-05 | The env names stay listed and blank. | static | `lib/env-example.test.ts` > env example coverage > "lists every code-read env name", "carries values only for the documented non-secret defaults" | ✅ | ✅ green |
| 35-01-01, 35-02-01 | 01+02 | 1+2 | FIX-05 (MEM-02) | T-35-01-01 | The writer, `visitorTag` and both `participant_tags` sites gate on email verification: an unverified meeting retains nothing, sends no Tavus tags, and recalls none. An impersonator call under the same email retains nothing while the verified meeting's notes still recall. | convex-test | `convex/memory.test.ts` > memory writer > "retains nothing for an unverified meeting and logs nothing new", "retains nothing for an impersonator call while the verified meeting recalls its notes"; `convex/lib/tavus.test.ts` > startConsentedVoice > "omits participant_tags for an unverified meeting"; `convex/draft.test.ts` > draft card > "returns null for an unverified meeting on either conversation id" | ✅ | ✅ green (added since MEM-02; 219 vs 210 tests) |
| 35-02-03 | 02 | 2 | FIX-05 | T-35-02-05 | Both `HINDSIGHT_API_URL` and `HINDSIGHT_API_KEY` are synced into Vercel and Convex by `scripts/convex-env.mjs` KEYS. | — | none: no test executes the sync script. `lib/env-example.test.ts` scans `process.env.NAME` reads only, so it passes even if a KEYS entry is dropped. | ⚠️ script exists (`scripts/convex-env.mjs:16-17`) | ❌ red — ESCALATED, see Gaps below |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Rows:** 14. **Green:** 13. **Gaps:** 1 (escalated, below).

---

## Gaps

### 1. Env-sync execution has no behavioural test (ESCALATED)

**Requirement:** FIX-05, task 35-02-03 (D-14). `scripts/convex-env.mjs` KEYS must carry `HINDSIGHT_API_URL` and `HINDSIGHT_API_KEY` so the operator sync lands both names in Vercel and Convex.

**What was checked:** No test file in the repo executes or asserts the KEYS list (grep over `*.test.ts` for `convex-env` returns nothing; `lib/env-example.test.ts` only scans `process.env.NAME` reads, and the KEYS are string literals). Deleting a HINDSIGHT entry from KEYS would keep every current test green while the operator sync silently stopped propagating the name — the test cannot fail, so the behaviour is uncovered. This matches the `behavior_unverified: 1` item in `aimee-35-VERIFICATION.md`.

**Why escalated, not filled:** this assignment's output is exactly `aimee-35-VALIDATION.md`; creating a test file is out of scope for this pass. No existing test was weakened or skipped.

**What closes it:** add a behavioural test (not a source-text grep — project convention is behaviour over text) that spawns `scripts/convex-env.mjs` in a sandbox: a fake `convex` CLI on PATH recording its argv/stdin, a temp `.env` carrying both Hindsight names, asserting one `env set HINDSIGHT_API_URL` and one `env set HINDSIGHT_API_KEY` invocation with the right values and no value echoed to stdout. Alternatively, a test that imports the KEYS list if the script exports it. Until then, `nyquist_compliant: false` stands and the owner accepts the operator-sync step as a manual procedure.

**Manual procedure until closed:** run the production sync only after the owner names the Hindsight instance, then read both names back in the Vercel and Convex dashboards. Blank values keep both paths dormant (covered by the green dormancy rows above).

---

## Wave 0 Requirements

- [x] `convex/lib/hindsight.test.ts`: landed; 16 `it` blocks at HEAD covering callNotes, `isHindsightBank`, failureReason, hindsightConfig, retainNotes and recallNotes (FIX-05 builder, FIX-06 reason mapping).
- [x] `convex/memory.test.ts`: landed; 10 `it` blocks under `memory writer` (FIX-05 writer, gate, scheduling and round trip; FIX-06 logging, retry and non-blocking; MEM-02 unverified gates).
- [x] `convex/meetings.test.ts`: includes `"./memory.ts"` in the convex-test module glob, and deletes `HINDSIGHT_API_URL` and `HINDSIGHT_API_KEY` in `beforeEach`.

No framework install was needed: vitest and convex-test were already present.

---

## Manual-Only Verifications

Every code behaviour in this phase except the escalated env-sync execution has an automated test. The tests use a stubbed fetch. No Hindsight server is configured, so the code is dormant without `HINDSIGHT_API_URL` and `HINDSIGHT_API_KEY`.

The following checks belong to later phases or the owner and are not gates here; none is recorded as passed:

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| On a live Hindsight instance, a returning visitor's recall finds the substance of their own retained note | CALL-07 (later phase 40) | It needs a configured Hindsight server and a live call. Hindsight extracts facts, so the exact retained string does not come back. | The owner names the instance and an operator sets both env names in Vercel and Convex. Then run the CALL-07 live check, looking for the note's substance rather than the verbatim text. |
| The owner confirms the Hindsight API contract on their instance (retain `items[].tags` / `document_id` / `timestamp: "unset"`, recall `tags_match: "any_strict"` returning tags) | FIX-05 live leg | External live service; the request shape is cited from the 0.10.3 docs, not observed. | One retain per bank, then a tagged recall per visitor; a stranger tag returns no text. Any 4xx shows in logs as `status_<code>` and must be fixed before CALL-07. |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 10 s (7.34 s measured)
- [ ] `nyquist_compliant: true` set in frontmatter — **not set**: one escalated gap (env-sync execution) keeps this pass at PARTIAL until the behavioural test in Gaps §1 lands or the owner accepts the manual procedure.

**Approval:** validated 2026-11-26 (PARTIAL — 13/14 rows green at HEAD `c9628b8`, 219/219 tests; 1 gap escalated)
