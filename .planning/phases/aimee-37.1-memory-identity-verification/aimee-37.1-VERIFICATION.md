---
phase: 37.1-memory-identity-verification
verified: 2026-10-13T00:00:00Z
status: passed
score: 14/14 must-haves verified
covered_files: [".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-01-PLAN.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-02-PLAN.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-03-PLAN.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-01-SUMMARY.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-02-SUMMARY.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-03-SUMMARY.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-CONTEXT.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-REVIEW.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-SECURITY.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-VALIDATION.md", "convex/schema.ts", "convex/meetings.ts", "convex/room.ts", "convex/lib/room.ts", "convex/lib/tavus.ts", "convex/voice.ts", "convex/memory.ts", "convex/draft.ts", "convex/lib/draft.ts", "convex/lib/room.test.ts", "convex/lib/tavus.test.ts", "convex/lib/draft.test.ts", "convex/meetings.test.ts", "convex/memory.test.ts", "convex/draft.test.ts", "app/api/meetings/route.ts", "app/api/meetings/route.test.ts", "lib/meeting-link.ts", "lib/meeting-link.test.ts", "lib/meetings.ts", "lib/meetings-optin.test.ts", "lib/meetings-attendee.test.ts", "app/api/tavus/tools/send-resource/route.test.ts", "components/draft/LiveCompanionDraft.tsx", "components/draft/MingRoom.tsx", "components/Telemetry.tsx", "app/layout.tsx", "lib/content.ts", "emails/MeetingConfirmed.tsx", "emails/MeetingInvite.tsx", "lib/meeting-confirmed-email.test.ts", "lib/meeting-invite-email.test.ts", "docs/ming/21-privacy-memory-and-data.md", "docs/ming/09-tools-slides-and-voice.md", "docs/ming/00-ming-brief.md", "scripts/tavus-pal.mjs", "MEETINGS-SETUP.md", ".planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md", ".planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/entry.tsx", ".planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs", ".planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/convex-provider.tsx", ".planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/convex-react.ts"]
covered_digest: "v3:sha256:03ee266ce5976fff500bfcb2728044495b2e7898b14eca0d38015ea67745b907"
behavior_unverified: 0
overrides_applied: 0
human_verification: []
re_verification:
  previous_status: passed
  previous_score: 14/14
  gaps_closed:
    - "The emailed key was lost on the Convex provider remount (Greptile round 2): the first mount read and cleared the fragment, the lazy-client swap remounted LiveCompanionDraft and wiped the ref, so joinRoom never received the key on real first loads. Closed in 58cae2f (captureEmailKey per-token store) and proven in 2f3d090 (harness late-provider mode + cue-page-clamp key assertion; FAILS on pre-fix acda27c with emailKey=null)."
  gaps_remaining: []
  regressions: []
  delta_rechecks:
    - "2026-10-14 delta (HEAD 88a3573): no 37.1 truth file changed since 2f3d090 except one unrelated SMS sentence in MEETINGS-SETUP.md:269 (e96a5c6, phase-36 YES-window scope; memory section :140-144 untouched) and one strengthening line in the harness (88a3573 restores `if (!pass) errors++;` so a cue-page-clamp key failure exits QA_CUES non-zero). Greptile round 4: 0 comments over all 151 files. Full gate GREEN at /tmp/v22-r3/: 1,334/1,334, harness at exact counts, cue-page-clamp passing with the key on the join args."
---

# Phase 37.1: Memory Identity Verification Report

**Phase Goal:** Call memory recognises a visitor only after they prove they own the booking email by joining through the emailed link. Anyone who books with someone else's email hears none of that person's notes.
**Verified:** 2026-10-13T00:00:00Z
**Status:** passed
**Re-verification:** Yes — round-2 gap closure (58cae2f + 2f3d090) plus 2026-10-14 delta re-check (HEAD 88a3573; no 37.1 truth changed)

## Goal Achievement

### Observable Truths (roadmap SC 1-4 + all three plans' must_haves, deduplicated)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | A fresh booking mints a 32-hex emailKey distinct from cardToken at insert only; a repeat returns the same key while a legacy repeat stays keyless and unverifiable (SC 1, MEM-01, D-01/D-02) | ✓ VERIFIED | `convex/meetings.ts:268` (`emailKey: newToken()`, 16 bytes `crypto.getRandomValues` `:139-142`) at the create insert only; repeat branch patches only `cardToken`/`smsOptIn` (`:236-246`); `book` returns `emailKey: final?.emailKey ?? ""` (`:543`); schema both fields `v.optional` with fail-closed comments (`convex/schema.ts:90-93`); pinned in `convex/meetings.test.ts` (mint/reuse, stranger-differs, legacy-repeat `""` and never-verifies) |
| 2 | Joining with the emailed key sets emailVerifiedAt on the new, rejoin and adopted paths without changing the join result; a missing, wrong or malformed key joins identically and marks nothing; blocked/pending/missing never mark; a second verified join keeps the first stamp; no log or error body carries the key (SC 1, MEM-01, D-06) | ✓ VERIFIED | `convex/room.ts:80` `emailKeyMatches`, rejoin mark `:82-84`, claimed-branch mark folded into the `roomClaimedAt` patch `:94`, early/over/pending return first `:87-93`, `JoinResult` byte-identical (`:158`, `:215`); `Brief.verified: proven \|\| numeric` (`:111`); `emailKeyMatches` shape-checks both sides then the repo XOR loop, never throwing (`convex/lib/room.ts:17-25`); pinned per-path in `convex/meetings.test.ts:1585-1697` incl. `toEqual`-identical wrong/malformed/missing loops and the key-free failure-log spy |
| 3 | A verified new-path join creates its Tavus conversation with participant_tags; an unverified join, an unverified summon and an unverified voice follow-up create theirs without the tags field; the voice room never marks (SC 2, MEM-02, D-07/D-08) | ✓ VERIFIED | `convex/lib/tavus.ts:141` (`startRoom`) and `:217` (`startConsentedVoice`) gate the spread on `memoryOff() \|\| visit.verified !== true`, `Visit.verified?` absent-means-unverified (`:23-25`); callers pass `verified`: join `room.ts:111,199`, summon from the fresh `claimSummon` row `meetings.ts:473`, voice from the claimed return `voice.ts:73,132` (voice never marks, `voice.ts:21-23`); pinned: `lib/tavus.test.ts` verified/unverified/memory-off matrix, `meetings.test.ts` summon-gap pair (tagless now-mode summon, seeded-verified tagged) and voice pair |
| 4 | The Hindsight writer retains nothing for an unverified meeting and visitorTag resolves null for one, so recall answers its existing no-note line; an impersonator call under the victim's email retains nothing while the victim's verified meeting still recalls (SC 2-3, MEM-02, D-09/D-10) | ✓ VERIFIED | `convex/memory.ts:29` numeric-`emailVerifiedAt` early null with no new log line; `convex/draft.ts:235` same widened check, guard order/recall route/`contactForResource` untouched; pinned: `memory.test.ts:376` (null notes, zero Hindsight fetches, silent logs) and `:395` impersonation round trip (unverified victim-email call retains nothing, verified victim recall intact); `draft.test.ts:462` null on both conversation ids plus `publicCard` absence `:489-508` |
| 5 | Public token queries never return emailKey or emailVerifiedAt (MEM-01/MEM-03, D-02) | ✓ VERIFIED | Explicit field picks everywhere: `draft:publicCard` allowlisted `PUBLIC_KEYS` + `voiceUrl` (`draft.ts:240-256`); `room:roomInfo` `factsOf` pick (`room.ts:28-33,225-231`); `meetings:buildPlanForToken` explicit `{name, planId, draft, siteUrl}` (`meetings.ts:295-307`); `joinRoom` exact-`toEqual` shapes; absence pinned by `not.toContain` on serialized data in `draft.test.ts` and `meetings.test.ts`; A1 confirms no `cardToken`-only path reaches the key or the mark |
| 6 | emailCardPath builds the `#k=` fragment link for valid pairs and falls back to the plain path otherwise (D-03) | ✓ VERIFIED | `convex/lib/draft.ts:144-146` beside `cardPath`, inline 32-hex literal on both sides (token check added in d63d1c4 per IN-03), never a query string, no `./room` import (no cycle); pinned in `convex/lib/draft.test.ts` (keyed, missing/malformed-key, malformed-token, no-`?` cases) |
| 7 | The visitor invitation email carries the meeting link with `#k=` while the reply, the ICS, the owner mail and every SMS carry the plain cardUrl; a repeat resends the same keyed visitor link while its reply stays the keyless honeypot body (SC 1, MEM-01/MEM-03, D-03/D-04) | ✓ VERIFIED | Single keyed producer: `visitorUrl` beside plain `cardUrl` (`app/api/meetings/route.ts:106-109`), fed only to the `mailMeeting` visitor `cardUrl` (`:120`); ICS description/url (`:128-129`), HTTP reply (`:177`, repeat honeypot `:173`) and owner object stay plain; `mailMeeting` untouched; in-call card email stays plain per amended D-03 (send-resource route and `contactForResource` untouched); pinned: `route.test.ts` keyed fresh/repeat mail, plain reply/ICS/owner, legacy and malformed fallbacks, key-free error logs; optin/attendee fixtures carry `"c"×32` with plain-text/SMS/PDF assertions; send-resource all-four-mailers plain-link proof |
| 8 | The room reads `k` from the location hash once, clears it with history.replaceState before the join, drops malformed values, survives the Convex provider's lazy-client remount, and forwards a valid key to joinRoom on every join (SC 1, MEM-01, D-05) | ✓ VERIFIED | `captureEmailKey(token, location, history)` keeps the captured key in a module-level per-token Map (`lib/meeting-link.ts:26-38`): hash carrying `k` clears the fragment and stores a valid key for that token; a remount with an empty hash re-reads the remembered key; a different token gets null; malformed keys clear but never store; `takeEmailKey` is gone (no stale refs). `LiveCompanionDraft.tsx:402-405` capture effect with `[token]` deps, `??=` guard, stable getter through keyed `LiveSubscriber` into `MingRoom`; `MingRoom.tsx:993-995` sends `{token, ...(key ? {emailKey: key} : {})}`. Pinned: `lib/meeting-link.test.ts:37-80` remount/isolation/malformed cases + harness `cue-page-clamp` late-provider proof (join args carry the key, hash empty; FAILS pre-fix with `emailKey=null`) |
| 9 | Analytics and Speed Insights events never carry the fragment (MEM-03, D-13) | ✓ VERIFIED | `stripFragment` generic cut at the first hash (`lib/meeting-link.ts:35-38`); `components/Telemetry.tsx:15-16` sets it as `beforeSend` on both components via arrows; mounted once in `app/layout.tsx:10,88` (the only `@vercel/analytics`/`@vercel/speed-insights` imports); harness stub untouched; strip pinned in `lib/meeting-link.test.ts`; orchestrator dev-server Analytics check: the view URL is logged without the fragment |
| 10 | Every one of the 22 inventory rows is proven by a named test, changed or cited unchanged (D-04) | ✓ VERIFIED | SUMMARY 02 inventory map: rows 1-2 keyed mail in `route.test.ts`; rows 3-5 plain ICS/reply/owner in `route.test.ts`; row 6 notify `roomUrl` in `notify/route.test.ts` (unchanged); row 7 owner recap `voiceUrl`-only in `recap.test.ts` (unchanged); rows 8-9 attendee PDF/plan.pdf in attendee/route suites; rows 10-13 in-call mails/PDF/SMS in `send-resource/route.test.ts`; rows 14-16 SMS/calendar legs in optin/attendee suites; rows 17-18 Convex notify/Tavus callback bodies in plan-01 suites; row 19 push-absence grep (no webpush/Slack/Discord webhooks, orchestrator-run); row 20 logs in route.test + plan-01 pins; row 21 render-email samples; row 22 telemetry strip + wrapper |
| 11 | The booking page, the confirmation email and the invitation email say notes carry across calls joined from the link in the email, never booked with the same email (MEM-04, D-11) | ✓ VERIFIED | `lib/content.ts:1121,1126`, `MeetingConfirmed.tsx:63`, `MeetingInvite.tsx:47` all carry "join from the link in your email"; render suites pin the facts (`meeting-confirmed-email.test.ts`, `meeting-invite-email.test.ts`); subjects/buttons/ICS/layout untouched |
| 12 | Ming's knowledge base says memory works only for emailed-link joins, keeps its venue scan and BANNED-clean status, and gains no new file (MEM-04, D-11) | ✓ VERIFIED | `21-privacy-memory-and-data.md:9,13,17` scope/Outcome/Remembered lines plus the guarded Boundary no-recall entry `:31`; `09-tools-slides-and-voice.md:146` memory paragraph; `00-ming-brief.md:21,35` voice-matched amendments; `with the same email` grep clean across `docs/ming`, `lib/content.ts`, `emails`, `scripts/tavus-pal.mjs` (sole residual the exempt `26-meeting-invites.md:31` link-delivery line); `ming-venue.test.ts` + `ming-kb.test.ts` index-count scans green |
| 13 | The PAL prompt Memory line and the memory_transparency guardrail say notes carry across calls joined from the emailed link in every profile carrying them, and both prompts stay under 5000 tokens; MEETINGS-SETUP explains the emailed-link rule, the never-carries list, the joinRoom contract, the four gates, the native-tags consequence and CALL-07 grading (MEM-04, D-11) | ✓ VERIFIED | `scripts/tavus-pal.mjs:274,575` shared blocks (every profile), nothing else touched; orchestrator preflight: meet 4,990 / voice 4,982, both under budget; `MEETINGS-SETUP.md:140-144` "Memory needs the emailed link" section (key in `#k=`, visitor-mail-only producer, plain reply/SMS/owner/ICS, `joinRoom` contract, four fail-closed gates, legacy rows unverified, summon-tags consequence, Hindsight-graded CALL-07 matrix, Resend tracking off, AR-37.1-02 residual), `joinRoom` contract line, QA step 1 text-link-unverified amendment (`:285`) |
| 14 | With phases 34 to 37.1 in place, tests, lint, build, the phase-28 harness and `npm run preflight` all pass (SC 4) | ✓ VERIFIED | Orchestrator gate evidence at d63d1c4 in `/tmp/v22-m371d/`: 1,330/1,330 tests, tsc clean, lint 0 errors, Convex type-check, build ok, harness at exact counts; phase suites `/tmp/v371-validation-evidence.txt`: 307/307 across 13 files; preflight `/tmp/v22-preflight-371.log`: exit 0, meet 4,990 / voice 4,982 |

**Score:** 14/14 truths verified (0 present-but-behavior-unverified)

### Central question

Can a visitor who books with someone else's email, and joins from the booking reply, obtain the key, a verified mark, tags, recall or a retain? **No.** The reply carries the plain `cardUrl` with no key (truth 7); the booking reply on repeat carries no link at all (honeypot); without the key every join path returns a result identical to the keyless join with nothing marked (truth 2); the untagged room carries no `participant_tags` (truth 3); recall returns null and the writer retains nothing (truth 4); no public query leaks either field (truth 5). The email owner's own keyed click is the only path to verification — and the accepted residual AR-37.1-02 records precisely that: any keyed join inside the window verifies the whole meeting for every card-link holder, so the owner's own click after an impersonator's booking enables the impersonator's later join. Mitigations in place: both visitor templates carry "Didn't book this call? Ignore this email and don't join it." (`MeetingInvite.tsx:65`, `MeetingConfirmed.tsx:91`, pinned by `book this call` render assertions); the reply-inbox and Resend click-tracking operator checks are in MEETINGS-SETUP. Hiding `cardUrl` from the booking reply is the owner's recorded open option to close it fully. Listed for owner review, not a gap.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `convex/schema.ts` | Optional emailKey/emailVerifiedAt after cardToken, fail-closed comments | ✓ VERIFIED | `:90-93`; truth 1 |
| `convex/meetings.ts` | Insert-only key, book return, MeetingDoc fields, summon verified flag | ✓ VERIFIED | `:139-142,236-246,268,295-307,473,542-543`; truths 1, 3 |
| `convex/room.ts` | emailKey args, claim-side mark, Brief.verified, unchanged JoinResult | ✓ VERIFIED | `:74,80-94,111,148,155,199-202`; truth 2 |
| `convex/lib/room.ts` | EMAIL_KEY + boolean emailKeyMatches, shape-check + XOR, never throws | ✓ VERIFIED | `:17-25`; truth 2 |
| `convex/lib/tavus.ts` | Visit.verified + both participant_tags spreads gated | ✓ VERIFIED | `:23-25,141,217`; truth 3 |
| `convex/voice.ts` | verified brief into startConsentedVoice, voice never marks | ✓ VERIFIED | `:21-23,73,132`; truth 3 |
| `convex/memory.ts` | notes verification gate, no new log | ✓ VERIFIED | `:29`; truth 4 |
| `convex/draft.ts` | visitorTag verification gate, contactForResource untouched | ✓ VERIFIED | `:235`; truth 4 |
| `convex/lib/draft.ts` | emailCardPath beside cardPath, token+key validated, no ./room import | ✓ VERIFIED | `:144-146` (d63d1c4 token check); truth 6 |
| `lib/meeting-link.ts` | readEmailKey/takeEmailKey/stripFragment, pure, node-covered | ✓ VERIFIED | New file; truth 8-9 |
| `app/api/meetings/route.ts` | Booked.emailKey, separate visitorUrl, plain ICS/reply/owner | ✓ VERIFIED | `:15,106-120,128-129,173-179`; truth 7 |
| `components/draft/LiveCompanionDraft.tsx` | Capture-and-clear mount effect, stable getter, keyed subscriber | ✓ VERIFIED | `:400-408` (`key={token}` d63d1c4); truth 8 |
| `components/draft/MingRoom.tsx` | Widened joinRoomRef args, openRoom forward, unchanged effect deps | ✓ VERIFIED | `:60,64,828-841,993-995`; truth 8 |
| `components/Telemetry.tsx` | beforeSend strip on both components | ✓ VERIFIED | New file; truth 9 |
| `app/layout.tsx` | Mounts Telemetry instead of the two tags | ✓ VERIFIED | `:10,88`; truth 9 |
| `lib/meetings.ts` | Meeting.emailKey type field only | ✓ VERIFIED | `:45`; truth 7 |
| Copy surfaces (`lib/content.ts`, both emails, 3 KB docs, `tavus-pal.mjs`, MEETINGS-SETUP) | Emailed-link wording everywhere, no same-email claim | ✓ VERIFIED | Truths 11-13 |
| 13 convex/lib/route/email test suites | Key, path, gate, builder, absence coverage | ✓ VERIFIED | Truths 1-10; 307/307 phase suites |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| book emailKey return | visitorUrl in booking route | `emailCardPath(cardToken, emailKey)` → `mailMeeting` visitor cardUrl | WIRED | `route.ts:109,120`; only the visitor mail is keyed |
| Fragment in address bar | joinRoom emailKey arg | `captureEmailKey` per-token store → ref/getter → `openRoom` → `{token, emailKey}` | WIRED | Remount re-reads the remembered key for the token (`meeting-link.ts:32-38`, effect deps `[token]`); getter chain `LiveCompanionDraft` → `LiveSubscriber` → `MingRoom`; keyless calls stay `{token}`-shaped; harness late-provider cell proves the key reaches the join args |
| claimRoom mark | single Tavus create tags | mark patched before `startRoom` on the new path | WIRED | `room.ts:82-94` before `:199-202`; keyed new-path test asserts tags on the single create |
| Summon fresh row | summon-created conversation tags | `verified` from `claimSummon` row into `startRoom` | WIRED | `meetings.ts:473`; summon-gap pair closes the gap |
| claimVoice row | consented-voice conversation tags | `verified` brief into `startConsentedVoice` | WIRED | `voice.ts:73,132` → `tavus.ts:217` |
| Writer/recall gates | stored mark | numeric-`emailVerifiedAt` read at run time | WIRED | `memory.ts:29`, `draft.ts:235`; impersonation round trip proves the wiring |
| stripFragment | every telemetry event URL | `beforeSend` arrows on both components | WIRED | `Telemetry.tsx:15-16`; dev-server check confirms fragment-free view URLs |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| Keyed visitor mail | `visitorUrl` | `book` emailKey return rendered through `emailCardPath` | ✓ FLOWING | Keyed fresh/repeat mail asserted; legacy/malformed fall back to plain |
| Verified join | `emailVerifiedAt` | `claimRoom` patch on matching key, read fresh by summon/writer/recall | ✓ FLOWING | Impersonation round trip: unverified retains nothing, verified recalls |
| Created conversation | `participant_tags` | `verified` flag per creator call site | ✓ FLOWING | Verified creates carry the tag; unverified omit the field entirely |
| Telemetry events | `url` | page URL through `stripFragment` before send | ✓ FLOWING | Dev-server check: view URL logged without the fragment |

### Behavioral Spot-Checks

No commands run by the verifier (read-only mandate; the orchestrator owns all gates). Cited gate evidence, already run by the orchestrator:

| Behavior | Evidence | Result | Status |
|----------|----------|--------|--------|
| Full gate at 88a3573 | `/tmp/v22-r3/` (test.log, tsc.log, convex-tsc.log, lint.log, build.log, harness results) | 1,334/1,334, tsc clean, lint 0 errors, Convex type-check, build ok, harness at exact counts (sweep 72, resize 11, keyboard 12, cue 9, speech 4) | ✓ PASS (orchestrator run) |
| Phase suites | `/tmp/v371-validation-evidence.txt` | 307/307 across 13 files | ✓ PASS (orchestrator run) |
| Pre-provisioning gate | `/tmp/v22-preflight-371.log` | exit 0, meet 4,990 / voice 4,982, lint/test/build ok | ✓ PASS (orchestrator run) |
| Chrome smoke on real LiveCompanionDraft | Orchestrator run | Valid and malformed `#k=` cleared, unrelated fragments kept | ✓ PASS (orchestrator run) |
| Harness late-provider remount proof | `cue-page-clamp` with `&lateprovider=1#k=<32-hex>` (`/tmp/v22-r3/cues.log`, `cue.json`) | `emailKey=0123456789abcdef0123456789abcdef` on `window.__JOIN_ARGS__`, hash empty, no page errors; proven both ways (FAILS on pre-fix acda27c with `emailKey=null`); failures now count toward the QA_CUES exit code (88a3573) | ✓ PASS (orchestrator run) |
| Dev-server Analytics check | Orchestrator run | View URL logged without the fragment | ✓ PASS (orchestrator run) |

### Probe Execution

No phase-declared `probe-*.sh` files; the plan-declared verify chains are the vitest suites and the `npm run preflight` gate above, executed by the orchestrator. No MISSING_PROBE.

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
| Changed files | — | TODO/FIXME/XXX/TBD/placeholder-stub/empty-return | — | None found |
| `app/api/meetings/route.ts` | 110, 140 | `console.error` meeting-needs-attention lines | ℹ️ Info | Key-free structured logs (`id`/`state`/`error` only), pinned by the error-path test |
| `convex/room.ts` | 170, 203 | `console.error` claim/join lines | ℹ️ Info | `id` + `errorText` only, never the key; pinned by the failure-log spy |
| `components/draft/MingRoom.tsx` | 995 | `.catch(() => throw WHY.failed)` | ℹ️ Info | Constant error, never the key |

### Accepted Residual (not a gap)

AR-37.1-02 (widened A2, for owner review): any keyed join inside the window verifies the whole meeting for every holder of its card link, including a recipient joining an invite for a call they did not book. Requires the email owner's own keyed click — not a `cardToken`-only path — and does not break the T-37.1-02 disposition. Recorded in SECURITY, stated in MEETINGS-SETUP, mitigated by the stranger warning in both visitor emails.

### Human Verification Required

None. Every phase-37.1 truth is proven in code and tests with no provider call; the two browser-only behaviours (fragment clear, telemetry URL) were proven by the orchestrator's Chrome smoke and dev-server Analytics check cited above. Out of scope (recorded, not human items): live CALL-07 grading belongs to phase 40.

### Gaps Summary

No gaps. Re-verification: the one round-2 gap (key lost on the provider remount — truth 8 passed wrongly on first-load behaviour the stub-ready harness could not show) is closed in 58cae2f and proven in 2f3d090; all other truths re-checked unaffected (`stripFragment`, sinks, gates, copy and docs untouched by the round-2 commits; no stale `takeEmailKey` refs; full gate 1,333/1,333 GREEN at 2f3d090). All 14 must-haves verified at HEAD with file:line evidence and named tests. REVIEW fixed in d63d1c4 (IN-01 keyed subscriber, IN-02 narrowed pending test + uncertain-lookup pin, IN-03 token validation — all confirmed in current code), SECURITY SECURED 14/14 with AR-37.1-01/02/03 accepted, VALIDATION's 13 phase suites green 307/307.

---
_Verified: 2026-10-13T00:00:00Z_
_Verifier: Claude (gsd-verifier)_
