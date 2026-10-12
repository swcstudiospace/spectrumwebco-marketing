# Phase 33: v2.0 Debt Closure - Pattern Map

**Mapped:** 2026-10-12 (branch `gsd/v2.0-closeout`, HEAD 20fc456)
**Files analyzed:** 63 new or modified files across D-01..D-18
**Analogs found:** 63 / 63. Every file has an in-repo analog, and most analogs are in the same file or the file next to it.
**Tracked-source gate:** every analog path below is tracked by git. The harness under `.planning/phases/28-.../qa-harness/` is tracked source (checked with `git ls-files`), so it is not a mirror.

Read this first:
- CONTEXT decisions D-01..D-18 are locked. The excerpts below show *how* to write each change in the repo's existing idiom. They never reopen a decision.
- Line numbers are from HEAD 20fc456. CONTEXT `<code_context>` cites an older HEAD, and several of its ranges have shifted, for example `claimSummon` at `:351`, not `:345`. Use the numbers here.
- Vitest only collects `convex/**/*.test.ts` (edge-runtime project) and `lib/**/*.test.ts` plus `app/**/*.test.ts` (node project); see `vitest.config.mts:6-24`. **A test placed under `scripts/` never runs.** The D-11 and D-12 script-scan tests must live in `lib/`.
- Convex files import only `./` relative paths, never `@/` or `node:*` (`convex/meetings.ts:1-10`). `ROOM_LEASE_MS` reaches `convex/meetings.ts` as `import { ROOM_LEASE_MS } from "./lib/room"`.
- `scripts/tavus-pal.mjs` has side effects at import time: top-level `await` (`:5-13`), `process.argv` (`:23`), the `--connector-add` exit (`:107-115`), `if (check) await checkDrift()` (`:1394-1399`) and `main()` (`:1401-1404`). No test may `import` it. Read it as text, or evaluate one extracted node with the TypeScript AST idiom (Shared Pattern S6).

---

## Shared-file conflicts (one owner per wave)

Each file below is touched by two or more decisions. Give each one a single plan owner per wave, or order the waves so the second decision lands after the first.

| # | File | Decisions | Notes |
|---|------|-----------|-------|
| 1 | `convex/meetings.ts` | D-01, D-02, **D-04**, D-05 | CONTEXT names D-01/02/05. D-04 also edits this file: the `notify` kind union in `ref.notify` (`:43`) and in `notify` args (`:480`). D-05 adds `"voice-recap"` to the same two unions. |
| 2 | `convex/meetings.test.ts` | D-01, D-02, D-05 | D-01/02 rewrite the browser-room block (`:1237-1366`). D-05 rewrites the voice-recap cases (`:1163-1235`). Both need a per-call conversation id from `installFetch` (`:101-119`). |
| 3 | `convex/room.ts` | D-01, D-02 | `claimRoom` (`:62-93`), `saveRoom` (`:103-115`). |
| 4 | `convex/schema.ts` | **D-05, D-17** | Not in CONTEXT's list. D-05 adds `voiceRecapDueAt` and `voiceRecapAttempts` (beside `:119-122`). D-17 removes `draft.checklistProgress` (`:94`). |
| 5 | `convex/draft.ts` | **D-14, D-17** | Not in CONTEXT's list. D-17 deletes `noteChecklist` (`:213-224`) and edits `PUBLIC_KEYS` (`:47-63`), `notePreference` (`:178-187`) and `observeScreen` (`:189-198`). D-14 adds a visitor-tag lookup next to `meetingForVoice` (`:226-233`), unless D-14 resolves the meeting another way. |
| 6 | `convex/draft.test.ts` | **D-14, D-17** | Same split as row 5. |
| 7 | `app/api/meetings/notify/route.ts` | **D-04, D-05** | Not in CONTEXT's list. D-04 removes the `confirmed` guard term and branch (`:13-22`, `:51-66`). D-05 adds the `voice-recap` kind. |
| 8 | `app/api/meetings/notify/route.test.ts` | **D-04, D-05** | The `vi.mock` factories at `:3-9` change for both decisions. |
| 9 | `lib/mailers.tsx` | **D-03, D-04** | D-03 edits `mailMeeting` (`:72-90`). D-04 deletes `mailMeetingLink` (`:92-95`). |
| 10 | `MEETINGS-SETUP.md` | **D-05, D-12** | D-05 rewrites the voice-recap paragraph (`:272`). D-12 rewrites the conferencing lines (`:55, :69, :72, :85, :93-94, :101-102, :182, :268`). |
| 11 | `.env.example` | **D-12, D-14** | D-12 deletes `TAVUS_CONFERENCING`, `TAVUS_CONFERENCING_USERNAME` and `TAVUS_INVITE_ALLOWLIST` (`:44-46`). D-14 rewords the Hindsight comment (`:65-67`); the names are already listed blank. |
| 12 | `scripts/tavus-pal.mjs` | D-11, D-12, **D-13** | CONTEXT names D-11/12. D-13 also edits `checkDrift` (`:1292-1392`): live tool bodies, the document name set and the expected tool objects. |
| 13 | `lib/tavus-drift.ts` | D-12, D-13 | `PalExpectation` (`:6-32`), `PalLive` (`:34-51`), `diffPal` (`:134-185`). |
| 14 | `lib/tavus-drift.test.ts` | D-12, D-13 | Fixtures at `:5-94`; conferencing test at `:295-308`; tools and documents tests at `:202-219` and `:257-267`. |
| 15 | `docs/ming/09-tools-slides-and-voice.md` | **D-11, D-14** | `:13` holds the Overlays and budget figures (rerun the dry runs after D-11). `:9` holds the Hindsight sentence (D-14 scoping). |
| 16 | `components/draft/OrbitPanels.tsx` | **D-08, D-09** | D-08 deletes `:343-350`. D-09 rewords the comment at `:21-22`. |
| 17 | `qa-harness/run.mjs` | D-09, D-10 | D-09 edits the comment at `:41-42`. D-10 adds the `QA_CUES` proof. |
| 18 | `qa-harness/README.md` | D-09, D-10 | D-09 edits `:64`. D-10 edits the Run block (`:130-186`), Evidence (`:266`) and Honest limits (`:268-275`). |
| 19 | New script-scan test in `lib/` (D-11 + D-12) | D-11, D-12 | Use one file for both assertions, for example `lib/tavus-pal-script.test.ts`, with one owner. If the decisions land in separate waves, use two files. |

Ordering dependencies (different files, but they must land in order):
- **D-07 before D-10.** The harness cell `cue-page-clamp` asserts the clamp from D-07 in `lib/camera-deck.ts`.
- **D-15 before or with D-13.** The D-13 expected document names should come from `listDocuments()` (README excluded) plus `CHAPTERS`. Without D-15, README stays in the expected set.
- **D-12 together with `.env.example` and the `lib/env-example.test.ts` guard.** `lib/env-example.test.ts:66-85` fails when the script reads an `env("X")` name that `.env.example` does not list. The reverse is not checked, so removing the script reads first is safe; removing the `.env.example` lines first breaks the guard.
- **D-17 also breaks a file CONTEXT does not list.** `lib/build-plan-pdf.tsx:94` reads `draft.checklistProgress` through `BuildPlanPdfInput["draft"]`, which is the `DraftCard` from `convex/lib/draft.ts`. `tsc` fails unless that line goes in the same plan.
- **D-01 invalidates an existing test.** `convex/meetings.test.ts:1303-1329`, "frees the claim when Tavus fails and lets the summon open the room meanwhile", asserts that `summon` returns `"joined"` while the page holds a live `roomClaimedAt` (`:1321-1323`). Under D-01 that call must return `"skipped"` with `tavusCalls()` unchanged. Rewrite the test in the D-01 plan.

---

## File Classification

| New/Modified File | Decision | Role | Data Flow | Closest Analog | Match |
|---|---|---|---|---|---|
| `convex/meetings.ts` (`claimSummon`, `finishSummon`, `sweep`) | D-01, D-02 | service (Convex mutation) | event-driven lease | `convex/room.ts:62-75` claimRoom lease; `convex/meetings.ts:621-645` claimBuildPlanPdf | exact |
| `convex/room.ts` (`claimRoom`, `saveRoom`) | D-01, D-02 | service (Convex mutation) | event-driven lease | same file `:74-75`, `:103-115`; `convex/voice.ts:24, :53-55, :78, :91` | exact |
| `convex/meetings.ts` (`notify` unions, `ref.notify`) | D-04, D-05 | service (internal action) | request-response | same file `:43`, `:479-497` | exact |
| `convex/meetings.ts` (`tavusEvent` voice branch, sweep voice leg) | D-05 | service | event-driven + batch | meet branch `:544-569`; sweep recap leg `:711-719` | exact |
| `convex/schema.ts` | D-05, D-17 | model | CRUD | same file `:104-106` (recapDueAt/recapClaimedAt/recapAttempts) | exact |
| `convex/meetings.test.ts` | D-01, D-02, D-05 | test (convex-test) | race / batch | same file `:325-349`, `:446-472`, `:1303-1329` | exact |
| `app/api/meetings/route.ts` | D-03 | route | request-response | same file `:202-262` | exact |
| `app/api/meetings/route.test.ts` | D-03 | test | request-response | same file `:44-58`, `:79-92` | exact |
| `components/booking/BookingFlow.tsx` | D-03 | component | request-response | same file `:10`, `:16-27`, `:153-161` | exact |
| `lib/mailers.tsx` | D-03, D-04 | service (mailer) | request-response | same file `:72-95` | exact |
| `lib/meeting-confirmed-email.test.ts` | D-03 | test | transform | same file `:46-75` | exact |
| `app/api/meetings/notify/route.ts` | D-04, D-05 | route | request-response (kind dispatch) | same file `:10-48` | exact |
| `app/api/meetings/notify/route.test.ts` | D-04, D-05 | test | request-response | same file `:3-53`, `:93-101` | exact |
| `lib/meetings.ts` (comment `:132-133`; optional `Meeting` fields) | D-05 | service | request-response | same file `:128-144` | exact |
| `app/api/tavus/webhook/route.test.ts` | D-05 | test | event-driven | same file `:92-103`, `:123-131` | exact |
| `app/api/tavus/webhook/route.ts` | D-05 (expect no code change) | route | event-driven | `:22-33` already sends only when `out.recap` | n/a |
| `MEETINGS-SETUP.md` | D-05, D-12 | docs | n/a | same file `:272`; `:55`, `:72`, `:85` | exact |
| `app/api/meetings/genui/route.ts` | D-06 | route | request-response + cache | same file `:24-43`, `:76-127` | exact |
| `app/api/meetings/genui/route.test.ts` | D-06 | test | request-response | same file `:142-154`, `:211-228` | exact |
| `components/draft/MingRoom.tsx` | D-06 | component | request-response | same file `:1033` (stale-reply guard) | exact |
| `docs/ming/27-call-visuals.md` (`:21`) | D-06 | docs | n/a | same line | exact |
| `lib/camera-deck.ts` | D-07 | utility | transform | same file `:5-11`, `:33-39`, `:65-80` | exact |
| `lib/camera-deck.test.ts` | D-07 | test | transform | same file `:52-58` | exact |
| `lib/ming-decks.test.ts` | D-07 | test (disk scan) | file-I/O | same file `:103-110`, `:132-135` | exact |
| `components/draft/OrbitPanels.tsx` | D-08, D-09 | component | n/a | same file `:21-30`, `:265`, `:343-350` | exact |
| `qa-harness/run.mjs` | D-09, D-10 | harness runner | batch (browser) | same file `:215-310` resizeFlow, `:316-364` keyboardFlow scaffolding, `:929-967` alertCells, `:1133-1160` proof dispatch | exact |
| `qa-harness/stubs/daily-js.ts` | D-10 | harness stub | event-driven | same file `:13-22`, `:226-243`, `:303-314` | exact |
| `qa-harness/README.md` | D-09, D-10 | docs | n/a | same file `:64`, `:130-186`, `:266-275` | exact |
| `qa-harness/checks.mjs` | D-10 (reuse only, no edit expected) | harness checks | transform | `:218-232`, `:448-460` alert geometry | n/a |
| `scripts/tavus-pal.mjs` | D-11, D-12, D-13 | script | batch/API | same file, ranges per section | exact |
| new `lib/tavus-pal-script.test.ts` (name at discretion) | D-11, D-12 | test (source scan) | file-I/O | `app/api/tavus/tools/voice-followup/route.test.ts:192-238`; `lib/ming-venue.test.ts:36-50` | exact |
| `lib/tavus-drift.ts` | D-12, D-13 | utility (pure diff) | transform | same file `:82-95`, `:119-132`, `:134-185` | exact |
| `lib/tavus-drift.test.ts` | D-12, D-13 | test | transform | same file `:5-94`, `:202-219`, `:257-267`, `:295-308` | exact |
| `.env.example` | D-12, D-14 | config | n/a | same file `:38-52`, `:65-67` | exact |
| `docs/ming/09-tools-slides-and-voice.md` | D-11, D-14 | docs | n/a | same file `:9`, `:13` | exact |
| `app/api/tavus/tools/recall-hindsight/route.ts` | D-14 | route (tool) | request-response | `app/api/tavus/tools/voice-followup/route.ts:7-13` | exact |
| `app/api/tavus/tools/recall-hindsight/route.test.ts` | D-14 | test | request-response | same file `:1-46`; voice-followup test `:8-47` | exact |
| `convex/draft.ts` (visitor-tag lookup) | D-14 | service (Convex query) | request-response | same file `:226-233` meetingForVoice | exact |
| `convex/draft.test.ts` (lookup cases) | D-14 | test | request-response | same file `:47-74` seed; `convex/lib/tavus.test.ts:43-50` | exact |
| `lib/ming-kb.ts` | D-15 | utility | file-I/O | same file `:24-42` | exact |
| `lib/ming-kb.test.ts` | D-15 | test | file-I/O | same file `:9-49` | exact |
| `app/ming/kb/route.test.ts` | D-15 | test | file-I/O | same file `:22-26`, `:48-54`, `:57-70` | exact |
| `app/ming/kb/route.ts`, `app/ming/kb/[slug]/route.ts` | D-15 (inherit, no edit) | route | file-I/O | n/a | n/a |
| `docs/ming/README.md` | D-15 | docs | n/a | same file `:7`, `:41-42` | exact |
| `docs/ming/07-sample-build-plans.md` | D-16 | docs | n/a | same file `:35`, `:39` | exact |
| `lib/ming-plans.test.ts` or sibling `lib/ming-plans-docs.test.ts` | D-16 | test (doc-to-catalogue) | file-I/O | `lib/ming-decks.test.ts:157-166` (deck first-slice pin) + `lib/ming-mock-meetings.test.ts:7-36` | exact |
| `convex/draft.ts` (`noteChecklist`, `PUBLIC_KEYS`, `notePreference`, `observeScreen`) | D-17 | service (Convex mutation) | CRUD | same file `:65-77` captureBeat, `:200-211` confirmCard | exact |
| `convex/draft.test.ts` | D-17 | test | CRUD | same file `:353-372` (confirmCard refusals), `:300-351` | exact |
| `convex/lib/draft.ts` | D-17 | utility | transform | same file `:31-48`, `:131-145`, `:217-238` | exact |
| `lib/build-plan-pdf.tsx` (`:94`) | D-17 (implied) | utility | transform | same file `:77-97` | exact |
| `scripts/render-emails.tsx` | D-18 | script (fixture) | transform | same file `:145-162`; `content/blog/bots-vs-agents.md:2-3` | exact |

---

## Pattern Assignments

### D-01 / D-02: one paid conversation per meeting

#### `convex/meetings.ts` `claimSummon` (`:351-361`), `finishSummon` (`:363-381`), sweep (`:672-...`)

**Analog A (lease check and stamp in one serialised mutation):** `convex/room.ts:60-75`
```ts
// Mutations are serialised, so two overlapping clicks cannot both see an unclaimed meeting: the first claims it and
// creates the room, the second is told the room is already on its way.
export const claimRoom = internalMutation({
  ...
    const now = Date.now();
    const access = roomAccess(factsOf(meeting), now);
    ...
    if ((meeting.roomClaimedAt ?? 0) > now - ROOM_LEASE_MS) return { state: "pending" };
    await ctx.db.patch(meeting._id, { roomClaimedAt: now });
```
Use the same read, `(field ?? 0) > now - LEASE`, return early, then patch. Fold it into the existing guard in `claimSummon` (`convex/meetings.ts:354-359`):
```ts
if (!m || m.status !== "scheduled" || m.tavusConversationId || now >= m.endsAt) return null;
if (m.attempts > 0 && m.joiningAt && now - m.joiningAt < RETRY_MS) return null;
await ctx.db.patch(args.id, { status: "joining", joiningAt: now, attempts: m.attempts + 1 });
return { ...m, status: "joining" as const, attempts: m.attempts + 1 };
```
D-01 adds `|| m.roomUrl || (m.roomClaimedAt ?? 0) > now - ROOM_LEASE_MS` to the first guard, and `roomClaimedAt: now` to the patch. Keep the 30 s `RETRY_MS` brake. `convex/meetings.test.ts:300-311` ("waits out the retry delay") depends on it and stays valid because the error path clears the lease (D-02).

**Analog B (claim cleared on settle):** `convex/room.ts:103-115` saveRoom, and `releaseRoom` at `:95-101`:
```ts
await ctx.db.patch(args.id, {
  tavusConversationId: args.conversationId,
  roomUrl: args.url,
  roomClaimedAt: undefined,
  status: "live",
  lastError: "",
});
```
In `finishSummon`'s success branch (`if (args.conversationId) { ... }`, `:368-376`), add the D-02 guard before the patch: if `m.tavusConversationId` is set and differs from `args.conversationId`, patch only `{ roomClaimedAt: undefined }` and return `{ retry: false }`. The error tail (`:377-379`) gains `roomClaimedAt: undefined` in the same patch that resets `status`:
```ts
const retry = m.attempts < MAX_JOIN_ATTEMPTS && Date.now() < m.endsAt - 2 * 60_000;
await ctx.db.patch(args.id, { status: retry ? "scheduled" : "failed", lastError: args.error ?? "unknown" });
```

**Analog C (sweep skip on a live lease):** the sweep already skips on a lease in its recap leg, `convex/meetings.ts:713`:
```ts
if ((m.recapAttempts ?? 0) >= MAX_RECAP_ATTEMPTS || (m.recapClaimedAt ?? 0) > now - RECAP_LEASE_MS) continue;
```
Copy that one-line `continue` into the `due` loop (`:681-693`) before `ref.summon` is scheduled, using `roomClaimedAt` and `ROOM_LEASE_MS`. The stalled-joining leg (`:694-701`, `joiningAt < now - 3 * 60_000`) needs no edit, because 3 min is longer than the 90 s lease.

**Second lease analog (same shape, voice):** `convex/voice.ts:24, :53-55, :78, :91`, `VOICE_LEASE_MS = 90_000` with claim, release and save.

#### `convex/room.ts` `claimRoom` (`:74`)
Put the new pending return directly beside the existing lease line, after `roomAccess`:
```ts
if ((meeting.roomClaimedAt ?? 0) > now - ROOM_LEASE_MS) return { state: "pending" };
```
The D-01 rule is `meeting.status === "joining" && lease live → pending`. Because `claimSummon` now stamps `roomClaimedAt`, the existing line already covers it. Write it as an explicit check only if the plan wants the `joining` intent visible. `saveRoom` keeps clearing the lease and always writes the visitor's id (D-02: visitor wins). The current code already does this; a comment saying so is enough.

#### `convex/meetings.test.ts` race cases (D-02 list)

**Seeding style:** insert a row directly, or patch a booked row through `t.run`:
- Direct insert: `convex/meetings.test.ts:327-345`, `ctx.db.insert("meetings", { name, email, topic, mode: "scheduled", startsAt, endsAt, timezone, siteUrl, status: "scheduled", attempts: 0, lastError: "", createdAt })`.
- Patch a booked row: `:1313-1317`
```ts
await t.run(async (ctx) => {
  const id = ctx.db.normalizeId("meetings", res.id);
  if (!id) throw new Error("missing");
  await ctx.db.patch(id, { roomClaimedAt: Date.now() });
});
```
- Lease expiry: `vi.setSystemTime(Date.now() + 91_000)` (`:1326`, `:1198`).
- Fake timers and scheduled work: `await t.finishAllScheduledFunctions(vi.runAllTimers)` (`:347`, `:1264`).
- Internal functions are called directly through `makeFunctionReference`. `summon` is an `internalAction` used at `:58`. Add `meetings:claimSummon`, `meetings:finishSummon`, `room:claimRoom` and `room:saveRoom` as `"mutation"` references in the block at `:45-70`.
- **Distinct conversation ids are required.** `installFetch` (`:101-119`) always answers `conversation_id: "conv1"`, so "finishSummon after saveRoom" cannot tell the two rooms apart. Add a module-level counter or override next to `tavusFails` (`:95`, reset in `beforeEach` at `:121-130`), for example a `tavusSeq` that numbers ids `conv1`, `conv2` and so on. Keep `URL1` for the first call so the existing browser-room tests are unchanged.

Five cases, in the browser-room `describe` (`:1237`):
1. Join then summon: `joinRoom`'s claim is live (seed `roomClaimedAt` as at `:1313-1317`) → `t.action(summon, { id })` returns `"skipped"`, `tavusCalls()` unchanged. This **replaces** the assertion at `:1321-1323`.
2. Summon then join: call `claimSummon` directly → `t.action(joinRoom, { token })` returns `{ ok: false, reason: "pending" }`.
3. Recovery after the lease: the same as case 2, then `vi.setSystemTime(+91_000)` → `joinRoom` creates the room.
4. `finishSummon` after `saveRoom`: `claimSummon`, then `saveRoom(conv-visitor)`, then `finishSummon(conv-summon)` → stored `tavusConversationId === conv-visitor`, `roomClaimedAt` undefined.
5. Sweep with a live lease: seed a due `scheduled` row with `roomClaimedAt: Date.now()` → `(await t.mutation(sweep, {})).summoned === 0`. Assertion analog: `:965-974`.

---

### D-03: dead booking contract

#### `app/api/meetings/route.ts`
Remove these, all in one file (`:25`, `:202`, `:213`, `:238`, `:240`, `:259`):
```ts
| { ok: true; id: string; status: string; roomUrl?: string; cardToken?: string; cardUrl?: string; error: string };
const roomUrl = result.roomUrl;
      roomUrl,                                   // visitor props
      roomUrl: roomUrl || undefined,             // owner props
      issue: result.error && !roomUrl ? result.error : undefined,
    roomUrl,                                     // reply body
```
The owner `issue` becomes `result.error ? result.error : undefined` (or `result.error || undefined`).

#### `components/booking/BookingFlow.tsx`
Remove `meetUrl` from the `Result` type (`:10`), from `readBookingResult` (`:22`), and from the `setResult` object (`:155`). Follow the sibling fields' guard style exactly. Nothing renders `meetUrl`.

#### `lib/mailers.tsx` `mailMeeting` (`:72-90`)
```ts
visitor: MeetingConfirmedProps & { email: string; ics?: { filename: string; content: string } },
...
attachments: !props.roomUrl && props.mode === "scheduled" && ics ? [ics] : undefined,
```
Change the visitor type to `Omit<MeetingConfirmedProps, "roomUrl"> & { ... }` and the condition to `props.mode === "scheduled" && ics ? [ics] : undefined`. Keep the `MeetingConfirmed` template's own `roomUrl` prop (`emails/MeetingConfirmed.tsx:22`): `scripts/render-emails.tsx:176,190` and `lib/meeting-confirmed-email.test.ts:19,52` still render it.

#### `lib/meeting-confirmed-email.test.ts` (`:48-56`)
The fixture `owner` carries `roomUrl` and is passed as both the visitor and the owner (`:61`, `:71`). Split it: a visitor object without `roomUrl`, and the owner keeps it. Add one case: with `ics` passed and `mode: "scheduled"`, the mail carries `attachments: [ics]`. The `sendEmailMock` capture pattern is at `:62`.

#### `app/api/meetings/route.test.ts`
Analog: the `installCalls` override at `:44-58` and `mail.mock.calls`. Add:
- `meetings:book` returns `error: "tavus_not_configured"` → `mail.mock.calls[0][1]` has `issue: "tavus_not_configured"`;
- the reply JSON has `cardUrl` and no `roomUrl` (`expect(body).not.toHaveProperty("roomUrl")`).

---

### D-04: delete the notify kind `confirmed`

#### `app/api/meetings/notify/route.ts`
Remove the term `body.kind !== "confirmed" &&` from the guard (`:13-22`), the whole branch at `:51-66`, and `mailMeetingLink` and `cardPath` from the imports (`:1`, `:3`) once they are unused. Keep the fallback `mailMeetingIssue` block (`:67-79`) as the `failed` handler. Also check `const when = whenLabel(start, meeting.timezone)` at `:50`: it is used only by the deleted branch, so remove it too. `start` stays, because the fallback reads it.

#### `convex/meetings.ts`
Remove `"confirmed"` from `ref.notify` (`:43`) and from `notify` args (`:480`):
```ts
notify: makeFunctionReference<"action", { id: Id; kind: "confirmed" | "failed" | "recap" | "attendee-pdf" | "plan-sms" }, null>("meetings:notify"),
args: { id: v.id("meetings"), kind: v.union(v.literal("confirmed"), v.literal("failed"), ...) },
```

#### `lib/mailers.tsx`
Delete `mailMeetingLink` (`:92-95`). Keep the `MeetingConfirmed` import, because `mailMeeting` uses it at `:86`.

#### `app/api/meetings/notify/route.test.ts`
Drop `mailMeetingLink` from the mock at `:9`. Extend the 400 test (`:93-101`):
```ts
expect((await POST(request({ id: "m1", kind: "owner-recap" }))).status).toBe(400);
```
Add the same line with `kind: "confirmed"`, and assert `vi.mocked(mailMeetingIssue)` was never called.

---

### D-05: voice recap in two steps

#### `convex/meetings.ts` `tavusEvent` voice branch (`:514-542`)

**Analog (mirror):** the meet branch in the same function, `:544-557`:
```ts
const claimable = (m: { recapSentAt?: number; recapClaimedAt?: number }) => !m.recapSentAt && (m.recapClaimedAt ?? 0) <= now - RECAP_LEASE_MS;
if (args.event === "application.transcription_ready") {
  const transcript = meeting.transcript ?? args.transcript ?? [];
  const analysed = Boolean(meeting.recap || meeting.recapError);
  const send = analysed && claimable(meeting);
  const fields = {
    ...(meeting.transcript ? {} : { transcript, status: "completed" as const }),
    ...(send ? { recapClaimedAt: now } : {}),
    ...(!meeting.transcript || send ? { recapDueAt: now + (analysed ? RECAP_RETRY_MS : RECAP_WAIT_MS) } : {}),
  };
```
Keep the voice branch's `fields` spread, the `if (Object.keys(fields).length) await ctx.db.patch(...)` call and the `{ duplicate, recap, channel, meeting }` return shape. D-05 change on `transcription_ready` (`:521-529`): add `...(meeting.voiceRecapDueAt ? {} : { voiceRecapDueAt: now + RECAP_WAIT_MS })`, and remove the `voiceRecapClaimedAt` claim and `recap: claimable`. Update the comment at `:515-517` ("a failed send is retried by Tavus once the lease has lapsed"), because the sweep now retries.

> **Planner note.** CONTEXT says `transcription_ready` arms the fallback "without sending". The meet branch it mirrors does send at transcript time when the analysis already arrived (`send = analysed && claimable`). Under the literal D-05 rule, a recap that arrived first is mailed by the sweep after `RECAP_WAIT_MS`, with the analysis included. Pick one behaviour in the plan and pin it with a test. Do not leave it implicit.

`RECAP_EVENT` (`:530-541`) is unchanged: `send = Boolean(meeting.voiceTranscript) && claimable`.

#### `convex/meetings.ts` sweep voice leg

**Analog:** the meet recap leg at `:711-719`:
```ts
for (const m of completed) {
  if (!m.transcript || m.recapSentAt || !m.recapDueAt || m.recapDueAt > now) continue;
  if ((m.recapAttempts ?? 0) >= MAX_RECAP_ATTEMPTS || (m.recapClaimedAt ?? 0) > now - RECAP_LEASE_MS) continue;
  await ctx.db.patch(m._id, { recapClaimedAt: now, recapDueAt: now + RECAP_RETRY_MS, recapAttempts: (m.recapAttempts ?? 0) + 1 });
  await ctx.scheduler.runAfter(0, ref.notify, { id: m._id, kind: "recap" });
  recapped++;
}
```
Copy it field for field: `voiceTranscript`, `voiceRecapSentAt`, `voiceRecapDueAt`, `voiceRecapAttempts`, `voiceRecapClaimedAt`, kind `"voice-recap"`. Like the PDF leg (`:727-...`), it is an independent loop over the same `completed` list.

> **Planner note.** The `completed` query (`:707-710`) covers intro meetings with `status: "completed"` that started in the last 2 days. A voice room opened while the intro is still `live` (see the `status: "live"` fixture at `:1214-1234`) is reached only once the intro flips to completed (the `live` loop at `:702-705` flips it at `endsAt + 45 min`). Either accept that, or also run the leg over the `live` list. Write the choice down.

Add `"voice-recap"` to both notify unions (shared with D-04, see conflict row 1).

#### `convex/schema.ts` (beside `:119-122`)
```ts
voiceRecapClaimedAt: v.optional(v.number()),
```
Add `voiceRecapDueAt: v.optional(v.number())` and `voiceRecapAttempts: v.optional(v.number())` in the same style (compare `recapDueAt` and `recapAttempts` at `:104-106`). Mirror both in the `MeetingDoc` type (`convex/meetings.ts:94-96`), in the test `Doc` type (`convex/meetings.test.ts:25-29`) and, if the notify route or `lib/meetings.ts` reads them, in `Meeting` (`lib/meetings.ts:77-81`).

#### `app/api/meetings/notify/route.ts` `voice-recap` kind
**Analog:** the `recap` branch, `:30-34`:
```ts
if (body.kind === "recap") {
  const ok = meeting.recapSentAt ? true : await sendRecap(meeting);
  await sendAttendeePdf(meeting);
  return Response.json({ ok });
}
```
The voice handler is `const ok = meeting.voiceRecapSentAt ? true : await sendVoiceRecap(meeting); return Response.json({ ok });`. It sends no attendee PDF, because the attendee PDF is meet-only (`app/api/tavus/webhook/route.ts:29`). Add `body.kind !== "voice-recap"` to the guard, and `sendVoiceRecap` to the import from `@/lib/meetings` (exported at `lib/meetings.ts:144`).

#### `app/api/meetings/notify/route.test.ts`
Add `sendVoiceRecap: vi.fn()` to the `vi.mock("@/lib/meetings")` factory (`:3-8`) and reset it in `beforeEach` (`:42-53`). Case analog: `:56-62` "keeps the owner recap kind exactly as before". Assert `voice-recap` calls `sendVoiceRecap` once and never `sendRecap` or `sendAttendeePdf`, and that a meeting with `voiceRecapSentAt` set short-circuits to `{ ok: true }` without a send.

#### `lib/meetings.ts` (`:132-133`)
The comment "Only Tavus's callback retry resends a voice recap, and it may come back inside the send lease, so hand back the claim this send held" becomes stale, because the sweep now also retries. Reword it. The release logic (`:134`) stays: it releases exactly `meeting.voiceRecapClaimedAt`, which the sweep stamped.

#### `convex/meetings.test.ts` voice cases (`:1163-1235`)
Rewrite as the two-step flow:
- the first `ready` returns `recap: false`, and the stored `voiceRecapDueAt` is about `Date.now() + 10 * 60_000`;
- `analysed` after it returns `recap: true`;
- a late recap after `markVoiceRecapSent` returns `duplicate: true`, as at `:1206-1210`.

For the fallback, copy the sweep test shape at `:446-472`: `expect((await t.mutation(sweep, {})).recapped)...`, `vi.setSystemTime(Date.now() + 10 * 60_000 + 1_000)`, then `notifyBodies()` contains `{ id, kind: "voice-recap" }`, then loop the sweep until `voiceRecapAttempts` equals `MAX_RECAP_ATTEMPTS` (6). If the sweep's return value gains a voice counter, extend the `sweep` reference type at `:57`. In "records a voice recap error without a transcript" (`:1214-1235`), the expectation at `:1232` becomes `recap: false`, because the transcript no longer sends.

#### `app/api/tavus/webhook/route.test.ts`
`:92-103` "sends the voice recap and marks the voice channel" mocks `tavusEvent` returning `recap: true` on a `ready("voice1")` request. Keep the route assertions (the route only obeys `out.recap`). Switch the request body to an `application.recap_ready` event, or keep `ready` and rename the case, so the fixture matches the two-step flow. The 500/release case (`:123-131`) is unchanged. The route file itself needs no code change, because `:22-33` already keys on `out.recap && !out.duplicate`.

#### `MEETINGS-SETUP.md:272`
Rewrite "The first voice transcript sends one 'Voice follow-up recap' email..." to describe: transcript stored, `voiceRecapDueAt` armed, the recap event sends, then the sweep fallback (`voice-recap` kind, bounded by `MAX_RECAP_ATTEMPTS`). Keep the paragraph's existing style: field names in backticks, lease named as "a 90-second lease like the intro-call recap".

---

### D-06: genui cache keyed by scene

#### `app/api/meetings/genui/route.ts`
The structures and their per-token uses (`:24-43`, `:98-127`):
```ts
const genuiLastCall = new Map<string, number>();
const genuiScenes = new Map<string, { scene: CallScene; at: number }>();
const genuiInFlight = new Set<string>();
function genuiRememberToken(token: string): void { ...evicts oldest from genuiLastCall + genuiScenes... }
...
const lastCall = genuiLastCall.get(token) ?? Number.NEGATIVE_INFINITY;
const throttled = genuiInFlight.has(token) || now - lastCall < GENUI_MIN_INTERVAL_MS;
genuiRememberToken(token); genuiLastCall.set(token, now); genuiInFlight.add(token);
... finally { genuiInFlight.delete(token); }
genuiScenes.set(token, { scene: refined, at: now });
const cached = genuiScenes.get(token);
```
After `plan` is resolved (`:78`, `const plan = requested ?? stored;`), derive `const key = \`${token}|${plan?.id ?? "-"}|${knownChapter(body?.chapterSlug) ?? "-"}\`` and replace every map and set argument `token` with `key` (`genuiRememberToken(key)` and its body unchanged). `knownChapter` is already imported (`:4`) and already normalises the chapter for `buildCallScene` (`:83`). Rename `genuiRememberToken` only if the plan wants to; the cap (`GENUI_SCENE_CACHE_MAX`) and TTL stay. Update the header comments (`:8-13`, `:102-106`) from "per-token" to "per scene (token, plan, chapter)".

#### `app/api/meetings/genui/route.test.ts`
**Analog:** "replays the cached model scene while throttled" (`:142-154`) and "isolates the cache per token" (`:211-228`). Two new cases in the same shape:
```ts
call.mockResolvedValue({ planId: "video-intake", goal: "One recap lands", shapeChoice: "a" });
refine.mockResolvedValueOnce(modelSceneFor("video-intake"));
await POST(request({ token: TOKEN, planId: "video-intake" }));
refine.mockResolvedValueOnce(modelSceneFor("rag-assistant"));
const switched = await (await POST(request({ token: TOKEN, planId: "rag-assistant" }))).json();
expect(refine).toHaveBeenCalledTimes(2);
expect(switched.planId).toBe("rag-assistant");
```
Write the chapter variant the same way, with `chapterSlug: "how-we-build"` and then `"video-intake"`. Keep `:142-154` as the same-key replay proof. "evicts the oldest entry" (`:230-245`) keeps passing, because each `tokenAt(i)` request carries the same plan and chapter.

#### `components/draft/MingRoom.tsx` (`:1033`)
**Analog:** the existing stale-reply guard in the same `.then`:
```ts
if (!controller.joined(call) || abort.signal.aborted || mine !== sceneReq.current || !next || !Array.isArray(next.slides) || next.slides.length === 0) return;
```
Add `|| (typeof next.planId === "string" && next.planId !== activePlanId)` to this predicate. `activePlanId` is in the effect's deps (`:1039`). The comment at `:1013-1014` already states the intent ("A late reply for an older plan is ignored"). MingRoom has no component test; the harness and the route tests cover it.

#### `docs/ming/27-call-visuals.md:21`
Reword "at most one model call per token every 5 seconds ... 30-second per-token replay cache" to name the scene key (token, plan and chapter).

---

### D-07: clamp deck pages

#### `lib/camera-deck.ts`
Allowlist constants (`:5-11`):
```ts
export const CAMERA_CHAPTERS: readonly { slug: string; title: string }[] = [
  { slug: "how-we-build", title: "How we build" },
  ...Object.values(BUILD_PLANS).map((plan) => ({ slug: plan.id, title: plan.title })),
];
const SLUGS = new Set(CAMERA_CHAPTERS.map((chapter) => chapter.slug));
const MAX_PAGE = 30;
```
Add `pages: number` to the element type (`how-we-build` 6, each plan 1). Derive a lookup next to `SLUGS` the same way, `new Map(CAMERA_CHAPTERS.map((c) => [c.slug, c.pages] as const))`. Then `pageNumber(value, slug)` (`:33-39`) clamps with `Math.min(page, pagesFor(slug) ?? MAX_PAGE)`. In `applyDeckCue` (`:65-80`), resolve `named` (`:75`) and `fallback` (`:77`) before computing `page`; today `page` is computed first, at `:74`.

#### `lib/camera-deck.test.ts`
- The clamp case (`:52-58`) asserts:
```ts
expect(applyDeckCue("canvas_show_page", { slug: "consented-voice", page: 400 }, null, null)?.page).toBe(30);
```
  This becomes `.toBe(1)`. Add `how-we-build` with page 400 → 6, and page 7 → 6.
- `:20-29`: `member-dashboard` page 2 now clamps to 1, while `how-we-build` page 4 stays 4 because that deck has 6 pages.
- The fallback cases at `:31-45` (`page: 3`, `page: 2` on 1-page decks) now return page 1.
- Add a test that `CAMERA_CHAPTERS` carries `pages` for every slug, next to `:6-15`.

#### `lib/ming-decks.test.ts`
**Analog:** the existing `/Count` extraction in `checkPdfStructure` (`:103-110`):
```ts
const dicts = raw.replace(/stream\r?\n[\s\S]*?\r?\nendstream/g, "stream\nendstream");
const counts = [...dicts.matchAll(/\/Count\s+(\d+)/g)].map((match) => Number(match[1]));
```
Add `it.each(PDFS)` beside `:132-135`: for each file, the parsed `/Count` equals `CAMERA_CHAPTERS.find((c) => \`${c.slug}.pdf\` === file)?.pages`. Import `CAMERA_CHAPTERS` from `./camera-deck`.

---

### D-08 / D-09: OrbitPanels and stale ChapterStage wording

#### `components/draft/OrbitPanels.tsx`
- D-08: delete `export function OrbitPanels(...)` at `:343-350` only. `OrbitPanelsProps` (`:25-30`) stays, because `PlanPanel` uses it at `:265`: `Omit<OrbitPanelsProps, "chapterSlug"> & {...}`.
- D-09: at `:21-22`, "Pure functions of the same two feeds as ChapterStage (no AI SDK)" becomes "the chapter frame in MingRoom".

#### `qa-harness/run.mjs:41-42`
"so ChapterStage renders the actual deck" becomes "so the chapter frame in MingRoom renders the actual deck".

#### `qa-harness/README.md:64`
"and the real chapter PDFs for the ChapterStage iframe." becomes "...for the chapter frame iframe in MingRoom (`data-zone="frame"`)."

---

### D-10: cues and Daily errors through the harness

#### `qa-harness/stubs/daily-js.ts`
**Analog (window hook and FakeCall method):** `:236-243` and `:310-314`:
```ts
// QA hook: append one transcript line through the production app-message
// path. Each call gets a fresh inference id so it lands as its own line.
speak(text: string, who: string): void {
  speakCount += 1;
  const role = who === "visitor" ? "user" : "pal";
  const data = utterancePayload(role, text, `qa-speak-${speakCount}`, 100 + speakCount);
  this.emit("app-message", { data });
}
...
window.__qaSpeak = (text: string, who?: string) => {
  for (const call of liveCalls) call.speak(text, who ?? "pal");
};
```
Add two methods:
- `cue(name, args)`: `this.emit("app-message", { data: { conversation_id: "qa-conv-1", message_type: "conversation", event_type: "conversation.tool_call", properties: { name, arguments: JSON.stringify(args ?? {}) } } })`. The payload shape matches `utterancePayload` (`:158-174`) and the production parser `lib/room-events.ts:71-74`. Fixture precedent: `lib/room-events.test.ts:55`.
- `dailyError(kind)`:
  - `"camera-error"` → `this.emit("camera-error", { errorMsg: { videoOk: false, audioOk: true } })`;
  - `"nonfatal-video"` → `this.emit("nonfatal-error", { type: "video-unknown-error" })`.

  These match `MingRoom.tsx:950-964`: `cameraFailed` reads `event.errorMsg.audioOk === false` and `videoOk !== true`; `mediaFailed` reads `event.type.startsWith("video")`.

Add `__qaCue?` and `__qaDailyError?` to the `declare global` Window block (`:13-22`), and the two `window.__qa*` hooks after `__qaSpeak` (`:312-314`), each with a one-line comment as the existing hooks have (`:303-311`).

#### `qa-harness/run.mjs` `QA_CUES=1` proof
- **Dispatch analog** (`:1148-1154`):
```js
if (process.env.QA_ALERT) {
  await alertCells();
  writeFileSync(process.env.QA_OUT || join(resultsDir, "alert.json"), JSON.stringify({ errors, results }, null, 2));
  await browser.close();
  server.close();
  process.exit(errors === 0 ? 0 : 1);
}
```
Add `if (process.env.QA_CUES)` in the same block, writing `cue.json`.
- **Per-scenario record that never crashes:** follow `keyboardFlow`'s `recordScenarioError` (`:337-344`) and `scenario` (`:345-364`). Each cell does `try { ... scenarios.push({ name, pass, ... }) } catch (err) { recordScenarioError(...) }`, with `errors++` on failure and a screenshot either way.
- **Cell drive:** copy `alertCells` (`:929-967`): `emulate(page, vp)`, a `pageerror` listener, `page.goto(urlFor("live-plan"), ...)`, `driveState(page, "live-plan")`, then `page.evaluate(() => window.__qaCue?.("canvas_show_page", { slug: "video-intake", page: 1 }))`, mirroring the `window.__qaStopSharing?.()` call at `:483`.
- **Frame and PiP assertions:** copy `resizeFlow`'s chapter-open block (`:252-277`): wait for `iframe[title^="Chapter deck:"]`, `data-presenting`, `pipLive` from `video[data-zone="pip"]`, `mainLabelOk`. For `cue-frame-stop`, use the close block (`:282-289`): the iframe is gone and `mediaPass(m) && !presenting` (`mediaPass` at `:204-208`).
- **Clamp cell:** read `iframe.getAttribute("title")` and `src`. MingRoom builds them at `:1393-1394` and `:1403-1404`: `title={\`Chapter deck: ${chapterTitle(chapter.slug)}${chapter.page > 1 ? \`, page ${chapter.page}\` : ""}\`}`. Assert there is no `page 7` and that `src` ends `#page=1`.
- **Alert cell:** wait for `[data-zone="alert"]` as at `:951`, then `page.evaluate(collectChecks)` and assert `checks.alertFit.inSlot` (`checks.mjs:448-460`). No `checks.mjs` edit is needed.
- **Cleanup rule (CONTEXT):** `dist/`, `results/` and `shell.html` are generated and must be deleted before lint.

#### `qa-harness/README.md`
Add a `QA_CUES=1 node run.mjs` line to the Run block in the existing aligned-comment style (`:133-185`). Add `cue-*.png` and `cue.json` to Evidence (`:266`). Add a bullet to Honest limits (`:268-275`): tool cues and Daily errors are synthesized through the stub with real payload shapes; no Tavus room sent them.

---

### D-11 / D-12: PAL script prompt and conferencing

#### `scripts/tavus-pal.mjs`
- D-11, the body sentence only (`:169-172`):
```js
const overlaysSection = `## Overlays
Beside your video the visitor sees a whiteboard with the draft diagram, a floating deck and a call agenda; you may point to them once a build plan lookup has loaded a plan, never claim something is on screen before it is, and never read a URL aloud.

`;
```
  Replace the second line with the D-11 sentence exactly. It is interpolated at `:272` as `${outbound ? "" : overlaysSection}`. Budget check: `:930` prints `Math.round(systemPrompt.length / 4)` for both dry runs.
- D-12, removal sites:
  - `:34-42` (`conferencingOff`, `explicitUsername`, `username`, `allowlist`) and the usage line `:99`;
  - `:338` `const conferencing`, and the dry-run layer `:891`;
  - the username pre-check `:1183-1192`, and the create layer `:1224` (always `liveLayers`);
  - the update branch `:1238-1247`: keep only the `remove` PATCH when `currentConferencing` exists, now unconditional;
  - the `email` and `Room identity` print `:1219, :1227, :1264-1267`, and the `--check` hint `:1283-1287`;
  - the `--check` expectation `:1362`.

  Convergence rule (D-12): the unconditional analog is already written at `:1239-1241`:
```js
if (currentConferencing) {
  await api("PATCH", `/v2/pals/${id}`, [{ op: "remove", path: "/layers/conferencing" }]);
}
```

#### New test `lib/tavus-pal-script.test.ts` (must be under `lib/`; see vitest include)
- **Analog 1 (AST evaluation of one script node, no execution):** `app/api/tavus/tools/voice-followup/route.test.ts:192-238`:
```ts
const path = `${process.cwd()}/scripts/tavus-pal.mjs`;
const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
...
const generated: unknown = runInNewContext(`${factory.getText(source)}\nJSON.stringify(...)`, { siteUrl: "https://example.test", hookKey: "fixture-key" }, { timeout: 1000 });
```
  Use it to read the `overlaysSection` initializer (a `NoSubstitutionTemplateLiteral`) and assert it contains "Inside your video the visitor sees" and not "Beside your video". For "the outbound prompt has no Overlays section", find the `systemPrompt` template and assert the only `## Overlays` source is the `${outbound ? "" : overlaysSection}` span. Either check that span's text, or evaluate it in `runInNewContext` with `outbound: true` and `outbound: false`.
- **Analog 2 (plain disk scan):** `lib/ming-venue.test.ts:36-50` reads the text and collects hits. For D-12: `expect(readFileSync("scripts/tavus-pal.mjs","utf8")).not.toMatch(/tavusinvite/i)`. Also assert no `TAVUS_CONFERENCING` or `TAVUS_INVITE_ALLOWLIST` reads remain, since CONTEXT removes their env switches.

#### `.env.example` (`:38-52`)
Delete the lines `TAVUS_CONFERENCING=`, `TAVUS_CONFERENCING_USERNAME=` and `TAVUS_INVITE_ALLOWLIST=` (`:44-46`). `lib/env-example.test.ts:66-85` only requires code-read names to be present, so the deletion passes once the script stops reading them.

#### `MEETINGS-SETUP.md`
Rewrite every conferencing mention (`:55`, `:69`, `:72`, `:85`, `:93-94`, `:101-102`, `:182`, `:268`) to say: no invite identity, the next provisioning run PATCHes away any live layer, and `--check` flags it until then. Historical records in `.planning` stay untouched.

#### `lib/tavus-drift.ts` (D-12 part)
Remove `conferencing` from `PalExpectation` (`:16-17`). Keep the **null branch** of `diffPal` (`:156-168`) as the only behaviour: a live username or allowlist is drift, and absence is ok:
```ts
compare("conferencing.username", typeof conferencing?.username !== "string" || conferencing.username.length === 0, "(none)", ...),
compare("conferencing.allowlist", !isStringList(conferencing?.allowlist) || conferencing.allowlist.length === 0, "(none)", ...),
```
Remove the authored branch (`:151-155`). Update the comment at `:18` ("Authored PAL layers other than conferencing").

#### `lib/tavus-drift.test.ts` (D-12 part)
- Drop `conferencing` from `expected` (`:30`) and from the live fixture layers (`:58`), so the all-ok baseline (`:97-102`) has no live conferencing layer.
- Turn `:295-308` "expects no conferencing identity when the profile opts out" into the unconditional rule: a live `layers.conferencing.username` is drift.
- Remove the allowlist half of `:147-160` "compares objectives, guardrails and allowlist as sets".
- `FIELDS` (`:74-94`) keeps both `conferencing.*` rows.

---

### D-13: precise `--check`

#### `lib/tavus-drift.ts`
- Row-helper semantics to reuse (`:82-95`):
```ts
const unknown = (field: string, expected: string, live = UNREPORTED): DriftRow => ({ field, status: "unknown", expected, live });
const compare = (field: string, same: boolean, expected: string, live: string): DriftRow => ({ field, status: same ? "ok" : "drift", expected, live });
const text = (field, expected, live, render = (v) => v) => typeof live === "string" ? compare(field, live === expected, render(expected), render(live)) : unknown(field, render(expected));
const set = (field, expected: string[], live: unknown) => isStringList(live) ? compare(field, sameSet(expected, live), show(expected), show(live)) : unknown(field, show(expected));
```
  The invariant (`:3-4`): anything not reported is `unknown`, never drift. `sameSet` (`:75-79`) sorts both sides, so the order of names never matters.
- Tools (today one row, `:176`): replace `toolNames: string[]` with authored tool specs. Emit one `tools` name-set row (keep `set("tools", ...)` for missing and extra names). Then emit per-tool rows such as `tools.<name>.url`, `.method`, `.auth` and `.parameters`, built with `text()` and `set()`, so that each unreported field falls to `unknown` by construction. Normalise a trailing slash on the URL before `text()`. Use `set()` over `Object.keys(parameters.properties)` and over `parameters.required`. Never compare `body_template`, and never deep-equal schemas. The `layerRows` per-entry loop (`:119-132`) is the in-file analog for "one row per authored entry, unknown when the live entry is missing".
- Documents (today the count row, `:179-181`): replace `readyDocumentCount` with an expected `documentNames: string[]` and a live `liveReadyDocumentNames: string[] | null`. The row becomes `set("documents", expected.documentNames, live.liveReadyDocumentNames)`.
- Field paths: the authored tool shape is `delivery.api.{url, method, auth.{location, name}}` and `parameters.{properties, required}` (`scripts/tavus-pal.mjs:706-728`). The script PATCHes that object verbatim (`upsertTool`, `:996-1007`). Live response paths must be confirmed against the Tavus API reference before coding (`xd://mcp__tavus_docs_search_tavus`, as CONTEXT requires). `.planning/tavus/` holds no captured GET tools or documents payload (checked: only `mutation-plan.md`, `REPORT.md` and notes).

#### `scripts/tavus-pal.mjs` `checkDrift` (`:1292-1392`)
```js
const EXPECTED_READY_DOCUMENTS = readdirSync(new URL("../docs/ming", import.meta.url)).filter((name) => name.endsWith(".md")).length + CHAPTERS.length;
liveToolNames = list(await api("GET", `/v2/pals/${palId}/tools`)).map((tool) => tool?.name).filter(Boolean);
readyDocumentCount = (await listTaggedDocuments()).filter((doc) => doc.status === "ready").length;
...
toolNames: [recapTool.name, lookupTool.name, ...meetingTools.map((tool) => tool.name)],
readyDocumentCount: EXPECTED_READY_DOCUMENTS,
```
These sit at `:1317`, `:1320-1322`, `:1348`, `:1366` and `:1369`.
- Keep the full live tool objects instead of `.map(name)`.
- Pass `[recapTool, lookupTool, ...meetingTools]` (`:627`, `:663`, `:730`), with the URL, method, auth and parameter names, as the expected tools.
- Live documents: `listTaggedDocuments()` (`:1024`) filtered by `status === "ready"`, mapped to `document_name`. These are the names the upsert writes, `document_name: doc.slug` (`:1049`) and `name` (`:1070`).
- Expected names: the `/ming/kb` manifest slugs plus `CHAPTERS` (`:704`). Read them through `load("../lib/ming-kb.ts")` (the `tsImport` loader at `:4-13`) with `listDocuments()`, so D-15's README exclusion carries over and `--check` stays offline and read-only. `fetchManifest()` (`:696-703`) is the alternative; it GETs the deployed site.

#### `lib/tavus-drift.test.ts` (D-13 part)
- Fixture style (`:5-72`): one `expected` constant and a `live()` factory that tests mutate (`const current = live(); current.pal.x = ...`).
- Replace `TOOL_NAMES` with tool objects. Give the live side the same objects plus extra server fields (for example `tool_id`, `created_at`) to prove that extra fields are not drift.
- Required cases (CONTEXT): wrong URL, wrong auth, missing parameter name and extra parameter name are each drift (copy `:202-213`); a `body_template` placeholder difference is ok; a stale or renamed document name is drift; the same names with a different count is ok; an unreported tool field is `unknown` (copy `:215-219` and `:263-267`).
- Rewrite `:257-261` "flags a document count below the expected ready corpus" as a name-set case.
- Genericise the retired ids: `defaultFaceId: "r2821874203e"` (`:27`, `:52`) becomes, for example, `"r-face-fixture"`.

---

### D-14: Hindsight recall scoped to the visitor

#### `app/api/tavus/tools/recall-hindsight/route.ts`
**Analog (secret-guarded Convex lookup by conversation id):** `app/api/tavus/tools/voice-followup/route.ts:7-13`:
```ts
if (!authorised(request)) return unauthorised();
const { conversationId, args } = readToolBody(await request.json().catch(() => null));
...
if (!conversationId) return speak({ ok: false, reason: "missing", say: SAY.missing });
const found = await loadTool<{ id: string } | null>("query", "draft:meetingForVoice", { secret: toolSecret(), conversationId });
if (!found.ok || !found.value) return speak({ ok: false, reason: "missing", say: SAY.missing });
```
In `POST` (`:39-52`), after the input check and before `recallHindsight`, resolve the tag through `loadTool`. On `!found.ok || !found.value`, return the existing `speak({ ok: false, reason: "missing", say: FAIL })` with **no fetch**. Pass the tag into `recallHindsight(bank, query, tag)` and send `body: JSON.stringify({ query, types: ["world", "experience"], tags: [tag], tags_match: "any_strict" })` (`:17-22`). Keep the blank-safe env read at `:11-13`:
```ts
const base = process.env.HINDSIGHT_API_URL?.trim().replace(/\/$/, "");
const key = process.env.HINDSIGHT_API_KEY?.trim();
if (!base || !key) return null;
```
Never log the tag or the address. The only existing log in the tool-route stack is `loadTool`'s `{ name, error }` (`lib/tavus-tool-body.ts:58-60`).

#### `convex/draft.ts` visitor-tag lookup (recommended, so the address stays in Convex)
**Analog:** `meetingForVoice` (`:226-233`):
```ts
export const meetingForVoice = query({
  args: { secret: v.string(), conversationId: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const meeting = await byConversation(ctx, args.conversationId);
    return meeting ? { id: meeting._id } : null;
  },
});
```
A sibling query (name at discretion, for example `visitorTag`) returns `meeting?.email ? { tag: await participantTag(meeting.email) } : null`, using `import { participantTag } from "./lib/tavus"`. That helper is Web Crypto and already runs in Convex queries and mutations (`convex/lib/tavus.ts:20-26`). `byConversation` (`convex/draft.ts:21-24`) already resolves both the intro and the voice id (`convex/lib/conversation.ts:5-17`). `meetingForVoice` returns only `{ id }`, so it cannot be reused without widening its contract.

#### `convex/draft.test.ts` (D-14 cases)
Seed with `seed()` (`:47-74`; the row has `tavusConversationId: "conv1"` and `voiceConversationId: "voice1"`). Assert:
- the lookup through `conv1` and through `voice1` returns the same tag, equal to `await participantTag("ada@example.com")`. Determinism precedent: `convex/lib/tavus.test.ts:43-50`;
- an unknown conversation returns null;
- a wrong secret throws, as `/unauthorized/` does elsewhere.

#### `app/api/tavus/tools/recall-hindsight/route.test.ts`
Add `vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }))` as `voice-followup/route.test.ts:8-13` does. Keep the `fetchMock` and `stubEnv` structure (`:5-45`). Cases:
- unresolvable conversation (`convexCall` resolves null) → FAIL with `fetchMock` not called;
- `JSON.parse(fetchMock.mock.calls[0][1].body)` includes `tags: ["swc-..."]` and `tags_match: "any_strict"`;
- the existing price refusal still holds.

Determinism of the tag is proved on the Convex side (above). The route only forwards it.

#### `.env.example` (`:65-67`)
The names already exist blank, so only the comment changes. Make it say both are optional and recall stays dormant until a writer exists. Keep values blank (`lib/env-example.test.ts:87-94`).

#### `docs/ming/09-tools-slides-and-voice.md:9`
Add a clause to the `swc_recall_hindsight` sentence: recall is filtered to this visitor's hashed tag, and with no visitor match it returns no note.

---

### D-15: README out of the knowledge base

#### `lib/ming-kb.ts` (`:31-32`)
```ts
names
  .filter((name) => name.endsWith(".md") && validSlug(name.slice(0, -3)))
```
Add `name.toLowerCase() !== "readme.md" &&` to that predicate. `readDocument` (`:44-55`) goes through `listDocuments`, so `/ming/kb/README.md` returns 404 with no other edit. `app/ming/kb/route.ts` and `[slug]/route.ts` need no change.

#### `lib/ming-kb.test.ts`
The fixture already writes `README.md` (`:13`). Change `:28-29` to expect `["00-ming-brief", "01-what-we-build"]`. Move `"README"` from the positive read at `:41` into the `it.each` reject list at `:44-49`. Add one explicit `not.toContain("README")` case for a lower-case `readme.md` file (CONTEXT says case-insensitive).

#### `app/ming/kb/route.test.ts`
Keep the fixture's `README.md` (`:25`). Drop the README entry from the manifest expectation in `:57-70`. Add `"README.md"` and `"README"` to the 404 `it.each` at `:48` (its title, headers and status assertions already match).

#### `docs/ming/README.md`
`:7` `## Documents (33)` becomes `## Documents (32)`. Delete `:41` (`- README.md: this index.`). `:42` becomes "Thirty-two documents in all (00-31)."

---

### D-16: sample-plan venue

#### `docs/ming/07-sample-build-plans.md:35`
`Constraints: one calendar, one agent, one recap inbox. ...` becomes `Constraints: one booking form, one room, one agent, one recap inbox. ...`, with the rest of the line unchanged. The "which calendar is already in use" open question at `:41` stays (`lib/ming-venue.test.ts:18-20` allows it on purpose).

#### New consistency test (in `lib/ming-plans.test.ts` or a sibling `lib/ming-plans-docs.test.ts`)
- **Analog 1 (doc text pinned to the catalogue `firstSlice`):** `lib/ming-decks.test.ts:157-166`:
```ts
const body = plan.firstSlice.replace(/^The first slice is /, "");
...
expect(deckText(`${id}.pdf`)).toContain(`First slice: ${firstSentence}`);
```
- **Analog 2 (markdown section reader):** `lib/ming-mock-meetings.test.ts:7-36`, `readFileSync(path.join(process.cwd(), "docs", "ming", file), "utf8")` with a `section()` helper split on `^## `.

Read `## Plan: video-intake` and take its `First slice:` and `Constraints:` lines. The catalogue says `"... one form, one room, one agent and one recap inbox."` while doc 07 says `"one form, one room, one agent, one recap inbox."`. Normalise `and`/comma and the trailing period before comparing. Then assert the Constraints line does not match `/calendar/i`. `lib/discovery-checklist.test.ts:7-28` pins order by code, not by reading the doc, so it is a weaker analog here. Leave `lib/ming-venue.test.ts` untouched (CONTEXT).

---

### D-17: draft card cleanup

#### `convex/draft.ts`
- Delete `noteChecklist` (`:213-224`). Remove `"checklistProgress"` from `PUBLIC_KEYS` (`:62`).
- **Refusal analog:** `captureBeat` (`:65-77`) and `confirmCard` (`:200-211`):
```ts
const cleaned = cleanBeat(args.text, TEXT_MAX);
if (!cleaned.ok) return { ok: false as const, reason: cleaned.reason };
await ctx.db.patch(meeting._id, { draft: mergeDraft(meeting.draft, { confirmed: cleaned.text }) });
```
  Apply it to `notePreference.windows` (`:178-187`) and `observeScreen.text` (`:189-198`). For a multi-field refusal, the in-file precedent is `noteSplit` (`:122-146`), which picks `blocked` over `empty`.

#### `convex/schema.ts:94`, `convex/lib/draft.ts:47, :141, :234`, `lib/build-plan-pdf.tsx:94`
Delete the `checklistProgress` entries: the schema field, the `DraftCard` member, the `readbackSay` bit (`draft.checklistProgress ? \`${draft.checklistProgress}\` : ""`), and the two `beats` array entries. `lib/build-plan-pdf.tsx:94` is not in CONTEXT's file list but fails `tsc` once `DraftCard` loses the member.

#### `convex/draft.test.ts`
- Delete the `noteChecklist` reference (`:39-41`) and the test at `:343-351` ("stores the checklist snapshot...").
- **Refusal test analog:** `:353-372`, "refuses banned confirmation text and leaves prior draft content intact":
```ts
for (const text of ["$50 fixed price", "2026-11-01", "two engineers", "per week"]) {
  expect(await t.mutation(confirmCard, { secret: SECRET, conversationId: "conv1", text })).toEqual({ ok: false, reason: "blocked" });
}
...
expect(await t.query(publicCard, { token: TOKEN })).not.toMatchObject({ confirmed: expect.anything() });
```
  Copy it for `notePreference` (vary `windows`) and `observeScreen` (vary `text`), asserting `publicCard` lacks `preferredTimes` and `observedOnScreen`.
- The existing cases at `:300-329` pass unchanged: `"dashboard: revenue chart"` and `"Tuesday afternoon"` survive `cleanBeat`.

The routes `followup-preference` and `screen-observed` keep their own cleaning, so their tests are untouched.

---

### D-18: real post in the email preview

#### `scripts/render-emails.tsx` (`:146-151`)
```tsx
{
  title: "The boring parts of production AI",
  summary: "Evals, fallbacks and observability are where most agent projects succeed or stall. Here's the checklist we use.",
  url: "https://www.spectrumweb.co/blog",
},
```
Replace it with the frontmatter of `content/blog/bots-vs-agents.md:2-3`:
- title: `"Bots vs agents: what's the difference and why bots are the future"`;
- summary: the post's own `description`, `"An agent is a model in a loop inside your session. A bot is an agent with its own computer, memory, schedule and identity. Why we think bots win."`;
- url: `"https://www.spectrumweb.co/blog/bots-vs-agents"`. The slug is the file name, per `lib/blog.ts:89`.

The `NewsletterIssueItem` shape is `{ title, summary, url }` (`emails/NewsletterIssue.tsx:6-10`). Do not run the script.

---

## Shared Patterns

### S1. Lease constants and claim checks
**Source:** `convex/meetings.ts:20-23` (`RECAP_WAIT_MS`, `RECAP_RETRY_MS`, `RECAP_LEASE_MS` = 90 s, `MAX_RECAP_ATTEMPTS` = 6); `convex/lib/room.ts:6-7` (`ROOM_LEASE_MS` = 90 s); `convex/voice.ts:23-24`.
**Idiom:** `(m.xClaimedAt ?? 0) > now - X_LEASE_MS` means held, so return pending, null or `continue`. On claim, patch `xClaimedAt: now` in the same mutation. On settle or failure, patch `xClaimedAt: undefined`. Release only your own claim when the claim time is carried (`releaseVoiceRecap` `:594-604`; `claimBuildPlanPdf` returns `claimedAt`, `:621-645`).
**Apply to:** D-01, D-02, D-05.

### S2. convex-test structure
**Source:** `convex/meetings.test.ts:1-135`: a `modules` glob that must include every module the test touches, `makeFunctionReference` per function, `vi.useFakeTimers()` with `vi.setSystemTime`, `installFetch` capture plus `tavusCalls()` / `notifyBodies()`, `t.run` for seeding, `t.finishAllScheduledFunctions(vi.runAllTimers)`. `convex/draft.test.ts:7-10` globs `./draft.ts` and `./lib/*.ts`; that already covers `./lib/tavus.ts` for D-14.
**Apply to:** D-01, D-02, D-05, D-14, D-17.

### S3. Tool route shape
**Source:** `lib/tavus-tool-body.ts:4-62`:
- `authorised(request)` checks the `x-site-key` header or the `key` query, current or legacy;
- `readToolBody` merges top-level fields with `arguments`/`args`;
- `speak({ ok, reason, say })` builds a 200 JSON reply;
- `loadTool(kind, name, args)` returns `{ ok, value }` and logs only `{ name, error }`.

Text that reaches speech passes `cleanBeat` (`convex/lib/draft.ts:105-110`).
**Apply to:** D-14.

### S4. Route test mocking
**Source:** `app/api/tavus/webhook/route.test.ts:5-14` (`vi.mock("@/lib/convex/server")`, `vi.mocked`), `app/api/meetings/notify/route.test.ts:3-53` (module mock and reset in `beforeEach`), `app/api/tavus/tools/recall-hindsight/route.test.ts:5-20` (`vi.stubGlobal("fetch")`, `vi.stubEnv`, `unstubAll*` in `afterEach`).
**Apply to:** D-03, D-04, D-05, D-14.

### S5. Disk-scan and doc-to-catalogue tests
**Source:**
- `lib/ming-venue.test.ts:5-50`: a `readdirSync` list, `describe.each(FILES)`, a per-line hit list with `toEqual([])`;
- `lib/ming-mock-meetings.test.ts:7-36`: `section()` and `parseMock()`;
- `lib/ming-decks.test.ts:157-166`: a doc line pinned to `BUILD_PLANS[...].firstSlice`;
- `lib/env-example.test.ts:9-85`: a source-tree scan with `namesIn`.

All use `path.join(process.cwd(), ...)` and synchronous `readFileSync`.
**Apply to:** D-07 (deck `/Count`), D-11, D-12, D-16.

### S6. Reading the PAL script without running it
**Source:** `app/api/tavus/tools/voice-followup/route.test.ts:192-238`: `ts.createSourceFile(...)`, find the named declaration, `runInNewContext(text, { siteUrl, hookKey }, { timeout: 1000 })`. Never `import` the script.
**Apply to:** D-11, and D-12 if it does more than a plain string scan.

### S7. Drift row semantics
**Source:** `lib/tavus-drift.ts:3-4, :82-95`. `text`, `set` and `compare` build rows; `unknown()` is the only result for an unreported value. Tests mutate `live()` and assert `rows.find((r) => r.field === ...)` with `toMatchObject({ status })` plus `hasDrift`.
**Apply to:** D-12, D-13.

### S8. Blank-safe env
**Source:** `.env.example:1-8` (only three valued, non-secret names; everything else blank), `lib/env-example.test.ts:44-48, :87-94`. Server reads use `process.env.X?.trim() || default` (`app/api/tavus/tools/recall-hindsight/route.ts:11-13`). The script reads with `env(name, fallback)` (`scripts/tavus-pal.mjs:28`).
**Apply to:** D-12, D-14.

### S9. Harness hooks and single-run proofs
**Source:**
- Hooks: `stubs/daily-js.ts:13-22` (global decls) and `:303-314` (`window.__qaStopSharing`, `window.__qaSpeak` loop `liveCalls`).
- `run.mjs:1133-1160`: each `QA_*` env runs one flow, writes `<name>.json` to `QA_OUT || results/`, closes the browser and server, and exits `errors === 0 ? 0 : 1`.
- `run.mjs:316-364`: per-scenario records with crash capture.
- Product code is never edited for QA (`entry.tsx:39-40` comment).

**Apply to:** D-10.

---

## No Analog Found

None. Every target has a same-file or sibling analog. One input is missing from the repo: D-13 needs the live Tavus field paths for `GET /v2/pals/{id}/tools` and `GET /v2/documents`, and no captured payload exists under `.planning/tavus/`. The executor must read the Tavus API reference first, as CONTEXT D-13 requires. Use the authored shape at `scripts/tavus-pal.mjs:706-728` as the starting hypothesis only.

## Metadata

**Analog search scope:** `convex/`, `convex/lib/`, `app/api/meetings/**`, `app/api/tavus/**`, `app/ming/kb/**`, `components/draft/`, `components/booking/`, `lib/`, `emails/`, `scripts/`, `docs/ming/`, `MEETINGS-SETUP.md`, `.env.example`, `vitest.config.mts`, `.planning/phases/28-.../qa-harness/`, `.planning/tavus/`.
**Files scanned:** about 60 read in targeted ranges; line anchors re-checked at HEAD 20fc456.
**Pattern extraction date:** 2026-10-12.
