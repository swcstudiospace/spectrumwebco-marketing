# Phase 34: In-Room Presentation Cues and Speech Guard - Context

**Gathered:** 2026-10-13
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss). The decisions below come from the owner's v2.2 decisions (2026-10-13), requirements FIX-02, FIX-03 and FIX-04 (audit F12 and F14), the Tavus documentation and a read-only scouting pass. File:line evidence and doc citations for every item are in `aimee-34-RESEARCH.md`.

<domain>
## Phase Boundary

Make a slide Ming presents show in the room from the signal Tavus documents (her `screenVideo` track), map a Tavus `document_id` cue to the chapter the provisioning script uploaded under that id, and stop Ming's price, date, effort or team-size phrases from showing as text in the room transcript and captions (FIX-02, FIX-03, FIX-04; audit F12, F14).

In scope: `lib/camera-deck.ts`, `lib/room-events.ts`, `lib/room-session.ts`, `components/draft/MingRoom.tsx`, `convex/lib/room.ts`, `convex/room.ts`, `lib/tavus-drift.ts`, `scripts/tavus-pal.mjs`, `scripts/convex-env.mjs`, `.env.example`, `MEETINGS-SETUP.md`, their tests, and the phase-28 QA harness.

Out of scope:
- Any live provider action: no Tavus, Daily, Resend, Mobile Message or Hindsight call, no provisioning run without `--dry-run`, no recrawl, no deploy. Setting `TAVUS_CHAPTER_DOCUMENTS` in Sydney Convex is phase 38 operator work.
- Ming's system prompt, tool schemas and the presentation skill config (prompt budget, re-provisioning in phase 38).
- Changing the `BANNED` regex itself (it is the draft card's guard; see Deferred).
- Rendering Magic Canvas cards, emails and the recap, Supabase, `intake:recentIntake`.
</domain>

<decisions>
## Implementation Decisions

### Presentation signal and stage (FIX-02)

- **D-01 [research]:** Ming's `screenVideo` track is the only start and stop signal for a presented slide (FIX-02). The room keeps reading it through the existing `slideView` (`loading` or `playable` means sharing, anything else is face-only), exactly as the Tavus presentation skill page documents. Track start shows the slide in the frame rect with her face in the PiP (phase 31 amendment A4, unchanged); track stop ends the presentation.
  - Rejected: keeping `canvas_show_page`/`canvas_stop` as a secondary path (undocumented; F12 says remove), and reacting to Magic Canvas `canvas_clear` (a different skill).
- **D-02 [research]:** Clean cutover of the name-based path (FIX-02).
  - Delete `applyDeckCue`, `slugFromArgs`, `slugFromUrl` and both name branches in `lib/camera-deck.ts`. Slug, chapter, name, document_name, url and document_url arguments no longer open anything.
  - `RoomMessage`'s tool call becomes `{ kind: "tool_call"; arguments: Record<string, unknown> | null }`. A non-empty `properties.name` is still required for an event to count as a tool call, but the name is not carried.
  - Rewrite the comment at `lib/camera-deck.ts:72-74`.
  - The two names may appear only in one negative unit test in `lib/camera-deck.test.ts` and in the harness `cue-legacy-ignored` cell. Test fixtures that only need some tool call use a neutral name.
- **D-03 [research]:** The stage holds two chapter slots (FIX-02, FIX-03), as pure helpers in `lib/camera-deck.ts`:
  - `StageDeck = { pick: CameraDeck | null; cue: CameraDeck | null }`. The shown chapter is `cue ?? pick`.
  - A visitor pick (chip, Plan panel, notes "Show this chapter") sets `pick` to `openChapter(slug)` and clears `cue`. An unknown slug leaves the deck unchanged.
  - Hide chapter clears both slots.
  - A cue (D-09) sets `cue` and never touches `pick`.
  - A share ending (sharing goes from true to false) clears `cue` only. A pick made before or during the share comes back, so the phase-31 line "Your chapter comes back when she stops" stays true.
  - The session leaving clears `cue`.
  - The phase-31 rules are kept: a shared slide wins the stage over any chapter; a cue never moves focus; only visitor picks report to the notes (`reportChapterPick` keeps its contract).
  - Rejected: one slot with an origin flag (it cannot restore the visitor's pick after a cue), and clearing a cue on a timer.
- **D-04 [research]:** `MingRoom` wiring (FIX-02).
  - Replace `useState<CameraDeck | null>` with `useState<StageDeck>`. Derive `chapter` as the shown chapter, and let every current reader of `chapter` keep reading it: `presenting`, the frames and iframes, `PlanPanel`, `ChaptersPanel`, the scene stamp, the genui body and the attach effect.
  - A share-end effect keyed on `sharing`, with a previous-value ref, applies the share-end helper on true to false.
  - The `changed()` not-joined branch also clears `cue`.
  - `showChapter` and `hideChapter` go through the helpers. The chapter report effect fires only on visitor picks.
- **D-05 [research]:** The shared slide is observable as the frame, with no visual change (FIX-02).
  - While `sharing`, the main `<video>` carries `data-zone="frame"`; outside sharing the attribute is absent. "Frame open" then means the same thing for the shared slide and the chapter iframe (`checks.mjs` already exempts `frame` from the band while presenting).
  - Its `aria-label` becomes `` `The slide ${AGENT} is sharing` `` with `` `: ${chapterTitle(cue.slug)}` `` appended when a cue chapter is known.
  - Geometry, PiP, glass, z-order and copy are unchanged.
  - Rejected: adding a glass header around the shared slide. It is not required by FIX-02 and would reopen the phase-31 geometry.

### Document id map (FIX-03)

- **D-06 [research]:** The map travels in the Convex env var `TAVUS_CHAPTER_DOCUMENTS` (FIX-03). It is non-secret. Its format is comma-separated `slug=document_id` pairs, for example `how-we-build=d123,video-intake=d456`. This follows the `TAVUS_PAL_ID` pattern: the script prints it, the operator sets it, and it takes effect without a redeploy.
  - Rejected:
    - a runtime `GET /v2/documents` inside `joinRoom` (adds a provider call to the join path);
    - a committed generated file (a second deploy after provisioning inverts the code-before-provisioning order);
    - a `NEXT_PUBLIC_*` Vercel env (rebuild per change);
    - a JSON value (shell quoting in `npx convex env set`).
- **D-07 [research]:** The parser and formatter live in `convex/lib/room.ts`, which stays pure (FIX-03).
  - `export const CHAPTER_SLUGS = ["how-we-build", ...PLAN_IDS] as const`, importing `PLAN_IDS` from `./draft`.
  - `parseChapterDocuments(raw: string | undefined): Record<string, string>` maps document_id to slug:
    - trim the value and split it on `,`;
    - split each pair at its first `=`;
    - the slug must be in `CHAPTER_SLUGS`, and the id must match `/^[A-Za-z0-9_-]{1,64}$/`;
    - skip blank or malformed pairs;
    - when a slug or an id repeats, the first occurrence wins;
    - build the result on a null-prototype object;
    - never throw.
  - `formatChapterDocuments(pairs: { slug: string; id: string }[]): string` is the inverse and is the only writer of the format. The script imports it through `tsImport`, like its other `../convex/lib/*.ts` loads.
- **D-08 [research]:** `room:joinRoom` returns the map (FIX-03).
  - Parse `process.env.TAVUS_CHAPTER_DOCUMENTS` once per call.
  - Every `ok: true` return (rejoin, adopted uncertain room, new room) adds `chapterDocuments` only when the map is non-empty, so the six existing exact `toEqual` join assertions stay valid.
  - `JoinResult`'s ok branch gains `chapterDocuments?: Record<string, string>`.
  - `BrowserRoom` gains `chapterDocuments: Readonly<Record<string, string>>`, defaulting to `{}`. `MingRoom`'s `openRoom` passes it through.
  - The room reads the map from the current `session`, and the client re-validates every slug through `chapterSlug`.
- **D-09 [research]:** Cue recognition is name-agnostic (FIX-03). `deckCue(args, documents, shown, activePlanId): CameraDeck | undefined`:
  - Only a non-empty string top-level `arguments.document_id` (trimmed) makes a tool call a cue. The tool name is ignored.
  - A mapped id (own-property lookup) resolves to that chapter.
  - An unmapped id resolves to the shown chapter (`cue ?? pick`), else the `activePlanId` chapter, else `undefined` (no change).
  - The page comes from `page`, then `page_number`, through the existing `pageNumber` clamp for the resolved slug. No cue can name a page outside that chapter's PDF or a chapter outside the allowlist.
  - Arguments without `document_id` (including slug or URL arguments) do nothing.
  - While sharing, a cue updates the cue slot (the chip is pressed, the share is labelled, the scene follows), but the screen track keeps the stage.
- **D-10 [research]:** Fallbacks when a signal is missing (FIX-02, FIX-03):
  - **No track and no cue:** Ming's face stays and the visitor's chips work. Ming's presentation prompt already says "If the visitor cannot see the slides, say so and speak the beats", so the prompt does not change.
  - **A cue without a track:** the existing chapter iframe frame opens on the resolved chapter. It stays until Hide chapter, a visitor pick, another cue, a share ending or the session leaving. There is no grace timer.
  - **`TAVUS_CHAPTER_DOCUMENTS` unset or empty:** every id is unmapped and resolves by D-09. The track path is unaffected.
  - **A track stuck in `loading`:** still counts as sharing, per Tavus guidance (unchanged).
- **D-11 [research]:** The script prints the map, and `--check` verifies it (FIX-03).
  - `upsertPresentations` and the `--skip-documents` branch return `{ slug, id }` pairs instead of bare ids. `document_ids` in the presentation config stays the same list of ids.
  - On a meet-profile provisioning run (not `--outbound`, `--dry-run` or `--check`), print `TAVUS_CHAPTER_DOCUMENTS=<value>` and `Next: npx convex env set --prod TAVUS_CHAPTER_DOCUMENTS <value>` beside the existing `Presentations:` line. Print them on every such run, not only on create.
  - `--check` (meet only) adds a `chapter documents` row through `diffPal`:
    - the live value comes from the ready tagged documents whose `document_name` is a chapter;
    - the expected value is `env("TAVUS_CHAPTER_DOCUMENTS")` in the script's own environment;
    - if that is absent, the row is unknown and prints the live value;
    - if it equals the live value as a map, the row is ok; otherwise it is drift.
  - Add `chapterDocuments?: string` to `PalExpectation` and `liveChapterDocuments: Record<string, string> | null` to `PalLive`.
- **D-12 [research]:** Env and docs plumbing (FIX-03).
  - `.env.example` gains a blank `TAVUS_CHAPTER_DOCUMENTS=` beside the Tavus names.
  - `scripts/convex-env.mjs` adds it to `KEYS`.
  - `MEETINGS-SETUP.md` explains the variable in the Tavus PAL section and the Convex env list. It is set on Sydney `loyal-scorpion-703` like `TAVUS_PAL_ID`.
  - The harness README lists the new hooks and cells.

### Speech guard (FIX-04)

- **D-13 [owner]:** The guard is `BANNED` from `convex/lib/draft.ts`, unchanged: FIX-04 says "the same banned-content guard as the draft card" (FIX-04).
  - It applies to Ming's lines (`who === "ming"`) only. Visitor lines render verbatim.
  - Rejected: a stricter room-only list (it would diverge from the card) and guarding the visitor's own words.
- **D-14 [research]:** The guard holds whole sentences (FIX-04). `speechParts(line): SpeechPart[]` in `lib/room-events.ts`, with `SpeechPart = { text: string; held: boolean }`:
  - Split Ming's text at a run of `.`, `!` or `?` followed by whitespace or the end of the text. Use lookahead or a manual scan, never lookbehind.
  - Each sentence that `BANNED.test`s becomes held, and adjacent held sentences merge into one part.
  - If the joined non-held text still matches `BANNED`, return one held part for the whole line.
  - A clean line returns one part equal to `line.text`.
  - Invariant: the concatenated non-held text never matches `BANNED`.
  - Cache results per line object in a module `WeakMap`.
  - Rejected: masking only the regex match (`$` alone matches, so the amount would still show), and holding whole turns.
- **D-15 [research]:** The placeholder is `HELD_SPEECH = "(Ove confirms that in writing.)"` (FIX-04) (amended after UI review fix 1).
  - It mirrors the card's `SAY.blocked` ending "Ove confirms that in writing.", and a unit test asserts it is `BANNED`-clean.
  - It renders as `<em>` in the surface's secondary colour (`GLASS_TEXT_SECONDARY` on glass; `#7c7094` in the page section, as `(interrupted)` does), with a space between parts.
  - The streaming ` …` suffix and ` (interrupted)` stay after the parts.
  - A fully held line keeps its row or caption and its speaker label, so no turn disappears and transcript ids and scroll anchors are unchanged.
  - A held part whose immediate kept neighbour already says what the placeholder says (an `Ove … in writing` follow-up matching `/\bove\b[^.!?]*\bin writing\b/i`) is dropped instead, so a refusal never prints twice. Only held parts go, so the invariant is untouched, and a lone held part always stays.
- **D-16 [research]:** One render choke point (FIX-04).
  - One small renderer (for example `SpeechText`) built on `speechParts` replaces the three verbatim sites: `MingRoom.tsx:226` (page transcript), `:454` (stage transcript panel) and `:1492` (caption plate).
  - The `lines` state stays raw. `/api/meetings/genui` keeps receiving raw final lines, and the server already drops `BANNED` lines (`lib/call-scene-ai.ts:72`).
  - Audio, `attachTrack` and Daily are untouched.
  - Gate: `{line.text}` and `{lastLine.text}` no longer appear in `MingRoom.tsx`.
- **D-17 [research]:** These surfaces need no guard (FIX-04 inventory):
  - Daily `transcription-message` is not subscribed.
  - Tavus closed captions in a custom call object are the app-message stream the caption plate already renders.
  - The voice room has captions off and is not this page.
  - The genui deck and board are guarded server-side and by `sceneIsSafe`.
  - Magic Canvas cards are not rendered in this room.
  - Emails are not the page.

### Tests (FIX-02, FIX-03, FIX-04)

- **D-18 [research]:** Extend the existing suites and harness; no new framework.
  - **`lib/camera-deck.test.ts`:**
    - rewrite the cue tests for `deckCue` and the `StageDeck` helpers (pick, hide, cue, share end, precedence, pick survives a cue and a share);
    - keep the exhaustive page sweep over every chapter, on the mapped route and both fallback routes, for `page` and `page_number`;
    - add one negative test that `canvas_show_page` with slug or URL arguments and `canvas_stop` change nothing;
    - test `parseChapterDocuments` and `formatChapterDocuments`: round trip, unknown slug, bad id, duplicates, blanks, `__proto__` and `constructor` ids.
  - **`lib/room-events.test.ts`:** tool calls parse without a name, using neutral fixture names. Guard tests:
    - the invariant sweep over the probe phrases in RESEARCH Finding 6;
    - sentence holding and merging;
    - the straddle case;
    - streaming growth;
    - visitor lines verbatim;
    - `HELD_SPEECH` is clean.
  - **`convex/meetings.test.ts`:** `joinRoom` with `TAVUS_CHAPTER_DOCUMENTS` set returns `chapterDocuments` on the new, rejoin and adopted paths, and omits it when unset.
  - **`lib/tavus-drift.test.ts`:** the `chapter documents` row in its three states.
  - **`lib/env-example.test.ts`:** must pass unchanged.
  - **Harness stubs:**
    - `stubs/daily-js.ts` gains `FakeCall.startSharing()` (sets a `shareOn` flag so `participants()` reports `screenVideo: playable` with the slide track, then emits `participant-updated` and `track-started`) and `window.__qaStartSharing`;
    - the `ok` join fixture in `stubs/convex-react.ts` carries `chapterDocuments` with ids `qa-doc-<slug>` for all six chapters.
  - **`QA_CUES=1` cells** replace the three canvas-name cells:
    - `share-frame-open` at 1440x900 and 390x844: the shared slide carries `data-zone="frame"`, the PiP is live, presenting;
    - `share-frame-stop`: no frame, no PiP, face live, same session;
    - `cue-doc-open`: `qa-doc-member-dashboard` gives src `/ming/presentations/member-dashboard.pdf#page=1`;
    - `cue-page-clamp`: `qa-doc-video-intake` at page 7 gives the exact title `Chapter deck: Video intake` and a src ending `#page=1`;
    - `cue-unmapped`: an unknown id with nothing open gives the live-plan card's `video-intake`;
    - `cue-share-stop`: a mapped cue, then a share start, then a share stop leaves no iframe, not presenting, face live;
    - `cue-legacy-ignored`: `canvas_show_page` with a slug opens nothing; with a chapter open, `canvas_stop` keeps it;
    - `camera-error-alert` is unchanged.
  - **New `QA_SPEECH=1` proof (`speech.json`) at 1440x900 and 390x844:**
    - `__qaSpeak("The first slice takes about two weeks. Then Ove confirms the plan in writing.", "pal")`: the caption plate and the Live transcript log never contain "two weeks", and contain "(Ove confirms that in writing.)" and "Then Ove confirms the plan in writing.";
    - `__qaSpeak("Our budget is about $50k.", "visitor")`: the line shows verbatim.
  - `QA_KEYBOARD=1` `chapter-while-sharing` must pass unchanged.

### Claude's Discretion

- Plan split and wave order. `components/draft/MingRoom.tsx` is touched by the stage wiring (D-04, D-05, D-08) and by the guard rendering (D-16). `lib/room-events.ts` is touched by D-02 and D-14. Give each shared file one owner per wave, or sequence the plans. A natural split:
  1. stage reducer, map carriage and `MingRoom` stage wiring;
  2. speech guard;
  3. script, drift row, env and docs;
  4. harness.
- Exact helper names, whether `manualRef` stays (as long as cues never report), the `WeakMap` versus another per-line cache, and harness cell names.
</decisions>

<code_context>
## Existing Code Insights

### Files by item
- **FIX-02:**
  - `lib/camera-deck.ts`: `slideView` `:121-136`; `applyDeckCue` `:75-91` with the names at `:81-83`; `slugFromArgs`/`slugFromUrl` `:51-70`; `pageNumber` `:41-49`; `reportChapterPick` `:94-97`.
  - `components/draft/MingRoom.tsx`:
    - chapter state `:637`, `sharing` `:644`, `presenting` `:648`;
    - `showChapter` `:767-779`, report effect `:781-785`, `hideChapter` `:789-792`;
    - `syncView` and `appMessage` `:924-942`, listeners `:965-975`;
    - attach effect `:1071-1074`;
    - frame flags `:1161-1162`, main video `:1312-1321`, chapter frames `:1371-1420`;
    - `ChaptersPanel` sharing line `:335-339`.
- **FIX-03:**
  - `convex/lib/room.ts:42-44` (`JoinResult`);
  - `convex/room.ts:145,166,206` (ok returns);
  - `lib/room-session.ts:1` (`BrowserRoom`);
  - `MingRoom.tsx:892` (join mapping);
  - `scripts/tavus-pal.mjs`: `CHAPTERS` `:699`, `upsertPresentationDoc` `:1051-1071`, `upsertPresentations` `:1073-1086`, skip-documents branch `:1186-1191`, presentation attach `:1097-1105`, output `:1240-1257`, check `:1261-1370`;
  - `lib/tavus-drift.ts:16-59,229-286`;
  - `scripts/convex-env.mjs:4-15`;
  - `.env.example` (Tavus names near `:40-43`);
  - `MEETINGS-SETUP.md:50-105,161-167`.
- **FIX-04:**
  - `lib/room-events.ts` (parser, `TranscriptLine`);
  - `MingRoom.tsx`: `Transcript` `:194-237` (render `:226`), `TranscriptPanel` `:419-514` (render `:454`), caption `:1471-1500` (render `:1492`);
  - `convex/lib/draft.ts:25-37` (`BANNED`) and `:80` (`SAY.blocked`).
- **Harness:** `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/`: `stubs/daily-js.ts` (hooks `:333-354`, `participants()` `:300-310`, `cue()` `:252-260`), `stubs/convex-react.ts:37-48` (join fixture), `run.mjs:969-1090` (`cueCells`), `run.mjs:1292-1310` (proof switches), `checks.mjs:115-188` (zones and band), `README.md:129-190,270-290`.

### Established Patterns
- Pure, unit-tested `lib` helpers drive `MingRoom`; there is no component test environment (vitest projects are `node` and `edge-runtime`).
- Text that reaches speech or the screen passes `cleanBeat`/`BANNED`; `BANNED` is already imported client-side by `lib/call-scene.ts`.
- Server env is read as `process.env.X?.trim()`; `.env.example` lists every code-read name, blank (`lib/env-example.test.ts`).
- Operator-set Convex config is printed by the script as a `Next: npx convex env set --prod ...` line (`scripts/tavus-pal.mjs:1255`).
- The harness drives production paths through `window.__qa*` stub hooks and writes per-scenario records; product code is never edited for QA. Its generated `dist/`, `results/` and `shell.html` are deleted before lint.

### Integration Points
- Daily `app-message` feeds both the transcript reducer and the cue path in one listener (`MingRoom.tsx:932-942`); the share state comes from `participants()` on track and participant events.
- `room:joinRoom` result, then `RoomSession` `openRoom`, then `session` in `MingRoom`.
</code_context>

<specifics>
## Specific Ideas

- **Gates after every wave:** `npx tsc --noEmit -p .`, `npm run lint`, `npm test`.
- **Phase gate:** the wave gates plus `npm run build`, `node scripts/tavus-pal.mjs --dry-run` and `--dry-run --outbound` (the prompts are unchanged and stay under 5,000 tokens), then the harness `QA_CUES=1`, `QA_SPEECH=1`, `QA_KEYBOARD=1`, `QA_RESIZE=1` and the full sweep.
- **Static checks:**
  - `grep -rn "canvas_show_page\|canvas_stop" lib components app convex scripts` lists only the negative test in `lib/camera-deck.test.ts`;
  - `grep -n "{line.text}\|{lastLine.text}" components/draft/MingRoom.tsx` returns nothing.
- **Phase 38 coordination (not owner-only):** PROV-06's Convex env list should include `TAVUS_CHAPTER_DOCUMENTS`, set from the provisioning output. PROV-05's `--check` gains the `chapter documents` row, which reports unknown unless the operator exports the variable for the check.
- **Copy:** `HELD_SPEECH` is the only new visible string. The aria-label suffix reuses `chapterTitle`. No price, date, effort or team size, no client names, and the brand line "SI Solutions Architect" is unchanged.
</specifics>

<deferred>
## Deferred Ideas

- **Widening `BANNED`:** `BANNED` does not catch month names, weekdays or "Costs" ("by March", "next Tuesday" and "Costs vary" pass today). Changing it changes the draft card, the PDF, the scenes and the genui filter at once, so the owner decides (see the open question).
- **Recording the real payload:** record any presentation app-message actually observed on the live call in `lib/room-events.test.ts` (phase 40, CALL-04; v2.0 audit W17).
- **Magic Canvas in the custom room:** its cards are not rendered here. Rendering them needs its own guard pass.
- **Presentation skill drift check:** a `--check` row comparing the live presentation skill's `document_ids` with the chapter documents.
- **Cue-before-track grace timer:** a timer that avoids a brief iframe paint before the slide track arrives.
- **Tool results for cues:** sending a `conversation.tool_result` for presentation cues. The skill is built in, and Tavus documents no result for it.
</deferred>

---

*Phase: aimee-34-in-room-presentation-cues-and-speech-guard*
*Context gathered: 2026-10-13*
