---
phase: "35"
slug: "hindsight-call-memory-writer"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-13"
---

# Phase 35 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Tavus webhook → meetings:tavusEvent | The transcription event arrives from the conferencing provider and fans out to a scheduled write | Meeting id only; the scheduled action receives `{ id, attempt }` |
| Convex action → Hindsight retain | Cleaned note text crosses to an external memory service under a visitor tag | Six cleaned draft beats, `participantTag` hash, `document_id: call-<id>` |
| draft card → callNotes | Beats, including personal or banned-shaped text, cross into the writer | Draft beats; name, phone, company, topic, transcript and recap are never read |
| Tavus tool call → recall-hindsight route | Conversation id and query arrive from the voice provider and resolve to a visitor tag | Conversation id, query text, resolved tag and meeting id |
| Hindsight recall → room speech | Extracted facts cross back toward speech through cleanBeat | At most two recalled results, capped at 500 characters |
| docs and env examples → operators | Secret names cross into versioned docs and must stay names only | `HINDSIGHT_API_URL` and `HINDSIGHT_API_KEY` names only; values blank |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-35-01-01 | Information disclosure | retainNotes tags | high | mitigate | Tag computed only in `memory:notes`, an `internalQuery` (`convex/memory.ts:23-33`, internal builder at `convex/lib/fn.ts:26`); retain body sends `tags: [tag]` (`convex/lib/hindsight.ts:99`) with no `observation_scopes`; recall sends `tags_match: "any_strict"` (`hindsight.ts:126`) and filters `item.tags.includes(tag)` (`hindsight.ts:143-144`); isolation round trip at `memory.test.ts:339` (D-06, D-13) | closed |
| T-35-01-02 | Information disclosure | Hindsight retain logging | high | mitigate | The only log is `console.error("hindsight retain failed", { id, reason: out.reason })` (`memory.ts:50`); `reason` comes from a closed set (`hindsight.ts:12, 25-29`) and `res.text()` is never read; no other `console.` in `hindsight.ts`; log-leak test (`memory.test.ts:180-197`) asserts no email, bank, `HINDSIGHT_URL` or note text (D-10) | closed |
| T-35-01-03 | Information disclosure | callNotes content | high | mitigate | `callNotes` reads only the six NOTE_BANKS keys (goal, constraints, openQuestion, confirmed, candidateArchitecture, firstSlice; `hindsight.ts:37-56`) and never name, phone, company, topic, transcript or recap; tests `hindsight.test.ts:45, 58, 74`. Auditor L2 advisory (email check ran before cleanBeat stripped `<>`, so `ada@<x>example.com` became `ada@xexample.com`) fixed in 64294ec: callNotes now runs `cleanBeat(raw, TEXT_MAX)` first (`hindsight.ts:74`) and drops a beat when `EMAIL.test(raw) \|\| EMAIL.test(cleaned.text)` (`hindsight.ts:78`); test `convex/lib/hindsight.test.ts:74` "drops an address obfuscated with angle brackets before cleaning" (D-03, D-04) | closed |
| T-35-01-04 | Tampering | banned content via memory | medium | mitigate | Writes use `cleanBeat(raw, TEXT_MAX)` (`hindsight.ts:74`), which runs `BANNED.test` (`convex/lib/draft.ts:130-134`); test "emits no BANNED match" (`hindsight.test.ts:80-84`); recall keeps cleanBeat (`route.ts:30`) (D-04) | closed |
| T-35-01-05 | Denial of service | retain retry | medium | mitigate | Retry scheduled only when `retry && attempt === 0` (`memory.ts:56`); `isTransientHindsightFailure` limits retries to timeout, network, 408, 429 and 5xx (`hindsight.ts:32-38`); `document_id: call-${id}` upserts (`memory.ts:48`, `hindsight.ts:99`); scheduled only on the first transcription_ready (`if (!meeting.transcript)`, `meetings.ts:632`); tests `memory.test.ts:180` (503 retried once, 401 not) and `:293` (duplicate event does not schedule) (D-11) | closed |
| T-35-01-06 | Information disclosure | email in action args | low | mitigate | `remember` args are `{ id: v.id("meetings"), attempt?: v.number() }` (`memory.ts:36-37`); the scheduler passes `{ id: meeting._id }` (`meetings.ts:632`) and `{ id, attempt: 1 }` (`memory.ts:56`); the tag comes from `participantTag(meeting.email)` inside notes (`memory.ts:31`) (D-06) | closed |
| T-35-01-07 | Tampering (supply chain) | npm installs | high | mitigate | `git rev-parse` gives identical blob hashes at 13aef89, ae3dc6b and HEAD (package.json `648731a2…`, package-lock.json `610f3b33…`); neither file is in the phase diffstat or the working-tree changes | closed |
| T-35-02-01 | Information disclosure | recallNotes tag filter | high | mitigate | Server `any_strict` is primary (`hindsight.ts:126`); the `isTagged` guard plus `includes(tag)` filter (`hindsight.ts:140-144`) drops wrong-tag and untagged results fail-closed; a malformed shape returns `bad_response` (`hindsight.ts:137-139`); route test "never speaks another visitor's note or an untagged one" (`route.test.ts:160-185`) returns FAIL with no log (D-13) | closed |
| T-35-02-02 | Information disclosure | Hindsight recall logging | high | mitigate | The only log is `console.error("hindsight recall failed", { id: found.value.id, reason: out.reason })` (`route.ts:26`), id from visitorTag (`draft.ts:238`); `route.test.ts:114-131` pins `{ id: "meet1", reason: "status_500" }` with no tag or query; `:133-158` covers timeout and bad_response; silent paths log nothing (`:181`, `:192`) (D-10) | closed |
| T-35-02-03 | Information disclosure | visitorTag email handling | medium | mitigate | `visitorTag` calls `guard(args.secret)` first, a constant-time check (`draft.ts:15-18, 231`); returns only `{ tag, id }` (`draft.ts:238`) and null when memory is off (`draft.ts:233`); the route types it as `{ tag: string; id: string }` (`route.ts:19`) (D-06) | closed |
| T-35-02-04 | Tampering | recalled text to speech | medium | mitigate | The route runs `cleanBeat(out.text)` before speaking (`route.ts:30-31`); the FAIL string is byte-identical to 13aef89 (`route.ts:8`); test "speaks a recalled note and refuses a price" (`route.test.ts:52`) | closed |
| T-35-02-05 | Information disclosure | env docs | low | mitigate | `.env.example:63-64` has blank `HINDSIGHT_API_URL=` and `HINDSIGHT_API_KEY=`; `MEETINGS-SETUP.md:171-174` uses `...` placeholders and names only; `scripts/convex-env.mjs:15-16` prints only `set/skip/FAIL <KEY>`, never values; `lib/env-example.test.ts` passes | closed |
| T-35-02-06 | Denial of service | recall latency | low | accept | 4 s abort (`hindsight.ts:121`), at most two results capped at 500 characters (`hindsight.ts:147-149`), FAIL with no retry (`route.ts:25-28`) (see Accepted Risks Log AR-35-01) | closed |
| T-35-02-07 | Tampering (supply chain) | npm installs | high | mitigate | Same evidence as T-35-01-07: package.json and lockfile blob hashes unchanged across the phase range | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-35-01 | T-35-02-06 | Recall is a best-effort spoken aid: a slow or failed Hindsight speaks the fixed FAIL line with no retry; bounds verified at `convex/lib/hindsight.ts:121` (4 s abort), `:147-149` (two results, 500 characters) and `app/api/tavus/tools/recall-hindsight/route.ts:25-28` (FAIL, no retry) | Plan threat model (aimee-35-02-PLAN.md:121), confirmed in code by gsd-security-auditor | 2026-10-13 |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-13 | 14 | 14 | 0 | gsd-security-auditor (ASVS level 1, block_on high; scope `git diff 13aef89..ae3dc6b`; 13 mitigate verified in code, 1 accept logged above as AR-35-01; one non-blocking L2 advisory on T-35-01-03) |
| 2026-10-13 | 14 | 14 | 0 | orchestrator (T-35-01-03 L2 advisory fixed in 64294ec "fix(35): drop obfuscated email beats after cleaning, not before": callNotes cleans first and drops a beat whose raw or cleaned text matches the email shape; test in `convex/lib/hindsight.test.ts`) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-13
