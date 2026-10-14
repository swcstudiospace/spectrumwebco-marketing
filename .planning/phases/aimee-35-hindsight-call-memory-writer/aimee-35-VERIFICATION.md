---
phase: 35-hindsight-call-memory-writer
verified: 2026-10-14T00:29:55Z
status: passed
score: 10/10 must-haves verified
covered_files: [".env.example", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-01-PLAN.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-01-SUMMARY.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-02-PLAN.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-02-SUMMARY.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-CONTEXT.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-REVIEW.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-SECURITY.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-VALIDATION.md", "MEETINGS-SETUP.md", "app/api/tavus/tools/recall-hindsight/route.test.ts", "app/api/tavus/tools/recall-hindsight/route.ts", "app/api/tavus/webhook/route.ts", "convex/draft.test.ts", "convex/draft.ts", "convex/lib/hindsight.test.ts", "convex/lib/hindsight.ts", "convex/lib/tavus.test.ts", "convex/lib/tavus.ts", "convex/meetings.test.ts", "convex/meetings.ts", "convex/memory.test.ts", "convex/memory.ts", "docs/ming/09-tools-slides-and-voice.md", "lib/env-example.test.ts", "scripts/convex-env.mjs"]
covered_digest: "v3:sha256:ec5a796ade3f9ad7083c25b5def9e3c937a84c70890ed45cf49828c6002cb628"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  - previous_status: passed
    previous_score: 10/10
    gaps_closed: []
    gaps_remaining: []
    regressions: []
    narrowing:
      - "Phase 37.1 (20b0375, MEM-02, by design): memory trusts only an email-verified meeting. memory:notes returns null and draft:visitorTag returns null when emailVerifiedAt is not a number, so the writer retains nothing and recall answers no-note for unverified meetings. Phase 35 truths now hold for verified meetings; unverified meetings fail closed."
      - "Phase 37.1 docs (bb160e5, MEM-04): MEETINGS-SETUP.md gained the 'Memory needs the emailed link' section and docs/ming/09-tools-slides-and-voice.md says notes carry across calls joined from the emailed link."
  - previous_status: passed
    previous_score: 10/10
    gaps_closed: []
    gaps_remaining: []
    regressions: []
    delta: "e96a5c6 changed one MEETINGS-SETUP.md sentence in the SMS double-opt-in section (late-YES confirm window, phase 36 scope); zero memory-related lines. No other phase 35 file changed since 2f3d090. All 10 truths stand as previously verified; full gate GREEN (/tmp/v22-r3/, 1,334/1,334), Greptile round 4 reviewed all 151 files with 0 comments."
human_verification: []
---

# Phase 35: Hindsight Call Memory Writer Verification Report

**Phase Goal:** A returning visitor's recall finds their own notes from earlier calls and never another visitor's, and a memory failure never holds up the recap or the emails (FIX-05, FIX-06).
**Verified:** 2026-10-14T00:29:55Z
**Status:** passed
**Re-verification:** Yes — after the phase 37.1 email-verification narrowing (20b0375 feat, d63d1c4 review/security follow-ups, bb160e5 memory wording; HEAD 2f3d090). Previous: passed 10/10. The 37.1 changes are intended narrowing (MEM-02), not regressions: every truth below was re-checked against HEAD, noting where the verified-meeting condition now applies.

**Delta re-check:** e96a5c6 changed one MEETINGS-SETUP.md sentence in the SMS double-opt-in section (late-YES confirm window, phase 36 scope) with zero memory-related lines; no other phase 35 file changed since 2f3d090 (HEAD 88a3573). No truth changed — confirmed by diff, not re-judged.

## Goal Achievement

### Observable Truths (roadmap SC + both plans' must_haves, deduplicated)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | After an intro call ends, that call's draft-card beats — cleaned by cleanBeat with email-bearing beats dropped whole — are POSTed once per surviving bank to `/v1/default/banks/<bank>/memories` with tags `[participantTag(email)]`, `document_id: call-<meetingId>` and `timestamp: "unset"`, for a verified meeting (SC 1) | ✓ VERIFIED | `convex/lib/hindsight.ts:37-86` (NOTE_BANKS six beats D-03; clean-first then `EMAIL.test(raw) \|\| EMAIL.test(cleaned.text)` drop-whole D-04 incl. 64294ec obfuscated-address fix); `convex/lib/hindsight.ts:88-109` (retainNotes POST shape, Bearer, tags, document_id, unset, 60 s timeout, never throws); `convex/memory.ts:23-33` (tag computed inside `memory:notes`; 37.1 narrowing at `:29`: null when `emailVerifiedAt` is not a number, so an unverified meeting retains nothing and the action no-ops silently); test `convex/memory.test.ts:139` "retains one POST per surviving bank with tag, document id and unset timestamp"; test `convex/memory.test.ts:375` "retains nothing for an unverified meeting and logs nothing new"; test `convex/lib/hindsight.test.ts:74` "drops an address obfuscated with angle brackets before cleaning" |
| 2 | A recall for the same participant tag returns those notes, and a recall for another visitor's tag returns none of them (SC 2) | ✓ VERIFIED | `convex/lib/hindsight.ts:119-160` (recallNotes sends `tags_match: "any_strict"`, drops results without tags fail-closed via `isTagged`, keeps only `item.tags.includes(tag)`, two-result 500-char caps, malformed shapes → `bad_response` per ae3dc6b WR-01); test `convex/memory.test.ts:339` "isolates visitors by tag on a fake-Hindsight round trip" (Ada/Grace/stranger-null); 37.1 impostor test "retains nothing for an impersonator call while the verified meeting recalls its notes" (same-email unverified plants nothing, verified Ada recalls); test `app/api/tavus/tools/recall-hindsight/route.test.ts:168` "never speaks another visitor's note or an untagged one" |
| 3 | With `TAVUS_MEMORY=off` (or a missing/blank `HINDSIGHT_API_URL`/`HINDSIGHT_API_KEY`), nothing is retained, zero Hindsight fetches happen and nothing logs (SC 3) | ✓ VERIFIED | `convex/lib/tavus.ts:5` (`memoryOff` exact-`off` only); used at both `participant_tags` sites (`convex/lib/tavus.ts:138,214`); `convex/memory.ts:26` (`notes` returns null) and `convex/memory.ts:44-45` (config-first, dormant never touches DB); `convex/draft.ts:233` (visitorTag null when off); test `convex/memory.test.ts:252` "fetches and logs nothing when memory is off or env is blank"; test `convex/lib/tavus.test.ts` memoryOff exact-off; test `convex/draft.test.ts:415` "returns null when memory is off". Unchanged by 37.1; an unverified meeting is an additional silent fail-closed path, not a log path. |
| 4 | A failed retain or recall is logged with the meeting id and the failure reason only — never the visitor's email, tag or note text (SC 4, FIX-06 logging leg) | ✓ VERIFIED | `convex/memory.ts:50` (`console.error("hindsight retain failed", { id, reason })` per failed bank); `app/api/tavus/tools/recall-hindsight/route.ts:26` (`console.error("hindsight recall failed", { id: found.value.id, reason })`); `convex/lib/hindsight.ts:25-29` closed set (`status_<code>`, `timeout`, `network`, `bad_response`); `res.text()` never read; test `convex/memory.test.ts:180` (503 → `{ id, reason: "status_503" }`, 401 no retry; log-leak assertion `:180-197`); test `app/api/tavus/tools/recall-hindsight/route.test.ts:122` (500 → `{ id: "meet1", reason: "status_500" }`, visitor still hears FAIL). Unchanged by 37.1; the unverified no-op is dormancy-like silence, pinned by test `:375`. |
| 5 | The owner recap and attendee emails still go out without delay; memory never blocks or patches (SC 4, FIX-06 non-blocking leg) | ✓ VERIFIED | `convex/meetings.ts:632` (schedule `runAfter(0, ref.remember)` after the transcript patch, inside the mutation so the action runs only after commit); `convex/memory.ts:56-60` (never throws, never patches, always returns null); `app/api/tavus/webhook/route.ts:16` (awaits only the `meetings:tavusEvent` mutation — no memory reference); test `convex/memory.test.ts:319` "never blocks the recap path and the action always resolves null" (recap decision returns with zero fetches pre-schedule; 503/hang leaves recap fields untouched) |
| 6 | A failed retain retries exactly once after `RETAIN_RETRY_MS` on transient reasons only (FIX-06 retry leg) | ✓ VERIFIED | `convex/memory.ts:37,56` (`RETAIN_RETRY_MS = 5 * 60_000`, `retry && attempt === 0`); `convex/lib/hindsight.ts:32-38` (`isTransientHindsightFailure`: timeout, network, 408, 429, 5xx); `document_id: call-<id>` upsert makes the rewrite idempotent (`convex/memory.ts:48`); test `convex/memory.test.ts:180` (503 → exactly one retry, two POSTs then silence; 401 → none) and `:238` (TimeoutError → `timeout` with retry). Unchanged by 37.1. |
| 7 | The first meet `transcription_ready` schedules exactly one `memory:remember`; a duplicate event and the voice branch schedule none | ✓ VERIFIED | `convex/meetings.ts:47` (`remember` ref entry), `:629-632` (schedule guarded by `if (!meeting.transcript)` — first arrival only, meet branch; voice branch at `:587-616` untouched, schedules nothing); test `convex/memory.test.ts:293` "schedules nothing for a duplicate event or the voice branch". Unchanged by 37.1: the schedule still fires once per verified-or-not first arrival, but for an unverified meeting the action resolves null with zero fetches and zero logs (pinned by test `:375`). |
| 8 | The recall route reads banks and config from the shared helper, fails closed without a fetch when dormant, memory is off, or the meeting is unverified, keeps only tag-matching results, and still speaks the existing FAIL line on every failure | ✓ VERIFIED | `app/api/tavus/tools/recall-hindsight/route.ts:2` (imports `HINDSIGHT_BANKS`, `hindsightConfig`, `recallNotes`; local BANKS/recallHindsight deleted), `:19-23` (`{ tag, id }` visitor load; null config → FAIL with no fetch; 37.1: an unverified meeting reaches the route as a null visitor via `draft.ts:235`, so it answers the existing no-note FAIL with no fetch and no log), `:24-33` (recall failure → log once + FAIL; empty → FAIL; `cleanBeat` pass before speaking; FAIL string byte-identical); `isHindsightBank` narrows the bank arg (ae3dc6b IN-02); tests `app/api/tavus/tools/recall-hindsight/route.test.ts:32` (dormant → FAIL, zero fetches, no log), `:60` (speaks cleaned note, refuses a price), `:78` (queries only the resolved tag) |
| 9 | `draft:visitorTag` returns `{ tag, id }` for a verified meeting, and null when `TAVUS_MEMORY` is off or the meeting is unverified | ✓ VERIFIED | `convex/draft.ts:228-238` (secret guard first so a wrong secret still throws; `memoryOff()` gate at `:233`; 37.1 narrowing at `:235`: null when `emailVerifiedAt` is not a number; returns `{ tag: participantTag(email), id: meeting._id }`); test `convex/draft.test.ts:404` (same tag through either conversation id + id assertion), `:415` (null when off), `:421` (null unknown conversation, wrong secret rejects), `:462` "returns null for an unverified meeting on either conversation id" (37.1, 20b0375) |
| 10 | `HINDSIGHT_API_URL`/`HINDSIGHT_API_KEY` are synced by the Convex env script, documented as optional with blank dormant, and the docs name the banks, tag, document_id, switch, emailed-link rule and expected `status_404` before the first write | ✓ VERIFIED | `scripts/convex-env.mjs:16-17` (both names in KEYS after TAVUS_MEMORY); `.env.example:63-65` (D-14 optional wording, both values blank); `MEETINGS-SETUP.md:137` (Hindsight call memory section: beats, both banks, participant tag, `call-<meetingId>`, `timestamp: "unset"`, off stops writer+recall, both `{ id, reason }` log lines, expected `status_404`) plus 37.1 `:140` "Memory needs the emailed link" section (emailKey, verification mark, four fail-closed gates, CALL-07 grading) and TAVUS_MEMORY `:135` emailed-link wording; `docs/ming/09-tools-slides-and-voice.md:146` (37.1: notes carry across calls joined from the emailed link; both banks under the same hashed tag); test `lib/env-example.test.ts:67` (every code-read name listed) and `:87` (blank secrets) |

**Score:** 10/10 truths verified (0 present-but-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `convex/lib/hindsight.ts` | HINDSIGHT_BANKS, hindsightConfig, callNotes, retainNotes, recallNotes, failureReason, isTransientHindsightFailure, isHindsightBank | ✓ VERIFIED | All present; shared by writer and recall route; no `console.*` (logging lives at call sites). Untouched by 37.1. |
| `convex/memory.ts` | internalQuery notes, internalAction remember, RETAIN_RETRY_MS | ✓ VERIFIED | Tag inside notes; config-first dormancy; 37.1 `:29` verification gate (unverified → null, silent no-op); closed-set logging; single transient retry; never throws/patches |
| `convex/meetings.ts` | ref.remember entry; first-arrival schedule in the meet transcription_ready branch | ✓ VERIFIED | `:47` ref; `:632` guarded schedule; voice branch untouched. Schedule site unchanged by 37.1. |
| `convex/lib/tavus.ts` | memoryOff helper used at both participant_tags sites | ✓ VERIFIED | `:5` exact-off; `:138` startRoom, `:214` startConsentedVoice. 37.1 added verification gating at the call sites (out of phase-35 scope; the phase-35 switch semantics are unchanged). |
| `convex/draft.ts` | visitorTag returns { tag, id } with the memory gate after the secret guard | ✓ VERIFIED | `:228-238`; guard-first ordering preserved; 37.1 `:235` verification gate |
| `app/api/tavus/tools/recall-hindsight/route.ts` | Shared-helper recall with meeting-id logging, dormant fail-closed | ✓ VERIFIED | Imports shared helper; no local BANKS/fetch; FAIL line unchanged. Untouched by 37.1; unverified meetings arrive as null visitors. |
| `scripts/convex-env.mjs`, `.env.example` | Both Hindsight names synced; optional + blank | ✓ VERIFIED | `:16-17`; `:63-65`; env-example tests green. Untouched by 37.1. |
| `MEETINGS-SETUP.md`, `docs/ming/09-tools-slides-and-voice.md` | Call-memory section incl. emailed-link rule; tools-doc emailed-link wording | ✓ VERIFIED | `:137` Hindsight section + `:140` "Memory needs the emailed link" (37.1 bb160e5); 09-doc `:146` emailed-link wording; no price/date/effort/team-size wording |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| tavusEvent meet transcription_ready | memory:remember | `ctx.scheduler.runAfter(0, ref.remember, { id })` under `!meeting.transcript` | WIRED | First arrival only; runs post-commit so recap/sends never wait. For unverified meetings the action no-ops silently. |
| memory:notes | retain body tags | `participantTag(meeting.email)` inside the query → `tags: [tag]` | WIRED | Action args carry `{ id, attempt }` only — email never crosses. 37.1: gated on `emailVerifiedAt` before any tag is computed. |
| document_id `call-<meetingId>` | retry + duplicate safety | same id on every write per meeting | WIRED | Upsert: retry/duplicates replace, never duplicate |
| visitorTag `{ tag, id }` | recall route log id + recallNotes tag arg | `found.value.id` in log; `found.value.tag` in recall call | WIRED | Memory-off and unverified meetings reach the route as null visitors; route reads no switch itself |
| memoryOff + emailVerifiedAt | writer + recall dormancy together | `memory:notes` null + `visitorTag` null + omitted `participant_tags` | WIRED | Off switch unchanged (exact-`off`, pinned by test); verification gate added alongside it (37.1 MEM-02), same fail-closed shape |
| shared HINDSIGHT_BANKS | recall route | import from `@/convex/lib/hindsight` | WIRED | `scripts/tavus-pal.mjs` keeps its literal enum (cannot import TS) — documented, not drift |
| Hindsight failure | owner recap / attendee sends | no reference from webhook, notify route, `lib/meetings.ts` or sweep | WIRED | `memory:remember` referenced only by the scheduler and itself (retry) |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| memory:notes items | six D-03 draft beats | `meeting.draft` via `ctx.db.get` | ✓ FLOWING | Only the six beats read; transcript/recap/name/phone/company/topic never touched; 37.1: verified meetings only |
| retain POST body | cleaned labelled lines | `callNotes` + `cleanBeat` + email drop | ✓ FLOWING | Bodies carry no `@`, no visitor name (pinned by test `:139`) |
| recall spoken note | Hindsight extracted facts | `recallNotes` → `cleanBeat` → `From the notes:` | ✓ FLOWING | Tag-filtered, capped, re-guarded before speech; unverified meetings never reach recall |
| failure logs | `{ id, reason }` | meeting id + closed-set reason | ✓ FLOWING | No body/message/URL/bank/tag/query/email/text (pinned by log-leak tests); unverified silence logs nothing |

### Behavioral Spot-Checks

No commands run by the verifier (read-only mandate; the orchestrator owns all gates). Cited gate evidence, already run by the orchestrator:

| Behavior | Evidence | Result | Status |
|----------|----------|--------|--------|
| Full gate at HEAD's code | `/tmp/v22-r2/` | tsc, lint, 1,333/1,333 tests, Convex type-check, build | ✓ PASS (all GREEN) |
| Phase 35 suites (prior) | `/tmp/v35-validation-evidence.txt` | 161/161 across the 7 phase files | ✓ PASS (orchestrator run, pre-37.1) |
| Full gate at 5a458c2 | `/tmp/v22-35w2/` | tsc, lint, 1,189 tests, Convex type-check, build | ✓ PASS (all GREEN) |
| Later phase-35 commits | 64294ec (obfuscated-email drop), e2bc6f6 (SECURITY 14/14), 0349d45 (dormant-recall no-log test) | targeted runs green | ✓ PASS (per task brief) |
| Phase 37.1 narrowing | 20b0375 (unverified-retains-nothing + impostor tests; visitorTag unverified test), d63d1c4 follow-ups | suites green within the 1,333/1,333 gate | ✓ PASS (gate GREEN at HEAD) |
| Delta gate at HEAD | `/tmp/v22-r3/` | tsc, lint, 1,334/1,334 tests, Convex type-check, build; Greptile round 4: all 151 files, 0 comments | ✓ PASS (all GREEN) |

### Probe Execution

No phase-declared `probe-*.sh` files; the plan-declared verify chains are the vitest suites above, executed by the orchestrator. No MISSING_PROBE.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| FIX-05 | 35-01, 35-02 | Notes retained under the visitor tag for verified meetings; recall finds own notes, never another's; off retains nothing | ✓ SATISFIED | Truths 1, 2, 3, 7, 8, 9, 10 (37.1 narrows "own notes" to verified meetings, MEM-02) |
| FIX-06 | 35-01, 35-02 | Failures logged with meeting id + reason only; never block recap or emails | ✓ SATISFIED | Truths 4, 5, 6 |
| CALL-07 | Phase 40 (live) | Live recall of a real returning visitor | OUT OF SCOPE | Owned by phase 40; graded by joining twice through the emailed link vs. the booking reply (MEETINGS-SETUP.md:140). Not a phase 35 item. |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| Changed files | — | TODO/FIXME/XXX/TBD/placeholder-stub | — | None found |
| `scripts/convex-env.mjs` | 35, 39 | `console.log` (`skip/set/FAIL <KEY>`) | ℹ️ Info | Operational CLI output, names only, pre-existing pattern — not a stub |
| `convex/lib/hindsight.ts` | 12-29 | `bad_response`/`status_*` reason strings | ℹ️ Info | Closed-set failure taxonomy, not placeholders |

37.1 touched `convex/memory.ts`, `convex/draft.ts`, their tests, and the two docs above — all re-checked. No other phase-35 file changed: `convex/lib/hindsight.ts`, the recall route, `convex/meetings.ts` schedule site, `convex/lib/tavus.ts` switch, env sync and `.env.example` are byte-stable in behavior. No regressions. (Working-tree modifications at re-verification time are sibling-phase VERIFICATION.md files, not phase-35 scope. Delta pass: the e96a5c6 MEETINGS-SETUP.md hunk is one SMS confirm-window sentence at the SMS section with zero memory-related lines — confirmed by diff.)

### Human Verification Required

None. Every phase-35 truth is proven in code and tests with a stubbed fetch; nothing in scope needs a live provider. The live recall of a real returning visitor is CALL-07, owned by phase 40 — recorded as out of scope above, not as a phase-35 human item.

### Gaps Summary

No gaps. All 10 must-haves re-verified at HEAD 2f3d090 with file:line evidence and named tests. The phase 37.1 email-verification narrowing (20b0375/d63d1c4 code, bb160e5 docs) is intended fail-closed narrowing under MEM-02 — verified meetings keep every phase-35 truth, unverified meetings retain/recall nothing silently — with new tests pinning both the writer no-op (`convex/memory.test.ts:375`, impostor test) and the visitorTag null (`convex/draft.test.ts:462`). Full gate GREEN at HEAD (`/tmp/v22-r3/`, 1,334/1,334; prior `/tmp/v22-r2/`, 1,333/1,333). Delta re-check: no phase 35 truth changed — the only covered-file delta since 2f3d090 is the unrelated SMS sentence; Greptile round 4 gave 0 comments across all 151 files.

---
_Verified: 2026-10-14T00:29:55Z_
_Verifier: Claude (gsd-verifier)_
