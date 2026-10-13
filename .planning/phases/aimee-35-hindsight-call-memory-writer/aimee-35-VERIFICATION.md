---
phase: 35-hindsight-call-memory-writer
verified: 2026-10-13T00:00:00Z
status: passed
score: 10/10 must-haves verified
covered_files: [".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-01-PLAN.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-02-PLAN.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-01-SUMMARY.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-02-SUMMARY.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-CONTEXT.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-REVIEW.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-SECURITY.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-VALIDATION.md", "convex/lib/hindsight.ts", "convex/lib/hindsight.test.ts", "convex/memory.ts", "convex/memory.test.ts", "convex/lib/tavus.ts", "convex/lib/tavus.test.ts", "convex/meetings.ts", "convex/meetings.test.ts", "convex/draft.ts", "convex/draft.test.ts", "app/api/tavus/tools/recall-hindsight/route.ts", "app/api/tavus/tools/recall-hindsight/route.test.ts", "app/api/tavus/webhook/route.ts", "scripts/convex-env.mjs", ".env.example", "MEETINGS-SETUP.md", "docs/ming/09-tools-slides-and-voice.md", "lib/env-example.test.ts"]
covered_digest: "v3:sha256:ee607af51006cb3c78dd6b436284e7996909742019e048c3a75e9c59a8c4ec78"
behavior_unverified: 0
overrides_applied: 0
human_verification: []
---

# Phase 35: Hindsight Call Memory Writer Verification Report

**Phase Goal:** A returning visitor's recall finds their own notes from earlier calls and never another visitor's, and a memory failure never holds up the recap or the emails (FIX-05, FIX-06).
**Verified:** 2026-10-13T00:00:00Z
**Status:** passed
**Re-verification:** No — initial verification (covers all five phase commits at HEAD: ee98001, 5a458c2, ae3dc6b, 64294ec, 0349d45, plus the e2bc6f6 security sign-off)

## Goal Achievement

### Observable Truths (roadmap SC + both plans' must_haves, deduplicated)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | After an intro call ends, that call's draft-card beats — cleaned by cleanBeat with email-bearing beats dropped whole — are POSTed once per surviving bank to `/v1/default/banks/<bank>/memories` with tags `[participantTag(email)]`, `document_id: call-<meetingId>` and `timestamp: "unset"` (SC 1) | ✓ VERIFIED | `convex/lib/hindsight.ts:37-86` (NOTE_BANKS six beats D-03; clean-first then `EMAIL.test(raw) \|\| EMAIL.test(cleaned.text)` drop-whole D-04 incl. 64294ec obfuscated-address fix); `convex/lib/hindsight.ts:88-109` (retainNotes POST shape, Bearer, tags, document_id, unset, 60 s timeout, never throws); `convex/memory.ts:23-33` (tag computed inside `memory:notes`); test `convex/memory.test.ts:139` "retains one POST per surviving bank with tag, document id and unset timestamp"; test `convex/lib/hindsight.test.ts:74` "drops an address obfuscated with angle brackets before cleaning" |
| 2 | A recall for the same participant tag returns those notes, and a recall for another visitor's tag returns none of them (SC 2) | ✓ VERIFIED | `convex/lib/hindsight.ts:119-160` (recallNotes sends `tags_match: "any_strict"`, drops results without tags fail-closed via `isTagged`, keeps only `item.tags.includes(tag)`, two-result 500-char caps, malformed shapes → `bad_response` per ae3dc6b WR-01); test `convex/memory.test.ts:339` "isolates visitors by tag on a fake-Hindsight round trip" (Ada/Grace/stranger-null); test `app/api/tavus/tools/recall-hindsight/route.test.ts:168` "never speaks another visitor's note or an untagged one" |
| 3 | With `TAVUS_MEMORY=off` (or a missing/blank `HINDSIGHT_API_URL`/`HINDSIGHT_API_KEY`), nothing is retained, zero Hindsight fetches happen and nothing logs (SC 3) | ✓ VERIFIED | `convex/lib/tavus.ts:5` (`memoryOff` exact-`off` only); used at both `participant_tags` sites (`convex/lib/tavus.ts:138,214`); `convex/memory.ts:26` (`notes` returns null) and `convex/memory.ts:44-45` (config-first, dormant never touches DB); `convex/draft.ts:233` (visitorTag null when off); test `convex/memory.test.ts:252` "fetches and logs nothing when memory is off or env is blank"; test `convex/lib/tavus.test.ts` memoryOff exact-off; test `convex/draft.test.ts:415` "returns null when memory is off" |
| 4 | A failed retain or recall is logged with the meeting id and the failure reason only — never the visitor's email, tag or note text (SC 4, FIX-06 logging leg) | ✓ VERIFIED | `convex/memory.ts:50` (`console.error("hindsight retain failed", { id, reason })` per failed bank); `app/api/tavus/tools/recall-hindsight/route.ts:26` (`console.error("hindsight recall failed", { id: found.value.id, reason })`); `convex/lib/hindsight.ts:25-29` closed set (`status_<code>`, `timeout`, `network`, `bad_response`); `res.text()` never read; test `convex/memory.test.ts:180` (503 → `{ id, reason: "status_503" }`, 401 no retry; log-leak assertion `:180-197`); test `app/api/tavus/tools/recall-hindsight/route.test.ts:122` (500 → `{ id: "meet1", reason: "status_500" }`, visitor still hears FAIL) |
| 5 | The owner recap and attendee emails still go out without delay; memory never blocks or patches (SC 4, FIX-06 non-blocking leg) | ✓ VERIFIED | `convex/meetings.ts:632` (schedule `runAfter(0, ref.remember)` after the transcript patch, inside the mutation so the action runs only after commit); `convex/memory.ts:56-60` (never throws, never patches, always returns null); `app/api/tavus/webhook/route.ts:16` (awaits only the `meetings:tavusEvent` mutation — no memory reference); test `convex/memory.test.ts:319` "never blocks the recap path and the action always resolves null" (recap decision returns with zero fetches pre-schedule; 503/hang leaves recap fields untouched) |
| 6 | A failed retain retries exactly once after `RETAIN_RETRY_MS` on transient reasons only (FIX-06 retry leg) | ✓ VERIFIED | `convex/memory.ts:37,56` (`RETAIN_RETRY_MS = 5 * 60_000`, `retry && attempt === 0`); `convex/lib/hindsight.ts:32-38` (`isTransientHindsightFailure`: timeout, network, 408, 429, 5xx); `document_id: call-<id>` upsert makes the rewrite idempotent (`convex/memory.ts:48`); test `convex/memory.test.ts:180` (503 → exactly one retry, two POSTs then silence; 401 → none) and `:238` (TimeoutError → `timeout` with retry) |
| 7 | The first meet `transcription_ready` schedules exactly one `memory:remember`; a duplicate event and the voice branch schedule none | ✓ VERIFIED | `convex/meetings.ts:47` (`remember` ref entry), `:629-632` (schedule guarded by `if (!meeting.transcript)` — first arrival only, meet branch; voice branch at `:587-616` untouched, schedules nothing); test `convex/memory.test.ts:293` "schedules nothing for a duplicate event or the voice branch" |
| 8 | The recall route reads banks and config from the shared helper, fails closed without a fetch when dormant or memory is off, keeps only tag-matching results, and still speaks the existing FAIL line on every failure | ✓ VERIFIED | `app/api/tavus/tools/recall-hindsight/route.ts:2` (imports `HINDSIGHT_BANKS`, `hindsightConfig`, `recallNotes`; local BANKS/recallHindsight deleted), `:19-23` (`{ tag, id }` visitor load; null config → FAIL with no fetch), `:24-33` (recall failure → log once + FAIL; empty → FAIL; `cleanBeat` pass before speaking; FAIL string byte-identical); `isHindsightBank` narrows the bank arg (ae3dc6b IN-02); tests `app/api/tavus/tools/recall-hindsight/route.test.ts:32` (dormant → FAIL, zero fetches, no log), `:60` (speaks cleaned note, refuses a price), `:78` (queries only the resolved tag) |
| 9 | `draft:visitorTag` returns `{ tag, id }` and null when `TAVUS_MEMORY` is off | ✓ VERIFIED | `convex/draft.ts:228-238` (secret guard first so a wrong secret still throws; `memoryOff()` gate; returns `{ tag: participantTag(email), id: meeting._id }`); test `convex/draft.test.ts:404` (same tag through either conversation id + id assertion), `:415` (null when off), `:421` (null unknown conversation, wrong secret rejects) |
| 10 | `HINDSIGHT_API_URL`/`HINDSIGHT_API_KEY` are synced by the Convex env script, documented as optional with blank dormant, and the docs name the banks, tag, document_id, switch and expected `status_404` before the first write | ✓ VERIFIED | `scripts/convex-env.mjs:16-17` (both names in KEYS after TAVUS_MEMORY); `.env.example:63-65` (D-14 optional wording, both values blank); `MEETINGS-SETUP.md:137-138` (Hindsight call memory section: beats, both banks, participant tag, `call-<meetingId>`, `timestamp: "unset"`, off stops writer+recall, both `{ id, reason }` log lines, expected `status_404`; env block `:187-190`); `docs/ming/09-tools-slides-and-voice.md:146` (one sentence naming both banks under the same hashed tag); test `lib/env-example.test.ts:67` (every code-read name listed) and `:87` (blank secrets) |

**Score:** 10/10 truths verified (0 present-but-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `convex/lib/hindsight.ts` | HINDSIGHT_BANKS, hindsightConfig, callNotes, retainNotes, recallNotes, failureReason, isTransientHindsightFailure, isHindsightBank | ✓ VERIFIED | All present; shared by writer and recall route; no `console.*` (logging lives at call sites) |
| `convex/memory.ts` | internalQuery notes, internalAction remember, RETAIN_RETRY_MS | ✓ VERIFIED | Tag inside notes; config-first dormancy; closed-set logging; single transient retry; never throws/patches |
| `convex/meetings.ts` | ref.remember entry; first-arrival schedule in the meet transcription_ready branch | ✓ VERIFIED | `:47` ref; `:632` guarded schedule; voice branch untouched |
| `convex/lib/tavus.ts` | memoryOff helper used at both participant_tags sites | ✓ VERIFIED | `:5` exact-off; `:138` startRoom, `:214` startConsentedVoice |
| `convex/draft.ts` | visitorTag returns { tag, id } with the memory gate after the secret guard | ✓ VERIFIED | `:228-238`; guard-first ordering preserved |
| `app/api/tavus/tools/recall-hindsight/route.ts` | Shared-helper recall with meeting-id logging, dormant fail-closed | ✓ VERIFIED | Imports shared helper; no local BANKS/fetch; FAIL line unchanged |
| `scripts/convex-env.mjs`, `.env.example` | Both Hindsight names synced; optional + blank | ✓ VERIFIED | `:16-17`; `:63-65`; env-example tests green |
| `MEETINGS-SETUP.md`, `docs/ming/09-tools-slides-and-voice.md` | Call-memory section; one-sentence tools-doc addition | ✓ VERIFIED | `:137-138` + env lines `:187-190`; `:146`; no price/date/effort/team-size wording |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| tavusEvent meet transcription_ready | memory:remember | `ctx.scheduler.runAfter(0, ref.remember, { id })` under `!meeting.transcript` | WIRED | First arrival only; runs post-commit so recap/sends never wait |
| memory:notes | retain body tags | `participantTag(meeting.email)` inside the query → `tags: [tag]` | WIRED | Action args carry `{ id, attempt }` only — email never crosses |
| document_id `call-<meetingId>` | retry + duplicate safety | same id on every write per meeting | WIRED | Upsert: retry/duplicates replace, never duplicate |
| visitorTag `{ tag, id }` | recall route log id + recallNotes tag arg | `found.value.id` in log; `found.value.tag` in recall call | WIRED | Memory-off reaches the route as null visitor; route reads no switch itself |
| memoryOff | writer + recall dormancy together | `memory:notes` null + `visitorTag` null + omitted `participant_tags` | WIRED | One switch, four call sites, exact-`off` semantics pinned by test |
| shared HINDSIGHT_BANKS | recall route | import from `@/convex/lib/hindsight` | WIRED | `scripts/tavus-pal.mjs` keeps its literal enum (cannot import TS) — documented, not drift |
| Hindsight failure | owner recap / attendee sends | no reference from webhook, notify route, `lib/meetings.ts` or sweep | WIRED | `memory:remember` referenced only by the scheduler and itself (retry) |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| memory:notes items | six D-03 draft beats | `meeting.draft` via `ctx.db.get` | ✓ FLOWING | Only the six beats read; transcript/recap/name/phone/company/topic never touched |
| retain POST body | cleaned labelled lines | `callNotes` + `cleanBeat` + email drop | ✓ FLOWING | Bodies carry no `@`, no visitor name (pinned by test `:139`) |
| recall spoken note | Hindsight extracted facts | `recallNotes` → `cleanBeat` → `From the notes:` | ✓ FLOWING | Tag-filtered, capped, re-guarded before speech |
| failure logs | `{ id, reason }` | meeting id + closed-set reason | ✓ FLOWING | No body/message/URL/bank/tag/query/email/text (pinned by log-leak tests) |

### Behavioral Spot-Checks

No commands run by the verifier (read-only mandate; the orchestrator owns all gates). Cited gate evidence, already run by the orchestrator:

| Behavior | Evidence | Result | Status |
|----------|----------|--------|--------|
| Phase 35 suites at HEAD | `/tmp/v35-validation-evidence.txt` | 161/161 across the 7 phase files | ✓ PASS (orchestrator run) |
| Full gate at 5a458c2 | `/tmp/v22-35w2/` | tsc, lint, 1,189 tests, Convex type-check, build | ✓ PASS (all GREEN) |
| Full gate at a0000ea | `/tmp/v22-mid3/` | 1,257/1,257 | ✓ PASS (all GREEN) |
| Later phase-35 commits | 64294ec (obfuscated-email drop), e2bc6f6 (SECURITY 14/14), 0349d45 (dormant-recall no-log test) | targeted runs green | ✓ PASS (per task brief) |

### Probe Execution

No phase-declared `probe-*.sh` files; the plan-declared verify chains are the vitest suites above, executed by the orchestrator. No MISSING_PROBE.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| FIX-05 | 35-01, 35-02 | Notes retained under the visitor tag; recall finds own notes, never another's; off retains nothing | ✓ SATISFIED | Truths 1, 2, 3, 7, 8, 9, 10 |
| FIX-06 | 35-01, 35-02 | Failures logged with meeting id + reason only; never block recap or emails | ✓ SATISFIED | Truths 4, 5, 6 |
| CALL-07 | Phase 40 (live) | Live recall of a real returning visitor | OUT OF SCOPE | Owned by phase 40; the code-side preconditions (write, tag scoping, recall) are proven above with a stubbed fetch. Not a phase 35 item. |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| Changed files | — | TODO/FIXME/XXX/TBD/placeholder-stub | — | None found |
| `scripts/convex-env.mjs` | 35, 39 | `console.log` (`skip/set/FAIL <KEY>`) | ℹ️ Info | Operational CLI output, names only, pre-existing pattern — not a stub |
| `convex/lib/hindsight.ts` | 12-29 | `bad_response`/`status_*` reason strings | ℹ️ Info | Closed-set failure taxonomy, not placeholders |

The working-tree `MEETINGS-SETUP.md` diff (15 insertions) is phase-37 pre-provisioning-gate docs; the phase-35 Hindsight section is untouched. Later phase commits (34/36/37) did not regress any phase-35 file: every truth above re-checked against HEAD working tree.

### Human Verification Required

None. Every phase-35 truth is proven in code and tests with a stubbed fetch; nothing in scope needs a live provider. The live recall of a real returning visitor is CALL-07, owned by phase 40 — recorded as out of scope above, not as a phase-35 human item.

### Gaps Summary

No gaps. All 10 must-haves verified at HEAD with file:line evidence and named tests. SECURITY secured 14/14 (threats_open: 0) and VALIDATION validated 12/12; both review-fix commits (ae3dc6b WR-01/IN-01/IN-02, 64294ec obfuscated-email advisory) confirmed in the current code.

---
_Verified: 2026-10-13T00:00:00Z_
_Verifier: Claude (gsd-verifier)_
