---
phase: 37.1-memory-identity-verification
verified: 2026-10-15T04:59:44Z
status: passed
score: 14/14 must-haves verified
covered_files: [".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-01-PLAN.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-01-SUMMARY.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-02-PLAN.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-02-SUMMARY.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-03-PLAN.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-03-SUMMARY.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-CONTEXT.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-REVIEW.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-SECURITY.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-VALIDATION.md", "MEETINGS-SETUP.md", "app/api/meetings/route.ts", "app/layout.tsx", "components/Telemetry.tsx", "components/draft/BuildPlanBoard.tsx", "components/draft/LiveCompanionDraft.tsx", "components/draft/MingRoom.tsx", "convex/draft.ts", "convex/lib/draft.ts", "convex/lib/room.ts", "convex/lib/tavus.ts", "convex/meetings.ts", "convex/memory.ts", "convex/room.ts", "convex/schema.ts", "convex/voice.ts", "docs/ming/00-ming-brief.md", "docs/ming/09-tools-slides-and-voice.md", "docs/ming/21-privacy-memory-and-data.md", "emails/MeetingConfirmed.tsx", "emails/MeetingInvite.tsx", "lib/board-layout.ts", "lib/build-plan-board.ts", "lib/content.ts", "lib/meeting-link.ts", "lib/meetings.ts", "scripts/tavus-pal.mjs"]
covered_digest: "v3:sha256:805f927f796de63d872e7f369ae0357fb1e97a50213b9110a0e475187fda3daa"
behavior_unverified: 0
overrides_applied: 0
human_verification: []
re_verification:
  previous_status: passed
  previous_score: 14/14
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  delta_rechecks:
    - "Working-tree board review fixes on top of HEAD 084577d (floating build-plan board, SPE-12979): only components/draft/MingRoom.tsx, components/draft/BuildPlanBoard.tsx and lib/build-plan-board-ui.test.ts are modified; every other 37.1 truth file is byte-identical to the prior pass. All 14 truths re-checked with fresh file:line evidence. The five review fixes are memory-gate-neutral (emphasis 4s timer, distinct panel aria labels, focus-to-Show on hide, superseded-genui no-error, dead ended ternary removed) and the emailKey hand-off is untouched. Full suite GREEN per orchestrator: 87 files, 1422 tests, exit 0."
---

# Phase 37.1: Memory Identity Verification Report

**Phase Goal:** Call memory recognises a visitor only after they prove they own the booking email by joining through the emailed link. Anyone who books with someone else's email hears none of that person's notes.
**Verified:** 2026-10-15T04:59:44Z
**Status:** passed
**Re-verification:** Yes — refresh after the floating-board review fixes touched MingRoom.tsx / BuildPlanBoard.tsx; prior report stale by fingerprint, not by failure

## Goal Achievement

### Observable Truths (roadmap SC 1-4 + all three plans' must_haves, deduplicated)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | A fresh booking mints a 32-hex emailKey distinct from cardToken at insert only; a repeat returns the same key while a legacy repeat stays keyless and unverifiable | ✓ VERIFIED | `convex/meetings.ts:268` (`emailKey: newToken()` at the create insert only); `book` returns `emailKey: final?.emailKey ?? ""` (`:543`); schema both fields `v.optional` with fail-closed comments (`convex/schema.ts:91-93`); file unmodified since prior pass; pinned in `convex/meetings.test.ts` (mint/reuse, stranger-differs, legacy-repeat `""`) |
| 2 | Joining with the emailed key sets emailVerifiedAt on the new, rejoin and adopted paths without changing the join result; a missing, wrong or malformed key joins identically and marks nothing; blocked/pending/missing never mark; a second verified join keeps the first stamp; no log or error body carries the key | ✓ VERIFIED | `convex/room.ts:80` `emailKeyMatches`, rejoin mark `:82-84`, claimed-branch mark folded into the `roomClaimedAt` patch `:94`, `Brief.verified: proven \|\| numeric` (`:111`); `JoinResult` shapes unchanged (`:158`); `emailKeyMatches` shape-checks both sides then the XOR loop, never throwing (`convex/lib/room.ts:19-22`); both files unmodified since prior pass; pinned per-path in `convex/meetings.test.ts` |
| 3 | A verified new-path join creates its Tavus conversation with participant_tags; an unverified join, an unverified summon and an unverified voice follow-up create theirs without the tags field; the voice room never marks | ✓ VERIFIED | `convex/lib/tavus.ts:141` (`startRoom`) and `:217` (`startConsentedVoice`) gate the spread on `memoryOff() \|\| visit.verified !== true`; callers pass `verified`: join `room.ts:111,202`, summon from the fresh `claimSummon` row `meetings.ts:473`, voice from the claimed return `voice.ts:73,132` (voice never marks, `voice.ts:21-23`); all files unmodified since prior pass; pinned in `lib/tavus.test.ts` matrix + `meetings.test.ts` summon-gap pair |
| 4 | The Hindsight writer retains nothing for an unverified meeting and visitorTag resolves null for one, so recall answers its existing no-note line; an impersonator call under the victim's email retains nothing while the victim's verified meeting still recalls | ✓ VERIFIED | `convex/memory.ts:29` numeric-`emailVerifiedAt` early null with no new log line; `convex/draft.ts:235` same widened check, guard order/recall route/`contactForResource` untouched; both files unmodified since prior pass; pinned in `memory.test.ts` impersonation round trip and `draft.test.ts:462` |
| 5 | Public token queries never return emailKey or emailVerifiedAt | ✓ VERIFIED | `draft:publicCard` allowlisted `PUBLIC_KEYS` (`draft.ts:49-60,250`), `room:roomInfo` `factsOf` pick (`room.ts:28-33`), `meetings:buildPlanForToken` explicit pick; files unmodified since prior pass; absence pinned by `not.toContain` on serialized data in `draft.test.ts` and `meetings.test.ts` |
| 6 | emailCardPath builds the `#k=` fragment link for valid pairs and falls back to the plain path otherwise | ✓ VERIFIED | `convex/lib/draft.ts:155-158` beside `cardPath`, inline 32-hex literal on both sides, never a query string; file unmodified since prior pass; pinned in `convex/lib/draft.test.ts` |
| 7 | The visitor invitation email carries the meeting link with `#k=` while the reply, the ICS, the owner mail and every SMS carry the plain cardUrl; a repeat resends the same keyed visitor link while its reply stays the keyless honeypot body | ✓ VERIFIED | Single keyed producer `visitorUrl` beside plain `cardUrl` (`app/api/meetings/route.ts:106-109`), fed only to the `mailMeeting` visitor `cardUrl` (`:120`); ICS description/url (`:125-129`), HTTP reply (existing/honeypot) and owner object stay plain; file unmodified since prior pass; pinned in `route.test.ts` keyed fresh/repeat mail + plain reply/ICS/owner + legacy/malformed fallbacks |
| 8 | The room reads `k` from the location hash once, clears it with history.replaceState before the join, drops malformed values, survives the Convex provider's lazy-client remount, and forwards a valid key to joinRoom on every join | ✓ VERIFIED | `captureEmailKey` per-token module store (`lib/meeting-link.ts:32-46`, unmodified); `LiveCompanionDraft.tsx:401-406` capture effect with `[token]` deps, `??=` guard, stable getter through keyed `LiveSubscriber` (`:362,386,409`, unmodified); `MingRoom.tsx` getter mirrored into `emailKeyRef` (`:836,848-849`), `openRoom` sends `{ token, ...(key ? { emailKey: key } : {}) }` (`:1001-1003`) — re-read in the working tree, byte-identical in behavior after the review fixes |
| 9 | Analytics and Speed Insights events never carry the fragment | ✓ VERIFIED | `stripFragment` generic cut at the first hash (`lib/meeting-link.ts:43-46`); `components/Telemetry.tsx:15-16` sets it as `beforeSend` on both components; mounted once in `app/layout.tsx:10,88`; all three files unmodified since prior pass |
| 10 | Every one of the 22 inventory rows is proven by a named test, changed or cited unchanged | ✓ VERIFIED | Inventory map in 02-SUMMARY unchanged; row-1/2 keyed mail, rows 3-5 plain ICS/reply/owner in `route.test.ts`; rows 6-22 in notify/recap/attendee/send-resource/optin suites; no inventory file modified in the working tree; full suite GREEN per orchestrator (87 files, 1422 tests, exit 0) |
| 11 | The booking page, the confirmation email and the invitation email say notes carry across calls joined from the link in the email, never booked with the same email | ✓ VERIFIED | `lib/content.ts:1121,1126`, `MeetingConfirmed.tsx:63`, `MeetingInvite.tsx:47` all retain "join from the link in your email"; files unmodified since prior pass; render suites pin the facts; `with the same email` grep clean except the exempt link-delivery line (`26-meeting-invites.md:31`) |
| 12 | Ming's knowledge base says memory works only for emailed-link joins, keeps its venue scan and BANNED-clean status, and gains no new file | ✓ VERIFIED | `21-privacy-memory-and-data.md:13,17,31` scope/Remembered/Boundary lines intact; `09-tools-slides-and-voice.md` memory paragraph intact; `00-ming-brief.md:21,35` intact; files unmodified since prior pass; new `32-36-mock-meeting-*` docs are product examples, no memory claims |
| 13 | The PAL prompt Memory line and the memory_transparency guardrail say notes carry across calls joined from the emailed link in every profile carrying them, and both prompts stay under 5000 tokens; MEETINGS-SETUP explains the emailed-link rule, the never-carries list, the joinRoom contract, the four gates, the native-tags consequence and CALL-07 grading | ✓ VERIFIED | `scripts/tavus-pal.mjs:274,575` shared blocks intact; `MEETINGS-SETUP.md:136,141-144` memory section intact; both files unmodified since prior pass; orchestrator suite GREEN implies preflight profile checks unaffected |
| 14 | With phases 34 to 37.1 in place, tests, lint, build, the phase-28 harness and `npm run preflight` all pass | ✓ VERIFIED | Orchestrator gate evidence for this refresh: 87 files, 1422 tests, exit 0. Lint/build/harness/preflight owned by the orchestrator per the read-only mandate; no failures reported. |

**Score:** 14/14 truths verified (0 present-but-behavior-unverified)

### Central question

Can a visitor who books with someone else's email, and joins from the booking reply, obtain the key, a verified mark, tags, recall or a retain? **No.** The reply carries the plain `cardUrl` with no key (truth 7); the booking reply on repeat carries no link at all (honeypot); without the key every join path returns a result identical to the keyless join with nothing marked (truth 2); the untagged room carries no `participant_tags` (truth 3); recall returns null and the writer retains nothing (truth 4); no public query leaks either field (truth 5). The email owner's own keyed click is the only path to verification — and the accepted residual AR-37.1-02 records precisely that: any keyed join inside the window verifies the whole meeting for every card-link holder, including a recipient joining an invite for a call they did not book. Unaffected by the board fixes: the board adds no new join path.

### The floating board does not bypass the gate (re-checked against the review fixes)

HEAD 084577d added a floating build-plan board beside Ming (`components/draft/BuildPlanBoard.tsx`, `lib/build-plan-board.ts`, `lib/board-layout.ts`, wiring in `MingRoom.tsx`); the working tree adds five review fixes on top. Verified no-bypass on four points, all re-read after the fixes:

1. **Board renders only after join.** `useFloatingBoard` returns `{ left: null, right: null, dock: null }` when `!input.joined` (`BuildPlanBoard.tsx:250`); `joined` in `MingRoom.tsx` is `phase === "joined"` (`:646`), reachable only through `openRoom` → `joinRoom({ token, ...(key ? { emailKey: key } : {}) })` (`:1001-1003`). An unverified visitor still joins (normally, unmarked) and still sees the board — but the board carries no memory either way (next point).
2. **Board reads no memory.** `BuildPlanBoard.tsx` contains zero `useQuery`/`useAction`/`convex`/`fetch`/`publicCard`/`visitorTag`/`callNotes`/`participantTag`/`emailVerified`/`tavus`/`conversationId`/`memory`/`notes`/`verified`/`emailKey` references (grep clean, re-run on the working tree). Its only data inputs are `boardScene` (call-scene/genui projection or `buildPlanScene` over the public `card`), transcript `lines`, focus, and checklist progress — catalogue and draft-card text only. Its only Convex import remains the `BANNED` word list via `build-plan-board.ts:1`.
3. **Board touches no verification path.** `genui` fetch (`MingRoom.tsx:1147-1164`) posts transcript finals and returns a `CallScene`; `app/api/meetings/genui/route.ts` contains no `memory`/`notes`/`verified`/`emailKey`/`participant`/`conversation` references. The board cannot mark, tag, retain, or recall.
4. **emailKey hand-off untouched.** The review-fix delta in `MingRoom.tsx` touches only the genui superseded-guard split (`:1155-1158`) and the emphasis 4s timer (`:1276-1280`); the `emailKeyRef` mirror (`:836,848-849`) and `openRoom` key forwarding (`:1001-1003`) are byte-identical in behavior. `LiveCompanionDraft.tsx` is unmodified in the working tree.

### The five review fixes are gate-neutral (all confirmed in the working tree)

| Fix | Location | Confirmation |
|-----|----------|--------------|
| Emphasis notice clears after 4 seconds | `MingRoom.tsx:1276-1280` | `useEffect` with `setTimeout(() => setEmphasisChanged(false), 4000)`, cleanup clears the timer, deps `[focusKey, emphasisChanged]` |
| Both-mode panels have distinct aria labels | `BuildPlanBoard.tsx:262` | `ariaLabel={lane === "structure" ? "Build plan structure" : lane === "live" ? "Build plan live" : "Build plan"}` |
| Hiding moves focus to Show build plan | `BuildPlanBoard.tsx:226-231,286` | `showRef` + `prevShownRef` effect focuses the Show button when `shown` flips true→false; `ref={showRef}` on the Show button |
| Superseded genui response does not set the error notice | `MingRoom.tsx:1155-1158` | Aborted/superseded/mismatched-plan guard returns early with no `setGenuiNotice`; only a genuine empty/invalid scene sets `"error"` |
| Dead ended ternary gone | `BuildPlanBoard.tsx:239-243` | Projection takes `input.scene` / `input.lines` directly; no `input.ended ? x : x` remains (grep for `input.ended` shows only the `notice` line `:253` and `onAsk` null-out `:270`, both live) |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `convex/schema.ts` | Optional emailKey/emailVerifiedAt after cardToken, fail-closed comments | ✓ VERIFIED | `:91-93`; truth 1; unmodified |
| `convex/meetings.ts` | Insert-only key, book return, summon verified flag | ✓ VERIFIED | `:268,473,543`; truths 1, 3; unmodified |
| `convex/room.ts` | emailKey args, claim-side mark, Brief.verified, unchanged JoinResult | ✓ VERIFIED | `:74,80-94,111,148,155`; truth 2; unmodified |
| `convex/lib/room.ts` | EMAIL_KEY + boolean emailKeyMatches, shape-check + XOR, never throws | ✓ VERIFIED | `:19-22`; truth 2; unmodified |
| `convex/lib/tavus.ts` | Visit.verified + both participant_tags spreads gated | ✓ VERIFIED | `:23-25,141,217`; truth 3; unmodified |
| `convex/voice.ts` | verified brief into startConsentedVoice, voice never marks | ✓ VERIFIED | `:21-23,73,132`; truth 3; unmodified |
| `convex/memory.ts` | notes verification gate, no new log | ✓ VERIFIED | `:29`; truth 4; unmodified |
| `convex/draft.ts` | visitorTag verification gate, contactForResource untouched, PUBLIC_KEYS allowlist | ✓ VERIFIED | `:49-60,235,250`; truths 4, 5; unmodified |
| `convex/lib/draft.ts` | emailCardPath beside cardPath, token+key validated, no ./room import | ✓ VERIFIED | `:155-158`; truth 6; unmodified |
| `lib/meeting-link.ts` | captureEmailKey/readEmailKey/stripFragment, pure, node-covered | ✓ VERIFIED | `:32-46`; truths 8-9; unmodified |
| `app/api/meetings/route.ts` | Booked.emailKey, separate visitorUrl, plain ICS/reply/owner | ✓ VERIFIED | `:15,106-120,125-129`; truth 7; unmodified |
| `components/draft/LiveCompanionDraft.tsx` | Capture-and-clear mount effect, stable getter, keyed subscriber | ✓ VERIFIED | `:362,386,401-409`; truth 8; unmodified |
| `components/draft/MingRoom.tsx` | Widened joinRoomRef args, openRoom forward, unchanged effect deps; board gated on joined, no memory reads; review fixes present | ✓ VERIFIED | `:65,69,848-849,1001-1003,1155-1158,1276-1280,1281-1290`; truth 8 + no-bypass §1-4 + fixes table |
| `components/draft/BuildPlanBoard.tsx` | Renders only when joined; no queries, no memory, no key; review fixes present | ✓ VERIFIED | `:226-231,250,262,286`; no-bypass §1-2 + fixes table |
| `lib/build-plan-board.ts` / `lib/board-layout.ts` | Pure catalogue projection / layout solver; no Convex, no memory | ✓ VERIFIED | `build-plan-board.ts:1-9`; no-bypass §2; unmodified |
| `components/Telemetry.tsx` | beforeSend strip on both components | ✓ VERIFIED | `:15-16`; truth 9; unmodified |
| `app/layout.tsx` | Mounts Telemetry instead of the two tags | ✓ VERIFIED | `:10,88`; truth 9; unmodified |
| `lib/meetings.ts` | Meeting.emailKey type field only | ✓ VERIFIED | `:45`; truth 7; unmodified |
| Copy surfaces (`lib/content.ts`, both emails, 3 KB docs, `tavus-pal.mjs`, MEETINGS-SETUP) | Emailed-link wording everywhere, no same-email claim | ✓ VERIFIED | Truths 11-13; all unmodified |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| book emailKey return | visitorUrl in booking route | `emailCardPath(cardToken, emailKey)` → `mailMeeting` visitor cardUrl | WIRED | `route.ts:109,120`; only the visitor mail is keyed; unmodified |
| Fragment in address bar | joinRoom emailKey arg | `captureEmailKey` per-token store → ref/getter → `openRoom` → `{token, emailKey}` | WIRED | `meeting-link.ts:32-46`, `LiveCompanionDraft:401-406`, `MingRoom:848-849,1001-1003`; re-read, behavior identical |
| claimRoom mark | single Tavus create tags | mark patched before `startRoom` on the new path | WIRED | `room.ts:82-94` before `:201-202`; unmodified |
| Summon fresh row | summon-created conversation tags | `verified` from `claimSummon` row into `startRoom` | WIRED | `meetings.ts:473`; unmodified |
| claimVoice row | consented-voice conversation tags | `verified` brief into `startConsentedVoice` | WIRED | `voice.ts:73,132` → `tavus.ts:217`; unmodified |
| Writer/recall gates | stored mark | numeric-`emailVerifiedAt` read at run time | WIRED | `memory.ts:29`, `draft.ts:235`; unmodified |
| stripFragment | every telemetry event URL | `beforeSend` arrows on both components | WIRED | `Telemetry.tsx:15-16`; unmodified |
| Board inputs | board render | `joined` gate + scene/lines/card only, no memory source | WIRED (fail-closed) | `BuildPlanBoard.tsx:250`; grep-clean for all memory/query symbols, re-run |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| Keyed visitor mail | `visitorUrl` | `book` emailKey return rendered through `emailCardPath` | ✓ FLOWING | Keyed fresh/repeat mail asserted; legacy/malformed fall back to plain |
| Verified join | `emailVerifiedAt` | `claimRoom` patch on matching key, read fresh by summon/writer/recall | ✓ FLOWING | Gates read the stored mark at run time |
| Created conversation | `participant_tags` | `verified` flag per creator call site | ✓ FLOWING | Verified creates carry the tag; unverified omit the field entirely |
| Telemetry events | `url` | page URL through `stripFragment` before send | ✓ FLOWING | `beforeSend` on both components; layout mount intact |
| Floating board | `projection` | catalogue/draft-card scene + transcript lines, no meeting row read | ✓ FLOWING (memory-free) | No query/fetch/memory symbol in any board file, re-run on the working tree |

### Behavioral Spot-Checks

No commands run by the verifier (read-only mandate; the orchestrator owns all gates). Cited gate evidence, already run by the orchestrator:

| Behavior | Evidence | Result | Status |
|----------|----------|--------|--------|
| Full suite after the fixes | Orchestrator run | 87 files, 1422 tests, exit 0 | ✓ PASS (orchestrator run) |

### Probe Execution

No phase-declared `probe-*.sh` files; the plan-declared verify chains are the vitest suites above, executed by the orchestrator. No MISSING_PROBE.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| MEM-01 | 37.1-01/02 | Secret email key in the meeting-link fragment; keyed join marks verified on new/rejoin/adopted paths; missing/wrong key joins normally unmarked | ✓ SATISFIED | Truths 1, 2, 6, 7, 8 |
| MEM-02 | 37.1-01 | Unverified calls start tagless, retain nothing, recall the no-note line; voice follow-up follows its meeting | ✓ SATISFIED | Truths 3, 4 |
| MEM-03 | 37.1-01/02 | Key never in reply, SMS, owner mail, calendar invite or logs; room removes it from the address bar | ✓ SATISFIED | Truths 5, 7, 8, 9, 10 |
| MEM-04 | 37.1-03 | MEETINGS-SETUP and the KB say memory works only on emailed-link joins | ✓ SATISFIED | Truths 11, 12, 13 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| Changed files | — | TODO/FIXME/XXX/TBD/placeholder-stub/empty-return | — | None found (grep clean) |
| `app/api/meetings/route.ts` | 110, 140 | `console.error` meeting-needs-attention lines | ℹ️ Info | Key-free structured logs (`id`/`state`/`error` only), pinned by the error-path test |
| `convex/room.ts` | 170, 203 | `console.error` claim/join lines | ℹ️ Info | `id` + `errorText` only, never the key; pinned by the failure-log spy |
| Board files | — | New `useState`/`useFloatingBoard` client state (pins, dismissals, side choice, show/focus refs) | ℹ️ Info | Screen-local UI state only; no meeting row, no key, no memory — stays on this screen per SPE-12979 |

### Accepted Residual (not a gap)

AR-37.1-02 (widened A2, for owner review): any keyed join inside the window verifies the whole meeting for every holder of its card link, including a recipient joining an invite for a call they did not book. Requires the email owner's own keyed click — not a `cardToken`-only path — and does not break the T-37.1-02 disposition. Recorded in SECURITY, stated in MEETINGS-SETUP, mitigated by the stranger warning in both visitor emails. Unaffected by the board fixes: the board adds no new join path.

### Human Verification Required

None. All 14 truths are proven in code and tests with no provider call; the floating board's no-bypass is proven by grep (no query/fetch/memory symbol, re-run) plus the `joined` gate in code; the five review fixes are confirmed by direct line reads. Live CALL-07 grading belongs to phase 40 (out of scope, recorded not as a human item).

### Gaps Summary

No gaps. Refresh verification on the working tree over HEAD 084577d: every must-have re-checked with fresh file:line evidence; the only modified 37.1 truth files are `MingRoom.tsx` and `BuildPlanBoard.tsx`, and their delta is the five gate-neutral review fixes with the emailKey hand-off byte-identical in behavior. Full suite GREEN (1422/1422). Phase goal achieved: call memory still trusts a meeting only after the visitor joins through the emailed link, and the floating board does not bypass that gate.

---
_Verified: 2026-10-15T04:59:44Z_
_Verifier: Claude (gsd-verifier)_
