---
phase: "35"
slug: "hindsight-call-memory-writer"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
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
| **Estimated runtime** | not measured in research; record on the first Wave 0 run |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run <the files the task touched>`
- **After every plan wave:** Run `npm test`
- **Before `/gsd:verify-work`:** `npx tsc --noEmit -p .`, `npm run lint`, `npm test` and `npm run build`, all green
- **Max feedback latency:** not measured in research; set from the first quick run
- **Type-check note:** the root tsconfig excludes `convex/`, but type-checks `convex/lib/hindsight.ts` through the recall route's import. `convex/memory.ts` is exercised by convex-test and type-checked by the Convex deploy.
- **Never run:** `npx convex codegen` (it writes `convex/_generated`).

---

## Per-Task Verification Map

Task ids are TBD until the plans exist; rows are requirement-level and map each behaviour to its automated command.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| TBD | TBD | TBD | FIX-05 | — | `callNotes` maps beats to the two banks; banned, empty and email-bearing beats are dropped; no name, email, company or topic; empty draft gives `[]`; output has no `BANNED` match | unit | `npx vitest run convex/lib/hindsight.test.ts` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | FIX-05 | — | `memory:remember` POSTs `/v1/default/banks/<bank>/memories` with Bearer and `items[0]` = `{ content, tags: [participantTag(email)], document_id: "call-<id>", timestamp: "unset" }`; the body has no `@` and no visitor name | convex-test | `npx vitest run convex/memory.test.ts` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | FIX-05 | — | `TAVUS_MEMORY=off`, and separately a blank URL or key: zero Hindsight fetches, no log | convex-test | `npx vitest run convex/memory.test.ts` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | FIX-05 | — | Meet first `transcription_ready` schedules exactly one write; a duplicate event and the voice event schedule none (count Hindsight calls after `finishAllScheduledFunctions`) | convex-test | `npx vitest run convex/memory.test.ts` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | FIX-05 | — | Round trip with a fake Hindsight: Ada's tag recalls only Ada's note, Grace's only Grace's, a stranger's tag returns `null`; recall sends `any_strict` | convex-test | `npx vitest run convex/memory.test.ts` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | FIX-05 | — | `memoryOff()` keeps Tavus `participant_tags` behaviour | unit | `npx vitest run convex/lib/tavus.test.ts` | ✅ (`:73-114`) | ⬜ pending |
| TBD | TBD | TBD | FIX-05 | — | `visitorTag` returns `{ tag, id }`, and `null` when `TAVUS_MEMORY=off` | convex-test | `npx vitest run convex/draft.test.ts` | ✅ update `:404-408` | ⬜ pending |
| TBD | TBD | TBD | FIX-06 | — | A retain 503 logs exactly `("hindsight retain failed", { id, reason: "status_503" })` and schedules one retry; a 401 logs and does not retry; a timeout maps to `timeout`; serialised logs contain no email, tag or note text | convex-test | `npx vitest run convex/memory.test.ts` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | FIX-06 | — | Not blocking: `tavusEvent` returns its `recap` decision with zero Hindsight fetches before scheduled functions run; a failing or hanging Hindsight leaves recap fields untouched and the scheduled action resolves | convex-test | `npx vitest run convex/memory.test.ts convex/meetings.test.ts` | partial (meetings exists; memory W0) | ⬜ pending |
| TBD | TBD | TBD | FIX-06 | — | A recall 500, a timeout and bad JSON each log `("hindsight recall failed", { id, reason })` with the meeting id and the visitor still hears FAIL; dormant, memory off and empty results do not log | route | `npx vitest run app/api/tavus/tools/recall-hindsight/route.test.ts` | ✅ extend | ⬜ pending |
| TBD | TBD | TBD | FIX-05 / FIX-06 | — | Env names stay listed and blank | static | `npx vitest run lib/env-example.test.ts` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `convex/lib/hindsight.test.ts` — FIX-05 builder (`callNotes`) and failure-reason mapping
- [ ] `convex/memory.test.ts` — FIX-05 writer, `TAVUS_MEMORY`/env gate, scheduling, round trip; FIX-06 logging, retry, non-blocking
- [ ] `convex/meetings.test.ts:11` — add `"./memory.ts"` to the convex-test module glob (Pitfall 1); delete `HINDSIGHT_*` in `beforeEach`

No framework install: vitest and convex-test are present.

---

## Manual-Only Verifications

All phase behaviors have automated verification. Tests use a stubbed fetch; no Hindsight server is configured and the code ships dormant without `HINDSIGHT_API_URL` and `HINDSIGHT_API_KEY`.

Out of this phase (recorded from research, not gates here):

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| A real returning visitor's recall finds the substance of their own retained note on a live Hindsight instance | CALL-07 (later phase) | Needs a configured Hindsight server and a live call; Hindsight extracts facts, so the exact retained string is not returned | After the owner names the instance and an operator sets both env names in Vercel and Convex, run the CALL-07 live check looking for the note's substance, not the verbatim text |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency within the latency recorded on the first quick run
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
