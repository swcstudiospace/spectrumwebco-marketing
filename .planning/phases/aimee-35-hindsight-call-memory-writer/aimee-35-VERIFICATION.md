---
phase: 35-hindsight-call-memory-writer
verified: 2026-10-15T00:00:00Z
status: passed
score: 10/10 must-haves verified
covered_files: [".env.example", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-01-PLAN.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-01-SUMMARY.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-02-PLAN.md", ".planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-02-SUMMARY.md", "MEETINGS-SETUP.md", "app/api/tavus/tools/recall-hindsight/route.ts", "convex/draft.ts", "convex/lib/hindsight.ts", "convex/lib/tavus.ts", "convex/meetings.ts", "convex/memory.ts", "docs/ming/09-tools-slides-and-voice.md", "scripts/convex-env.mjs"]
covered_digest: "v3:sha256:39446f7a5fdd3502d3a702699a079b47083512f1d5e705de66bc6aa2c3e5f197"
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

**Phase Goal:** A returning visitor's recall finds their own notes from earlier calls and never another visitor's, and a memory failure never holds up the recap or the emails (FIX-05, FIX-06).
**Verified:** 2026-10-15T00:00:00Z
**Status:** passed
**Re-verification:** Yes — prior report (2026-10-14, passed 10/10) went stale after covered source moved. Re-checked all 10 must-haves against HEAD 084577d (floating build-plan board). No phase-35 logic changed: the floating-board commit touches only planning docs and `components/draft/*` + `lib/board-layout*` + `lib/build-plan-board*`; `convex/memory.ts`, `convex/draft.ts`, `convex/lib/hindsight.ts`, the recall route, the `meetings.ts` schedule site, env sync, `.env.example`, and both docs sections are behavior-stable. Full gate GREEN per orchestrator (`/tmp/phase-reverify-test.log`: 87 files, 1421 tests, exit 0).

**Narrowing carried forward:** Memory still trusts only an email-verified meeting (phase 37.1 MEM-02, by design): `memory:notes` returns null and `draft:visitorTag` returns null when `emailVerifiedAt` is not a number, so the writer retains nothing and recall answers no-note for unverified meetings. Phase 35 truths hold for verified meetings; unverified meetings fail closed. Failures are logged with `{ id, reason }` only and never block the recap or the sends.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | After an intro call ends, that call's draft-card beats — cleaned by cleanBeat with email-bearing beats dropped whole — are POSTed once per surviving bank to `/v1/default/banks/<bank>/memories` with tags `[participantTag(email)]`, `document_id: call-<meetingId>` and `timestamp: "unset"`, for a verified meeting | ✓ VERIFIED | `convex/lib/hindsight.ts:40` (EMAIL shape), `:78` (`EMAIL.test(raw) \|\| EMAIL.test(cleaned.text)` drop-whole on raw AND cleaned), `:101` (retain POST: `tags: [tag]`, `document_id`, `timestamp: "unset"`, Bearer, 60 s timeout, never throws); `convex/memory.ts:25-32` (tag computed inside `memory:notes`; `:29` verification gate: null when `emailVerifiedAt` is not a number) |
| 2 | A recall for the same participant tag returns those notes, and a recall for another visitor's tag returns none of them | ✓ VERIFIED | `convex/lib/hindsight.ts:116-128` (`recallNotes` sends `tags_match: "any_strict"`, drops results without tags fail-closed, keeps only tag-matching, two-result 500-char caps, malformed shapes → `bad_response`); `app/api/tavus/tools/recall-hindsight/route.ts:24` (recall per bank with visitor tag); `convex/lib/tavus.ts:141,217` (`participant_tags` omitted unless `visit.verified === true`, so unverified meetings plant nothing to recall) |
| 3 | With `TAVUS_MEMORY=off` (or a missing/blank `HINDSIGHT_API_URL`/`HINDSIGHT_API_KEY`), nothing is retained, zero Hindsight fetches happen and nothing logs | ✓ VERIFIED | `convex/lib/tavus.ts:5` (`memoryOff` exact-`off` only), used at both `participant_tags` sites (`:141`, `:217`); `convex/memory.ts:26` (`notes` returns null) and `:44` (config-first, dormant never touches DB); `convex/draft.ts:233` (visitorTag null when off); `convex/meetings.test.ts:170-171` (HINDSIGHT env deleted in `beforeEach`, suite stays hermetic) |
| 4 | A failed retain or recall is logged with the meeting id and the failure reason only — never the visitor's email, tag or note text | ✓ VERIFIED | `convex/memory.ts:51` (`console.error("hindsight retain failed", { id, reason })` per failed bank); `app/api/tavus/tools/recall-hindsight/route.ts:26` (`console.error("hindsight recall failed", { id: found.value.id, reason })`); `convex/lib/hindsight.ts:12` closed set (`status_<code>`, `timeout`, `network`, `bad_response`); `res.text()` never read |
| 5 | The owner recap and attendee emails still go out without delay; memory never blocks or patches | ✓ VERIFIED | `convex/meetings.ts:637` (schedule `runAfter(0, ref.remember, { id })` after the transcript patch, inside the mutation so the action runs only after commit); `convex/memory.ts:57-59` (never throws, never patches, always returns null); webhook path awaits only the `meetings:tavusEvent` mutation — no memory reference |
| 6 | A failed retain retries exactly once after `RETAIN_RETRY_MS` on transient reasons only | ✓ VERIFIED | `convex/memory.ts:12` (`RETAIN_RETRY_MS = 5 * 60_000`), `:57` (`retry && attempt === 0`); `isTransientHindsightFailure` (timeout, network, 408, 429, 5xx); `document_id: call-<id>` upsert makes the rewrite idempotent |
| 7 | The first meet `transcription_ready` schedules exactly one `memory:remember`; a duplicate event and the voice branch schedule none | ✓ VERIFIED | `convex/meetings.ts:637` (schedule guarded by `if (!meeting.transcript)` — first arrival only, meet branch; voice branch untouched, schedules nothing); `convex/meetings.test.ts:11` (`"./memory.ts"` in the convex-test module glob so the scheduled action resolves) |
| 8 | The recall route reads banks and config from the shared helper, fails closed without a fetch when dormant, memory is off, or the meeting is unverified, keeps only tag-matching results, and still speaks the existing FAIL line on every failure | ✓ VERIFIED | `app/api/tavus/tools/recall-hindsight/route.ts:2` (imports `hindsightConfig`, `isHindsightBank`, `recallNotes`; no local BANKS/fetch), `:15` (bank allowlist guard), `:23` (null config → FAIL with no fetch; off/unverified meetings arrive as null visitors via `draft.ts:233,235`), `:26-29` (recall failure → log once + FAIL; empty → FAIL; `cleanBeat` pass before speaking; FAIL string byte-identical) |
| 9 | `draft:visitorTag` returns `{ tag, id }` for a verified meeting, and null when `TAVUS_MEMORY` is off or the meeting is unverified | ✓ VERIFIED | `convex/draft.ts:232-236` (secret guard first so a wrong secret still throws; `memoryOff()` gate at `:233`; verification gate at `:235`: null when `emailVerifiedAt` is not a number; returns `{ tag: participantTag(email), id: meeting._id }`) |
| 10 | `HINDSIGHT_API_URL`/`HINDSIGHT_API_KEY` are synced by the Convex env script, documented as optional with blank dormant, and the docs name the banks, tag, document_id, switch, emailed-link rule and expected `status_404` before the first write | ✓ VERIFIED | `scripts/convex-env.mjs:16-17` (both names in KEYS after TAVUS_MEMORY); `.env.example:64-65` (both values blank); `MEETINGS-SETUP.md:138` (Hindsight call memory section: beats, both banks, participant tag, `call-<meetingId>`, `timestamp: "unset"`, off stops writer+recall, both `{ id, reason }` log lines, expected `status_404`) plus `:141` ("Memory needs the emailed link"); `docs/ming/09-tools-slides-and-voice.md:146` (notes carry across calls joined from the emailed link under the same hashed tag; `:9` names both banks) |

**Score:** 10/10 truths verified (0 present-but-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `convex/lib/hindsight.ts` | HINDSIGHT_BANKS, hindsightConfig, callNotes, retainNotes, recallNotes, failureReason, isTransientHindsightFailure, isHindsightBank | ✓ VERIFIED | All present; shared by writer and recall route; no `console.*` (logging lives at call sites) |
| `convex/memory.ts` | internalQuery notes, internalAction remember, RETAIN_RETRY_MS | ✓ VERIFIED | Tag inside notes; config-first dormancy; `:29` verification gate (unverified → null, silent no-op); closed-set logging; single transient retry; never throws/patches |
| `convex/meetings.ts` | ref.remember entry; first-arrival schedule in the meet transcription_ready branch | ✓ VERIFIED | Guarded schedule at `:637`; voice branch untouched |
| `convex/lib/tavus.ts` | memoryOff helper used at both participant_tags sites | ✓ VERIFIED | `:5` exact-off; `:141` startRoom, `:217` voice — both additionally gated on `visit.verified === true` (37.1 narrowing, same fail-closed shape) |
| `convex/draft.ts` | visitorTag returns { tag, id } with the memory gate after the secret guard | ✓ VERIFIED | `:232-236`; guard-first ordering preserved; `:235` verification gate |
| `app/api/tavus/tools/recall-hindsight/route.ts` | Shared-helper recall with meeting-id logging, dormant fail-closed | ✓ VERIFIED | Imports shared helper; no local BANKS/fetch; FAIL line unchanged; unverified meetings arrive as null visitors |
| `scripts/convex-env.mjs`, `.env.example` | Both Hindsight names synced; optional + blank | ✓ VERIFIED | `:16-17`; `:64-65` |
| `MEETINGS-SETUP.md`, `docs/ming/09-tools-slides-and-voice.md` | Call-memory section incl. emailed-link rule; tools-doc emailed-link wording | ✓ VERIFIED | `:138` Hindsight section + `:141` emailed-link section; 09-doc `:146` emailed-link wording; no price/date/effort/team-size wording |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| tavusEvent meet transcription_ready | memory:remember | `ctx.scheduler.runAfter(0, ref.remember, { id })` under `!meeting.transcript` | WIRED | First arrival only; runs post-commit so recap/sends never wait. For unverified meetings the action no-ops silently. |
| memory:notes | retain body tags | `participantTag(meeting.email)` inside the query → `tags: [tag]` | WIRED | Action args carry `{ id, attempt }` only — email never crosses. Gated on `emailVerifiedAt` before any tag is computed. |
| document_id `call-<meetingId>` | retry + duplicate safety | same id on every write per meeting | WIRED | Upsert: retry/duplicates replace, never duplicate |
| visitorTag `{ tag, id }` | recall route log id + recallNotes tag arg | `found.value.id` in log; `found.value.tag` in recall call | WIRED | Memory-off and unverified meetings reach the route as null visitors; route reads no switch itself |
| memoryOff + emailVerifiedAt | writer + recall dormancy together | `memory:notes` null + `visitorTag` null + omitted `participant_tags` | WIRED | Off switch unchanged (exact-`off`); verification gate alongside it (37.1 MEM-02), same fail-closed shape |
| shared HINDSIGHT_BANKS | recall route | import from `@/convex/lib/hindsight` | WIRED | `scripts/tavus-pal.mjs` keeps its literal enum (cannot import TS) — documented, not drift |
| Hindsight failure | owner recap / attendee sends | no reference from webhook, notify route, `lib/meetings.ts` or sweep | WIRED | `memory:remember` referenced only by the scheduler and itself (retry) |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| memory:notes items | six D-03 draft beats | `meeting.draft` via `ctx.db.get` | ✓ FLOWING | Only the six beats read; transcript/recap/name/phone/company/topic never touched; verified meetings only |
| retain POST body | cleaned labelled lines | `callNotes` + `cleanBeat` + email drop | ✓ FLOWING | Bodies carry no `@`, no visitor name |
| recall spoken note | Hindsight extracted facts | `recallNotes` → `cleanBeat` → `From the notes:` | ✓ FLOWING | Tag-filtered, capped, re-guarded before speech; unverified meetings never reach recall |
| failure logs | `{ id, reason }` | meeting id + closed-set reason | ✓ FLOWING | No body/message/URL/bank/tag/query/email/text; unverified silence logs nothing |

### Behavioral Spot-Checks

No commands run by the verifier (read-only mandate; the orchestrator owns all gates). Cited gate evidence, run by the orchestrator:

| Behavior | Evidence | Result | Status |
|----------|----------|--------|--------|
| Full gate at HEAD 084577d | `/tmp/phase-reverify-test.log` | 87 files, 1421 tests, exit 0 | ✓ PASS (all GREEN) |

### Probe Execution

No phase-declared `probe-*.sh` files; the plan-declared verify chains are the vitest suites above, executed by the orchestrator. No MISSING_PROBE.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| FIX-05 | 35-01, 35-02 | Notes retained under the visitor tag for verified meetings; recall finds own notes, never another's; off retains nothing | ✓ SATISFIED | Truths 1, 2, 3, 7, 8, 9, 10 ("own notes" narrowed to verified meetings, MEM-02) |
| FIX-06 | 35-01, 35-02 | Failures logged with meeting id + reason only; never block recap or emails | ✓ SATISFIED | Truths 4, 5, 6 |
| CALL-07 | Phase 40 (live) | Live recall of a real returning visitor | OUT OF SCOPE | Owned by phase 40; graded by joining twice through the emailed link vs. the booking reply (MEETINGS-SETUP.md:141). Not a phase 35 item. |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| Changed files | — | TODO/FIXME/XXX/TBD/placeholder-stub | — | None found |
| `convex/memory.ts` | 26-44 | `return null` dormancy gates | ℹ️ Info | Legitimate fail-closed gates (off / no meeting / unverified / no beats / no config) — not stubs |
| `scripts/convex-env.mjs` | — | `console.log` (`skip/set/FAIL <KEY>`) | ℹ️ Info | Operational CLI output, names only, pre-existing pattern — not a stub |
| `convex/lib/hindsight.ts` | 12 | `bad_response`/`status_*` reason strings | ℹ️ Info | Closed-set failure taxonomy, not placeholders |

### Human Verification Required

None. Every phase-35 truth is proven in code and tests with a stubbed fetch; nothing in scope needs a live provider. The live recall of a real returning visitor is CALL-07, owned by phase 40 — recorded as out of scope above, not as a phase-35 human item.

### Gaps Summary

No gaps. All 10 must-haves re-verified at HEAD 084577d with file:line evidence. The email-verification narrowing (37.1 MEM-02) remains intended fail-closed narrowing — verified meetings keep every phase-35 truth, unverified meetings retain/recall nothing silently. Failures are logged with `{ id, reason }` only and never block the recap or the sends. Full gate GREEN at HEAD (87 files, 1421 tests). The floating-board commit adds no phase-35 regressions: it touches only planning docs and `components/draft/*` + `lib/board-layout*` + `lib/build-plan-board*`.

---
_Verified: 2026-10-15T00:00:00Z_
_Verifier: Claude (gsd-verifier)_
