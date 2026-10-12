---
phase: aimee-33-v2-0-debt-closure
reviewed: 2026-10-12T00:00:00Z
depth: deep
files_reviewed: 46
files_reviewed_list:
  - .env.example
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/daily-js.ts
  - MEETINGS-SETUP.md
  - app/api/meetings/genui/route.test.ts
  - app/api/meetings/genui/route.ts
  - app/api/meetings/notify/route.test.ts
  - app/api/meetings/notify/route.ts
  - app/api/meetings/route.test.ts
  - app/api/meetings/route.ts
  - app/api/tavus/tools/recall-hindsight/route.test.ts
  - app/api/tavus/tools/recall-hindsight/route.ts
  - app/api/tavus/webhook/route.test.ts
  - app/ming/kb/route.test.ts
  - components/booking/BookingFlow.tsx
  - components/draft/MingRoom.tsx
  - components/draft/OrbitPanels.tsx
  - convex/draft.test.ts
  - convex/draft.ts
  - convex/lib/draft.ts
  - convex/meetings.test.ts
  - convex/meetings.ts
  - convex/room.ts
  - convex/schema.ts
  - docs/ming/07-sample-build-plans.md
  - docs/ming/09-tools-slides-and-voice.md
  - docs/ming/27-call-visuals.md
  - docs/ming/README.md
  - lib/build-plan-pdf.tsx
  - lib/call-scene.test.ts
  - lib/call-scene.ts
  - lib/camera-deck.test.ts
  - lib/camera-deck.ts
  - lib/mailers.tsx
  - lib/meeting-confirmed-email.test.ts
  - lib/meetings.ts
  - lib/ming-decks.test.ts
  - lib/ming-kb.test.ts
  - lib/ming-kb.ts
  - lib/ming-plans-docs.test.ts
  - lib/tavus-drift.test.ts
  - lib/tavus-drift.ts
  - lib/tavus-pal-script.test.ts
  - scripts/render-emails.tsx
  - scripts/tavus-pal.mjs
findings:
  critical: 0
  warning: 2
  info: 5
  total: 7
status: resolved
---

# Phase 33 (wave 1): Code Review Report

**Reviewed:** 2026-10-12
**Depth:** deep
**Files Reviewed:** 40 (wave-1 diff `0428e75..0747ab5`, commits `4175ed6`, `f2a385a`, `0747ab5`; the three `aimee-33-*-SUMMARY.md` planning files in the range are excluded as non-source)
**Status:** issues_found (0 CRITICAL, 2 WARNING, 4 INFO)

**Scope:** wave 1 plus wave 2 (plan 04: D-14, D-17). Wave-2 scope is the uncommitted diff `0747ab5 -- convex/draft.ts convex/draft.test.ts convex/schema.ts convex/lib/draft.ts lib/build-plan-pdf.tsx app/api/tavus/tools/recall-hindsight/route.ts app/api/tavus/tools/recall-hindsight/route.test.ts .env.example docs/ming/09-tools-slides-and-voice.md` (6 files new to this review; `.env.example`, `convex/schema.ts`, `docs/ming/09-tools-slides-and-voice.md` were already reviewed in wave 1 and re-checked for the wave-2 hunks). Files edited concurrently for wave-1 findings (`convex/meetings.ts`, `convex/room.ts`, `convex/lib/tavus.ts`, `app/api/meetings/genui/*`, `lib/tavus-pal-script.test.ts`, `docs/ming/27-call-visuals.md`) were ignored for this pass as instructed.

## Summary

Reviewed the wave-1 debt-closure work (D-01/D-02 lease and winner policy, D-03 dead booking contract, D-04 `confirmed` removal, D-05 voice recap, D-06 genui keying plus the client guard, D-07 page clamp, D-08 OrbitPanels wrapper deletion, D-09 ChapterStage reword, D-10 harness cue/error proof, D-11 prompt sentence, D-12 conferencing removal, D-13 precise `--check`, D-15 README exclusion, D-16 sample-plan venue, D-18 email preview) at deep depth: full reads of the lease/recap/genui/drift paths with cross-module call-chain tracing (`convex/meetings.ts` ↔ `convex/room.ts` ↔ webhook/notify routes ↔ `lib/meetings.ts`), plus targeted greps for dead-contract remnants, secrets/PII in logs, and route auth.

Verified clean (no findings): every Tavus-conversation creation path is now gated by the single `roomClaimedAt` lease — `claimSummon` refuses while the lease is live or `roomUrl` is set, `claimRoom` returns `pending` under a live lease (summon or visitor), and the sweep skips scheduled rows with a live lease; lease expiry is the only recovery in every path, so no meeting stalls forever (the 90 s lease always lapses before the 3 min stalled-joining leg fires, and the joining leg unconditionally re-schedules a summon). The D-02 winner policy holds on all four race orders: `saveRoom` always stores the visitor room and clears the lease, a losing `finishSummon` no-ops on id mismatch and clears only its own (expired-or-own) lease in the common case, and the orphaned summon room dies on its `participant_absent_timeout` (300 s, still configured in `convex/lib/tavus.ts`). Webhook mapping is untouched and correct (`findMeetingByConversation` checks the intro id first, then the voice id; voice events never touch intro transcript/recap/status). Voice recap covers both arrival orders exactly once (transcript-first arms `voiceRecapDueAt` without sending; analysis-first stores without sending; the second arrival sends when claimable), the claim/release pairing mirrors the meet channel (sweep claims, notify sends, failure releases only the matching `claimedAt`), the fallback is bounded (`voiceRecapAttempts` vs `MAX_RECAP_ATTEMPTS = 6`, 10 min retry cadence), a post-send arrival stays a duplicate in both `tavusEvent` and the `voice-recap` short-circuit, and the new notify kind reuses the existing `x-site-key` 401 gate and never touches the attendee PDF. D-03/D-04 removal is complete: no caller reads `roomUrl`/`meetUrl` from the booking reply, no reference to `mailMeetingLink` remains, `kind: "confirmed"` gets a 400 with a proving test, the `MeetingConfirmed` template stays as the live `mailMeeting` fallback, and ICS still attaches to every scheduled booking (`mailMeeting` condition reduced to `mode === "scheduled" && ics`, with a new attaching test) — runtime behaviour is unchanged because `book` never returned a `roomUrl` anyway. D-07 clamps to the chapter's own page count on every cue path, the frame title/src/key all consume the clamped page, and the `, page N` suffix appears only for clamped N > 1. D-11 shortens the prompt (4,989 → 4,987 tokens documented in `docs/ming/09-tools-slides-and-voice.md`, inside the 5,000 budget). D-12 removal is complete across script, drift types, `.env.example` and docs (only the asserting test mentions the old names). D-13 compares exactly the decided fields (name, URL trailing-slash-normalised, method with POST default, auth name+location, property/required name sets), never `body_template`, and unreported fields stay `unknown`. D-15 excludes case-insensitively at the `listDocuments` choke point so listing, serving and the manifest agree (404 proven for `README.md`, `README`, `readme`). The harness stubs emit production shapes the parsers accept (`conversation.tool_call` with JSON-string arguments, `camera-error` with both `videoOk`/`audioOk`, `video-`-prefixed `nonfatal-error`), and the `QA_CUES=1` proof records per-scenario results without crashing. Tests are behavioural throughout (convex-test races with distinct conversation ids per creation, route tests through mocked `convexCall`/`fetch`, pure-function units); the only source-text guards are the two explicitly allowed script scans. Security is clean: logs carry `{id, state, error}`/`{hop, id, channel}` only (no email, name, phone or transcript), and the notify/voice-recap route shares the single `sameKey` 401 gate.

The 6 findings below are all WARNING/INFO — no ship-blocking defect was found.

## Warnings

### WR-01: Lease clears are unconditional, so a slow Tavus call can burn a second paid conversation

**File:** `convex/meetings.ts:370-398`, `convex/room.ts:99-105`, `convex/lib/tavus.ts:108-109`
**Issue:** Three wave-1 lease releases clear `roomClaimedAt` without checking the lease is still theirs: the `finishSummon` different-conversation no-op branch, the `finishSummon` error path (`roomClaimedAt: undefined` alongside the status reset), and `releaseRoom`. Meanwhile `startRoom` issues a bare `fetch` with no timeout/`AbortSignal`, so a hung Tavus request can outlive the 90 s lease. Interleave: summon A claims (lease T); the sweep's stalled-joining leg fires at T+180 s (lease long expired), resets the row to `scheduled` without touching the lease and schedules a summon; attempt B claims and starts creating; A's hung request finally fails and its error path wipes B's fresh lease; a visitor or third attempt then claims while B is still creating — two concurrent `startRoom` calls, two paid conversations. The visitor-join variant is the same shape (claimed visitor `startRoom` slower than 90 s → sweep summons → `saveRoom`/`finishSummon` ordering decides the winner, the loser billing on `participant_absent_timeout`). D-02 keeps the stored state correct in every order, so the damage is money, not data — but it is newly reachable because wave-1 extended the lease to the summon path.
**Fix:** Thread the claim timestamp through (`claimSummon` returns the stamped `roomClaimedAt`; `summonMeeting` passes it to `finish`), and only clear on match, mirroring `releaseVoiceRecap`:
```ts
if (m.roomClaimedAt === args.claimedAt) await ctx.db.patch(args.id, { roomClaimedAt: undefined });
```
and bound the creation call:
```ts
const res = await fetch("https://tavusapi.com/v2/conversations", { ..., signal: AbortSignal.timeout(30_000) });
```
(30 s fits inside the 90 s lease with margin; the existing `RETRY_MS`/error-path retry already handles the resulting failure.)

### WR-02: Per-scene keying defeats the 200-entry genui cache bound

**File:** `app/api/meetings/genui/route.ts:28-38,79`
**Issue:** Two compounding problems in the new keying. (a) `genuiRememberToken` evicts the oldest `genuiLastCall` key and deletes that same key from `genuiScenes` — but when the evicted `lastCall` key has no scene entry (a call that failed and returned the deterministic scene), `genuiScenes` does not shrink, and the subsequent success `set`s a 201st entry. Each such cycle grows `genuiScenes` by one with no bound except distinct keys ever seen. (b) Key space per token explodes from 1 to roughly `(plans + 1) × (chapters + 1)` (≈ 70), while `GENUI_SCENE_CACHE_MAX` stays 200: three concurrent meetings thrash the cap, an evicted key reads as never-called (`NEGATIVE_INFINITY`) and re-runs the model, so the 5 s per-scene throttle degrades toward always-call under concurrency — extra model cost, not just extra memory.
**Fix:** Bound each map by its own oldest key and size the cap for the key space:
```ts
function genuiRememberToken(token: string): void {
  if (!genuiLastCall.has(token) && genuiLastCall.size >= GENUI_SCENE_CACHE_MAX) {
    const oldest = genuiLastCall.keys().next();
    if (!oldest.done) genuiLastCall.delete(oldest.value);
  }
  while (genuiScenes.size >= GENUI_SCENE_CACHE_MAX) {
    const oldest = genuiScenes.keys().next();
    if (oldest.done) break;
    genuiScenes.delete(oldest.value);
  }
}
```
and raise `GENUI_SCENE_CACHE_MAX` (e.g. 2000 — a `CallScene` is small JSON), or nest per-token maps so one meeting cannot evict another's throttle. Update the `27-call-visuals.md` "bounded to 200" sentence to match.

## Info

### IN-01: `claimRoom` checks the live lease twice

**File:** `convex/room.ts:74-78`
**Issue:** The D-01 `status === "joining"` + live-lease branch is fully subsumed by the immediately following bare live-lease check — both return `{ state: "pending" }`. The first branch is dead logic kept for its comment; a reader has to prove subsumption to be sure the joining case is not special.
**Fix:** Collapse to the single check, keeping the comment:
```ts
// A live lease means a summon claim or a visitor join is creating the room
// right now — the visitor waits and rejoins instead of opening a second
// paid conversation. A lapsed lease is the recovery: the summon died, so
// the visitor claims.
if ((meeting.roomClaimedAt ?? 0) > now - ROOM_LEASE_MS) return { state: "pending" };
```

### IN-02: `acceptGenuiScene` briefly rejects the server's card-backed scene before the client card loads

**File:** `components/draft/MingRoom.tsx:1033`, `lib/call-scene.ts:102-110`
**Issue:** When the client requests with `planId: null` (card not yet loaded) but the route resolves `plan = requested ?? stored` to the stored card plan, the response carries a non-null `planId` that differs from the request, so the guard drops a correct scene and the stage shows the catalogue until the card subscription arrives and triggers a refetch. Self-healing and safe (fail-closed toward catalogue), but it is a systematic first-load flash for every card-backed call, not just a stale-replay defence.
**Fix:** No fix required; if the flash shows in practice, send the client's card signature with the request and have the route echo it, so the guard can distinguish "server knew more" (accept) from "server answered a different plan" (reject).

### IN-03: Empty-array transcripts pass the sweep's presence checks

**File:** `convex/meetings.ts:740-757`
**Issue:** Both recap sweep legs test `!m.transcript` / `!m.voiceTranscript`, but `tavusEvent` stores `args.transcript ?? []`, and `[]` is truthy — a `transcription_ready` with no transcript arms the due date and the sweep later mails a content-free fallback (excerpt/gap text only). The meet leg shares the pattern, so the mirror is faithful; the edge is pre-existing, not introduced here.
**Fix:** Test for content, not presence, in both legs:
```ts
if (!(m.voiceTranscript?.length) || ...
```

### IN-04: No automated guard pins the 5,000-token prompt budget

**File:** `scripts/tavus-pal.mjs:161-163`, `docs/ming/09-tools-slides-and-voice.md:13`
**Issue:** D-11 requires both dry-runs to stay ≤ 5,000 (chars/4 estimate). Wave-1 shortens the sentence and records the measured 4,987/4,979 in docs, but no test or CI step re-checks it — the next prompt or catalogue edit can silently breach the budget, and the in-wave measurement is already stale the moment it is written. (A length test cannot import the script because importing runs it, which is why the existing guards use the AST idiom.)
**Fix:** Extend `lib/tavus-pal-script.test.ts` with the same AST idiom: evaluate the `overlaysSection` literal plus the surrounding prompt assembly, or assert `overlaysSection.length` is below an explicit character ceiling derived from the current 11-token headroom, with a comment pointing at the dry-run as the source of truth.

---

# Phase 33 (wave 2): Code Review Report

**Reviewed:** 2026-10-12
**Depth:** deep
**Files Reviewed:** 9 (uncommitted wave-2 diff off `0747ab5`: plan 04, D-14 Hindsight scoping and D-17 draft-card cleanup; 6 new to this review, 3 re-checked for their wave-2 hunks)
**Status:** issues_found (0 CRITICAL, 0 WARNING, 1 INFO)

## Summary

Reviewed the wave-2 debt-closure work (D-14 Hindsight recall scoping, D-17 `noteChecklist`/`checklistProgress` deletion) at deep depth: full reads of the recall route, the new `draft:visitorTag` query against its `meetingForVoice` model, the `participantTag` derivation against both conversation-creation call sites, the whole `convex/draft.ts` mutation set for guard/clean coverage, and the complete removal surface for the deleted field — plus `git log -S` archaeology for the deploy-safety claim.

Verified clean (no findings): D-14 scopes recall to the visitor end to end — `visitorTag` resolves the meeting through `findMeetingByConversation` (intro or voice id, same helper the voice room itself uses) and returns only `{ tag }`, never the address; the tag is the existing `participantTag` (SHA-256 hex, one-way, deterministic), byte-for-byte the same function that stamps `participant_tags` on both the browser-room and voice-room creates, so it matches whatever the future writer tags; the Hindsight request sends exactly `tags: [tag]` with `tags_match: "any_strict"` (route test asserts the parsed body and asserts the raw body contains no `@`); an unresolvable visitor returns the existing FAIL line before any `fetch` (dedicated test); the new query carries the same constant-time secret `guard` as every sibling (wrong secret rejects, unknown conversation returns null — both tested); the route keeps its `authorised` 401 gate, bank allowlist, 300-char query cap, 4 s abort timeout, and two-result/500-char bound; every speech path is guarded — empty, `cleanBeat`-refused (price refusal proven), and success (spoken only after cleaning, prefixed `From the notes:`); `HINDSIGHT_API_URL`/`KEY` stay blank-safe optional in `.env.example` (wave-2 hunk is comment-only) and the docs line matches the implementation. D-17 deletion is complete: `noteChecklist` export, `checklistProgress` in `PUBLIC_KEYS`, the schema field, the `DraftCard` member, the `readbackSay` line and the `buildPlanPdfLines` entry are all gone with zero remaining references under `convex/`; the keep-list is intact (`lib/discovery-checklist.ts` pure function plus its `build-plan-pdf.tsx` import and both call sites, the plan.pdf route, `mailers.tsx`, agenda and scene readers); `notePreference`/`observeScreen` clean their free-text inputs and return `{ ok: false, reason }` on refusal exactly like `captureBeat`, and the tool routes keep their own pre-cleaning (double-clean is idempotent) — the uncleaned `channel` is safe because the `followup-preference` route allowlists it to email/phone/video before the mutation ever sees it. Deploy safety CONFIRMED: `captureBeat` is the only draft-beat writer and its `isBeat` allowlist admits only the five beats; `noteChecklist` was defined once (in `6ac56ff`) and its `draft:noteChecklist` invocation string appears in history only in its own test — no route, tool or script ever called it; the `-S note_checklist` / `-S note-checklist` variants have zero commits; so no production document can carry `draft.checklistProgress` and dropping the optional schema field is a no-op for existing rows. Tests are behavioural (convex-test refusal/persistence/visitorTag cases asserting stored-card effects, route tests asserting request bodies and speech through mocked `convexCall`/`fetch`). Content rules hold: no new speech or doc text names a price, date, effort figure or team size, and recalled memory reaches speech only through `cleanBeat`.

The 1 finding below is INFO — no ship-blocking defect was found.

## Info

### IN-05: Hindsight failures are silent — no operator signal when recall degrades

**File:** `app/api/tavus/tools/recall-hindsight/route.ts:10-35`
**Issue:** `recallHindsight` returns `null` identically for dormant (env unset), misconfigured (bad key/URL), timed-out (4 s abort) and genuinely-empty banks, and neither the helper nor the route logs anything on the failure paths — the only log in the chain is `loadTool`'s Convex-failure line. Once the writer exists and recall goes live, a stale `HINDSIGHT_API_KEY` (persistent 401s) would present as "no note" on every call with zero operator signal; the sweep/mailing code elsewhere logs `{ hop, id }` on every failure for exactly this reason.
**Fix:** Log bank plus status, never content or identity:
```ts
if (!res.ok) {
  console.warn("hindsight recall rejected", { bank, status: res.status });
  return null;
}
```
and in the catch, `console.warn("hindsight recall failed", { bank })`. Keep the visitor-facing behaviour unchanged (still FAIL, still no reason leak).

---

## Resolution

**Checked:** 2026-10-12, working tree, read-only. Findings text above kept as written.

| id | status | evidence | note |
|----|--------|----------|------|
| WR-01 | fixed | `convex/meetings.ts:368` (stamp returned), `:373,:380` (claimedAt arg + compare), `:440,:445` (threaded on both finish paths); `convex/room.ts:47,97` (stamp in Brief/claim), `:104-108,:114-123` (compare-and-clear release/save), `:141,:163,:167` (threaded in joinRoom); `convex/lib/tavus.ts:115` (`AbortSignal.timeout(30_000)`); `convex/meetings.test.ts:1492-1545` (stamp threading, mismatched-stamp no-op, stale-failure-keeps-lease, releaseRoom match/mismatch) | Stamp threaded and compare-and-cleared on all five release paths; creation bounded at 30 s, inside the 90 s lease. `AbortSignal.timeout` reasoning confirmed: registry 1.7.6 dist defines static `timeout` (aborts with TimeoutError) and 1.7.5 has zero `timeout` occurrences; `03_abort_signal.ts` installs it globally; `26_fetch.ts` builds `new Request(resource, options)` and `23_request.ts` serialises `request.signal` into a Rust stream closed on abort with AbortError preserved. Two links rest on owner evidence (deployed pin at 1.7.6; Sleep excluded from dangling-op count) — 1.7.6 published 2024-12-10 so the pin is near-certain, and the failure mode if wrong is loud fail-closed (every creation throws → failed + owner email), never silent corruption. |
| WR-02 | fixed | `app/api/meetings/genui/route.ts:29` (cap 2000 + reasoning), `:42-46` (`boundSceneMap`), `:128,:143` (per-map call sites), `:32-37` (in-flight intentionally not evicted, with reason); `app/api/meetings/genui/route.test.ts:275-312` (cap + recency tests via sizes seam); `docs/ming/27-call-visuals.md:21` (2000 scenes) | Both halves of the finding addressed: each map evicts by its own oldest key, cap sized for ~28 meetings' key spaces, in-flight left alone for the stated overlap-guard reason (correct — evicting it would reopen the double-model-call race). |
| IN-01 | fixed | `convex/room.ts:77-81` | Collapsed to the single live-lease check with the comment kept. |
| IN-02 | accepted | — | No action required, as recorded in the finding. |
| IN-03 | fixed (refined; supersedes the first `?.length` fix) | `convex/meetings.ts:747-751` (meet: arrival `!m.transcript`, skip only when empty && !recap && !beats), `:764-768` (voice: arrival `!m.voiceTranscript`, skip when empty && !voiceRecap); `convex/meetings.test.ts:1331` (nothing to report), `:1358` (meet recap retry), `:1375` (voice recap retry), `:1394` (beats fallback) | Arrival-vs-content split verified: presence gates, content decides. Empty transcript + stored recap retries on both channels; empty transcript + draft beats sends the owner fallback, mirroring the attendee leg; empty with nothing reportable dispatches nothing and consumes no attempt. Voice correctly excludes draft beats (unattributable to the voice room). Callback paths confirmed unchanged (`:564`, `:592` still `Boolean(transcript)` arrival semantics), which the sweep now mirrors — the earlier observation is resolved, not outstanding. Residual boundary, not blocking: error-only (`recapError` without an analysis object) + empty transcript is not sweep-retried on either channel. |
| IN-04 | fixed | `lib/tavus-pal-script.test.ts:1,65-84`; format source `scripts/tavus-pal.mjs:920` | Runs the real dry run for both profiles via `execFileSync` with `TAVUS_*` stripped and `--skip-documents` (offline), asserts the script's own estimate ≤ 5,000 and throws if the budget line is missing — stronger than the suggested AST ceiling. Regex matches the dry-run print at `:920`; the provision-path print at `:1248` uses a different format and cannot false-match. |
| IN-05 | deferred | — | Deferred to Live launch with the writer work, as owners propose: the bank is empty today so recall always answers "no note" and there is nothing to distinguish yet. |

---

_Reviewed: 2026-10-12_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: deep_
_Scope: waves 1 (`0428e75..0747ab5`) and 2 (uncommitted plan-04 diff off `0747ab5`); resolutions checked 2026-10-12 in the working tree_
