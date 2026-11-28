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
> Retro secure-phase refresh at HEAD `c9628b8` on 2026-11-26: every declared mitigation
> was re-verified present in code (ASVS level 1 per `workflow.security_asvs_level`,
> `security_block_on: high` per `.planning/config.json`). No live Tavus/Hindsight
> writes were performed; live recall and the privacy-line owner decision are
> recorded under External Evidence, not pursued here.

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
| T-35-01-01 | Information disclosure | retainNotes tags | high | mitigate | Tag computed only in `memory:notes`, an `internalQuery` (`convex/memory.ts:22-33`, internal builder at `convex/lib/fn.ts:26`); retain body sends `tags: [tag]` (`convex/lib/hindsight.ts:101`) with no `observation_scopes`; recall sends `tags_match: "any_strict"` (`hindsight.ts:128`) and filters `item.tags.includes(tag)` (`hindsight.ts:146`); isolation round trip in `memory.test.ts` (D-06, D-13) | closed |
| T-35-01-02 | Information disclosure | Hindsight retain logging | high | mitigate | The only log is `console.error("hindsight retain failed", { id, reason: out.reason })` (`memory.ts:48`); `reason` comes from a closed set (`hindsight.ts:12`) and `res.text()` is never read (comment at `hindsight.ts:23-24`, no match in file); no other `console.` in `hindsight.ts`; log-leak test in `memory.test.ts` asserts no email, bank, URL or note text (D-10) | closed |
| T-35-01-03 | Information disclosure | callNotes content | high | mitigate | `callNotes` reads only the six NOTE_BANKS keys (goal, constraints, openQuestion, confirmed, candidateArchitecture, firstSlice; `hindsight.ts:42-61`) and never name, phone, company, topic, transcript or recap; each beat runs `cleanBeat(raw, TEXT_MAX)` first (`hindsight.ts:74`) and drops whole when `EMAIL.test(raw) \|\| EMAIL.test(cleaned.text)` (`hindsight.ts:78`), the 64294ec fix for the obfuscated-address advisory; tests in `convex/lib/hindsight.test.ts` (D-03, D-04) | closed |
| T-35-01-04 | Tampering | banned content via memory | medium | mitigate | Writes use `cleanBeat(raw, TEXT_MAX)` (`hindsight.ts:74`), which runs `BANNED.test` (`convex/lib/draft.ts:76-77,175`); recall keeps cleanBeat (`route.ts:30`) (D-04) | closed |
| T-35-01-05 | Denial of service | retain retry | medium | mitigate | Retry scheduled only when `retry && attempt === 0` (`memory.ts:55`); `isTransientHindsightFailure` limits retries to timeout, network, 408, 429 and 5xx (`hindsight.ts` transient helper); `document_id: call-${id}` upserts (`memory.ts:45`, `hindsight.ts:101`); scheduled only when a transcript is stored on first arrival (`if (store)`, `meetings.ts:656`; duplicate `transcription_ready` stores nothing) (D-01, D-11) | closed |
| T-35-01-06 | Information disclosure | email in action args | low | mitigate | `remember` args are `{ id: v.id("meetings"), attempt?: v.number() }` (`memory.ts:36`); the scheduler passes `{ id: meeting._id }` (`meetings.ts:656`) and `{ id, attempt: 1 }` (`memory.ts:55`); the tag comes from `participantTag(meeting.email)` inside notes (`memory.ts:31`) (D-06) | closed |
| T-35-01-07 | Tampering (supply chain) | npm installs | high | mitigate | No Hindsight dependency was added by this phase: `grep hindsight package.json` is empty at HEAD `c9628b8` and the phase range `13aef89..ae3dc6b` left `package.json`/`package-lock.json` untouched. HEAD blob hashes (`package.json e0bebc2f…`, `package-lock.json bafdc7fd…`) differ from the 2026-10-13 audit only because later phases added unrelated deps/scripts — not a phase-35 change | closed |
| T-35-02-01 | Information disclosure | recallNotes tag filter | high | mitigate | Server `any_strict` is primary (`hindsight.ts:128`); the `isTagged` guard plus `includes(tag)` filter (`hindsight.ts:142-146`) drops wrong-tag and untagged results fail-closed; a malformed shape returns `bad_response` (`hindsight.ts:136,140-141`); route test "never speaks another visitor's note or an untagged one" (`route.test.ts`) returns FAIL with no log (D-13) | closed |
| T-35-02-02 | Information disclosure | Hindsight recall logging | high | mitigate | The only log is `console.error("hindsight recall failed", { id: found.value.id, reason: out.reason })` (`route.ts:27`), id from visitorTag (`draft.ts:255`); route tests pin `{ id, reason }` with no tag or query and the silent paths log nothing (D-10) | closed |
| T-35-02-03 | Information disclosure | visitorTag email handling | medium | mitigate | `visitorTag` calls `guard(args.secret)` first (`draft.ts:251`, imported from `./lib/guard`); returns only `{ tag, id }` (`draft.ts:255`) and null when memory is off (`draft.ts:253`); the route types it as `{ tag: string; id: string }` (`route.ts:19`) (D-06, D-08) | closed |
| T-35-02-04 | Tampering | recalled text to speech | medium | mitigate | The route runs `cleanBeat(out.text)` before speaking (`route.ts:30-31`); the FAIL string is byte-identical to 13aef89 (`route.ts:8`); test "speaks a recalled note and refuses a price" (`route.test.ts`) | closed |
| T-35-02-05 | Information disclosure | env docs | low | mitigate | `.env.example:100-101` has blank `HINDSIGHT_API_URL=` and `HINDSIGHT_API_KEY=`; `MEETINGS-SETUP.md:144` (call-memory section) and `:201-204` name names/placeholders only; `scripts/convex-env.mjs:16-17` lists both names; `docs/ming/09-tools-slides-and-voice.md:9,146` names banks and the hashed tag only | closed |
| T-35-02-06 | Denial of service | recall latency | low | accept | 4 s abort (`hindsight.ts:123`), at most two results capped at 500 characters (`hindsight.ts:147-149`), FAIL with no retry (`route.ts:25-28`) (see Accepted Risks Log AR-35-01) | closed |
| T-35-02-07 | Tampering (supply chain) | npm installs | high | mitigate | Same evidence as T-35-01-07: no dependency added by this phase; HEAD lockfile movement is from later phases only | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-35-01 | T-35-02-06 | Recall is a best-effort spoken aid: a slow or failed Hindsight speaks the fixed FAIL line with no retry; bounds verified at `convex/lib/hindsight.ts:123` (4 s abort), `:147-149` (two results, 500 characters) and `app/api/tavus/tools/recall-hindsight/route.ts:25-28` (FAIL, no retry) | Plan threat model (aimee-35-02-PLAN.md:121), confirmed in code by gsd-security-auditor; re-confirmed at HEAD `c9628b8` 2026-11-26 | 2026-10-13 |

---

## External Evidence (not verified, not pursued in this pass)

| Item | Source | Status |
|------|--------|--------|
| Live recall — CALL-07 (phase 40): needs operator-set `HINDSIGHT_API_URL` / `HINDSIGHT_API_KEY` and a real Tavus call; no live Tavus/Hindsight writes were made in this retro pass | aimee-35-02-SUMMARY.md; config at `hindsight.ts:16-20` (dormant → null config) | Deferred to phase 40; does not reopen any phase-35 threat — dormant config fails closed with zero fetches |
| Privacy-list line — `lib/legal.ts` providers list (`lib/legal.ts:258-283`) does not name Hindsight as a service provider; owner-gated per RESEARCH open question and plan 02 notes | aimee-35-02-SUMMARY.md deviations ("left for its owner") | Owner decision outstanding; not a declared phase-35 threat, so it does not count toward `threats_open`. Flagged here so legal copy is not read as evidence that Hindsight is disclosed |

---

## Unregistered Flags

None. Neither SUMMARY carries a `## Threat Flags` section; no new attack surface
beyond the declared register was found at HEAD. The six files moved after the
historical VERIFICATION digest (`.env.example`, `MEETINGS-SETUP.md`, `convex/draft.ts`,
`convex/lib/tavus.ts`, `convex/meetings.ts`, `docs/ming/09-tools-slides-and-voice.md`)
were re-checked for the mitigations above and all closed evidence still holds at
the line numbers cited.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-13 | 14 | 14 | 0 | gsd-security-auditor (ASVS level 1, block_on high; scope `git diff 13aef89..ae3dc6b`; 13 mitigate verified in code, 1 accept logged above as AR-35-01; one non-blocking L2 advisory on T-35-01-03) |
| 2026-10-13 | 14 | 14 | 0 | orchestrator (T-35-01-03 L2 advisory fixed in 64294ec "fix(35): drop obfuscated email beats after cleaning, not before": callNotes cleans first and drops a beat whose raw or cleaned text matches the email shape; test in `convex/lib/hindsight.test.ts`) |
| 2026-11-26 | 14 | 14 | 0 | gsd-security-auditor retro refresh at HEAD `c9628b8` (ASVS level 1, block_on high): all 13 mitigate patterns re-grepped live in code, 1 accept (AR-35-01) re-confirmed; line numbers updated to HEAD; package-hash evidence annotated for later-phase drift; live CALL-07 and `lib/legal.ts` privacy line recorded as external evidence, no live provider writes |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-11-26 (retro refresh at HEAD `c9628b8`)
