# Phase 34: In-Room Presentation Cues and Speech Guard - Research

**Researched:** 2026-10-13
**Domain:** Tavus CVI presentation signals in a custom Daily call object (Next.js 16 client component), Convex env-carried config, display-side content guard
**Confidence:** HIGH for the code inventory and the documented Tavus signals; MEDIUM for the document-id cue (Tavus documents no such cue, so the path is defensive by design)

Workflow research is off in `.planning/config.json` (`"research": false`); this file is the orchestrator-requested research for the planner. `aimee-34-CONTEXT.md` turns every open choice below into a locked decision (D-01 to D-18) and wins where the two differ.

<user_constraints>
## User Constraints

No discuss-phase CONTEXT.md existed (`skip_discuss: true`); `aimee-34-CONTEXT.md` is the auto-context written alongside this file. The owner decisions that bind this phase (2026-10-13, from the assignment and `.planning/PROJECT.md:139`):

### Locked Decisions
- Code fixes land before the live call (this phase is code only; no Tavus, Daily, Resend, Mobile Message or Hindsight call).
- No price, date, effort or team size on any surface; no invented clients; the brand says SI; nothing unguarded reaches the screen or speech; 0.70 glass.
- No Supabase or Convex-auth work.
- `intake:recentIntake` owner-deferred.

### Claude's Discretion
- Everything in FIX-02, FIX-03 and FIX-04 that the requirement text leaves open (cue source, id-to-chapter map carriage, fallback, guard granularity, placeholder). Decided in `aimee-34-CONTEXT.md`.

### Deferred Ideas (OUT OF SCOPE)
- SMS double opt-in, Hindsight writer, voice consent payload, booking-link privacy (phases 35 to 37).
- Re-provisioning and live verification (phases 38 to 42). CALL-04 confirms FIX-02/03 live.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| FIX-02 | The chapter frame opens when Ming's presentation `screenVideo` track starts and closes when it stops, without the assumed `canvas_show_page`/`canvas_stop` names (F12) | Tavus presentation docs name the `screenVideo` track on the PAL's own participant as the display signal (Finding 1); `slideView` already reads it (`lib/camera-deck.ts:121-136`); the canvas names appear nowhere in the Tavus docs (Finding 2) and are read only at `lib/camera-deck.ts:81-83` |
| FIX-03 | A cue naming a Tavus `document_id` opens the chapter uploaded under that id; an unmapped id keeps the open chapter (or the notes plan) and never opens a page outside that chapter's PDF (F12) | The script uploads each chapter PDF with `document_name` = slug but never writes the ids back (Finding 3); the map can reach the room through a Convex env var returned by `room:joinRoom` (Finding 4); `pageNumber` already clamps (`lib/camera-deck.ts:41-49`) |
| FIX-04 | Ming's lines in the room transcript and captions pass the draft card's banned-content guard before rendering; audio unchanged (F14) | Exactly three render sites print Ming's text (`components/draft/MingRoom.tsx:226`, `:454`, `:1492`) (Finding 5); `BANNED` is already client-importable (`lib/call-scene.ts:2`) (Finding 6) |
</phase_requirements>

## Summary

Tavus documents exactly one signal for a slide the PAL presents: the slide is published as a `screenVideo` track on the same Daily participant as the PAL's face video, and a custom layout shows it by watching `tracks.screenVideo.state` (`off`, then `loading`, then `playable`). The room already does this: `slideView` reads the state, `sharing` drives the main video to the screen track inside the frame rect, and the PiP carries her face (phase 31 amendment A4). What is wrong today is the second path: `applyDeckCue` opens and closes the chapter frame only for tool calls named `canvas_show_page` and `canvas_stop`, with slug, name or URL arguments. Neither name exists anywhere in the Tavus documentation (the Magic Canvas actions are `canvas_show_*` and `canvas_clear`, a different skill). So the fix is a clean cutover: the track is the start and stop signal, and the tool-call path becomes a name-agnostic, defensive `document_id` lookup.

The document-id half needs a map from Tavus document id to chapter slug. `scripts/tavus-pal.mjs` uploads the six chapter PDFs with `document_name` equal to the slug and reuses them by name on every run, so the ids are stable, but it only prints them as a bare list and nothing in the app knows them. The recommended carrier is a Convex env var (`TAVUS_CHAPTER_DOCUMENTS`, `slug=document_id` pairs) that the script prints after provisioning and `room:joinRoom` returns to the page, exactly like `TAVUS_PAL_ID`. A cue whose arguments carry an unmapped `document_id` keeps the chapter already open, else the plan on the notes, with the page clamped to that chapter's PDF.

For FIX-04, Ming's words reach the page in three places only: the caption plate, the stage Live transcript panel and the page-section transcript shown after a call. A single render helper that applies the same `BANNED` regex as the draft card, sentence by sentence, with a fixed placeholder for a held sentence, covers all three. Visitor lines stay verbatim, the audio element is untouched, and the raw lines still feed the genui route, which already drops banned lines server-side.

**Primary recommendation:** Treat `screenVideo` as the only start/stop signal; replace `applyDeckCue` with a pure two-slot stage reducer (visitor pick, Ming cue) plus a name-agnostic `document_id` cue mapped through `TAVUS_CHAPTER_DOCUMENTS`; render every Ming line through one `speechParts` guard built on `BANNED`.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Detect Ming presenting (track start/stop) | Browser / Client (`MingRoom` + `slideView`) | — | The `screenVideo` track exists only in the visitor's Daily call object |
| Decide which chapter is on stage (pick vs cue vs share) | Browser / Client (pure reducer in `lib/camera-deck.ts`) | — | Visitor-local UI state; unit-testable as a pure function |
| Document id to chapter map | Database / Storage (Convex env) | API / Backend (`room:joinRoom` returns it) | Static deployment config, set by the operator from script output, changeable without a redeploy |
| Producing the map | Operator tooling (`scripts/tavus-pal.mjs`) | — | Only the script knows which document id it uploaded for which chapter |
| Speech display guard | Browser / Client (`lib/room-events.ts` helper used by `MingRoom`) | — | Display-only; the speech itself is Tavus audio and stays unchanged |
| Scene generation from transcript | API / Backend (`/api/meetings/genui`) | — | Already drops `BANNED` lines server-side (`lib/call-scene-ai.ts:72`); unchanged |

## Findings

### Finding 1: What Tavus sends while Ming presents (FIX-02)

From the Tavus presentation skill page [CITED: https://docs.tavus.io/sections/conversational-video-interface/skills/presentation], read in full this session:

- "When the PAL presents, the slide is **not** a separate participant in the call. It is published as a `screenVideo` track on the **same participant as the PAL's video** (its face video). Your frontend shows it by watching that participant's `screenVideo` track and rendering it when it becomes playable."
- "`screenState` stays `off` until the PAL starts sharing, then transitions to `loading` and `playable`. Including `loading` lets your layout switch the moment the slide starts coming in instead of waiting for the first frame."
- "The `screenVideo` track is lazy: it does not exist until the PAL starts sharing. Don't block or error on a missing screen track when the call connects."
- PAL participant: "the remote participant with a playable video track. (A Tavus room can also contain a helper participant that has no video and only sends app-messages, so filter on a playable video track rather than taking the first remote participant.)"
- Config fields: `document_ids` (required), `slides_trigger` (`on_demand` or `walk_the_deck`), `prompt`. No event, tool name or payload for slide changes is documented on this page or anywhere else in the docs: `rg -il "screenVideo|slide_changed|present_slide|show_slide|presentation\.|slide_index|page_number|current_slide" /` over the Tavus docs filesystem returns only the presentation and browser-use skill pages, and neither documents a slide event.

The browser-use skill page [CITED: https://docs.tavus.io/sections/conversational-video-interface/skills/browser-use] confirms the same mechanism ("The live browser is published the same way the Presentation skill publishes slides: as a `screenVideo` track on the same participant as the PAL's video") and adds: "The PAL publishes a single screen-share track. It shows either the live browser or a slide at any given moment, never both at the same time."

Historical repo evidence agrees: live probes recorded "a reported screen-share tile after a slide request" [VERIFIED: MEETINGS-SETUP.md:151].

The repo already implements this reading. `lib/camera-deck.ts:134` [VERIFIED, read this session]:

```ts
  const screen: SlideScreen = raw === "playable" || raw === "loading" ? raw : "off";
```

and `components/draft/MingRoom.tsx:1071` [VERIFIED]:

```ts
    attachTrack(mainVideoEl, sharing ? palTrack(pal, "screenVideo") : chapter ? null : palTrack(pal, "video"));
```

`syncView` re-reads the participants on `participant-joined`, `participant-updated`, `track-started`, `track-stopped`, `joined-meeting` and `selected-devices-updated` (`MingRoom.tsx:965-975`). The phase 31 UI-SPEC amendment A4 places the shared slide in `layout.frame` with `objectFit: contain` and the PiP clear of it (`aimee-31-UI-SPEC.md:650-656`), and the priority rule is "shared slide, then chapter, then Ming ... the chapter returns when sharing stops" (`aimee-31-UI-SPEC.md:350`).

**Conclusion:** the track path already opens the slide with her face in PiP and closes it when the track stops. FIX-02's remaining work is to make the track the only start/stop signal, so that a chapter opened by a cue closes with the share, and to delete the name-based path.

### Finding 2: The canvas names are undocumented (F12)

- `lib/camera-deck.ts:81-83` [VERIFIED]:

```ts
  const tool = name.trim().toLowerCase();
  if (tool === "canvas_stop") return null;
  if (tool !== "canvas_show_page") return undefined;
```

- The slug and URL argument readers, `lib/camera-deck.ts:57-69` [VERIFIED], read `args.slug`, `args.chapter`, `args.name`, `args.document_name`, `args.document_id` (as a slug), `args.url` and `args.document_url`. The audit names these as part of F12: "Deck cues assume Tavus tool names canvas_show_page/canvas_stop and slug or URL arguments." [VERIFIED: .planning/milestones/v2.0-MILESTONE-AUDIT.md:605]
- Every `canvas_*` name in the Tavus docs belongs to Magic Canvas: `canvas_show_text`, `canvas_show_question`, `canvas_show_input`, `canvas_show_image`, `canvas_show_chart`, `canvas_show_calendar`, `canvas_show_alert`, `canvas_show_scheduling_embed`, `canvas_clear` (docs filesystem `rg -o "canvas_[a-z_]+"` over `/sections`, this session). `canvas_show_page` and `canvas_stop` do not appear. The Magic Canvas components page says these "built-in LLM functions such as `canvas_show_question`" are added "when the skill is attached" [CITED: https://docs.tavus.io/sections/conversational-video-interface/magic-canvas/components].
- The documented `conversation.tool_call` app-message shape [CITED: https://docs.tavus.io/sections/onboarding-guide/tool-calling-examples]:

```json
{
  "message_type": "conversation",
  "event_type": "conversation.tool_call",
  "conversation_id": "<conversation_id>",
  "properties": {
    "name": "get_current_time",
    "arguments": "{\"location\": \"New York\"}",
    "tool_call_id": "call_abc123"
  }
}
```

  `properties.arguments` is a JSON string. App messages are capped at 4 KB [CITED: https://docs.tavus.io/sections/conversational-video-interface/pal/llm-tool-delivery].
- The repo's own `swc_*` tools use `delivery: { app_message: false, api: ... }` (`scripts/tavus-pal.mjs:712-714`) [VERIFIED], so none of them reaches the room as an app-message.
- Current uses of the two names outside planning docs: `lib/camera-deck.ts:82-83`, `lib/camera-deck.test.ts` (12 call sites), `lib/room-events.test.ts:55-64,128`, and the harness `run.mjs:998,1034,1063` [VERIFIED: grep this session].

Whether the presentation skill also emits some `conversation.tool_call` carrying a `document_id` is not documented [ASSUMED: possible, by analogy with Magic Canvas actions reaching the client as tool calls with a `tool_call_id`, per the cvi-ui SDK error `missing_tool_call_id` "A Canvas invocation arrived without a `tool_call_id`"]. FIX-03 is therefore a defensive path: it must work if such a cue appears and must be harmless if it never does.

### Finding 3: What the script provisions (FIX-03)

All [VERIFIED: scripts/tavus-pal.mjs, read this session]:

- `:699` `const CHAPTERS = ["how-we-build", ...PLAN_IDS];` with `PLAN_IDS = Object.keys(BUILD_PLANS)` (`:44`). `Object.keys(BUILD_PLANS)` equals `PLAN_IDS` from `convex/lib/draft.ts` (`lib/ming-plans.test.ts:18`: `expect(Object.keys(BUILD_PLANS)).toEqual([...PLAN_IDS]);`), and `convex/lib/draft.ts:6` is `export const PLAN_IDS = ["video-intake", "convex-and-supabase", "rag-assistant", "consented-voice", "member-dashboard"] as const;`.
- `:1051-1071` `upsertPresentationDoc(name, existing)`: `const url = \`${siteUrl}/ming/presentations/${name}.pdf\`;`, `const found = existing.find((item) => item.document_name === name);` (recrawl and reuse, returning `found.document_id`), else `createDocument({ document_url: url, document_name: name, tags: [TAG], crawl }, name)` returning `created.document_id`. `:19` `const TAG = "swc-ming";`.
- `:1073-1086` `upsertPresentations()` returns a bare `ids` array; `:1186-1191` the `--skip-documents` path rebuilds it with `CHAPTERS.map((name) => tagged.find((doc) => doc.document_name === name)?.document_id).filter(Boolean)`. Both drop the slug association.
- `:1097-1105` attaches `presentation` with `config: { document_ids: presentationIds, slides_trigger: slidesTrigger, prompt: ... }`; `:50` `const slidesTrigger = env("TAVUS_SLIDES_TRIGGER", "on_demand");`. The prompt is "Show only the chapter that matches the plan being discussed: ... One chapter at a time. No prices, dates, effort or team size. Say it is a draft Ove confirms in writing. If the visitor cannot see the slides, say so and speak the beats."
- `:1251` only prints `Presentations: ${presentationIds.join(", ")}`. No document id is written to the repo, the Convex env or anywhere the room can read.
- `--check` already lists tagged documents (`liveReadyDocumentNames = (await listTaggedDocuments())` at `:1320`) and feeds `diffPal` in `lib/tavus-drift.ts:229`.

Ids are stable across re-provisioning because existing documents are reused by `document_name`; they change only if a chapter document is deleted in Tavus.

### Finding 4: Carrying the map to the room

Options assessed:

| Option | Verdict | Why |
|--------|---------|-----|
| Convex env `TAVUS_CHAPTER_DOCUMENTS`, printed by the script, returned by `room:joinRoom` | **Recommended** | Same operator pattern as `TAVUS_PAL_ID` ("Next: npx convex env set --prod TAVUS_PAL_ID ..." at `scripts/tavus-pal.mjs:1255`; Sydney targeting at `MEETINGS-SETUP.md:95`); takes effect without a redeploy; no provider call at join; `--check` can compare it with the live tagged documents |
| Runtime lookup (`GET /v2/documents?tags=swc-ming`) inside `joinRoom` | Rejected | Adds a Tavus call and failure mode to the join critical path (including the rejoin path at `convex/room.ts:145`, which today makes no provider call) |
| Committed generated file written by the script | Rejected | Needs a commit and a second deploy after provisioning, which inverts the v2.2 rule "the v2.2 code is merged and deployed to production ... before re-provisioning" (`.planning/STATE.md:169`) |
| `NEXT_PUBLIC_*` Vercel env | Rejected | Inlined at build time, so every change needs a rebuild |

Carriage points [VERIFIED, read this session]:

- `convex/lib/room.ts:42-44`:

```ts
export type JoinResult =
  | { ok: true; url: string; name: string; conversationId: string }
  | { ok: false; reason: JoinFailure; opensAt?: number };
```

- `convex/room.ts` returns `ok: true` at `:145` (rejoin), `:166` (adopted uncertain room) and `:206` (new room).
- `lib/room-session.ts:1` `export type BrowserRoom = { url: string; name: string; conversationId: string };` and `components/draft/MingRoom.tsx:892` maps the join result: `return { url: result.url, name: result.name, conversationId: result.conversationId };`.
- `convex/meetings.test.ts:1517,1538,1569,1603,1698,1819` assert the join result with `toEqual({ ok: true, url: URL1, name: "Ada", conversationId: "conv1" })`. Omitting the new field when the map is empty keeps these exact.
- `lib/env-example.test.ts` fails when code reads an env name missing from `.env.example` (`process.env.NAME` and the script's `env("NAME")` are both scanned), and only three names may carry values. `scripts/convex-env.mjs:4-15` holds the `KEYS` list `npm run convex:env` sets.
- `convex/lib/room.ts:1-2`: "Pure and dependency-free so the Convex claim and the page button apply the same rules." Importing `PLAN_IDS` from `./draft` keeps it pure (`convex/lib/draft.ts` imports only a type from `./recap`).

### Finding 5: Every place Ming's speech reaches the page (FIX-04)

The room listens for Daily `app-message` only for speech (`MingRoom.tsx:932-942,965`); `lib/room-events.ts` turns `conversation.utterance` and `conversation.utterance.streaming` into `TranscriptLine`s (`who`, `text`, `final`, `interrupted`). `TranscriptLine.text` is rendered verbatim at exactly three sites [VERIFIED: grep `{line.text}|{lastLine.text}` this session]:

| Site | Where | When visible |
|------|-------|--------------|
| `MingRoom.tsx:226` | `Transcript` page section (`role="log"`) | Outside a session: after a call, and in the over/early/unsupported states (`MingRoom.tsx:1136,1569-1647`) |
| `MingRoom.tsx:454` | `TranscriptPanel` stage panel (`role="log"`, column or sheet) | During a session |
| `MingRoom.tsx:1492` | Caption plate (`data-zone="caption"`, `aria-hidden`) | During a session, last line only |

Checked and not a page surface for Ming's speech:

- Daily `transcription-message` events: not subscribed (listener list `MingRoom.tsx:965-975`).
- Tavus closed captions: `enable_closed_captions: true` (`convex/lib/tavus.ts:148`) only lets a client display captions; with custom DailyJS components the client must render them from app-messages [CITED: https://docs.tavus.io/api-reference/conversations/create-conversation]. The caption plate is that rendering. Nothing is burned into the video.
- The voice room sets no `enable_closed_captions` (`convex/lib/tavus.ts:218-223`) and is not this page.
- The genui deck and board: `lib/call-scene-ai.ts:72` `if (!who || !text || BANNED.test(text)) continue;` drops banned transcript lines before the model, and `sceneIsSafe` checks the output (`lib/call-scene.ts:98-100`).
- Magic Canvas cards: the room renders nothing for non-cue tool calls (`MingRoom.tsx:936-941`), so no canvas text reaches this page.
- Emails (owner recap `keyExcerpts` uses visitor turns only, `lib/recap.ts:163-166`): not the page; out of scope.

### Finding 6: The draft card's guard

`convex/lib/draft.ts:25-37` [VERIFIED]: `BANNED` is one case-insensitive, non-global `RegExp` (so `.test` is stateless) joining: `\$`; `\b(?:price|rate|cost|week|dollars?|aud|usd|bucks|ballpark)\b`; `\b\d{4}-\d{2}-\d{2}\b`; `\bteam of\b`; `` `\b${NUMBER}\s*(?:people|engineers|weeks?|days?|months?|hours?|sprints?|fortnights?)\b` ``; `` `\b${NUMBER}\s*[km]\b` ``; `\bper\s+(?:hour|day|week|month|year)\b`. `cleanBeat` (`:130`) normalises, then `BANNED.test`. The card's blocked line is `blocked: "I can't put a price or a date on the card. Ove confirms that in writing."` (`:80`).

`BANNED` already runs client-side: `lib/call-scene.ts:2` imports `{ BANNED, cleanBeat }` from `@/convex/lib/draft`, and `MingRoom` imports `buildCallScene` from it.

Probe this session (`npx tsx -e` over `BANNED.test`):

```
true "The first slice takes about two weeks."
true "Ove follows up this week."
true "That would cost around $40k."
false "We could ship by March."
true "A first-rate stack."
true "It is a team of three."
true "Roughly 1.5m in revenue."
true "We need three engineers."
false "I will check that next Tuesday."
false "Ove confirms this in writing."
false "(Ove confirms this in writing.)"
false "Costs vary."
true "about 6 sprints"
true "2026-10-13"
```

So the guard over-blocks some harmless words ("this week", "first-rate") and misses month and weekday dates ("by March", "next Tuesday") and plurals such as "Costs". FIX-04 binds the room to "the same banned-content guard as the draft card", so the regex is not changed here; the gap is an owner question.

## Standard Stack

No new dependency. Existing, version-verified this session:

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| next | 16.3.6 (`package.json`) | App Router host for `MingRoom` (client component) | Project framework; this phase touches no route, layout or Next API |
| react | 19.2.8 | `useMemo`, effects in `MingRoom` | Project framework |
| @daily-co/daily-js | ^0.93.0 | Call object, `participants()`, `app-message`, track events | What Tavus rooms run on |
| convex | (project) | `room:joinRoom` action, env | Project backend |
| vitest | 5.0.3 | Unit tests (`node` and `convex` edge-runtime projects) | Project test runner |

**Installation:** none.

## Package Legitimacy Audit

Not applicable: the phase installs no external package.

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none

## Architecture Patterns

### System Architecture Diagram

```
Tavus PAL (presentation skill)                     scripts/tavus-pal.mjs (operator)
   | publishes screenVideo on Ming's seat              | upserts chapter PDFs (document_name = slug)
   | may emit conversation.tool_call {document_id}?    | prints TAVUS_CHAPTER_DOCUMENTS=slug=id,...
   v                                                   v
Daily call object (visitor browser)              Convex env (Sydney prod) --> room:joinRoom
   |-- track-started/stopped, participant-updated      returns chapterDocuments {id: slug} (omitted if empty)
   |       -> slideView -> sharing (loading|playable)        |
   |-- app-message                                           v
   |       -> parseRoomMessage                         BrowserRoom.chapterDocuments
   |            |-- utterance/streaming -> lines (raw state) -----------------------+
   |            '-- tool_call {arguments} -> deckCue(args, chapterDocuments, ...)   |
   v                                                                                 v
Stage reducer (lib/camera-deck.ts): { pick, cue }             speechParts(line) (lib/room-events.ts)
   pick: visitor chips / Show this chapter                       ming: BANNED per sentence -> held placeholder
   cue:  mapped id -> chapter; unmapped -> shown chapter          visitor: verbatim
         or notes plan; page clamped                              |
   share end -> cue cleared, pick kept                            v
   shown = cue ?? pick                                     caption plate / Live transcript panel / page transcript
   |
   v
Stage: sharing ? screen track in frame rect + PiP : shown ? chapter iframe frame + PiP : face
```

### Recommended file changes

```
lib/camera-deck.ts            # deckCue, stage reducer helpers; delete applyDeckCue, slugFromArgs, slugFromUrl
lib/camera-deck.test.ts       # rewrite cue tests to document_id, reducer tests, legacy-name negative test
lib/room-events.ts            # tool_call drops name; speechParts / HELD_SPEECH guard
lib/room-events.test.ts       # guard tests; tool_call parse without name
convex/lib/room.ts            # CHAPTER_SLUGS, parseChapterDocuments, JoinResult.chapterDocuments?
convex/room.ts                # include chapterDocuments on every ok result
convex/meetings.test.ts       # joinRoom with and without TAVUS_CHAPTER_DOCUMENTS
lib/room-session.ts           # BrowserRoom.chapterDocuments
components/draft/MingRoom.tsx # stage reducer state, share-end effect, data-zone frame on shared slide, guarded render
lib/tavus-drift.ts (+ test)   # "chapter documents" row
scripts/tavus-pal.mjs         # keep slug->id pairs, print env line, --check row
scripts/convex-env.mjs        # KEYS += TAVUS_CHAPTER_DOCUMENTS
.env.example, MEETINGS-SETUP.md
qa-harness: stubs/daily-js.ts (__qaStartSharing), stubs/convex-react.ts (join fixture map), run.mjs (QA_CUES cells, QA_SPEECH), README.md
```

### Pattern 1: Pure stage reducer for the two chapter slots
**What:** `{ pick: CameraDeck | null; cue: CameraDeck | null }`, shown chapter `cue ?? pick`; transitions `pick(slug)`, `hide()`, `cue(args, documents, activePlanId)`, `shareEnded()`.
**When to use:** every chapter state change in `MingRoom`; it replaces the single `chapter` state and `applyDeckCue`.
**Why:** the repo has no component test environment (vitest projects are `node` and `edge-runtime`, `vitest.config.mts`), so behaviour must live in pure `lib` functions to be unit-tested, as `slideView`, `reportChapterPick` and `stageLayout` already do.

### Pattern 2: One render choke point for speech
**What:** a `speechParts(line)` helper returning `{ text, held }[]`, cached per line object in a module `WeakMap` (`applyRoomMessage` replaces only the changed line object, so unchanged lines are never re-scanned), and one small renderer used by all three sites.
**Why:** three hand-written render sites drift; a single helper plus a grep gate (`{line.text}` and `{lastLine.text}` absent from `MingRoom.tsx`) keeps them aligned.

### Anti-Patterns to Avoid
- **Matching on a guessed tool name** (any name): this is F12 itself. Recognise a cue only by a `document_id` argument.
- **Phrase-level masking:** masking only the regex match leaks the amount (`$` alone matches, so "$50,000" would render as "[held]50,000"). Hold the whole sentence.
- **Regex lookbehind in client code:** `(?<=...)` throws a `SyntaxError` at parse on older iOS Safari (support arrived in Safari 16.4) [ASSUMED: compatibility table, not verified this session], which would break the whole room module. Use lookahead or a manual scan.
- **Guarding at ingestion:** rewriting `lines` state would feed placeholders to `/api/meetings/genui`. Keep state raw and guard at render.
- **Persisting a cue chapter past the share:** a cue chapter outliving the track is the exact symptom FIX-02 forbids ("when the track stops the frame closes").

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Banned-content detection | A room-specific regex or word list | `BANNED` from `convex/lib/draft.ts` | FIX-04 requires "the same banned-content guard as the draft card"; one regex, one policy |
| Finding Ming's seat and share state | New participant scanning | `slideView` (`lib/camera-deck.ts:121-136`) | Already follows the Tavus guidance (playable-video seat, `loading` counts) and is unit-tested |
| Page clamping | New clamp logic | `pageNumber` (`lib/camera-deck.ts:41-49`) | Already clamps to each chapter's real page count, with an exhaustive sweep test (`lib/camera-deck.test.ts:88-110`) |
| Chapter allowlist | String checks | `chapterSlug` / `openChapter` | The iframe `src` must only ever be `/ming/presentations/<allowlisted>.pdf` |
| Env file handling | Custom loader | `scripts/convex-env.mjs` `KEYS` | Existing operator path (`npm run convex:env`) |

## Runtime State Inventory

The cutover removes the name-based cue path; runtime state checked:

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| Stored data | None. No Convex table stores cue names or document ids (cue state is visitor-local React state) | None |
| Live service config | Tavus: the six chapter documents under `swc-ming` (ids unknown to the repo, stable by name). No Tavus tool named `canvas_*` is provisioned (grep of `scripts/` this session) | Phase 38 operator sets `TAVUS_CHAPTER_DOCUMENTS` in Sydney Convex from the script output (coordination note for PROV-05/PROV-06) |
| OS-registered state | None | None |
| Secrets/env vars | New non-secret `TAVUS_CHAPTER_DOCUMENTS` (Convex). Document ids are opaque and useless without `TAVUS_API_KEY` | Add to `.env.example` (blank), `scripts/convex-env.mjs` `KEYS`, `MEETINGS-SETUP.md` |
| Build artifacts | Harness `dist/`, `results/`, `shell.html` are generated and deleted before lint (aimee-33 pattern) | Regenerate when running the harness; never commit |

## Common Pitfalls

### Pitfall 1: A cue chapter that survives the share
**What goes wrong:** Ming presents, the share stops, and the room keeps showing an iframe chapter.
**Why it happens:** cue and pick share one slot today; `canvas_stop` was the only clear and it never arrives.
**How to avoid:** separate slots; a `sharing` true-to-false transition clears only `cue`.
**Warning signs:** after `__qaStopSharing()` the `iframe[title^="Chapter deck:"]` remains without a visitor pick.

### Pitfall 2: Stray document ids
**What goes wrong:** some other built-in tool call carries a `document_id` (for example a knowledge document) and the unmapped fallback opens the notes plan.
**Why it happens:** the fallback opens the notes plan when nothing is open (FIX-03 wording).
**How to avoid:** accept only a non-empty string `document_id` at the top level of the parsed arguments; the fallback never leaves the allowlist and never moves focus or the notes pick, so the worst case is the plan already under discussion appearing as a chapter.

### Pitfall 3: Cue-before-track flash
**What goes wrong:** a cue lands before the track's first `loading` state and the iframe paints briefly before the slide.
**How to avoid:** accepted (no grace timer); `loading` counts as sharing, so the window is one track negotiation.

### Pitfall 4: Sentence splitting breaks a banned phrase
**What goes wrong:** a split inside "1.5 weeks" yields "1." and "5 weeks"; the second still matches, but a contrived straddle could pass per-sentence and match whole.
**How to avoid:** after holding sentences, test the joined kept text once more; if it matches, hold the whole line. Invariant: no rendered non-held text ever matches `BANNED`.

### Pitfall 5: Over-blocking reads as missing words
**What goes wrong:** "this week" or "first-rate" trips `BANNED`, and a harmless sentence shows the placeholder.
**How to avoid:** accepted by FIX-04 ("same guard"); the audio is unchanged and the placeholder says Ove confirms in writing. Widening or narrowing `BANNED` is an owner decision.

### Pitfall 6: Performance on long calls
**What goes wrong:** re-scanning up to `MAX_LINES` (200) lines of up to 4,000 chars on every streaming event.
**How to avoid:** cache guard results per line object (WeakMap); only the changed line is re-scanned.

### Pitfall 7: Exact-equality join tests
**What goes wrong:** adding a required `chapterDocuments` breaks six `toEqual` assertions in `convex/meetings.test.ts`.
**How to avoid:** include the field only when the parsed map is non-empty.

## Code Examples

Shapes only; names and values below are decided in `aimee-34-CONTEXT.md`. Every in-repo value used is quoted in the findings above.

### Name-agnostic document_id cue
```ts
// lib/camera-deck.ts (sketch)
export function deckCue(
  args: Record<string, unknown> | null,
  documents: Readonly<Record<string, string>>,
  shown: CameraDeck | null,
  activePlanId: string | null,
): CameraDeck | undefined {
  const id = typeof args?.document_id === "string" ? args.document_id.trim() : "";
  if (!id) return undefined;
  const slug = chapterSlug(documents[id]) ?? chapterSlug(shown?.slug) ?? chapterSlug(activePlanId);
  if (!slug) return undefined;
  return { slug, page: pageNumber(args?.page ?? args?.page_number, slug) };
}
```
Note: `documents` must be read with an own-property check (for example `Object.hasOwn(documents, id)`) so an id such as `__proto__` or `constructor` cannot resolve through the prototype.

### Sentence-level speech guard
```ts
// lib/room-events.ts (sketch)
import { BANNED } from "@/convex/lib/draft";
export const HELD_SPEECH = "(Ove confirms that in writing.)";
export type SpeechPart = { text: string; held: boolean };
// Boundaries: a run of . ! ? followed by whitespace or the end (lookahead only).
const BOUNDARY = /[.!?]+(?=\s|$)/g;
```

### Env parsing
```ts
// convex/lib/room.ts (sketch)
export const CHAPTER_SLUGS = ["how-we-build", ...PLAN_IDS] as const;
// "how-we-build=d123,video-intake=d456" -> { d123: "how-we-build", d456: "video-intake" }
export function parseChapterDocuments(raw: string | undefined): Record<string, string>;
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Tool calls named `canvas_show_page`/`canvas_stop` with slug or URL args open and close the chapter | `screenVideo` track state is the only start/stop signal; `document_id` cues map through the provisioned ids | This phase | The room follows only documented Tavus signals |
| Ming's lines rendered verbatim | Ming's lines rendered through `BANNED` per sentence | This phase | No banned phrase appears as text; audio unchanged |
| Presentation ids printed as a bare list | Printed as `slug=document_id` pairs for `TAVUS_CHAPTER_DOCUMENTS`, checked by `--check` | This phase | The room can map a cue id to its chapter |

**Deprecated/outdated:**
- `applyDeckCue`, `slugFromArgs`, `slugFromUrl`: removed (clean cutover, no alias).
- The comment "Tavus document ids are not written back by the provisioning script" (`lib/camera-deck.ts:72-74`): replaced.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | The presentation skill may also emit a `conversation.tool_call` whose arguments include `document_id` (and maybe `page`) | Finding 2 | Low: if it never does, the cue path is dormant and the track path carries FIX-02; if it uses a different key, the cue is ignored (no wrong chapter). CALL-04 records the real payload |
| A2 | The page argument, if any, is named `page` or `page_number` | Code Examples | Low: only the fallback iframe page changes; while the track plays, Tavus renders the page itself |
| A3 | Regex lookbehind is unsupported before iOS Safari 16.4 | Anti-patterns | Low: the recommendation (lookahead only) is safe either way |
| A4 | Tavus document ids stay stable across re-provisioning (reuse by `document_name`) | Finding 3 | Medium: if a chapter document is recreated, the env copy goes stale; `--check` reports it as drift when the operator exports the variable |

## Open Questions (RESOLVED)

1. **Should `BANNED` also catch month names, weekdays and plural cost words?**
   - What we know: the probe shows "by March", "next Tuesday" and "Costs vary" pass today.
   - What's unclear: whether the owner wants the room to be stricter than the card. Changing `BANNED` also changes the draft card, the PDF, the scenes and the genui filter.
   - Recommendation: keep `BANNED` unchanged in this phase (FIX-04 says "same guard"); owner decides on a later, global change.
   - Disposition: RESOLVED. Locked by D-13; recorded in plan 02 non_goals and pinned by the over-block and under-block UI-SPEC rows.
2. **Does the presentation skill emit any app-message while presenting?**
   - What we know: nothing is documented; the track is.
   - Recommendation: CALL-04 (phase 40) logs the observed payload and records it in `lib/room-events.test.ts`, as the v2.0 integration audit already asked (W17, `29-AUDIT-INTEGRATION-V2.0.md:65`).
   - Disposition: RESOLVED (deferred). Deferred to phase 40 (CALL-04), per the CONTEXT deferred list and VALIDATION manual-only.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | vitest, tsx, scripts | yes | v24.18.0 | — |
| vitest | unit tests | yes | 5.0.3 | — |
| Google Chrome | phase-28 harness | yes | 153.0.8010.36 (`/usr/bin/google-chrome`) | — |
| puppeteer-core | phase-28 harness | yes | global install at `/root/.local/share/reflex/bun/install/global/node_modules/puppeteer-core` (`run.mjs:17`) | — |
| Tavus, Daily, Convex prod | live behaviour | not used in this phase | — | Harness stubs synthesise the documented payload shapes |

**Missing dependencies with no fallback:** none.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | vitest 5.0.3; projects `convex` (edge-runtime, `convex/**/*.test.ts`) and `node` (`lib/**/*.test.ts`, `app/**/*.test.ts`) |
| Config file | `vitest.config.mts` |
| Quick run command | `npx vitest run lib/camera-deck.test.ts lib/room-events.test.ts` |
| Full suite command | `npm test` |
| Browser proof | `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/`: `node shell.mjs && node build.mjs`, then `QA_CUES=1 node run.mjs`, `QA_SPEECH=1 node run.mjs`, `QA_KEYBOARD=1 node run.mjs`, `QA_RESIZE=1 node run.mjs` |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| FIX-02 | Share end clears the cue slot and keeps the pick; shown = cue ?? pick; sharing wins the stage | unit | `npx vitest run lib/camera-deck.test.ts` | yes (extend) |
| FIX-02 | A tool call named `canvas_show_page` (slug or URL args) or `canvas_stop` changes nothing | unit | `npx vitest run lib/camera-deck.test.ts` | yes (rewrite) |
| FIX-02 | No production code reads the canvas names | static | `grep -rn "canvas_show_page\|canvas_stop" lib components app convex scripts --include=*.ts --include=*.tsx --include=*.mjs` lists only the negative test in `lib/camera-deck.test.ts` | — |
| FIX-02 | Track start shows the slide in the frame rect with PiP live; track stop removes frame and PiP, face live, same session | browser | `QA_CUES=1 node run.mjs` cells `share-frame-open` (1440x900, 390x844), `share-frame-stop` | no (Wave 0 hook `__qaStartSharing`) |
| FIX-02 | A visitor pick made while sharing returns when the share ends (phase 31 rule kept) | browser | `QA_KEYBOARD=1 node run.mjs` `chapter-while-sharing` | yes |
| FIX-03 | Mapped id opens its chapter; unmapped id keeps the shown chapter, else the notes plan, else nothing; no `document_id` does nothing | unit | `npx vitest run lib/camera-deck.test.ts` | yes (rewrite) |
| FIX-03 | No cue resolves a page outside the chapter PDF (sweep over every chapter, mapped and fallback paths, `page` and `page_number`) | unit | `npx vitest run lib/camera-deck.test.ts` | yes (rewrite of `:88-110`) |
| FIX-03 | `parseChapterDocuments`: valid pairs, unknown slugs, bad ids, duplicates, blanks, prototype keys | unit | `npx vitest run lib/camera-deck.test.ts` (imports `@/convex/lib/room`) | no (new cases) |
| FIX-03 | `joinRoom` returns `chapterDocuments` on new, rejoin and adopted rooms when the env is set; omits it when unset | convex | `npx vitest run convex/meetings.test.ts -t "chapter documents"` | yes (new case) |
| FIX-03 | `--check` row: unknown when env absent, ok when equal, drift when different; meet only | unit | `npx vitest run lib/tavus-drift.test.ts` | yes (extend) |
| FIX-03 | New env name listed in `.env.example` | unit | `npx vitest run lib/env-example.test.ts` | yes |
| FIX-03 | Mapped cue opens the iframe chapter at the clamped page; unmapped cue opens the notes plan; cue then share then stop closes the frame | browser | `QA_CUES=1 node run.mjs` cells `cue-doc-open`, `cue-page-clamp`, `cue-unmapped`, `cue-share-stop`, `cue-legacy-ignored` | no (Wave 0 fixture map) |
| FIX-04 | No rendered non-held text matches `BANNED` (invariant sweep); sentence-level hold; adjacent holds merge; straddle holds the line; visitor lines verbatim; streaming growth; placeholder is `BANNED`-clean | unit | `npx vitest run lib/room-events.test.ts` | yes (extend) |
| FIX-04 | Render sites use the guard only | static | `grep -n "{line.text}\|{lastLine.text}" components/draft/MingRoom.tsx` returns nothing | — |
| FIX-04 | A spoken banned sentence never appears in the caption plate or the Live transcript log, the clean sentence does, the visitor's "$50k" line shows verbatim | browser | `QA_SPEECH=1 node run.mjs` cells `speech-caption`, `speech-log` (1440x900, 390x844) | no (new proof) |

### Sampling Rate
- **Per task commit:** the quick run command for the files the task touched.
- **Per wave merge:** `npx tsc --noEmit -p .`, `npm run lint`, `npm test`.
- **Phase gate:** the above plus `npm run build`, `node scripts/tavus-pal.mjs --dry-run` and `--dry-run --outbound` (prompt estimates unchanged, both under 5,000), then the harness `QA_CUES=1`, `QA_SPEECH=1`, `QA_KEYBOARD=1`, `QA_RESIZE=1` and the full sweep; delete harness `dist/`, `results/`, `shell.html` before lint.

### Wave 0 Gaps
- [ ] `stubs/daily-js.ts`: `FakeCall.startSharing()` (flips a `shareOn` flag so `participants()` reports `screenVideo: playable` with the slide track, then emits `participant-updated` and `track-started`) and `window.__qaStartSharing`.
- [ ] `stubs/convex-react.ts`: the `ok` join fixture carries `chapterDocuments` for six fake ids (`qa-doc-<slug>`).
- [ ] `run.mjs`: replace the three canvas-name cue cells; add `QA_SPEECH`.
- [ ] No framework install.

## Security Domain

`security_enforcement: true`, ASVS level 1.

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | Unchanged: the card token is the room credential |
| V3 Session Management | no | Unchanged |
| V4 Access Control | no | The map is non-secret config returned only to a token holder's join |
| V5 Input Validation | yes | App-message payloads are untrusted: `parseRoomMessage` type guards, `document_id` string check with own-property lookup, slug allowlist (`chapterSlug`), page clamp (`pageNumber`); env pairs validated in `parseChapterDocuments` |
| V6 Cryptography | no | — |
| V8 Data Protection | yes | Display-side `BANNED` guard on Ming's lines; transcript stays in the browser (existing copy) |
| V14 Output Encoding | yes | Transcript renders as React text nodes, never HTML (`MingRoom.tsx:392` comment "Transcript text renders as text nodes only, never HTML") |

### Known Threat Patterns

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Spoofed app-message opening an arbitrary URL in the iframe | Tampering | `src` is built only from an allowlisted slug: `/ming/presentations/${chapter.slug}.pdf#page=${chapter.page}` |
| Prototype-key id (`__proto__`, `constructor`) resolving through the map | Tampering | Own-property lookup; parser builds a null-prototype object or `Map` |
| Oversized arguments | Denial of service | Tavus caps app-messages at 4 KB; `parseRoomMessage` already caps speech at `MAX_TEXT` 4000 |
| Banned commitment text shown as if agreed | Repudiation / information | Sentence hold with "(Ove confirms that in writing.)" |
| Document ids exposed to the browser | Information disclosure | Accepted: opaque ids, useless without `TAVUS_API_KEY` (Convex only) |

## Sources

### Primary (HIGH confidence)
- Tavus docs (docs filesystem and search via the tavus-docs MCP, read-only, this session): `/sections/conversational-video-interface/skills/presentation` (full page), `/sections/conversational-video-interface/skills/browser-use`, `/sections/onboarding-guide/tool-calling-examples`, `/sections/conversational-video-interface/pal/llm-tool-delivery`, `/sections/conversational-video-interface/magic-canvas/components`, `/api-reference/conversations/create-conversation`, `/sections/event-schemas/` listing.
- Repo files read this session: `lib/camera-deck.ts`, `lib/camera-deck.test.ts`, `lib/room-events.ts`, `lib/room-events.test.ts`, `components/draft/MingRoom.tsx` (1-1670), `convex/lib/draft.ts`, `convex/lib/room.ts`, `convex/room.ts` (grep), `convex/lib/tavus.ts:104-232`, `scripts/tavus-pal.mjs` (sections cited), `scripts/convex-env.mjs`, `lib/env-example.test.ts`, `lib/tavus-drift.ts:16-60`, harness `stubs/daily-js.ts`, `stubs/convex-react.ts`, `run.mjs:975-1090`, `checks.mjs:115-188`, `aimee-31-UI-SPEC.md` (sharing rules), `MEETINGS-SETUP.md`.

### Secondary (MEDIUM confidence)
- `.planning/phases/29-milestone-audit-gap-closure/29-AUDIT-INTEGRATION-V2.0.md:65` (W17) for the earlier recognition of the same gap.

### Tertiary (LOW confidence)
- Assumptions A1 to A3.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - no new dependency; versions read from `package.json` and `npx vitest --version`.
- Architecture: HIGH for the track path (documented and already implemented); MEDIUM for the document-id path (requirement-driven, undocumented upstream).
- Pitfalls: HIGH - each grounded in a read line or a probe.

**Research date:** 2026-10-13
**Valid until:** 2026-11-12 (Tavus docs move quickly; re-check the presentation page before phase 40)
