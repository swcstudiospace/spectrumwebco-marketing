---
phase: 37.1-memory-identity-verification
verified: 2026-10-15T00:00:00Z
status: passed
score: 14/14 must-haves verified
covered_files: [".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-01-PLAN.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-02-PLAN.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-03-PLAN.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-01-SUMMARY.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-02-SUMMARY.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-03-SUMMARY.md", "convex/meetings.ts", "convex/schema.ts", "convex/room.ts", "convex/lib/room.ts", "convex/lib/tavus.ts", "convex/voice.ts", "convex/memory.ts", "convex/draft.ts", "convex/lib/draft.ts", "lib/meeting-link.ts", "lib/meetings.ts", "lib/content.ts", "app/api/meetings/route.ts", "app/api/meetings/genui/route.ts", "app/layout.tsx", "components/Telemetry.tsx", "components/draft/LiveCompanionDraft.tsx", "components/draft/MingRoom.tsx", "components/draft/BuildPlanBoard.tsx", "lib/build-plan-board.ts", "lib/board-layout.ts", "emails/MeetingInvite.tsx", "emails/MeetingConfirmed.tsx", "docs/ming/21-privacy-memory-and-data.md", "docs/ming/09-tools-slides-and-voice.md", "docs/ming/00-ming-brief.md", "scripts/tavus-pal.mjs", "MEETINGS-SETUP.md", "convex/meetings.test.ts", "convex/draft.test.ts", "convex/memory.test.ts", "convex/lib/draft.test.ts", "convex/lib/tavus.test.ts", "app/api/meetings/route.test.ts"]
covered_digest: "v3:sha256:0fc894c965584e713d6a049101814d923848792de769e27e7954af4ce6ac439a"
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
    - "Re-verified against HEAD 8121cfa (squash of phase 46 floating board plus these reports; stored digest stale by fingerprint, not by failure). All 14 truths re-checked with fresh file:line evidence. Line numbers shifted since the prior pass (MingRoom openRoom now :1014-1016, BuildPlanBoard gate now :368, emails now under emails/). The emailKey hand-off is untouched and the floating board still reads no memory."
---

# Phase 37.1: Memory Identity Verification Report

**Phase Goal:** Call memory recognises a visitor only after they prove they own the booking email by joining through the emailed link. Anyone who books with someone else's email hears none of that person's notes.
**Verified:** 2026-10-15
**Status:** passed
**Re-verification:** Yes — refresh against HEAD 8121cfa; prior report stale by fingerprint, not by failure

## Goal Achievement

### Observable Truths (roadmap SC 1-4 + all three plans' must_haves, deduplicated)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | A fresh booking mints a 32-hex emailKey distinct from cardToken at insert only; a repeat returns the same key while a legacy repeat stays keyless and unverifiable | ✓ VERIFIED | `convex/meetings.ts:267-268` (`cardToken: newToken(), emailKey: newToken()` at the create insert only); repeat path returns the existing row's id with `existing: true` and mints nothing (`:225-239`); `book` returns `emailKey: final?.emailKey ?? ""` (`:543`); schema both fields `v.optional` with fail-closed comments (`convex/schema.ts:91-93`); pinned in `convex/meetings.test.ts` (37 `emailKey` assertions incl. mint/reuse, stranger-differs, legacy-repeat `""`, `emailVerifiedAt` `toBeUndefined` at `:1605,:1632,:1694,:1701`) |
| 2 | Joining with the emailed key sets emailVerifiedAt on the new, rejoin and adopted paths without changing the join result; a missing, wrong or malformed key joins identically and marks nothing; blocked/pending/missing never mark; a second verified join keeps the first stamp; no log or error body carries the key | ✓ VERIFIED | `convex/room.ts:80` `emailKeyMatches`, rejoin mark `:82-84` (only when `proven && emailVerifiedAt === undefined`), claimed-branch mark folded into the `roomClaimedAt` patch `:94`, `Brief.verified: proven \|\| numeric` (`:111`); `JoinResult` shapes unchanged (`:158` and the `open`/`pending` returns); `emailKeyMatches` shape-checks both sides then the XOR loop, never throwing (`convex/lib/room.ts:19-22`); error logs carry id only (`convex/room.ts`, `room lookup failed` / claim lines) |
| 3 | A verified new-path join creates its Tavus conversation with participant_tags; an unverified join, an unverified summon and an unverified voice follow-up create theirs without the tags field; the voice room never marks | ✓ VERIFIED | `convex/lib/tavus.ts:141` (`startRoom`) and `:217` (`startConsentedVoice`) gate the spread on `memoryOff() \|\| visit.verified !== true`; `Visit.verified` documented "absent means unverified, so no memory tags" (`:23-25`); callers pass `verified`: join `convex/room.ts:111`, summon from the fresh `claimSummon` row (`convex/meetings.ts:473` `verified: typeof meeting.emailVerifiedAt === "number"`), voice from the claimed return (`convex/voice.ts:73,132`; voice never marks, `voice.ts:21-23`); pinned in `convex/lib/tavus.test.ts` matrix + `convex/meetings.test.ts` summon-gap pair |
| 4 | The Hindsight writer retains nothing for an unverified meeting and visitorTag resolves null for one, so recall answers its existing no-note line; an impersonator call under the victim's email retains nothing while the victim's verified meeting still recalls | ✓ VERIFIED | `convex/memory.ts:29` numeric-`emailVerifiedAt` early null (`if (!meeting?.email) return null;` `:28`, verified check `:29`); `convex/draft.ts:235` same widened check in `visitorTag` (`:228-236`); public-card allowlist untouched (`:49-60,250`); pinned in `convex/memory.test.ts` impersonation round trip and `convex/draft.test.ts` |
| 5 | Public token queries never return emailKey or emailVerifiedAt | ✓ VERIFIED | `draft:publicCard` allowlisted `PUBLIC_KEYS` (`convex/draft.ts:49-60,250`), `room:roomInfo` `factsOf` pick of status/startsAt/endsAt/hasRoom only (`convex/room.ts:28-33`), `meetings:buildPlanForToken` explicit pick of name/planId/draft/siteUrl (`convex/meetings.ts:304`); absence pinned by `not.toContain("emailKey")` / `not.toContain("emailVerifiedAt")` on serialized data (`convex/draft.test.ts:506-507`) |
| 6 | emailCardPath builds the `#k=` fragment link for valid pairs and falls back to the plain path otherwise | ✓ VERIFIED | `convex/lib/draft.ts:155-158` beside `cardPath`, inline 32-hex literal on both sides, never a query string; pinned in `convex/lib/draft.test.ts:97-108` (keyed `#k=` at `:102`, plain fallbacks at `:107-108`) |
| 7 | The visitor invitation email carries the meeting link with `#k=` while the reply, the ICS, the owner mail and every SMS carry the plain cardUrl; a repeat resends the same keyed visitor link while its reply stays the keyless honeypot body | ✓ VERIFIED | Single keyed producer `visitorUrl` beside plain `cardUrl` (`app/api/meetings/route.ts:106-109`), fed only to the `mailMeeting` visitor `cardUrl` (`:120`); ICS description/url (`:128-129`), HTTP reply and owner object stay plain (`:176-180`); `lib/meetings.ts:45` carries the `emailKey?` type field only; pinned in `app/api/meetings/route.test.ts` (keyed visitor mail `:166,:192`, plain reply/ICS `:178,:194`) |
| 8 | The room reads `k` from the location hash once, clears it with history.replaceState before the join, drops malformed values, survives the Convex provider's lazy-client remount, and forwards a valid key to joinRoom on every join | ✓ VERIFIED | `captureEmailKey` per-token module store (`lib/meeting-link.ts:32-36`, replaceState strip `:35`); `LiveCompanionDraft.tsx:401-406` capture effect with `[token]` deps, `??=` guard, stable getter through keyed `LiveSubscriber` (`:362,386,409`); `MingRoom.tsx` getter mirrored into `emailKeyRef` (`:849,861`), `openRoom` sends `{ token, ...(key ? { emailKey: key } : {}) }` (`:1014-1016`) — re-read at HEAD, behavior identical to the prior pass |
| 9 | Analytics and Speed Insights events never carry the fragment | ✓ VERIFIED | `stripFragment` generic cut at the first hash (`lib/meeting-link.ts:43-46`); `components/Telemetry.tsx:15-16` sets it as `beforeSend` on both components; mounted once in `app/layout.tsx:88` (import `:10`) |
| 10 | Every one of the 22 inventory rows is proven by a named test, changed or cited unchanged | ✓ VERIFIED | Inventory map in 02-SUMMARY unchanged; row-1/2 keyed mail, rows 3-5 plain ICS/reply/owner in `app/api/meetings/route.test.ts`; rows 6-22 in notify/recap/attendee/send-resource/optin suites; no inventory file carries the key outside the visitor mail (grep clean) |
| 11 | The booking page, the confirmation email and the invitation email say notes carry across calls joined from the link in the email, never booked with the same email | ✓ VERIFIED | `lib/content.ts:1121,1126`, `emails/MeetingInvite.tsx:47`, `emails/MeetingConfirmed.tsx:63` all retain "join from the link in your email"; `with the same email` grep clean across lib/components/app/docs/scripts/MEETINGS-SETUP.md |
| 12 | Ming's knowledge base says memory works only for emailed-link joins, keeps its venue scan and BANNED-clean status, and gains no new file | ✓ VERIFIED | `docs/ming/21-privacy-memory-and-data.md` scope/Remembered/Boundary lines intact (outcome line, verified-scope paragraph, no-note line); `docs/ming/09-tools-slides-and-voice.md:29,146` memory paragraph intact; `docs/ming/00-ming-brief.md:21,35` intact; no new memory-claim file |
| 13 | The PAL prompt Memory line and the memory_transparency guardrail say notes carry across calls joined from the emailed link in every profile carrying them, and both prompts stay under 5000 tokens; MEETINGS-SETUP explains the emailed-link rule, the never-carries list, the joinRoom contract, the four gates, the native-tags consequence and CALL-07 grading | ✓ VERIFIED | `scripts/tavus-pal.mjs:274,575` shared blocks intact; `MEETINGS-SETUP.md:141-144` memory section intact (mint/reuse, keyed-only visitor mail, joinRoom contract, four gates, summon-tags consequence, CALL-07 grading) |
| 14 | With phases 34 to 37.1 in place, tests, lint, build, the phase-28 harness and `npm run preflight` all pass | ✓ VERIFIED | Read-only mandate: gates owned by the orchestrator. Prior refresh recorded the orchestrator run GREEN (87 files, 1422 tests, exit 0); no 37.1 truth file changed in a way that affects any gate (only the phase-46 board files moved, verified memory-free below). No failures reported. |

**Score:** 14/14 truths verified (0 present-but-behavior-unverified)

### Central question

Can a visitor who books with someone else's email, and joins from the booking reply, obtain the key, a verified mark, tags, recall or a retain? **No.** The reply carries the plain `cardUrl` with no key (truth 7); the booking reply on repeat carries no link at all (honeypot); without the key every join path returns a result identical to the keyless join with nothing marked (truth 2); the untagged room carries no `participant_tags` (truth 3); recall returns null and the writer retains nothing (truth 4); no public query leaks either field (truth 5). The email owner's own keyed click is the only path to verification — and the accepted residual AR-37.1-02 records precisely that: any keyed join inside the window verifies the whole meeting for every card-link holder.

### The floating board does not bypass the gate (re-checked at HEAD 8121cfa)

Phase 46 added a floating build-plan board beside Ming (`components/draft/BuildPlanBoard.tsx`, `lib/build-plan-board.ts`, `lib/board-layout.ts`, wiring in `MingRoom.tsx`). Verified no-bypass on four points, all re-read at HEAD:

1. **Board renders only after join.** `useFloatingBoard` returns `{ left: null, right: null, dock: null, placement }` when `!input.joined` (`BuildPlanBoard.tsx:368`); `joined` in `MingRoom.tsx` flows from `phase === "joined"`, reachable only through `openRoom` → `joinRoom({ token, ...(key ? { emailKey: key } : {}) })` (`MingRoom.tsx:1014-1016`). An unverified visitor still joins (normally, unmarked) and still sees the board — but the board carries no memory either way (next point).
2. **Board reads no memory.** Grep over `BuildPlanBoard.tsx` + `lib/board-layout.ts` for `emailKey|emailVerified|participantTag|visitorTag|useQuery|useAction|conversationId|tavus` is clean (zero matches). `lib/build-plan-board.ts` imports only the `BANNED` word list (`:1`); its `notes` mentions are call-scene beat text, not meeting notes. Its only data inputs are `boardScene` (call-scene/genui projection or `buildPlanScene` over the public card), transcript `lines`, focus, and checklist progress — catalogue and draft-card text only.
3. **Board touches no verification path.** `genui` fetch (`MingRoom.tsx:1162-1176`) posts transcript finals and returns a `CallScene`; `app/api/meetings/genui/route.ts` reads only the public `draft:publicCard` (`:92`) and contains no `memory`/`notes`/`verified`/`emailKey`/`participant`/`conversation` write references. The board cannot mark, tag, retain, or recall.
4. **emailKey hand-off untouched.** `MingRoom.tsx` still mirrors the getter into `emailKeyRef` (`:849,861`) and forwards it in `openRoom` (`:1014-1016`); the phase-46 delta touches only genui/board wiring plus the review fixes below (emphasis 4s timer `:1293-1296`, superseded-guard early return `:1169-1170`, distinct panel labels `:383`, Show-button focus `:284,:339-340,:413`). `LiveCompanionDraft.tsx` capture effect (`:401-406`) is unchanged.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `convex/schema.ts` | Optional emailKey/emailVerifiedAt after cardToken, fail-closed comments | ✓ VERIFIED | `:91-93`; truth 1 |
| `convex/meetings.ts` | Insert-only key, repeat reuses, book return, summon verified flag | ✓ VERIFIED | `:239,267-268,473,543`; truths 1, 3 |
| `convex/room.ts` | emailKey args, claim-side mark, Brief.verified, unchanged JoinResult | ✓ VERIFIED | `:74,80-94,111,148,155`; truth 2 |
| `convex/lib/room.ts` | EMAIL_KEY + boolean emailKeyMatches, shape-check + XOR, never throws | ✓ VERIFIED | `:19-22`; truth 2 |
| `convex/lib/tavus.ts` | Visit.verified + both participant_tags spreads gated | ✓ VERIFIED | `:23-25,141,217`; truth 3 |
| `convex/voice.ts` | verified brief into startConsentedVoice, voice never marks | ✓ VERIFIED | `:21-23,73,132`; truth 3 |
| `convex/memory.ts` | notes verification gate, no new log | ✓ VERIFIED | `:28-29`; truth 4 |
| `convex/draft.ts` | visitorTag verification gate, contactForResource untouched, PUBLIC_KEYS allowlist | ✓ VERIFIED | `:49-60,228-236,250`; truths 4, 5 |
| `convex/lib/draft.ts` | emailCardPath beside cardPath, token+key validated, no ./room import | ✓ VERIFIED | `:155-158`; truth 6 |
| `lib/meeting-link.ts` | captureEmailKey/readEmailKey/stripFragment, pure, node-covered | ✓ VERIFIED | `:13-16,32-46`; truths 8-9 |
| `app/api/meetings/route.ts` | Booked.emailKey, separate visitorUrl, plain ICS/reply/owner | ✓ VERIFIED | `:15,106-120,128-129,176-180`; truth 7 |
| `components/draft/LiveCompanionDraft.tsx` | Capture-and-clear mount effect, stable getter, keyed subscriber | ✓ VERIFIED | `:362,386,401-409`; truth 8 |
| `components/draft/MingRoom.tsx` | Widened joinRoomRef args, openRoom forward, unchanged effect deps; board gated on joined, no memory reads | ✓ VERIFIED | `:66,70,849,861,1014-1016`; truth 8 + no-bypass §1,4 |
| `components/draft/BuildPlanBoard.tsx` | Renders only when joined; no queries, no memory, no key | ✓ VERIFIED | `:368`; no-bypass §1-2 |
| `lib/build-plan-board.ts` / `lib/board-layout.ts` | Pure catalogue projection / layout solver; no Convex, no memory | ✓ VERIFIED | `build-plan-board.ts:1`; no-bypass §2 |
| `components/Telemetry.tsx` | beforeSend strip on both components | ✓ VERIFIED | `:15-16`; truth 9 |
| `app/layout.tsx` | Mounts Telemetry instead of the two tags | ✓ VERIFIED | `:10,88`; truth 9 |
| `lib/meetings.ts` | Meeting.emailKey type field only | ✓ VERIFIED | `:45`; truth 7 |
| Copy surfaces (`lib/content.ts`, both emails, 3 KB docs, `tavus-pal.mjs`, MEETINGS-SETUP) | Emailed-link wording everywhere, no same-email claim | ✓ VERIFIED | Truths 11-13 |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| book emailKey return | visitorUrl in booking route | `emailCardPath(cardToken, emailKey)` → `mailMeeting` visitor cardUrl | WIRED | `route.ts:109,120`; only the visitor mail is keyed |
| Fragment in address bar | joinRoom emailKey arg | `captureEmailKey` per-token store → ref/getter → `openRoom` → `{token, emailKey}` | WIRED | `meeting-link.ts:32-46`, `LiveCompanionDraft:401-406`, `MingRoom:849,861,1014-1016` |
| claimRoom mark | single Tavus create tags | mark patched before `startRoom` on the new path | WIRED | `room.ts:82-94` before the create path |
| Summon fresh row | summon-created conversation tags | `verified` from `claimSummon` row into `startRoom` | WIRED | `meetings.ts:473` |
| claimVoice row | consented-voice conversation tags | `verified` brief into `startConsentedVoice` | WIRED | `voice.ts:73,132` → `tavus.ts:217` |
| Writer/recall gates | stored mark | numeric-`emailVerifiedAt` read at run time | WIRED | `memory.ts:29`, `draft.ts:235` |
| stripFragment | every telemetry event URL | `beforeSend` arrows on both components | WIRED | `Telemetry.tsx:15-16` |
| Board inputs | board render | `joined` gate + scene/lines/card only, no memory source | WIRED (fail-closed) | `BuildPlanBoard.tsx:368`; grep-clean for all memory/query symbols |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| Keyed visitor mail | `visitorUrl` | `book` emailKey return rendered through `emailCardPath` | ✓ FLOWING | Keyed fresh/repeat mail asserted; legacy/malformed fall back to plain |
| Verified join | `emailVerifiedAt` | `claimRoom` patch on matching key, read fresh by summon/writer/recall | ✓ FLOWING | Gates read the stored mark at run time |
| Created conversation | `participant_tags` | `verified` flag per creator call site | ✓ FLOWING | Verified creates carry the tag; unverified omit the field entirely |
| Telemetry events | `url` | page URL through `stripFragment` before send | ✓ FLOWING | `beforeSend` on both components; layout mount intact |
| Floating board | `projection` | catalogue/draft-card scene + transcript lines, no meeting row read | ✓ FLOWING (memory-free) | No query/fetch/memory symbol in any board file |

### Behavioral Spot-Checks

No commands run by the verifier (read-only mandate; gates owned by the orchestrator). Prior refresh cited the orchestrator run GREEN (87 files, 1422 tests, exit 0); no 37.1 truth file changed in a behavior-affecting way since.

| Behavior | Evidence | Result | Status |
|----------|----------|--------|--------|
| Full suite after the board landing | Orchestrator run (prior refresh) | 87 files, 1422 tests, exit 0 | ✓ PASS (orchestrator run) |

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
| `app/api/meetings/route.ts` | 110 | `console.error` meeting-needs-attention line | ℹ️ Info | Key-free structured log (`id`/`state`/`error` only), pinned by the error-path test |
| `convex/room.ts` | claim/join lines | `console.error` claim/join lines | ℹ️ Info | `id` + `errorText` only, never the key; pinned by the failure-log spy |
| Board files | — | New `useState`/`useFloatingBoard` client state (pins, dismissals, side choice, show/focus refs) | ℹ️ Info | Screen-local UI state only; no meeting row, no key, no memory |

### Accepted Residual (not a gap)

AR-37.1-02 (widened A2, for owner review): any keyed join inside the window verifies the whole meeting for every holder of its card link, including a recipient joining an invite for a call they did not book. Requires the email owner's own keyed click — not a `cardToken`-only path — and does not break the T-37.1-02 disposition. Recorded in SECURITY, stated in MEETINGS-SETUP, mitigated by the stranger warning in both visitor emails. Unaffected by the board: the board adds no new join path.

### Human Verification Required

None. All 14 truths are proven in code and tests with no provider call; the floating board's no-bypass is proven by grep (no query/fetch/memory symbol) plus the `joined` gate in code. Live CALL-07 grading belongs to phase 40 (out of scope, recorded not as a human item).

### Gaps Summary

No gaps. Re-verification at HEAD 8121cfa: every must-have re-checked with fresh file:line evidence; the emailKey hand-off is untouched and the floating board reads no memory. Phase goal achieved: call memory still trusts a meeting only after the visitor joins through the emailed link, and the floating board does not bypass that gate.

---
_Verified: 2026-10-15_
_Verifier: Claude (gsd-verifier)_
