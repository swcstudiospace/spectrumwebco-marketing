# Phase 33: v2.0 Debt Closure - Context

**Gathered:** 2026-10-12
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss). The decisions below are made at Claude's discretion from the owner's choice ("Fix the debt, then close"), the v2.0 audit (`.planning/v2.0-MILESTONE-AUDIT.md`) and four read-only scouting passes. File:line evidence for every item is in `aimee-33-RESEARCH.md`, file analogs and shared files are in `aimee-33-PATTERNS.md`, and the visible-surface contract is in `aimee-33-UI-SPEC.md` (approved).

<domain>
## Phase Boundary

Close the 17 code-level tech-debt items that the 2026-10-12 v2.0 milestone audit carried forward (requirements DEBT-01 to DEBT-17, audit ids F1-F5, F7-F11, F13, F15, T1, T3-T6). Afterwards, milestone v2.0 closes as an override closeout, with only the owner-deferred live checks open (phases 3-6, 8-10, 15, 31).

In scope: code, tests, docs and the phase-28 QA harness in this repo.

Out of scope:
- Any live provider action. No Tavus call, provisioning run without `--dry-run`, recrawl, live email or SMS, provider write or manual deploy.
- The audit's HUMAN items (F6, F12, F14, F16, F17, H1-H4). They move to the next milestone, "Live launch".
- Anything Supabase-related. The owner is paying the bill and declined moving logins to Convex.
- `intake:recentIntake`, which the owner deferred.
</domain>

<decisions>
## Implementation Decisions

### Meetings lifecycle

- **D-01:** One paid conversation per meeting (DEBT-01, audit F4). `roomClaimedAt` becomes the single conversation-creation lease for both the summon path and the visitor's join, using the existing `ROOM_LEASE_MS` (90 s).
  - `claimSummon` returns null while the lease is live or `roomUrl` is set. On claim it sets `roomClaimedAt: now` together with `status: "joining"`, `joiningAt` and `attempts + 1`.
  - `claimRoom` returns `{ state: "pending" }` when `status === "joining"` and the lease is live.
  - The sweep skips scheduled rows with a live lease. Its stalled-joining leg already waits longer than the lease.
  - No schema change: `roomClaimedAt` is already optional.
- **D-02:** Winner policy for DEBT-01: the visitor's room wins, because a person is already in it.
  - `saveRoom` stores the visitor's conversation even when a summon id exists, and clears the lease.
  - `finishSummon` never overwrites a different existing `tavusConversationId` (it no-ops and clears its lease). Its error path clears the lease before resetting the row to `scheduled`, so the retry can claim at once.
  - A losing summon conversation ends on its existing `participant_absent_timeout`.
  - Convex-test race cases must cover:
    - join then summon;
    - summon then join;
    - recovery after the lease expires;
    - `finishSummon` arriving after `saveRoom`;
    - the sweep with a live lease.
  - The existing test that expects a summon to succeed during a live visitor claim (`convex/meetings.test.ts` ~1303-1329) is rewritten to the new rule.
- **D-03:** Remove the dead booking contract (DEBT-04, F2).
  - Remove `roomUrl` from the `Booked` type and from `app/api/meetings/route.ts`.
  - Remove `meetUrl` from BookingFlow's `Result`, `readBookingResult` and state.
  - The owner-issue payload carries `issue` whenever `result.error` is set.
  - `mailMeeting` drops its `roomUrl` prop and the `!props.roomUrl` half of the ICS condition. This preserves behaviour: ICS still attaches to every scheduled booking. The email tests that pass `roomUrl` to `mailMeeting` drop it.
  - `book` keeps its return shape.
- **D-04:** Delete the unreachable notify kind `confirmed` (DEBT-05, F3) from:
  - the Convex notify union and args;
  - the notify route's guard and branch;
  - `mailMeetingLink`.

  Keep the `MeetingConfirmed` template; it is the live fallback inside `mailMeeting`. A notify request with `kind: "confirmed"` now gets a 400, and a test proves it.
- **D-05:** The voice recap mirrors the meet channel (DEBT-06, F5).
  - Voice `application.transcription_ready` stores the transcript.
    - If the call analysis is already stored, it sends straight away when claimable, exactly as the meet branch does with `send = analysed && claimable`.
    - Otherwise it arms `voiceRecapDueAt = now + RECAP_WAIT_MS`, only if unset, without sending.
  - `application.recap_ready` sends when the transcript is present and claimable.
  - After `voiceRecapDueAt` passes, the sweep sends a transcript-only fallback, bounded by `MAX_RECAP_ATTEMPTS` through a new `voiceRecapAttempts`. It goes through a new notify kind `voice-recap` whose handler calls the existing `sendVoiceRecap`.
  - The fallback scans the same completed meetings as the meet recap leg. A voice room is a follow-up after the intro, so waiting for the intro to complete is accepted.
  - A late recap after a fallback send stays a duplicate.
  - Schema: add optional `voiceRecapDueAt` and `voiceRecapAttempts` (additive; existing documents are safe).
  - Rewrite the voice-recap cases in `convex/meetings.test.ts` and `app/api/tavus/webhook/route.test.ts` for the two-step flow. Include the analysis-first order.

### Room, generated deck and deck pages

- **D-06:** Fix stale deck replay (DEBT-02, F1).
  - The genui throttle, in-flight set and scene cache key on `${token}|${planId ?? "-"}|${chapter ?? "-"}`, with the chapter normalised by `knownChapter`. Eviction cap and TTL are unchanged.
  - As defence in depth, MingRoom rejects a genui response whose non-null `planId` differs from the plan it requested.
  - Route tests: a plan switch and a chapter switch inside the 5 s throttle each call the model for the new scene; a repeat of the same request still replays.
- **D-07:** Clamp deck pages (DEBT-12, F13).
  - `CAMERA_CHAPTERS` entries gain `pages`: `how-we-build` 6, every plan deck 1.
  - `pageNumber` clamps to the chapter's page count; `MAX_PAGE` 30 stays only for an unknown slug. Resolve the slug before computing the page.
  - The frame title keeps today's rule from the UI-SPEC: `, page N` is added only when the clamped N > 1.
  - `lib/ming-decks.test.ts` asserts each PDF's `/Count` equals its constant.
  - The `lib/camera-deck.test.ts` cases that expect pages above 1 on 1-page decks get new expected values, or move to `how-we-build`.
- **D-08:** Delete only the dead `OrbitPanels` wrapper function (DEBT-14, T3). Keep `OrbitPanelsProps`, which `PlanPanel` uses.
- **D-09:** Reword the three stale `ChapterStage` mentions to name the chapter frame in MingRoom (DEBT-15, T4): `components/draft/OrbitPanels.tsx:22`, `qa-harness/README.md:64`, `qa-harness/run.mjs:42`. Archival `.planning` history stays untouched.
- **D-10:** Drive cues and Daily errors through the harness (DEBT-16, T5). The Daily stub gains:
  - `window.__qaCue(name, args)`, which emits a `conversation.tool_call` app-message in the production payload shape;
  - `window.__qaDailyError(kind)`:
    - `camera-error` with `{ errorMsg: { videoOk: false, audioOk: true } }`;
    - `nonfatal-video` with a `video-*` `nonfatal-error` type.

  A new `QA_CUES=1` proof writes `cue.json`, takes screenshots, records failures per scenario and never crashes. Its cells:
  - `cue-frame-open` at 1440x900 and 390x844: frame present, picture-in-picture live, iframe src `/ming/presentations/<slug>.pdf#page=N`;
  - `cue-frame-stop`: frame gone, Ming back on the main video;
  - `cue-page-clamp`: the title never names a page a 1-page deck lacks (pairs with D-07);
  - `camera-error-alert`: alert plate present inside its slot.

  Product code is untouched. The README documents the limit: the events are synthesized with real payload shapes.

### PAL script and Tavus tools

- **D-11:** Ming's prompt describes the in-video room (DEBT-03, T1). Replace only the body sentence of `overlaysSection` with: "Inside your video the visitor sees a whiteboard with the draft diagram, a deck and a call agenda; you may point to them once a build plan lookup has loaded a plan, never claim something is on screen before it is, and never read a URL aloud."
  - Keep the `## Overlays` header and the safety clauses. Add no extra sentence: the prompt budget has about 11 tokens of headroom.
  - Both `node scripts/tavus-pal.mjs --dry-run` and `--dry-run --outbound` must still print at most 5,000 (the chars/4 estimate).
  - A test asserts the meet prompt carries the in-video sentence, never says "Beside your video", and the outbound prompt has no Overlays section.
- **D-12:** Remove the meet PAL's conferencing identity (DEBT-11, F11).
  - Remove the `@tavusinvite.com` username and allowlist entirely from `scripts/tavus-pal.mjs` and from `PalExpectation` in `lib/tavus-drift.ts`, together with their env switches and docs (MEETINGS-SETUP.md and .env.example where present).
  - Provisioning always converges to no conferencing layer: if the live PAL still has one, the next provisioning run PATCHes it away, and until then `--check` reports it as drift.
  - A test scans the script and asserts `tavusinvite` no longer appears.
  - Freeing the `spectrumweb-ming` username happens only when the owner re-provisions (Live launch milestone). This matches the v2.0 decision that the embedded room is the only venue.
- **D-13:** Precise `--check` (DEBT-13, F15).
  - Per tool, compare: name, delivery URL (exact, trailing slash normalised), HTTP method, auth header name and location, and the set of parameter names plus required names. Never compare `body_template` text or deep-equal parameter schemas.
  - For documents, compare the set of ready, `swc-ming`-tagged document names against the `/ming/kb` manifest names (from `listDocuments()`, after D-15), replacing the strict count.
  - Anything the live payload does not report counts as `unknown`, never drift (the library invariant).
  - Before choosing field paths, read the Tavus API reference for the GET PAL tools and document-list response shapes: the tavus-docs MCP (`xd://mcp__tavus_docs_search_tavus`, `xd://mcp__tavus_docs_query_docs_filesystem_tavus`) or docs.tavus.io. No captured payloads exist under `.planning/tavus/`. Never guess field names; a field the reference does not document stays out of the comparison.
  - Tests:
    - wrong URL, wrong auth, missing parameter name and extra parameter name each count as drift;
    - a template placeholder difference is not drift;
    - a stale or renamed document name is drift;
    - the same names with a different count is not drift;
    - an unreported field is `unknown`.
  - Replace the retired production ids in the fixtures with generic ones.
- **D-14:** Scope Hindsight recall to the visitor (DEBT-07, F7).
  - `recall-hindsight` resolves the meeting from `conversation_id`, as either the intro or the voice conversation. Reuse an existing secret-guarded Convex lookup if one fits; otherwise add one in the same style as `draft:meetingForVoice`.
  - It derives the visitor tag with the existing `participantTag(email)` from `convex/lib/tavus.ts`, the same key Tavus memory uses. The address never leaves the server and is never logged.
  - The request sends `tags: [tag]` with `tags_match: "any_strict"`. When no visitor resolves, it returns the existing FAIL line without calling Hindsight.
  - Document `HINDSIGHT_API_URL` and `HINDSIGHT_API_KEY` in `.env.example` as optional, keeping the repo's blank-safe env reading.
  - The memory writer (retain) is out of scope. Recall stays dormant in production until those env vars and a writer exist.
  - Tests: an unresolvable conversation causes no fetch; the fetch body carries the tag and `any_strict`; the tag is deterministic for the same email.

### Knowledge base, draft card and fixtures

- **D-15:** Keep the operator README out of the knowledge base (DEBT-09, F9).
  - `listDocuments` in `lib/ming-kb.ts` skips `README.md` (case-insensitive), so it is not listed, not served (`/ming/kb/README.md` returns 404) and not in the manifest the script ingests.
  - Update `lib/ming-kb.test.ts` and `app/ming/kb/route.test.ts`, and add a negative test.
  - In `docs/ming/README.md`, change the heading and count to 32 documents (00-31).
  - The copy already in Tavus is removed by hand during the Live launch provisioning; D-13's name-set comparison flags it as unexpected until then.
- **D-16:** Fix the sample plan venue (DEBT-10, F10).
  - In `docs/ming/07-sample-build-plans.md`, the video-intake Constraints line becomes "one booking form, one room, one agent, one recap inbox"; the rest of the line is unchanged.
  - A new consistency test (in `lib/ming-plans.test.ts` or a sibling) pins doc 07's video-intake first slice to `BUILD_PLANS["video-intake"].firstSlice` and asserts that its Constraints line does not say "calendar".
  - `lib/ming-venue.test.ts` stays as it is; it deliberately allows a customer's own calendar.
- **D-17:** Clean the draft card (DEBT-08, F8).
  - Delete `draft:noteChecklist`, remove `checklistProgress` from `PUBLIC_KEYS` and from `convex/schema.ts`, and drop any readback or PDF line for it in `convex/lib/draft.ts` and `lib/build-plan-pdf.tsx`. Nothing ever wrote the field, so no document carries it.
  - `notePreference` and `observeScreen` apply `cleanBeat` themselves and return `{ ok: false, reason }` on refusal, as `captureBeat` does. The routes keep their own cleaning for the spoken reply.
  - Tests: refusal cases for banned text in both mutations; delete the noteChecklist test.
- **D-18:** Use a real post in the email preview (DEBT-17, T6). In `scripts/render-emails.tsx`, the newsletter preview item uses the real post `content/blog/bots-vs-agents.md`:
  - title "Bots vs agents: what's the difference and why bots are the future";
  - URL `https://www.spectrumweb.co/blog/bots-vs-agents`;
  - a summary taken from the post itself.

  `emails-preview/` is not tracked, so nothing needs regenerating. Do not run the script just to refresh `supabase/templates/`.

### Claude's Discretion

- Plan split and wave order, kept on disjoint files. Shared files need one owner per wave; `aimee-33-PATTERNS.md` lists them all, including:
  - `convex/meetings.ts` (D-01, D-02, D-04, D-05);
  - `convex/schema.ts` (D-05, D-17);
  - `convex/draft.ts` (D-14, D-17);
  - `lib/mailers.tsx` (D-03, D-04);
  - `.env.example` (D-12, D-14);
  - `scripts/tavus-pal.mjs` (D-11, D-12, D-13);
  - `lib/tavus-drift.ts` (D-12, D-13);
  - the harness files (D-09, D-10);
  - `components/draft/OrbitPanels.tsx` (D-08, D-09).
- Ordering facts:
  - D-07 lands before D-10.
  - D-15 lands before or with D-13.
  - D-12 removes the script's env reads together with their `.env.example` lines (`lib/env-example.test.ts`).
- Exact test names and helper extraction, following the repo's vitest and convex-test conventions. Tests must prove behaviour, never source text, except the explicit script-scan guards in D-11 and D-12.
  - Those guards live under `lib/` (vitest only collects `convex/`, `lib/` and `app/`) and read the script without importing it, because importing it runs the script. Use the AST-evaluation idiom in `app/api/tavus/tools/voice-followup/route.test.ts`.
  - A small pure genui accept predicate (requested plan vs response plan) may be extracted into `lib` and unit-tested (UI-SPEC row).
</decisions>

<code_context>
## Existing Code Insights

### Files by item
- Meetings: `convex/meetings.ts` (claimSummon, finishSummon, arrange, book, the tavusEvent voice and meet branches, sweep), `convex/room.ts` (claimRoom, joinRoom, saveRoom), `convex/lib/room.ts` (ROOM_LEASE_MS), `app/api/meetings/route.ts`, `components/booking/BookingFlow.tsx`, `app/api/meetings/notify/route.ts`, `lib/mailers.tsx`, `app/api/tavus/webhook/route.ts`, `lib/recap.ts`. Current line numbers are in `aimee-33-PATTERNS.md`.
- Room and deck: `app/api/meetings/genui/route.ts` (+ route.test.ts), `components/draft/MingRoom.tsx` (genui fetch), `lib/camera-deck.ts` (+ test), `lib/ming-decks.test.ts`, `components/draft/OrbitPanels.tsx`.
- Harness: `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/` (run.mjs, checks.mjs, stubs/daily-js.ts, entry.tsx, README.md).
- PAL: `scripts/tavus-pal.mjs` (overlaysSection, conferencing identity, checkDrift, the recall tool), `lib/tavus-drift.ts` (+ test), `app/api/tavus/tools/recall-hindsight/route.ts` (+ test), `convex/lib/tavus.ts` (participantTag).
- KB and draft: `lib/ming-kb.ts` (+ test), `app/ming/kb/route.ts` (+ test), `docs/ming/README.md`, `docs/ming/07-sample-build-plans.md`, `lib/ming-plans.test.ts`, `convex/draft.ts` (+ test), `convex/schema.ts`, `convex/lib/draft.ts`, `lib/build-plan-pdf.tsx`, `scripts/render-emails.tsx`.

### Established Patterns
- Convex mutations serialise per document (OCC), so a read-check-patch inside one mutation is atomic. Leases use timestamps plus `*_LEASE_MS` constants.
- Tool routes authenticate through `authorised()` (the `x-site-key` header), read `readToolBody`, and answer with `speak({ ok, reason, say })`. Text that reaches speech or the screen passes `cleanBeat` / `BANNED`.
- Server env is read as `process.env.X?.trim() || default`, so blank `.env.example` values never shadow defaults.
- convex-test suites seed rows and call internal functions directly. Route tests mock `convexCall` and `fetch`.
- The harness exposes `window.__qa*` stub hooks and per-scenario records written to `QA_OUT`. Its generated files (`dist/`, `results/`, `shell.html`) must be deleted before lint.
</code_context>

<specifics>
## Specific Ideas

- Gates after every wave: `npx tsc --noEmit -p .`, `npm run lint` (0 errors; 4 pre-existing warnings in the untracked `convex/_generated`), `npm test`, `npm run build`. After the phase: the phase-28 harness sweep, resize, keyboard and the new `QA_CUES` proof.
- The prompt budget is the dry-run estimate (`Math.round(systemPrompt.length / 4)`). Meet is 4,989 and outbound 4,979 today; both must stay ≤ 5,000.
- `app/api/sms/inbound/route.test.ts` "rejects … future timestamps" is a pre-existing boundary flake: it signs at now + 301 against a 300 s window at whole-second resolution. It is out of scope; re-run it alone if it fails under load.
</specifics>

<deferred>
## Deferred Ideas

These go to the next milestone, "Live launch":
- Re-provisioning both PALs. This applies D-11 and D-12 live, frees `spectrumweb-ming`, and is when to delete the stale README Knowledge document.
- The Tavus KB recrawl.
- The audit's HUMAN items: F6 (voice consent string vs boolean), F12 (deck cue tool names), F14 (unfiltered transcript speech), F16 (newsletter send needs Supabase), F17 (Mobile Message webhook), H1-H4.
- A Hindsight memory writer (retain with the visitor tag).
- `intake:recentIntake` lockdown (owner deferred).
- Per-visitor Hindsight banks, if hard isolation is ever wanted.
</deferred>

---

*Phase: 33-v2-0-debt-closure*
*Context gathered: 2026-10-12*
