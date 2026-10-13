# Phase 33: v2.0 Debt Closure - Research (orchestrator scouting)

Four read-only scouts mapped every debt item against HEAD 15d6d52 (= production main 65ad200 plus planning docs) on 2026-10-12. Workflow research is disabled in config; this file records their evidence for the planner. Where a scout lists options or open questions, aimee-33-CONTEXT.md decides (D-01 to D-18) and wins.

## Meetings lifecycle (F4, F5, F2, F3)

# Phase 3.3 scouting — Meetings lifecycle (F4, F5, F2, F3)

## F4 — Double paid Tavus conversation (REAL)

### CURRENT — every path that POSTs a Tavus conversation for one meeting
1. **Book → summon**: `arrange` (convex/meetings.ts:411-424): `mode:"now"` calls `summonMeeting` inline; `mode:"scheduled"` schedules `ref.summon` at `startsAt - LEAD_MS` (60s).
2. **The sweep** (convex/meetings.ts:684-703): any `status:"scheduled"` row with `startsAt <= now+LEAD_MS` and `!tavusConversationId && !roomUrl` → schedules `ref.summon`. Also re-summons `status:"joining"` rows stalled >3min (`joiningAt` check) — **no roomClaimedAt check**.
3. **Visitor join**: `joinRoom` action (convex/room.ts:96-135) → `claimRoom` mutation → `startRoom`.
4. **Retries**: `summonMeeting` failure → `finishSummon` error path sets status back to `"scheduled"` when `attempts < MAX_JOIN_ATTEMPTS(4) && now < endsAt-2min` → schedules `ref.summon` after RETRY_MS (30s) (convex/meetings.ts:357-372, 402-406).

### The two claims disagree
- `claimSummon` (convex/meetings.ts:345-355) requires `status==="scheduled" && !tavusConversationId && now < endsAt`, plus a 30s `joiningAt` retry brake — but **never checks `roomClaimedAt`** and **never checks `roomUrl`**.
- `claimRoom` (convex/room.ts:56-91) checks `roomUrl` (rejoin), the time window (`roomAccess`), and a 90s `roomClaimedAt` lease — but **never checks `status:"joining"`** and never sets status.
- `finishSummon` (convex/meetings.ts:357-372) writes `tavusConversationId` **unconditionally** — it can overwrite an id `saveRoom` just stored.

### Concrete race
Visitor opens the card page at `startsAt-10m` (`ROOM_LEAD_MS`); the scheduled summon fires at `startsAt-1m`. Interleaving: joinRoom claims (`roomClaimedAt=now`, status still `"scheduled"`) → startRoom in flight (slow network) → sweep/summon's `claimSummon` sees `status:"scheduled"`, no id, no lease check → claims (`status:"joining"`) → startRoom → **two paid conversations**. Both `saveRoom` and `finishSummon` then patch `tavusConversationId`; last writer wins, the loser's webhook events either match the wrong row (findMeetingByConversation) or dangle on an orphaned conversation that bills until `participant_absent_timeout`/`max_call_duration`. Reverse order also works because `claimRoom` ignores `status:"joining"`.

### FIX — one shared claim field, both mutations guard it
Convex mutations are serialised (OCC per document), so a read-check-patch inside one mutation is atomic. Reuse the existing optional field **`roomClaimedAt: number`** as the single conversation-creation lease (both paths create the same artifact — a Tavus room conversation on the intro meeting). Lease = existing `ROOM_LEASE_MS` (90s, convex/lib/room.ts:6):

- **`claimSummon`**: additionally return null when `(m.roomClaimedAt ?? 0) > now - ROOM_LEASE_MS` or `m.roomUrl` is set. On claim, patch `{ roomClaimedAt: now, status: "joining", joiningAt: now, attempts: m.attempts+1 }` (keep the attempts bookkeeping).
- **`claimRoom`**: after `roomAccess`, additionally return `{ state:"pending" }` when `m.status === "joining"` **and** `(m.roomClaimedAt ?? 0) > now - ROOM_LEASE_MS`. (If status is `joining` but the lease lapsed, the summon died — the lease expiry is the recovery, same as today.)
- **`finishSummon`**: success path — skip the patch if `tavusConversationId` is already set to a *different* id (keep first-writer-wins or last-writer-wins, but never silently swap); either way clear `roomClaimedAt`. Error path — clear `roomClaimedAt` when resetting to `"scheduled"` so the retry can claim immediately.
- **`saveRoom`**: if `tavusConversationId` is already set and differs, still store the visitor's conversation (the visitor is on it) and clear `roomClaimedAt`; the summon's `finishSummon` then no-ops on the id guard.
- **Sweep**: add the same lease guard it already has implicitly — skip a `"scheduled"` row when `(m.roomClaimedAt ?? 0) > now - ROOM_LEASE_MS` (the stalled-`joining` re-summon already waits 3min > lease, fine).

Failed/slow creation: lease expiry (90s) is the recovery; the summon retry path and the sweep's stalled-joining leg (3min) both re-claim after it. No new field, **no Convex schema change** (`roomClaimedAt` already optional in schema.ts), so existing documents (undefined) are safe. User-visible effect: exactly one Ming room per meeting; the loser of the race gets `{ state:"pending" }`/`"skipped"` and the page's existing retry (joinRoom click) rejoins the saved room via `rejoin`.

## F5 — Voice recap mailed on transcript alone (REAL)

### CURRENT
`meetings:tavusEvent` voice branch (convex/meetings.ts:520-536): on `application.transcription_ready` it stores `voiceTranscript` and, if claimable (`!voiceRecapSentAt && voiceRecapClaimedAt` lease lapsed, `RECAP_LEASE_MS` 90s), sets `voiceRecapClaimedAt` and returns `recap: true`. The webhook route (app/api/tavus/webhook/route.ts:22-23) then calls `sendVoiceRecap` → `deliverRecap` → `voiceRecapEmail`, which renders labelled fallback excerpts ("Tavus's post-call analysis didn't arrive in time", lib/recap.ts:264-272) when `voiceRecap` is absent. When the later `RECAP_EVENT` (`application.recap_ready`, lib/recap.ts RECAP_EVENT) arrives, `voiceRecapSentAt` is already set → `duplicate: true` → **never mailed with the analysis**. No sweep leg exists for voice recaps (the sweep only handles the `completed` meet channel).

### How Tavus delivers transcript vs analysis
Both arrive as webhook POSTs to `/api/tavus/webhook`, parsed by `readTavusEvent` (lib/recap.ts:81-117): `application.transcription_ready` (transcript turns) typically first, then the post-call action output `application.recap_ready` (recap object) and optionally `application.perception_analysis` (screen perception, stored as `perceptionAnalysis`, meet channel only). Order is not guaranteed — the recap can arrive first.

### Comparison — the meet channel already does it right
`meetings:tavusEvent` meet branch (convex/meetings.ts:542-566): on `transcription_ready`, `send = analysed && claimable` — the send is held until `recap || recapError` exists, and `recapDueAt = now + RECAP_WAIT_MS (10min)` arms the sweep's bounded fallback (sweep, convex/meetings.ts:714-721: sends transcript-only after `recapDueAt` passes, lease + `MAX_RECAP_ATTEMPTS` bounded).

### FIX (smallest correct change)
Mirror the meet branch in the voice branch: on voice `transcription_ready`, store the transcript but **don't** return `recap:true`; arm a new optional field `voiceRecapDueAt = now + RECAP_WAIT_MS` (only if unset). On voice `RECAP_EVENT`, send as today when transcript present and claimable. Sweep: extend the `completed` loop with a voice leg — `voiceTranscript && !voiceRecapSentAt && voiceRecapDueAt <= now && lease lapsed && attempts < MAX_RECAP_ATTEMPTS` → claim + schedule `kind:"recap"`-style notify. The existing `sendVoiceRecap`/`markVoiceRecapSent`/`releaseVoiceRecap` path is reused unchanged. Schema: one optional field `voiceRecapDueAt?: number` (+ optional `voiceRecapAttempts?: number` to bound sweep retries) — additive, existing docs undefined-safe. Fallback semantics: after 10min without analysis the sweep sends the labelled transcript-only fallback (already built and tested, lib/recap.test.ts:221-227), and a late analysis never double-mails (`voiceRecapSentAt` sticky). User-visible effect: owner gets the voice follow-up recap with the real analysis; transcript-only only when Tavus is slow/failed.

### TESTS
- `convex/meetings.test.ts` (existing voice-recap block :1071-1118 asserts the current transcript-only send — **rewrite these cases**): voice transcript before recap ⇒ no `recap:true`; recap after ⇒ send; `voiceRecapDueAt` + sweep ⇒ transcript-only fallback send, bounded attempts; late recap after sent ⇒ duplicate.
- `app/api/tavus/webhook/route.test.ts:92-103` ("sends the voice recap and marks the voice channel" on `ready()` transcript) — update to the two-step flow.

## F2 — Dead roomUrl/meetUrl contract (REAL)

### CURRENT
- `meetings:book` returns `{ ok, id, status, cardToken, error }` — **never `roomUrl`** (convex/meetings.ts:469-476); `mode:"now"` summons inline but its roomUrl lands on the row, not the response.
- `Booked` type declares `roomUrl?: string` (app/api/meetings/route.ts:25); the route reads `const roomUrl = result.roomUrl` (:202) — **always undefined** — threads it into `mailMeeting` (`roomUrl`, used only for the ICS-attachment condition `!props.roomUrl` → ICS always attaches for scheduled) and into the owner issue payload (`issue: result.error && !roomUrl ? ...` :240).
- `BookingFlow` parses **`meetUrl`** (components/booking/BookingFlow.tsx:10 `Result.meetUrl`, :22 `readBookingResult` reads `meetUrl`) — a key the route never sends; :155 stores `meetUrl: json.meetUrl ?? ""` (always `""`). The field is never rendered — the join button keys on `cardUrl` (`live = result.mode==="now" && result.cardUrl`). So it's dead on both sides, harmless today but a lying contract.

### FIX (clean cutover)
1. **convex/meetings.ts `book`**: drop nothing to add — it genuinely can't return a roomUrl for scheduled mode (room is created at start-1m or on join), and for `now` mode the inline `summonMeeting` result is available: return `roomUrl: final?.roomUrl` (optional string) so a "now" booking that summoned instantly can deep-link. Simpler alternative (preferred): leave `book` as-is and delete `roomUrl` from the `Booked` type and the route.
2. **app/api/meetings/route.ts**: remove `roomUrl` from `Booked` (:25), remove `const roomUrl = result.roomUrl` (:202), pass `roomUrl: undefined`→ drop the field from both `mailMeeting` callsites' props (the ICS condition `!props.roomUrl` becomes just `mode==="scheduled"`), and fix the owner-issue condition to `result.error ? result.error : undefined` — `lastError` is only written on real summon failures or `tavus_not_configured`, and `!roomUrl` adds nothing since it's constant-true. If `book` returns roomUrl (option A), the condition should be `result.error && !result.roomUrl`.
3. **BookingFlow.tsx**: rename `meetUrl`→ gone entirely (delete from `Result` :10, `readBookingResult` :22, and the `setResult` :155 store). No rendered output changes; `room-session`/card page owns joining.
4. lib/mailers.tsx `mailMeeting`: if no caller passes `roomUrl` truthy anymore, drop the field and the `!props.roomUrl &&` half of the ICS condition.

### TESTS
- `app/api/meetings/route.test.ts`: assert the response contains `cardUrl` and no `meetUrl`/`roomUrl`; owner-issue payload carries `issue` whenever `result.error` is set.
- `components/booking` has no component test; `lib/meeting-invite-email.test.ts` and `meeting-confirmed-email.test.ts` cover the mail templates — update if `mailMeeting` props change (ICS condition).

## F3 — `confirmed` notify kind & `mailMeetingLink` unreachable (REAL)

### CURRENT
- `kind:"confirmed"` appears only in the arg/type unions (convex/meetings.ts:43, notify arg schema) and the route branch (app/api/meetings/notify/route.ts:15, 51-65). Nothing schedules it: `failSummon` schedules `"failed"`; the sweep schedules `"failed"`, `"recap"`, `"attendee-pdf"`, `"plan-sms"`; `arrange` schedules only `ref.summon`. Confirmed dead — both prior audits agree (`.planning/v2.0-MILESTONE-AUDIT.md` W-item F3; `v2.1` W2 adds that if it ever ran it would mail the raw Tavus `roomUrl`, breaking URL-01).
- The meeting-link email **is already sent at booking**: `mailMeeting` (lib/mailers.tsx:80-91) sends the visitor `MeetingInvite` (subject `meetingInviteSubject`, body links the `/meeting/<token>` card page — the room entry point) when `cardUrl` exists, else `MeetingConfirmed` ("your link follows shortly" copy). The card page's join button provisions the room on click, so a "room-ready" email can't exist before the visitor's own action.

### FIX — delete the dead path, schedule nothing
- Remove `"confirmed"` from the `notify` kind union (convex/meetings.ts:43 + the `internalAction` args union), from the route's kind guard and the `confirmed` branch (notify/route.ts:15, 51-65), and delete `mailMeetingLink` (lib/mailers.tsx:92-95). Keep the `MeetingConfirmed` template — it's live as the no-cardUrl booking fallback in `mailMeeting`. The fallback branch at the bottom of the notify route (`mailMeetingIssue`) stays as the `"failed"` handler.
- No user-visible change (the branch never executed).

### TESTS
- `app/api/meetings/notify/route.test.ts:9` mocks `mailMeetingLink` — drop it from the mock and delete any `confirmed` case; add a 400 case for `kind:"confirmed"` proving it's now rejected.

## RISKS / open questions
1. **F4 claim field reuse**: sharing `roomClaimedAt` between summon and join is the smallest change; the alternative (dedicated `convClaimedAt`) is a schema addition with zero benefit. Owner sign-off not strictly needed but note the semantic widening.
2. **F4 winner policy**: with both conversations created in a pathological interleaving (both past the lease within 90s — practically impossible since claims are serialised mutations), first-writer-wins on `tavusConversationId` means the visitor's newer room could be discarded. Recommend visitor-`saveRoom` wins (the human is already in it); the summon's room self-closes via `participant_absent_timeout: 300` (convex/lib/tavus.ts).
3. **F5 notification transport**: the voice sweep leg needs a notify kind. Reusing `"recap"` works (its handler calls `sendRecap` then `sendAttendeePdf` — wrong for voice); cleanest is a new `voice-recap` kind through the same notify route. Owner may prefer reusing the webhook retry instead of a sweep leg (today's only voice retry is Tavus's own callback retry — noted in lib/meetings.ts:132-134).
4. **F2 ICS behaviour**: removing the `!props.roomUrl` half of the ICS condition is behaviour-preserving today (roomUrl always undefined) — confirm the owner still wants ICS on every scheduled booking.
5. All four changes are additive-field or deletions; no existing meeting rows are migrated and no pricing/date/effort text is introduced (BANNED guard untouched).

## PAL script and Tavus tools (T1, F11, F15, F7)

Design scouting: PAL script & Tavus tool debt (scripts/tavus-pal.mjs @ HEAD 15d6d52)

═══ T1 — stale Overlays prompt wording ═══

CURRENT (finding is real). `overlaysSection` at scripts/tavus-pal.mjs:169-172 reads: "## Overlays\nBeside your video the visitor sees a whiteboard with the draft diagram, a floating deck and a call agenda; you may point to them once a build plan lookup has loaded a plan, never claim something is on screen before it is, and never read a URL aloud." It is interpolated into `systemPrompt` ("${outbound ? "" : overlaysSection}", line ~272 area). The room behaviour it describes is wrong: per docs/ming/27-call-visuals.md and docs/ming/09-tools-slides-and-voice.md ("Resource board, deck, and canvas"), everything floats INSIDE the video — left/right orbit columns on wide stages (columns vs tab-row chosen from measured stage width in `lib/stage-float.ts`), a tab row + one sheet on narrow stages/phones, captions and call bar in a bottom strip, and a chapter fills the stage with Ming in picture-in-picture. "Beside your video" and "floating deck" contradict the measured-stage model (phase 28 already proved "the floating deck could never float" — .planning STATE.md:116).

Token budget enforcement: there is NO tokenizer. scripts/tavus-pal.mjs:930 (dry run) and :1279 (--check) print `Math.round(systemPrompt.length / 4)` — chars/4 heuristic, "Tavus recommends staying under 5,000". The 4,989/4,979 figures come from running `node scripts/tavus-pal.mjs --dry-run [--outbound]` (meet / --outbound) with SITE_URL set; docs/ming/09 ("Overlays and prompt budget" section) records that as the live check. No vitest computes it (lib/tavus-drift.test.ts does not; the drift lib fingerprints the prompt by sha256 only). The budget is a dry-run exit convention, not an enforced test.

FIX (smallest). Replace only the body sentence of overlaysSection; keep the "## Overlays" header and the three safety clauses verbatim (they are load-bearing guardrails). Proposed replacement, accurate to docs 27/09:

"Inside your video the visitor sees a whiteboard with the draft diagram, a deck and a call agenda; you may point to them once a build plan lookup has loaded a plan, never claim something is on screen before it is, and never read a URL aloud."

Token delta: old body 248 chars ≈ 62 tokens; new 246 chars ≈ 62 tokens (chars/4) — delta 0, safely inside budget either way; measured confirmation = rerun both dry runs. Optional second sentence if owner wants PiP accuracy ("A chapter fills the video with you in picture-in-picture.") costs ~+16 tokens and does NOT fit the budget at 4,989 — recommend declining.

TESTS. None change: no test asserts the overlay text. New behavioural test is cheap: a vitest in lib/tavus-drift.test.ts or a small script test asserting `overlaysSection` is absent from the outbound prompt but present in meet (export the prompt builder or grep the file in a test like lib/ming-mock-meetings.test.ts's disk-scan idiom), plus the existing dry-run convention (both profiles ≤5,000).

RISKS. Changing the prompt changes the system_prompt fingerprint → `--check` will report system_prompt drift until the live PAL is re-provisioned (owner decision: run `node scripts/tavus-pal.mjs` against production, or accept exit 1 until then). Content rules unaffected (no price/date/effort/team-size wording).

═══ F11 — tavusinvite.com conferencing identity on the meet PAL ═══

WHAT IT IS. scripts/tavus-pal.mjs:34-42 builds `conferencing = { username, allowlist }` (username `spectrumweb-ming`, allowlist default `site.email` = owner address, from TAVUS_INVITE_ALLOWLIST); :338; applied at :891 (authored layers, `...(conferencingOff ? {} : { conferencing })`), :1224 (create), :1243-1245 (PATCH when changed), printed at :1264-1267. It is Tavus's calendar-invite conferencing layer: `<username>@tavusinvite.com` accepts calendar invites only from allowlisted senders.

WHAT IT IS USED FOR TODAY: nothing in the app. The intro call runs in the embedded room on `/meeting/<cardToken>` (MEETINGS-SETUP.md:55: "there is no Meet, Zoom or Teams fallback"); the voice profile is created with TAVUS_CONFERENCING=off and is "an API conversation, not a calendar invite" (script comment :34-35). Outbound voice (`voice:startVoice`) summons the voice PAL by API with no conferencing layer. The owner does not join via the invite address; docs/ming/26-meeting-invites.md and all dispatch paths resolve to the room URL only. MEETINGS-SETUP.md:72 notes a Tavus-plan constraint: one conferencing username per plan, production holds `spectrumweb-ming`, so removing it frees that username.

WHAT MUST BE REMOVED (clean cutover): set meet profile to `conferencingOff` semantics — i.e. default to no conferencing layer unless an explicit TAVUS_CONFERENCING=on opt-in is passed; delete lines 34-42 username/allowlist construction, :338, the conferencing branches at :891/:1182-1187 (username availability check)/:1219/:1224/:1238-1247/:1264-1267/:1283-1286, and the `conferencing` field from PalExpectation in lib/tavus-drift.ts. Do NOT keep a shim. Note the operator-side step: the live PAL p3d4964b89c3 must have layers.conferencing PATCH-removed; running the modified script (which PATCHes remove when `currentConferencing` exists, per the :1238-1241 branch) does it. Docs to update: MEETINGS-SETUP.md:55,72,101 and .planning references.

HOW `--check` TREATS IT TODAY. lib/tavus-drift.ts:147-166 (`diffPal` conferencing rows): when `expected.conferencing` is non-null it compares `layers.conferencing.username` (text row) and `allowlist` (set row); when null (TAVUS_CONFERENCING=off) it emits drift if the live PAL HAS a username or non-empty allowlist ("expects no conferencing identity" test, lib/tavus-drift.test.ts:~295). So after removal, `--check` correctly fails until the live layer is removed — that is the desired gate.

RISKS / open question for owner: (a) if Tavus treats a calendar-invite identity as required for `pipeline_mode: "full"` creates (docs suggest it is optional — voice PAL p59f24f7ac73 was created without it), removal is safe; (b) losing the username means re-claiming `spectrumweb-ming` later may hit "username taken" (script :1184-1187 stops on that) — one-way door, owner should confirm they never want Meet-style invites again.

TESTS. lib/tavus-drift.test.ts: delete the `conferencing` fixture rows/expectations, keep the "no identity" expectations as the only case (or delete the null-vs-live drift test if the expectation type drops the field). New test: script source scan asserting no `tavusinvite` string remains in scripts/tavus-pal.mjs (disk-scan idiom).

═══ F15 — `--check` comparison too shallow ═══

CURRENT (real). lib/tavus-drift.ts:176 — `set("tools", expected.toolNames, live.liveToolNames)` compares NAME SETS ONLY; nothing compares URL, method, auth header or body template, so a live tool repointed at another URL is "ok". :179-181 — `documents` compares a strict ready count (`readyDocumentCount === expected.readyDocumentCount`), so one stale tagged doc or one not-yet-recrawled new doc reads as drift (audit W14, 29-AUDIT-INTEGRATION-V2.0.md:59). Document upsert never deletes removed/renamed docs (scripts/tavus-pal.mjs:1028-1055), so counts also creep. Current test coverage (lib/tavus-drift.test.ts): "flags a missing tool and an extra tool", "reports tools unknown when the tools call failed", "flags a document count below the expected ready corpus", "reports documents unknown…". Nothing exercises URL/auth/document identity.

PROPOSED PRECISE COMPARISON.
• Tools: change PalExpectation.toolNames → `tools: { name, url, method, authHeaderName }[]` and PalLive.liveToolNames → full live tool objects (script already can `api("GET", "/v2/pals/{id}/tools")`; it just discards the bodies). Compare per tool: name, `delivery.api.url` vs the authored `${siteUrl}/api/tavus/tools/<path>`/webhook URL (compare exactly — SITE_URL is in both, but normalise trailing slash), HTTP method, and `delivery.api.auth.name === "x-site-key"` + `location === "header"` (safe fields). Do NOT compare `body_template` verbatim nor `parameters` deep-equality: Tavus normalises template placeholders and JSON-schema field order; instead compare the set of parameter NAMES in `parameters.properties` (reuses the existing `sameSet`) and that `required` matches as a set. One row per tool (`tool swc_readback`) plus a summary row, all missing-data → `unknown`.
• Documents: replace the count with name+tag set comparison. The list call (scripts/tavus-pal.mjs fetches tagged documents) returns `document_name` and `status`; PalExpectation gains `documentNames: string[]` (from the /ming/kb manifest, which the script already fetches — EXPECTED_READY_DOCUMENTS sources) and the row drifts when the ready-tagged name set ≠ expected set. Safe fields: `document_name`, `status === "ready"`, `tags` contains TAG. Not safe to compare: `document_id` (new on re-create), `updated_at`, `size`/content hash (Tavus recrawl mutates them; the script never PATCHes content hashes).
• Keep existing semantics: anything unreported → `unknown`, never drift (library's stated invariant).

TESTS. Update lib/tavus-drift.test.ts fixtures (TOOL_NAMES → objects with url/method/auth; live tools gain bodies) and replace the two tools tests with: wrong-URL drift, wrong-auth drift, extra/missing param-name drift, template-placeholder difference NOT drift, document-name-set drift (stale name, renamed doc), count-only change NOT drift when names match. Fixtures at lib/tavus-drift.test.ts:28,53 also still carry retired production ids (audit Flow 7) — opportune to genericise.

RISKS. Bigger diff payload per row (show() on URLs); `--check` makes N+1 API calls (one list already happens). Open question: does GET /v2/pals/{id}/tools return `delivery` verbatim or normalised — needs one live probe (owner runs; do not guess fields into the comparison; start by logging the payload in --check).

═══ F7 — Hindsight recall not scoped to the visitor ═══

CURRENT (real). app/api/tavus/tools/recall-hindsight/route.ts:10-37 (`recallHindsight`): POSTs `{ query, types: ["world","experience"] }` to `${HINDSIGHT_API_URL}/v1/default/banks/{bank}/memories/recall` — no visitor identity, no meeting/participant filter; bank is only `swc-customer-communication`|`swc-solutions-architect` (:7). Tool description says "what this visitor said before" (scripts/tavus-pal.mjs:844). Post-filter is only `cleanBeat` (route :48-49) + first 2 results/500 chars. CRITICAL CONTEXT: the feature is DORMANT — production Vercel has no `HINDSIGHT_API_URL/KEY` (29-CONTEXT.md:23), so recall always returns null → FAIL line. Audit W6 (29-AUDIT-INTEGRATION-V2.0.md:43) also notes it is undocumented in .env.example/mds.

HOW MEMORIES GET WRITTEN: NOWHERE in this repo. Grep for retain/`memories` finds only the recall route, its tests, and docs. The cross-call memory the prompt promises ("Memory: notes carry across calls with the same email", tavus-pal.mjs ~Memory section; docs/ming/09 Capabilities) is Tavus's native `memory` SKILL, "keyed by a hashed participant tag the visitor's address never appears in" — separate from Hindsight. So Hindsight has no writer, hence no scoping key exists to recall on today.

HINDSIGHT API SCOPING (web research, hindsight.vectorize.io): the bank is the hard isolation boundary (no cross-bank query); inside a bank, TAGS are the filter — set at retain time (`tags`/`document_tags`), filtered at recall via `tags` + `tags_match`. `tags_match="any_strict"`/`"all_strict"` EXCLUDE untagged memories — docs explicitly warn the default `any` leaks across users in a shared bank (multi-tenant warning). `metadata` is NOT filterable (anti-pattern; returned only). Compound filters via `tag_groups` (mutually exclusive with `tags` in the REST model). Types param already in use is fine.

PROPOSED SCOPING (given no retain exists): recall can scope on NOTHING today except the bank, so the smallest correct change is two-part.
1. Minimal guard now (recall side): look up the meeting from `conversation_id` (same pattern voice-followup/route.ts uses: `meetings:query` by conversation id → meeting with attendee email), derive `visitor:<sha256(email, SITE_SERVER_SECRET)[:16]>` (mirror the Tavus memory skill's hashed-tag approach; convex/lib/keys.ts HMAC idiom exists), and send `tags: [visitorTag], tags_match: "any_strict"`. If no meeting/email resolves → return FAIL (never query unscoped). This makes the tool's "this visitor" claim true the moment any writer exists, and fails closed today.
2. Retain side (new work, owner decision): memories must be written with the same tag — the natural writer is the recap pipeline (convex/meetings.ts tavusEvent recap handler) retaining the recap text per meeting with `tags: [visitorTag]` into the matching bank. Without a writer, the honest alternative the owner may prefer: DELETE the tool entirely (remove midCallTool entry :842-852, prompt line :267, route + tests, doc 09 paragraph) — dormant, unscoped, undocumented, and Tavus's native memory skill already delivers the promised behaviour. Clean-cutover rules favour deletion unless the owner wants Hindsight retained for future architecting notes.

TESTS. recall-hindsight/route.test.ts: add cases — unresolvable conversation → FAIL without fetch; fetch body asserted to contain `tags:[…]` and `tags_match:"any_strict"`; tag derived deterministically from the same email (snapshot or fixed fixture secret). If deletion chosen: delete route.test.ts and the auth.test.ts row, and pin tool-count 13→12 in lib/tavus-drift.test.ts TOOL_NAMES, docs/ming/09 + README "thirteen fixed tools" wording, and the dry-run tool count.

RISKS. Scoping depends on conversation_id → meeting resolution (intro vs voice events match differently per MEETINGS-SETUP.md:270) — the voice profile uses the same tool text; verify `voiceConversationId` lookup path before shipping. Email is PII: never send the raw address as a tag (hash with a server-side key, never log it). Bank names `swc-customer-communication` are shared across all visitors by design — the tag is the only isolation; if the owner ever wants hard isolation, per-visitor banks are the Hindsight-recommended pattern (bigger change).

## Room, genui, deck and harness (F1, F13, T3, T4, T5)

Scouting complete. Findings per debt item, all verified against HEAD 15d6d52.

=== F1: genui scene cache keyed by token only — REAL ===
CURRENT: app/api/meetings/genui/route.ts keys everything by token: `genuiLastCall.get(token)` (route.ts:99), `genuiInFlight.has(token)` (:100), `genuiScenes.set(token, …)` (:122), throttled replay `genuiScenes.get(token)` (:127). The throttle is 5 s per token (GENUI_MIN_INTERVAL_MS = 5000, route.ts:16-23). The request body carries `planId` and `chapterSlug` and builds the scene from them (:62-69), but a throttled request ignores them and replays the cached scene for the old plan/chapter. Client: MingRoom.tsx:1025-1040 fetches with `{ token, planId: activePlanId, chapterSlug, lines }` and accepts any response whose `slides` is a non-empty array, storing it under the new `stamp` (`remote.stamp === sceneStamp`, MingRoom.tsx:645, 1035). sceneStamp includes plan/shape/chapter (MingRoom.tsx:665), but nothing ties the fetched scene's plan to the stamp. So a plan switch <5 s after the last model call returns the OLD plan's model scene, which the client renders under the NEW plan's stamp. Real.

FIX (smallest): key throttle+cache by scene identity, not token.
- In route.ts, derive `const cacheKey = `${token}|${plan?.id ?? "-"}|${knownChapter(body?.chapterSlug) ?? "-"}"` right after `plan`/chapter are resolved (after route.ts:69), and use `cacheKey` everywhere `token` is used for genuiLastCall/genuiInFlight/genuiScenes (genuiRememberToken, :99, :107, :111, :118, :127). Same call sites, no new structures. The eviction cap (GENUI_SCENE_CACHE_MAX) and TTL semantics stay unchanged. Note `knownChapter` is already imported (:4) and normalizes the chapter exactly as the scene build does, so equivalent requests share a key.
- Belt-and-braces on the client: in MingRoom.tsx fetch `.then`, capture the stamp at send time (already done: `stamp`, :1027) and additionally reject the response when `next.planId` is a string that doesn't equal `activePlanId` (response `planId` is nullable for a catalogue scene; only mismatch a non-null planId against the requested plan). One-line guard inside the existing `if (!controller.joined(call) || abort …)` condition at :1033-1034.
- Cost: a fast plan/chapter switch now costs one extra model call per new key instead of silently replaying the wrong deck — that is the intended behaviour, and the 5 s gate still caps cost per key.

TESTS: app/api/meetings/genui/route.test.ts already has the exact harness (mocked convexCall/refineCallScene, clearGenuiSceneCache, modelSceneFor). Change: "replays the cached model scene while throttled instead of calling again" — same request twice still replays (same key). New tests:
1. "a plan switch within the throttle window calls the model for the new plan": POST {token, planId:"video-intake"} → refine returns modelSceneFor("video-intake"); immediately POST {token, planId:"rag-assistant"} → expect refine called twice and body.planId === "rag-assistant" (today it replays video-intake).
2. "a chapter switch within the throttle window does not replay the other chapter's scene": same shape with chapterSlug "how-we-build" vs "video-intake".
3. Client guard: MingRoom has no component test today (only lib/route tests), so the client mismatch rejection is covered by the harness (T5 scenario below) or left as a server-side-guaranteed invariant; recommend asserting the server guarantee in tests 1–2 and noting the client guard is defence in depth.

RISKS: per-key throttle means a visitor flipping plans rapidly can trigger up to one model call per (plan, chapter) pair per 5 s instead of one per token — bounded by the 5 allowlisted plans × 6 chapters but practically 2–3. Open question for owner: accept that, or keep a global per-token floor (e.g. min(lastCall[cacheKey], lastCall[any-key-for-token])) — the simple per-key version is recommended.

=== F13: page clamp allows page 30 on 1-page plan decks — REAL ===
CURRENT: lib/camera-deck.ts:16 `const MAX_PAGE = 30;` and pageNumber() clamps to `Math.min(page, MAX_PAGE)` (:42-44). Actual PDF /Count values (verified by reading docs/ming/presentations/*.pdf page-tree objects):
- how-we-build.pdf: `/Count 6` (object 14, line 117)
- consented-voice.pdf, convex-and-supabase.pdf, member-dashboard.pdf, rag-assistant.pdf, video-intake.pdf: all `/Count 1`.
So a cue `canvas_show_page {slug:"video-intake", page: 7}` produces `{slug:"video-intake", page:7}`; the iframe loads `video-intake.pdf#page=7` (MingRoom.tsx:1393, 1403 — browsers clamp/ignore the fragment, showing page 1) and the frame title reads "Chapter deck: Video intake, page 7" (:1394, :1404) for a page that does not exist. Real but cosmetic (the deck itself renders page 1).

FIX (constant, not build-time derivation): the decks are hand-built static files (lib/ming-decks.test.ts:11 comment: "hand-built single-page PDF 1.4 files"); a build-time PDF parser is new machinery for six static files. Add a page count next to CAMERA_CHAPTERS in lib/camera-deck.ts:
```ts
export const CAMERA_CHAPTERS: readonly { slug: string; title: string; pages: number }[] = [
  { slug: "how-we-build", title: "How we build", pages: 6 },
  ...Object.values(BUILD_PLANS).map((plan) => ({ slug: plan.id, title: plan.title, pages: 1 })),
];
```
Then: `const pageCounts = new Map(CAMERA_CHAPTERS.map(c => [c.slug, c.pages] as const));` and pageNumber becomes `pageNumber(value, slug: string | null)`: floor/NaN→1, `<1→1`, then `Math.min(page, slug ? pageCounts.get(slug) ?? MAX_PAGE : MAX_PAGE)`. applyDeckCue (:66-80) is the only pageNumber caller — it always has the resolved `named`/`fallback` slug; for the no-slug-in-args path, clamp against the fallback slug, and for the `named` path clamp against `named` (resolve `named` before computing page — currently page is computed first at :67; swap the two lines). User-visible effect: the title suffix "page N" only ever names a page that exists, and `#page=` never exceeds the document. ming-decks.test.ts already parses every deck — add one line there asserting each slug's `/Count` equals `CAMERA_CHAPTERS` pages (the existing deckText machinery reads the raw PDF, so `/Count` extraction fits its pattern; if that test dir layout is awkward, put the assertion in lib/ming-decks.test.ts where DIR is already resolved).

TESTS: lib/camera-deck.test.ts — update the clamp test "clamps a missing, zero or huge page instead of inventing one": `page: 400` with slug "consented-voice" now expects page 1 (deck has 1 page), and add `applyDeckCue("canvas_show_page", { slug: "how-we-build", page: 400 })?.page === 6` and `page: 7 → 6`. New: "a page above the deck's page count clamps to the last page". No Convex schema change.

RISKS: if a deck PDF is ever re-exported with more pages, the constant must be bumped — the ming-decks.test.ts cross-check makes that impossible to miss. MAX_PAGE 30 stays as the unknown-slug fallback.

=== T3: OrbitPanels wrapper is dead — REAL, small ===
CURRENT: only the wrapper `OrbitPanels` (components/draft/OrbitPanels.tsx:343-350) is unreferenced. Verified by grep across components/app/lib: imports of the module are exactly `{ PanelShell }` (CallAgenda.tsx:11, CallVisuals.tsx:16, CallWhiteboard.tsx:18) and `{ BrandPanel, PanelShell, PlanPanel }` (MingRoom.tsx:16). Nothing imports `OrbitPanels` or `OrbitPanelsProps` directly.

DELETABLE — exactly:
1. `export function OrbitPanels(...)` (lines 343-350).
2. NOT `OrbitPanelsProps`: it survives, because `PlanPanel` (line 265) types its props as `Omit<OrbitPanelsProps, "chapterSlug"> & …`. Renaming/inlining it is churn, not cleanup.
3. No helpers are used only by the wrapper: it composes BrandPanel and PlanPanel, both used by MingRoom; PanelShell, badge/heading/body/meta/strong styles and useNarrow are all shared. Nothing else to delete.

FIX: delete lines 343-350 only. No import updates anywhere. No test references OrbitPanels.

RISKS: none beyond the harness bundle (esbuild aliases OrbitPanels via Logo import — tree-shaking already drops the unused export; bundle size shrinks slightly).

=== T4: stale ChapterStage comments — REAL, three sites ===
`ChapterStage` no longer exists (chapter frame is rendered inline in MingRoom.tsx:1371-1409; the stage frame appears in two variants "regular"/"compact" via layout.present). Corrections:
1. components/draft/OrbitPanels.tsx:22 — comment says panels are "Pure functions of the same two feeds as ChapterStage (no AI SDK)". Replace "ChapterStage" with "the room stage": e.g. "Pure functions of the same two feeds as the room stage in MingRoom (no AI SDK): `chapterSlug` carries the room events…". Rest of the comment stays accurate.
2. qa-harness/README.md:64 — "and the real chapter PDFs for the ChapterStage iframe." Replace with "and the real chapter PDFs for the chapter frame iframe (`MingRoom`'s `data-zone="frame"`)".
3. qa-harness/run.mjs:42 — "// Chapter iframe: serve the real chapter PDFs from docs/ming/presentations so ChapterStage renders the actual deck, not a placeholder." Replace "ChapterStage renders" with "the chapter frame in MingRoom renders" (the first sentence of the comment is already correct; only the component name is stale).

No other ChapterStage references found (grep across repo, excluding .planning history docs which are archival and out of scope).

=== T5: harness never fires tool cues or Daily errors — REAL ===
CURRENT PATHS: MingRoom consumes tool cues only via `call.on("app-message", appMessage)` → `parseRoomMessage(event?.data)` → `conversation.tool_call` (MingRoom.tsx:930-941; lib/room-events.ts:66-69 builds `{ kind:"tool_call", name, arguments }` from `{ event_type: "conversation.tool_call", properties: { name, arguments } }`, arguments as JSON string or object). Daily errors via `call.on("camera-error", cameraFailed)` (payload `event.errorMsg.audioOk`/`errorMsg.videoOk`, MingRoom.tsx:957-960) and `call.on("nonfatal-error", mediaFailed)` (payload `event.type` starting "audio"/"video", or "input-settings-error", MingRoom.tsx:961-970). The harness stub (stubs/daily-js.ts) already emits `joined-meeting`/`participant-joined`/`track-started`/`app-message` from `join()` and exposes `window.__qaStopSharing` / `window.__qaSpeak` wired over a `liveCalls` set (stubs/daily-js.ts:301-315) — this is the exact pattern to extend.

PROPOSED STUB HOOKS (product code untouched, same pattern as __qaSpeak):
In stubs/daily-js.ts add two FakeCall methods and window hooks next to the existing ones:
```ts
// FakeCall methods
cue(name: string, args: Record<string, unknown> | null): void {
  this.emit("app-message", { data: {
    conversation_id: "qa-conv-1", message_type: "conversation",
    event_type: "conversation.tool_call",
    properties: { name, arguments: JSON.stringify(args ?? {}) },
  }});
}
dailyError(kind: string): void {
  if (kind === "camera-error") this.emit("camera-error", { errorMsg: { audioOk: false, videoOk: false } });
  else if (kind === "nonfatal-audio") this.emit("nonfatal-error", { type: "audio-unknown-error" });
  else if (kind === "nonfatal-video") this.emit("nonfatal-error", { type: "video-unknown-error" });
}
// window hooks (after the existing __qaSpeak block)
window.__qaCue = (name: string, args?: Record<string, unknown>) => {
  for (const call of liveCalls) call.cue(name, args ?? null);
};
window.__qaDailyError = (kind: string) => {
  for (const call of liveCalls) call.dailyError(kind);
};
```
Add both to the `declare global` Window block (stubs/daily-js.ts:12-18). Payload shapes match production exactly: the tool_call data is the same shape lib/room-events.test.ts fixtures use and utterancePayload already mirrors; camera-error carries `errorMsg.audioOk/videoOk` read at MingRoom.tsx:958-959; nonfatal-error carries `event.type` read at :962-968.

PROPOSED HARNESS SCENARIOS (run.mjs, as a `QA_CUES=1` proof alongside QA_RESIZE/QA_KEYBOARD, writing cue.json + cue-*.png):
1. "cue-frame-open" @1440x900 and @390x844: join live-plan (transcript on), wait connected, `page.evaluate(() => window.__qaCue("canvas_show_page", { slug: "video-intake", page: 1 }))`, wait for `iframe[title^="Chapter deck:"]`; assert frame present, `data-zone="pip"` video has a live camera track, iframe src is `/ming/presentations/video-intake.pdf#page=1`, and the chapter title reads via the frame header. This exercises the production tool_call path — the same event the real Tavus room sends — rather than the manual chip click.
2. "cue-frame-stop": from state 1, `__qaCue("canvas_stop")`; wait for the iframe to be gone; assert `[data-zone="frame"]` absent and Ming's face is back on the main video.
3. "cue-page-clamp": `__qaCue("canvas_show_page", { slug: "video-intake", page: 7 })`; assert the frame title does NOT contain "page 7" (after F13 it will read the plain title or clamp) — this cell pairs F13 with T5 in one assertion.
4. "camera-error-alert": join live-plan, `__qaDailyError("camera-error")`; wait for `[data-zone="alert"]`; assert the plate is present and (reusing checks.mjs alert geometry) ≤96px cap; screenshot `cue-camera-error-<vp>.png`. Optionally a second cell with `nonfatal-video` for the mediaFailed branch.

TESTS: no vitest changes needed (harness is .planning-only); the stub additions compile via the harness esbuild build (build.mjs), and README.md's "Run" section gains a `QA_CUES=1` entry plus the honest-limits note that tool cues and error events are synthesized with real payload shapes.

RISKS / open questions: (a) `canvas_stop` clearing the stage through a cue removes a chapter a human opened — that is production behaviour (applyDeckCue returns null on canvas_stop regardless of origin, camera-deck.ts:66), so the harness asserting it is correct, but the cell must run before any chip-click assertions on the same page. (b) camera-error with `audioOk:false` also calls controller.mediaFailure — pick `videoOk:false, audioOk:true` if you want the alert plate only without touching audio state; my snippet above fails both like the existing alert cells do — decide one. (c) BANNED-content rule unaffected: cues and error payloads carry no free text that reaches the screen; only the slug/page numbers flow into the frame title, all from allowlisted constants.

## Knowledge base, draft card and email fixture (F9, F10, F8, T6)

Scouting complete for F8/F9/F10/T6. All four findings are REAL; evidence and locked proposals below.

═══ F9 — README served/ingested as KB document (REAL) ══
CURRENT: lib/ming-kb.ts listDocuments (:24-40) filters only on `.md` + validSlug, so `docs/ming/README.md` is listed, served at /ming/kb/README.md (app/ming/kb/[slug]/route.ts) and included in the JSON manifest (app/ming/kb/route.ts). scripts/tavus-pal.mjs fetchManifest (:696-703) pulls that manifest and upsertDocuments (:1028-1052) crawls every entry into Tavus Knowledge tagged swc-ming — so operator instructions (README says "Re-run node scripts/tavus-pal.mjs…", "## After editing") are ingested as retrievable RAG chunks for Ming. docs/ming/README.md:58 ("Where these documents are served") and :42 confirm the served path. Also note: excluding README from listDocuments makes /ming/kb/README.md 404 (readDocument routes through listDocuments) — that is the desired effect, and the KB_HEADERS/noindex already keep it out of search.

FIX (smallest): in lib/ming-kb.ts listDocuments add `.filter(name => name.toLowerCase() !== "readme.md")` before the `.filter(name.endsWith(".md"))` (one line). Nothing else changes: fetchManifest/upsertDocuments inherit the exclusion via the manifest; no tavus-pal.mjs edit needed. Existing Tavus document `README` (already upserted) must be deleted once from the swc-ming tag during the next provisioning run (upsertDocuments only recrawls/creates; it never deletes) — one-off operator step, no code.

TESTS to update (all that pin README/counts):
- lib/ming-kb.test.ts:28-29 — `docs.map(slug)).toEqual([…, "README"])` and titles array; drop README, expect only the two numbered docs.
- lib/ming-kb.test.ts:40-41 — `readDocument("README", dir)` returns content; change to expect null. Also add "README" to the it.each reject list is unnecessary (readDocument path covers it); optionally assert listDocuments skips README explicitly.
- app/ming/kb/route.test.ts — fixture writes README.md (:18) and manifest expectation includes `{ slug: "README", … }` (:56-58); remove from both and add a 404 case for `README.md`.
- lib/ming-venue.test.ts:33 — `DOCS.length >= 33` reads readdirSync directly (NOT listDocuments), so it is unaffected; the fixture count check stays valid.
DOCS with "N documents": docs/ming/README.md:35 heading `## Documents (33)` and :42 "Thirty-three documents in all (00-31 plus this README)" → change to `## Documents (32)` / "Thirty-two documents in all (00-31)." .planning references to 33 are historical records — do not edit.

RISKS: none functional. Open question for owner: also add the one-line exclusion to a new negative test `expect((await listDocuments(dir)).map(d=>d.slug)).not.toContain("README")` — recommended, cheap.

═══ F10 — video-intake plan self-contradiction (REAL) ══
CURRENT: docs/ming/07-sample-build-plans.md:35 "Constraints: one calendar, one agent, one recap inbox." vs :39 "First slice: one form, one room, one agent, one recap inbox." and :37 draft line "…one form, one room, one agent and one recap inbox." The catalogue source of truth lib/ming-plans.ts BUILD_PLANS["video-intake"] (:17-45) says firstSlice "The first slice is one form, one room, one agent and one recap inbox." and shape a is the Tavus embedded room — room-only venue (docs/ming/22 room-only guide; lib/ming-venue.test.ts guards it). "One calendar" is a stale Google-Calendar-as-venue leftover.

FIX: docs/ming/07-sample-build-plans.md:35 → `Constraints: one booking form, one room, one agent, one recap inbox. Public booking needs a rate limit. The agent must not invent commitments.` (mirrors the catalogue's four one-of units). "Open questions: which calendar is already in use…" (:41) stays — a customer's own calendar is a legitimate integration, as ming-venue.test.ts:18-19 documents.

GUARD: lib/ming-venue.test.ts is the WRONG place — its FORBIDDEN table targets Google Meet/Calendar as the intro-call venue, and it explicitly allows "one calendar" in the customer's own product (comment :18-19); tightening it to ban bare "calendar" would break docs/ming/13 and the negation allowlist design. Correct guard: a new consistency test (lib/ming-plans.test.ts or a small lib/ming-plans-docs.test.ts) that reads docs/ming/07-sample-build-plans.md, extracts the video-intake "First slice:" line, and asserts it equals BUILD_PLANS["video-intake"].firstSlice with the leading "The first slice is " stripped and punctuation normalised — i.e. pin doc-to-catalogue equality the same way lib/discovery-checklist.test.ts pins docs/ming/28 order. Follow the ming-venue.test.ts readdirSync fixture pattern.

TESTS: no existing test pins line 35 (ming-venue FORBIDDEN patterns don't match it — that's why it survived). New test as above; docs-only change, no convex impact.

═══ F8 — noteChecklist dead + uncleaned notePreference/observeScreen (REAL) ══
CURRENT: convex/draft.ts:221-232 exports noteChecklist; the ONLY references repo-wide are the test (convex/draft.test.ts:323-336 "stores the checklist snapshot…") and historical .planning docs. Nothing — no route, no PAL tool, no app code — calls `draft:noteChecklist`, and `checklistProgress` is never written by any mutation (grep confirms). Schema field: convex/schema.ts:94 `checklistProgress: v.optional(v.string())` — safe to remove because nothing ever wrote it: every write path is audited (captureBeat writes only isBeat allowlist keys; notePreference/observeScreen/confirmCard/noteChecklist write their named keys; setPlan/chooseShape merge). No existing document can carry checklistProgress, so dropping the optional schema field needs no data migration (Convex optional-field removal; existing docs simply lack it). The run-time room/PDF progress comes from checklistProgress() in lib/discovery-checklist.ts over stored beats — the stored string is genuinely unused (confirmed in .planning/27-CONTEXT:24, 27 deferred list: "A stored checklistProgress writer… the stored string stays unused").

Unsanitised writes are real: convex/draft.ts notePreference (:168-179) and observeScreen (:181-188) patch args.channel/args.windows/args.text verbatim; only the HTTP routes clean (app/api/tavus/tools/followup-preference/route.ts:17 cleanBeat(windows,160); screen-observed/route.ts:17 cleanBeat(summary)).

FIX (all in convex/draft.ts + convex/schema.ts):
1. Delete noteChecklist mutation, remove `"checklistProgress"` from PUBLIC_KEYS, remove `checklistProgress: v.optional(v.string())` from schema. No shim.
2. Defence in depth: in notePreference apply `const cleaned = cleanBeat(args.windows)` (reject {ok:false, reason} like captureBeat; note `channel` is validated against the enum in the route, but also constrain it — the mutation can accept channel as-is or add the same 3-value check; recommend storing windows: cleaned.text only, since channel is enum-gated upstream). In observeScreen apply `cleanBeat(args.text)` and store cleaned.text. Return shape `{ok:false, reason}` mirrors confirmCard. Routes KEEP their own cleaning — the route must return `say: SAY.blocked/SAY.empty` UX, which only it can do; mutation-side cleaning is a second gate against future callers (exactly the pattern captureBeat already uses).
3. Dead keys already stored in a hypothetical doc: none can exist (nothing wrote it).

TESTS:
- convex/draft.test.ts: delete the noteChecklist function reference (:70-73) and the "stores the checklist snapshot…" test (:323-336). Update the two preference/observation tests (:301-322) to add refusal cases: notePreference with "$50 per week" → {ok:false, reason:"blocked"} and publicCard unchanged; observeScreen with "2026-11-01" → blocked. Add a test asserting `noteChecklist` is absent is unnecessary (compile-time), but keep the existing plan-switch/preservation tests untouched — they don't reference checklistProgress.
- app/api/tavus/tools/followup-preference/route.test.ts and screen-observed/route.test.ts: unchanged (routes keep cleaning; their mocks call draft:notePreference/observeScreen with already-clean text and mock the mutation, so they still pass).
- grep clean-up: no product file other than those listed references noteChecklist/checklistProgress (only .planning history).

RISKS: readbackSay/buildPlanPdfLines in convex/lib/draft.ts may reference checklistProgress — implementer MUST grep `checklistProgress` inside convex/lib/draft.ts and drop any readback/PDF line for it (per 22-01-SUMMARY it appends the stored line verbatim). Removing that line changes PDF output only in the impossible case (field never stored), so no visible effect. Open question: none — owner already decided in 27-CONTEXT this stays unused.

═══ T6 — invented newsletter fixture "The boring parts of production AI" (REAL) ══
CURRENT: scripts/render-emails.tsx:147-152 — NewsletterIssue item `{ title: "The boring parts of production AI", summary: "Evals, fallbacks and observability…", url: "https://www.spectrumweb.co/blog" }` is invented content and carries the brand-adjacent "AI" label. render-emails confirms it only WRITES files: main() (:404-440) writes emails-preview/*.html, supabase/templates/*.html (Supabase auth email templates), supabase-*.html previews and emails-preview/index.html — no fetch of a send API, no Resend import, no network; confirmed safe.

FIX: replace the item with the real post content/blog/bots-vs-agents.md (frontmatter title, :2):
```
{
  title: "Bots vs agents: what's the difference and why bots are the future",
  summary: "An agent is a model in a loop inside your session. A bot is an agent with its own computer, memory, schedule and identity. Why we think bots win.",
  url: "https://www.spectrumweb.co/blog/bots-vs-agents",
}
```
Slug = filename (lib/blog loads content/blog/<slug>.md; sitemap.ts:51 builds /blog/${p.slug}; cross-links in cowork-applications.md:46 use /blog/bots-vs-agents, so the URL is exact). This also removes the newsletter pointing at the bare /blog index for that item. Note the fixture ALSO has two other invented items ("Agents that ship, and the ones that don't" intro/subject and "Web3 without the hype") — the assignment scopes only the "production AI" item; flag the other two to the owner as candidates for the same treatment (real alternates: cowork-applications.md "What are Cowork apps? AI coworkers that use your computer" — contains "AI" as industry descriptor, allowed per aimee-30 keep-list — and what-is-a-dapp.md "What is a dApp (decentralised application) and why it's beneficial", which is actually the perfect swap for "Web3 without the hype").

TESTS: no test pins render-emails fixtures (script runs standalone; no render-emails.test.ts exists). No test changes; optionally run `npx tsx scripts/render-emails.tsx` and confirm emails-preview/NewsletterIssue.html contains the real title and URL. User-visible effect: none in production — previews are repo-local artefacts (emails-preview/), the Supabase templates written by the script are auth emails unaffected by this fixture.

TESTS summary for the phase (runs): `npx vitest run lib/ming-kb.test.ts app/ming/kb/route.test.ts convex/draft.test.ts lib/ming-venue.test.ts` + new doc-consistency test; `node scripts/tavus-pal.mjs --dry-run` still exits 0 (manifest consumption unchanged).
