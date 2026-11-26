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

## Authorized Cross-Phase Audit Closeout Addendum

Task `Tphase34-evidence`; correlation `ut-mvvqwxsa-84f89805`. The parent authorizes this existing-artifact gap-closure addendum before new HTTP/async implementation dispatch. It is not a fifth replay of the four summarized phase-34 plans, a new milestone, or a claim that the audit findings were original FIX-02/03/04 requirements. The shared requirements register carries the cross-phase provenance; the existing plan-04 addendum defines observable acceptance and the review addendum records disposition versus execution.

The current audit identities are lens-qualified. In particular lens1/F6 is the canonical-link fallback finding, not the historical consent-payload F6 behind FIX-01; lens3/T1 is notification input shape, not the already-shipped newsletter lens6/T1.

| Current audit identity | Existing provenance and boundary | Exact source/test cohort and dispatch state |
|------------------------|----------------------------------|---------------------------------------------|
| lens1/F2 | Phase 53 auth-event/recovery protection; preserve AUF-04 redaction and phase 36 booking privacy. Ingress consistency is authorized cross-phase hardening, not a new phase-34 FIX requirement. | `lib/auth/core/rate-limit.ts`, `lib/auth/core/rate-limit.test.ts`. Parent reports isolated implementation; integrated verification still open. No extra meeting-hash caller rewrite is authorized by this two-file cohort. |
| lens1/F3 | Public/authenticated request boundaries across booking, newsletter, contact and voice; preserve existing supported content types and signed-byte authentication. | Exact C00..C06/C11 cohorts now mapped by the A03 contract addendum below; helper-first dependencies apply. |
| lens1/F6 | Outbound invitation/newsletter and stored URL authority; phase 54 AOA-01/02 PKCE redirects are a separate cookie-origin responsibility. FIX-01's historical F6 is unrelated. | Exact C00..C04/C07..C09 cohorts mapped below. Configured canonical already wins; deployment host poisoning remains an inference, not reproduced exploitation. |
| lens1/F7 | Malformed request shape at booking/contact/newsletter/repo-access boundaries; preserve phase 36 FIX-07 and existing authorization/limiter/honeypot behavior. | Exact C00..C04 helper/caller cohorts mapped below, including contact's direct JSON bypass; no competing parser convention. |
| lens2/EH-1 | Phase 43 SCR-03 preserves other motion behavior; phase 32 3D behavior remains intact. Cached-import recovery itself is cross-phase audit closeout, not originally specified by SCR-03 or FIX-02. | READY: `components/MotionRuntime.tsx`, `e2e/motion-recovery.spec.ts`. No retry loop or disabling site-wide motion/3D. |
| lens2/EH-2 | Outbound voice once-only/persistence lifecycle; preserve phase 37 FIX-01 consent and phase 37.1 MEM-02 identity gates without treating them as requirements for this new failure case. | Exact C10/C11 lifecycle cohorts mapped below: ONE serial owner, C11 also owns outbound F3. No intermediate deployment, blind redial or log-only repair. Design/security review remains open. |
| lens2/EH-3 | Phase 36 booking flow and FIX-07 link privacy; conflict recovery is an additional audit failure path, not proof that FIX-07 originally required malformed-409 handling. | READY: `components/booking/BookingFlow.tsx`, `e2e/booking-conflict.spec.ts`. Keep success validation, ownership/abort/unmount and focus handling. |
| lens3/T1 | Existing meeting-notification delivery surface from phase 27/booking follow-up; preserve phase 40 MAIL-01..03 acceptance rather than claiming those live checks are complete. | `app/api/meetings/notify/route.ts`, `app/api/meetings/notify/route.test.ts`. Parent reports isolated implementation; integrated verification still open. |
| lens4/E5 | Existing environment inventory and phase 37 FIX-08 preflight operator setup; inventory accuracy is cross-phase documentation closeout, not a new FIX requirement. | READY: `.env.example`, `README.md`. Document blank optional build control and browser test setup; no scanner rewrite or wiring-only test. |

READY means provenance and acceptance are ready for parent-controlled dispatch, not implemented, tested, approved or deployed. F2/T1 implementation reports likewise are not current gate evidence. The initial HTTP mapping hold is superseded only by the exact A03 contract/dependency register below; normal assignment/review gates, C09 handback and C10/C11 single-owner rules remain binding.
> Orchestrator reconciliation (2026-11-06, not a verifier result; no status changed): the READY entries above for lens2/EH-1, lens2/EH-3 and lens4/E5 are superseded, and Tmeta31-og needs no dispatch. The verified state and its evidence are in the dated note in `.planning/STATE.md`, after the "Ready for parent-controlled dispatch" entry.

Unchanged boundaries: no live calls/messages/provisioning, no dependency/spend or SEO regeneration by this writer; reserve the room allocation; preserve site-wide 3D, Ethereum/Solana/other-wallet catch-all, Reown build gating, CAPTCHA off and deferred `intake:recentIntake`. External CALL-04, DEV-01..07 and owner/provider decisions remain open. Phase 35 refresh remains held until the final phase-34 evidence/hook gates are green.


## Separately Authorized Documentation Social-Image Gap

Parent task `Tmeta31-og`, correlation `ut-mvvqwxsa-84f89805`, separately authorizes a `/docs`-specific Open Graph image as phase-50-related SEO consistency closeout. It is **outside** the original 89 audit rows and nine repair identities, not a new milestone or invented requirement. Exact implementation scope: new `app/docs/opengraph-image.tsx` only; reuse existing `lib/og.tsx` exports and the authored Documentation title/description from `app/docs/page.tsx`. Other source paths are read-only references.

Source inspection: `app/docs/page.tsx:11-14` defines "Documentation" and its existing description with `pageMetadata`; `lib/seo.ts:77-104` sets social title/description without a page image; the docs directory currently contains only `page.tsx`; `app/opengraph-image.tsx:1-10` is a generic home/services card. Thus this is not a claim that root image fallback is absent: root fallback exists, but is not documentation-specific. Existing section routes such as `app/guides/opengraph-image.tsx` show the shared OG helper pattern.

READY for parent-controlled assignment: add only the docs image route with `alt`, `size = OG_SIZE`, `contentType = OG_TYPE` and the existing `ogImage` renderer; do not change authored absolute home titles, article 60-character contracts, SEO builders, editorial copy, generated SEO artifacts or dependencies. Main must verify the built `/docs` metadata selects the page-specific image and its response is a real correctly sized image carrying the existing Documentation copy. Read-only source evidence is not a build/browser pass or external publication.


## Exact HTTP / Async Boundary Contract Addendum

Artifact of record: `local://ut-mvvqwxsa-84f89805-boundary-contract.json`, A03 task `Tasync31-boundary-contract`, design `HTTP-INPUT-ORIGIN-CLOSEOUT`, revision 1 (`helper_contract`, `protocol_and_ordering`, `origin_contract`, `eh2_durable_pending_contract`, `cohorts`, `release_and_review`). It is a read-only implementation design, not a published API contract, gate approval, implemented repair or test result. This addendum satisfies the pre-edit provenance dependency; A01 still owns canonical assignments, design/security co-review and ordered dispatch. Existing historical requirements remain preservation anchors as recorded above.

### Exact source/test cohorts and dependencies

Every cohort has at most five write paths. New test paths below are planned, not claimed existing.

| Cohort / current audit IDs | Exact write paths | Prerequisite |
|---------------------------|-------------------|--------------|
| C00 / F3, F7, F6 | `lib/http.ts`; new `lib/http.test.ts`; `lib/auth/core/body.ts`; `lib/auth/core/body.test.ts` | This provenance; ONE shared-helper owner |
| C01 / F3, F7, F6 | `app/api/contact/route.ts`; `app/api/contact/route.test.ts`; `app/api/newsletter/route.ts`; `app/api/newsletter/route.test.ts` | C00 |
| C02 / F3, F7, F6 | `app/api/meetings/route.ts`; `app/api/meetings/route.test.ts` | C00; separate from EH-3 UI owner |
| C03 / F3, F7, F6 | `app/api/account/repo-access/route.ts`; `app/api/account/repo-access/route.test.ts`; `app/api/account/newsletter/route.ts`; new `app/api/account/newsletter/route.test.ts` | C00 |
| C04 / F3, F7, F6 | `app/api/newsletter/send/route.ts`; `app/api/newsletter/send/route.test.ts` | C00 |
| C05 / F3 | `app/api/voice/xai/route.ts`; `app/api/voice/xai/route.test.ts`; `app/api/voice/twiml/route.ts`; `app/api/voice/twiml/route.test.ts` | C00 |
| C06 / F3, revision-1 subset only | `app/api/tavus/tools/pace/route.ts`; `app/api/tavus/tools/pace/route.test.ts` | NOT full F3 coverage; shared tool reader and all 12 tool migrations remain held for revision 2 |
| C07 / F6 | `app/api/auth/email-hook/route.ts`; `app/api/auth/email-hook/route.test.ts` | C00; origin-only, existing body protocol unchanged |
| C08 / F6 | `app/newsletter/confirm/route.ts`; new `app/newsletter/confirm/route.test.ts` | C00 |
| C09 / F6 | `app/ming/kb/route.ts`; `app/ming/kb/route.test.ts` | C00 AND explicit KB-owner handback of latest test bytes; no stale whole-file overwrite |
| C10 / EH-2 | `convex/voice.ts`; `convex/lib/outbound.ts`; `convex/outbound.test.ts`; `lib/outbound-call.test.ts` | One EH-2 owner reserved for C10+C11; design/security co-review pending |
| C11 / F3, EH-2 | `app/api/voice/outbound/route.ts`; `app/api/voice/outbound/route.test.ts`; `MEETINGS-SETUP.md` | C00 + C10, SAME EH-2 owner; no deployment between C10/C11 |

### Helper, protocol and origin constraints

- Extract additive `readBoundedBytes(request, maxBytes)` from the existing `lib/auth/core/body.ts` stream loop; preserve `readBoundedText`/`BoundedText` for current consumers, including UTF-8/BOM behavior. Count actual bytes, accept exactly N and reject N+1 (including absent/understated length), stop/cancel at overflow, release reader ownership in `finally`, and propagate read errors into the parse boundary. Do not tee/clone/read an unbounded body before the limit or claim control over platform chunk allocation.
- Existing `readBody(request, maxBytes = 65536)` keeps JSON versus native formData semantics on bounded bytes, original Content-Type/multipart boundary, binary/File entries and last-entry-wins duplicates. JSON must be a non-null non-array record. One small typed error/discriminant distinguishes malformed 400 from overflow 413; retain domain 422, quota 429 and availability/provider statuses. All six consumers migrate catch mapping, including removal of contact's JSON bypass, before deployment.
- Explicit proposed byte budgets, not measured provider maxima: normal 65536; broadcast 131072; outbound 8192; pace 32768; xAI 65536; TwiML 32768; existing auth email-hook 32768 unchanged. No truncation.
- Keep account auth/email/store checks before reading; broadcast remains parse-before-owner (do not invent early auth there). Outbound auth 401 before reading, overflow 413, existing malformed/domain 422 preserved. Pace auth 401 then bounds, malformed/missing-conversation cue response remains 200. xAI bounds before signature; under-limit invalid signature 401, signed malformed/irrelevant JSON ACK 200. TwiML keeps config 401 and missing-meeting XML hangup 200 before read, current canonical TwiML URL/parsed-param signature semantics, successful XML response and no bridge mutation on overflow. Keep exact signed raw text, whitespace, BOM and multibyte behavior; no claim that arbitrary invalid UTF-8 signatures survive decoding.
- Retain `origin(request)` unchanged for cookie/browser redirects: OAuth start/callback/confirm/signout, newsletter unsubscribe and the browser-redirect leg of newsletter confirm. Add `canonicalOrigin()` in `lib/http.ts` without a Request input for seven public emitted/stored consumers: meeting API, newsletter subscribe API, account newsletter API, newsletter send API, auth email hook appUrl, newsletter confirm's welcome-mail base, and KB manifest. Use trimmed nonblank configured HTTP(S) origin or `site.url`; invalid configuration is an error, never request-authority fallback. Preserve local/preview PKCE and existing redirect allowlist/safeNext; no wildcard/forwarded-host trust. Recovery already intentionally canonical and stays unchanged.

### EH-2 durable lifecycle, not a log-only workaround

A committed existing `outboundCalls` claim is durable pre-dial intent. Existing dialing/bridging rows remain pending until explicit settlement rather than expiring at 15 minutes; existing terminal states and separate live two-hour policy stay. Return claimId and replace the sole route-only `markDialed` caller/export with a guarded claim-fenced settlement mutation (proposed `settleOutboundClaim`), checking explicit negative results as well as throws. Keep authenticated call-end `finishOutbound(meetingId)` distinct and callback bind/bridge behavior intact. No alias/shim or schema/queue/cron is introduced.

No confirmed claim means no dial. Accepted dial plus unconfirmed settlement returns the proposed honest 202 `{ok:true,id,persistence:"pending"}` rather than release/failure/redial; confirmed acceptance keeps 200. Unknown provider outcome (status 0/network/5xx or nominal 2xx with no usable id) stays `dial_unknown` 502 and pending. Only definite non-placement may settle failed; failed settlement retains the block and exposes pending. Configuration failure after claim never dials. Diagnostics contain only bounded hop/reason, not phone, token or raw provider body.

Real Convex tests must show one dial across persistence failure and time beyond the old deadline, concurrent claim exclusion, old-claim fencing, terminal-state safety and callback progression. Pending without callback is cleared only by an authorized operator with authoritative evidence through the same fenced settlement; absent evidence it remains blocked. The runbook must state this deliberate availability-versus-no-second-ring tradeoff, not invent an automatic recovery service or claim a live reconciliation.

Provenance is now exact; dependency/review holds are not waived. C09 waits for KB handback. C10/C11 require a single reserved owner and proposed 202/internal-settlement design review (A10 co-review pending). Deploy only the complete union after all six readBody consumers, seven canonical consumers and both EH-2 portions land. Main alone exercises focused helper/routes/Convex/auth suites, new EH-1/EH-3 browser proofs, union types/preflight and lifecycle gates; baseline results are not future repair proof.

Parent handback update: A01 reports C09's latest `app/ming/kb/route.test.ts` handback is integrated by Main and no writer currently owns it. The explicit KB-handback prerequisite in the cohort table is therefore reported satisfied; C09 still depends on C00 and must retain the integrated fixture bytes. Exact C00/C10 provenance is ready for parent-controlled assignment, with the C10/C11 same-owner and pending design/security-review responsibilities unchanged.

## F3 Scope Correction — Revision 2 Required Before Reader Dispatch

This parent correction takes precedence over revision-1 representative-only wording and any earlier claim that C00..C11 fully map F3. The original F3 authorization covers **all Tavus tools**, not just pace. Parent source search reports twelve tool routes calling `readToolBody(await request.json().catch(...))`; `readToolBody` currently accepts an already parsed unknown value, not a Request, so a parser-only helper change cannot bound the stream. Additional affected ingress includes GenUI POST (`app/api/meetings/genui/route.ts`) and Tavus webhook (`app/api/tavus/webhook/route.ts`), alongside the already mapped HTTP/contact bypass, outbound, TwiML and xAI readers. These parent-reported findings are not test execution.

Only the unchanged C00 byte/http four-path contract and C10 backend four-path contract are separately provenance-ready at this point. Revision-1 C06 pace-only is explicitly **not F3 completion**. The shared bounded tool reader, all twelve migrations and explicit GenUI/webhook cohorts remain HELD until A03 revision 2 supplies exact source/test paths, per-route authorization/parse/status behavior and payload budgets. GenUI/webhook must accommodate real long-call/30-minute transcript payloads, not inherit a tiny tool cap. No missing route names, limits or status envelopes are invented while the exact inventory is pending.

Phase 34/F3 stays open. This is the same `Tphase34-evidence` attempt-2 owner continuing; the earlier BLOCKED draft was not ingested per A01, and handover `Tphase34-evidence.2` predates this correction. No self-unblock, new owner, narrowed completion, fresh pass or phase-35 advance is implied.

## Exhaustive F3 Reader Mapping — A03 Revision 2

Authoritative proposed design: `local://ut-mvvqwxsa-84f89805-boundary-contract-v2.json`, design revision 2, task `Tasync31-boundary-contract`, correlation `ut-mvvqwxsa-84f89805`; sections `helper_contract`, `tool_request_contract`, `affected_non_tool_reader_inventory`, `existing_bounded_readers_excluded`, `origin_contract`, `eh2_durable_pending_contract`, `cohorts`, `release_and_review`. This supersedes the revision-1 pace-only restriction and the pending-revision-2 mapping hold above, **not** the final F3 completion hold. It is a read-only blueprint, not implemented behavior, a published API contract or signed approval. Accepted C00/C10 contracts remain independently ready.

### Canonical exact cohort table

The table below replaces the earlier cohort scope table for dispatch. Each cohort has at most four paths. Existing C00/C10 readiness is unchanged; all others require this revision-2 provenance and their listed dependencies. C09's explicit latest-test handback is satisfied according to the parent's prior report; retain those integrated bytes.

| Cohort | Exact write paths | Dependency / acceptance binding |
|--------|-------------------|---------------------------------|
| C00 | `lib/http.ts`; new `lib/http.test.ts`; `lib/auth/core/body.ts`; `lib/auth/core/body.test.ts` | Independently ready; byte/native-form/record/BodyError/canonical core unchanged |
| C01 | `app/api/contact/route.ts`; `app/api/contact/route.test.ts`; `app/api/newsletter/route.ts`; `app/api/newsletter/route.test.ts` | C00; contact bypass removal, 64 KiB, record 400/size 413, canonical newsletter |
| C02 | `app/api/meetings/route.ts`; `app/api/meetings/route.test.ts` | C00; 64 KiB, no availability/store/mail on refusal, canonical booking URLs; no EH-3 UI overlap |
| C03 | `app/api/account/repo-access/route.ts`; `app/api/account/repo-access/route.test.ts`; `app/api/account/newsletter/route.ts`; new `app/api/account/newsletter/route.test.ts` | C00; auth/email/store-before-body ordering, 64 KiB, canonical subscription |
| C04 | `app/api/newsletter/send/route.ts`; `app/api/newsletter/send/route.test.ts` | C00; 128 KiB, actual parse-before-owner ordering and canonical unsubscribe |
| C05 | `app/api/voice/xai/route.ts`; `app/api/voice/xai/route.test.ts`; `app/api/voice/twiml/route.ts`; `app/api/voice/twiml/route.test.ts` | C00; xAI 64 KiB/TwiML 32 KiB raw signature/protocol preservation |
| C06 | `lib/tavus-tool-body.ts`; `lib/tavus-tool-body.test.ts`; `app/api/tavus/tools/auth.test.ts` | C00; Request-level 32 KiB helper and whole twelve-handler matrix; NOT the retired pace pair |
| C07 | `app/api/auth/email-hook/route.ts`; `app/api/auth/email-hook/route.test.ts` | C00; canonical appUrl only, existing 32 KiB/signature protocol unchanged |
| C08 | `app/newsletter/confirm/route.ts`; new `app/newsletter/confirm/route.test.ts` | C00; canonical welcome-mail base, unchanged cookie/browser origin |
| C09 | `app/ming/kb/route.ts`; `app/ming/kb/route.test.ts` | C00 + latest KB handback; canonical manifest and fixture preservation |
| C10 | `convex/voice.ts`; `convex/lib/outbound.ts`; `convex/outbound.test.ts`; `lib/outbound-call.test.ts` | Independently ready; ONE reserved owner for C10 then C11, durable pending/fenced settlement |
| C11 | `app/api/voice/outbound/route.ts`; `app/api/voice/outbound/route.test.ts`; `MEETINGS-SETUP.md`; `convex/voice.ts` | C00 + C10 SAME owner; deliberate SERIAL `convex/voice.ts` overlap for final export removal, no intermediate deploy |
| C12 | `app/api/tavus/tools/build-plan/route.ts`; `app/api/tavus/tools/build-plan/route.test.ts`; `app/api/tavus/tools/capture-beat/route.ts`; `app/api/tavus/tools/capture-beat/route.test.ts` | C06; both Request-reader migrations and route-specific outcomes |
| C13 | `app/api/tavus/tools/compare-shapes/route.ts`; `app/api/tavus/tools/compare-shapes/route.test.ts`; `app/api/tavus/tools/confirm-draft/route.ts`; `app/api/tavus/tools/confirm-draft/route.test.ts` | C06; both Request-reader migrations and route-specific outcomes |
| C14 | `app/api/tavus/tools/followup-preference/route.ts`; `app/api/tavus/tools/followup-preference/route.test.ts`; `app/api/tavus/tools/note-split/route.ts`; `app/api/tavus/tools/note-split/route.test.ts` | C06; both Request-reader migrations, aliases/cleanBeat/validation preserved |
| C15 | `app/api/tavus/tools/pace/route.ts`; `app/api/tavus/tools/pace/route.test.ts`; `app/api/tavus/tools/readback/route.ts`; `app/api/tavus/tools/readback/route.test.ts` | C06; both Request-reader migrations; this pair alone is NOT F3 completion |
| C16 | `app/api/tavus/tools/recall-hindsight/route.ts`; `app/api/tavus/tools/recall-hindsight/route.test.ts`; `app/api/tavus/tools/screen-observed/route.ts`; `app/api/tavus/tools/screen-observed/route.test.ts` | C06; both Request-reader migrations, memory-off/bank/query/screen safety preserved |
| C17 | `app/api/tavus/tools/send-resource/route.ts`; `app/api/tavus/tools/send-resource/route.test.ts`; `app/api/tavus/tools/voice-followup/route.ts`; `app/api/tavus/tools/voice-followup/route.test.ts` | C06; both Request-reader migrations, send/consent/quiet/STOP/idempotency preserved |
| C18 | `app/api/meetings/genui/route.ts`; `app/api/meetings/genui/route.test.ts` | C00; explicit public GenUI 256 KiB ingress, no invented site-key guard |
| C19 | `app/api/tavus/webhook/route.ts`; `app/api/tavus/webhook/route.test.ts` | C00; explicit 1 MiB webhook ingress, auth-first and long-call transcript proof |

### Full-reader contract and protocol acceptance

C00's exact consumer API is pinned from the parent/owner: `BodyError(reason: "invalid_body" | "too_large")` with readonly `status: 400 | 413` and `reason`; `readBody(request, maxBytes = 65536)` returns a record; `canonicalOrigin()` has no Request argument; existing `origin(request)` stays unchanged. Reuse this one error type. Bounded bytes/text APIs and native form behavior remain as already recorded.

C06 adds `readToolRequest(request: Request)` in the existing tool module: a promise of `{ok:true, conversationId, args}` or `{ok:false, reason:"too_large"}` using C00's actual-byte primitive at 32768 bytes before native JSON parsing. Keep synchronous `readToolBody(unknown)` actively used by this reader and its three pure-parser tests; it is not a deprecated shim. Preserve top-level/nested object/nested-string envelopes, argument aliases and nested precedence, invalid nested JSON top-level behavior, conversation-id aliases, native boolean consent and empty envelopes for invalid roots. Read rejection/malformed JSON follows the existing empty-envelope path; only size refusal returns the failure discriminant.

All twelve tool routes migrate their **actual Request reads** after existing authorization; no remaining `readToolBody(await request.json())` bypass. Auth failure returns the existing empty 401 without reading even poisonous/declared-oversize streams. Size refusal is `speak({ok:false,reason:"too_large"},413)` before Convex/mail/SMS/Hindsight/voice effects. Preserve malformed route outcomes: build-plan unknown-plan 404; capture-beat/confirm-draft/followup-preference/note-split/readback/recall-hindsight/screen-observed/send-resource existing missing 200; compare-shapes existing plan 200; pace existing cue 200 with exact current question; voice-followup existing consent 200 before missing-conversation. Normal catalogue/validation/BANNED/consent/STOP/quiet/deadline/idempotency behavior remains intact.

Tool, GenUI, webhook and outbound native JSON is **header-independent**, as current `Request.json()` is: absent, misleading or `text/plain` Content-Type must not switch these readers to native forms or introduce 415. Do not use `readBody`'s JSON-versus-form classifier for these protocols. Their tests cover valid JSON without JSON headers and malformed form text's existing route outcome. Existing shared form consumers still retain their native JSON/form classifier.

C18 GenUI budget is 262144 bytes before JSON/card/cache/model work: malformed/non-record maps to existing token 400; overflow 413 `{ok:false,reason:"too_large"}`; valid unknown token retains deterministic 200, not invented 401/404. Preserve real eight-line selection, card gate, scene keys/throttle/TTL/in-flight cleanup/safety/model fallback and no transcript echo. Budget justification is the actual eight retained browser lines of at most 4000 UTF-16 units each, including worst-case JSON escaping (about 192000 bytes plus envelope), not a synthetic tiny tool envelope.

C19 webhook budget is 1048576 bytes, distinct from tool limits. Existing header/query current/legacy-key authorization remains first and unread-body 401. Malformed/irrelevant JSON keeps ACK 200; overflow returns 413 before Convex/mail; valid recap/transcript/perception/post-call content, duplicate/channel/owner/attendee isolation and existing failure-500 retry behavior remain. Exercise a synthetic 30-minute-shaped 6000-word, hundreds-of-turns, multibyte/escaped transcript **above 32 KiB**, preserving every turn/content through `meetings:tavusEvent`. That model is test rationale, not observed provider maxima or a claim every possible payload fits; no truncation or new provider-auth transport.

### Reader completeness and unchanged bounded exclusions

Revision 2 enumerates 23 affected readers: six shared-form consumers, three raw voice readers, twelve tool readers, GenUI and Tavus webhook. Six existing streamed-byte-bound readers are excluded with source-backed caps, not silently omitted: auth email hook 32 KiB (C07 origin-only), auth SMS hook 32 KiB, auth event 1 KiB, auth recovery 1 KiB, meetings notify 1 KiB (separate T1 owner) and SMS inbound 8 KiB. SMS inbound already bounds retained bytes; its existing transport/cancellation ACK behavior is not rewritten or falsely claimed always 413. Exclusions and tests are specified in the artifact, not fresh checks by this writer.

EH-2 revision-2 fencing clarification preserves the accepted lifecycle: failed settlement cannot override bridging/live/callSid/xaiCallId evidence; TwiML bridging proves acceptance despite missing persisted SID. Accepted idempotent settlement cannot refresh live timestamps. Latest-attempt fencing uses the existing meeting-index insertion order, not mutable `updatedAt`. C10/C11 remain one owner, no intermediate deployment, no schema/service/automatic retry, no obsolete final `markDialed` export/RPC/shim.

The full-reader mapping prerequisite is now recorded before downstream source dispatch; A01 owns canonical assignments and normal design/security review. **Full F3 remains incomplete** until C01..C06 and C11..C19 all land and Main exercises the entire union, preserving the six exclusions; F6 also needs C07..C09 and the canonical/cookie split, EH-2 both C10+C11. No helper-only, pace-only, subset or intermediate deployment is completion. Main's final focused/union/browser/lifecycle/fingerprint proof and external CALL/DEV/phase-35 holds remain unchanged.

### Parent C11 clean-cutover scope correction

Before C11 dispatch, parent identified that the three-path route/runbook cohort could not remove the obsolete export in `convex/voice.ts`. C11 is therefore **four** exact write paths as corrected in the canonical table above. This deliberately overlaps C10 on `convex/voice.ts` **serially under the same EH-2 owner**, not a claim of disjoint/parallel cohorts. Maximum-five-path policy remains met. C10 may retain `markDialed` only until C11 migrates its sole route caller; C11 then removes the old export/RPC, with no final shim or compatibility alias. No coder may edit an unassigned path; A03 successor was asked for the corresponding revision-2 scope addendum. Other cohort paths/budgets/acceptance remain unchanged, and no intermediate deployment is allowed.

Authoritative scope amendment now received/read: `local://ut-mvvqwxsa-84f89805-boundary-contract-v2-addendum-1.json` (`cohort_override`, `ownership_rule_override`), revision 2/addendum 1. Consume the base **plus** this addendum; it overrides C11's old paths and blanket non-overlap assertion. C11 begins only after C10 completion and explicit exclusive handback to the same reserved owner/worktree. In `convex/voice.ts`, C11 may **only remove obsolete `markDialed`** after the sole outbound caller migrates; preserve C10 claimId/durable pending/insertion-order identity/fenced settlement and `finishOutbound`, `markBridging`, `bindPhoneCall` callbacks. Other cohorts remain disjoint; only this strict serial path exception exists. Twenty cohorts/maximum four paths and the unique source union are unchanged. Mapping is ready before C11 dispatch; no implementation/verification approval is inferred.

## Security-Required Callback Correlation — Interim Provenance

Task `Tcb31-provenance`, correlation `ut-mvvqwxsa-84f89805`, is a **new canonical interim docs assignment** with actual satisfied dependency `Tcb31-design` (DONE), not a resumption of blocked `Tphase34-evidence`. The existing serial A15 planning ownership is reserved; only these eight established GSD files are edited in the primary integration checkout, with no old-worktree whole-file copy or branch switch.

Design of record: `local://ut-mvvqwxsa-84f89805-callback-amendment.json`, `EH2-CALLBACK-CORRELATION@1.0.0`, design revision 2/addendum 2; parent/upstream declared digest `sha256:957f0a0d22e514711ff4d7ae23ae13b159b3ee2168f474969b81985b6386ceb0`, handover `Tcb31-design.1`. The Task Store confirms the real dependency and upstream handover; its artifact checker reports the `local://` artifact unchecked, not a runtime digest verification pass. This is an internal implementation blueprint, not an external API publication or security waiver.

A10's actual `local://ut-mvvqwxsa-84f89805-outbound-security-assessment.json` and `...-outbound-security-result.json` retain two **MAJOR, open** source findings: `SEC-OUTBOUND-01` (latest-meeting callbacks/old cleanup may mutate or release a newer attempt) and `SEC-OUTBOUND-02` (repeated bridge can regress live to durable bridging and permit rebinding). These predate the proposed callback repair; C10's route settlement fence is not a full callback fence. No remediation or finding closure is claimed by this provenance.

### Exact ordered source/test cohorts

The following security amendment supersedes only the old direct C10→C11 order and removal-only callback-preservation restriction for the new CB10/CB11 scopes. Unrelated revision-2 body/origin cohorts stay unchanged.

| Serial cohort | Exact assigned paths | Dependencies and ownership |
|---------------|----------------------|----------------------------|
| CB10-core (5) | `convex/voice.ts`; `convex/outbound.test.ts`; `convex/meetings.test.ts`; `lib/outbound-call.ts`; `lib/outbound-call.test.ts` | Completed C00/C10 handbacks; **exclusive C05 handback and integrated post-C05 seed**; this actual `Tcb31-design`→`Tcb31-provenance` handback |
| CB11-callback-routes (5) | `app/api/voice/twiml/route.ts`; `app/api/voice/twiml/route.test.ts`; `app/api/voice/xai/route.ts`; `app/api/voice/xai/route.test.ts`; `app/api/voice/xai/fallback.test.ts` | Exclusive completed CB10 handback; latest C05 bytes already integrated; no backend/helper scope |
| C11-final-cutover-amended (4) | `app/api/voice/outbound/route.ts`; `app/api/voice/outbound/route.test.ts`; `MEETINGS-SETUP.md`; `convex/voice.ts` | Exclusive completed CB10 **and CB11** handbacks, completed C00/C10/C05, this interim provenance; backend write remains **only final `markDialed` export removal** |

ONE reserved source owner, `A01AutonomousExecute.ImplementOutboundCore`, must use ONE fresh stable worktree/branch allocated by A01 from the integrated **post-C05** checkpoint, then reuse that exact tree for CB10→CB11→C11. Parent supplies seed `6fd88a6`, reports 34 signed-route tests/types/lint passed after C05, and supplies `local://ut-mvvqwxsa-84f89805-post-c05-outbound-lsp.json`: all 22 stored definition/reference requests report inner success across 11 symbols. These are parent-executed checks/navigation, not a callback amendment pass or independently executed navigation by A15.

Do not resume stale `46c2519` or the old dirty C10 tree, reseed between cohorts, overwrite C05 raw-byte changes, or dispatch a second callback writer. Overlaps are deliberate **strictly serial**: completed C10→CB10→final C11 on `convex/voice.ts`; C10→CB10 on `lib/outbound-call.test.ts`; C05→CB11 on its four signed callback route/test paths. Explicit exclusive handback is required; no intermediate deployment. No unassigned source path, schema/index/dependency/provider API or new milestone is authorized.

### Exact identity and monotonicity contract

- Use existing `outboundCalls._id` as claimId and distinct existing `callSid`/`xaiCallId` namespaces; never equate Twilio CallSid with xAI call_id. New outbound calls carry the actual committed claim through canonical TwiML `?meeting=...&claim=...`, then signed CallSid→bridge and SIP `X-Outbound-Claim-Id`→signed xAI payload→bind. Cleanup captures the **returned bound claimId plus incoming xaiCallId**, never a later meeting-only lookup.
- Preserve actual helper positions: `twimlUrl(meetingId, origin=site.url, claimId?)`, `sipUri(from, meetingId, claimId?)`, `outboundTwiml(from, meetingId, claimId?)`, `incomingCall(body)` with optional claim only when present. `placeOutboundCall(to, meetingId, config, origin=site.url, runtimeConfig?, claimId?)` appends the **sixth** argument; the fifth remains genuine RuntimeConfig. Newly claimed final outbound calls must provide claimId; legacy omission is active compatibility, not a deprecated shim. A nominal successful provider response without a nonblank SID is unknown, never fake success.
- Resolve atomically against complete meeting attempt history. Explicit valid claim selects its exact row with meeting/provider-identity checks; otherwise a unique historical provider-ID match selects that exact row. Known old/terminal/stale identity **never falls through to latest**. Only no identity match plus exactly one compatible attempt in the entire history permits legacy fallback. Multiattempt identityless/unknown-ID, conflicting/duplicated IDs, wrong-table/wrong-meeting/invalid-present claims fail closed with no writes.
- After resolution, only the insertion-order latest matching attempt may change state, `meeting.phoneCallId` or scheduler. `markBridging` returns explicit `{ok:true,claimId,bridge}` or negative: dialing→bridging once, duplicate bridging may retransmit without clock refresh, live returns `bridge:false` without downgrade/refresh. `bindPhoneCall` returns a resolved claim and `duplicate:false` only for the first valid live owner; same-xAI live duplicate is a no-write `duplicate:true` ACK with **no second session**; different identity rejects.
- `finishOutbound` accepts optional exact claim/xAI/Twilio identity, resolves by the same history rules, and terminalizes current nonterminal state once even after the live admission clock expires. Same terminal status is a no-write/no-scheduler duplicate; opposite terminal status rejects; stale A cannot finish B. Existing `claimOutbound` and claim-fenced `settleOutboundClaim` arguments/results and consent/STOP/quiet/pending/live policy remain as pinned by the actual implementation.
- Genuine authenticated meeting-only TwiML, X-Meeting-Id-only xAI and direct meeting-only finish remain usable for an unambiguous compatible legacy attempt. Preserve actual quiet-hours/immediate/failed/no-meeting SMS tests, including an exact unique live attempt older than two hours ending and scheduling once. Do not retrofit IDs into every legacy fixture to hide breakage; ambiguous/stale/conflicting/duplicate finishes schedule nothing. Existing SMS consent/budget/delivery guards remain independent.

### Observable route boundary and limits

TwiML keeps C05 32768-byte raw bounds, config 401/missing-meeting XML Hangup 200 before read, canonical signed URL and parsed-form semantics. New claim selects exactly one signature input; never retry a failed new-claim signature as legacy. Invalid/conflicting query identity is not treated as omission. Negative/thrown/malformed bridge or `bridge:false` yields XML Hangup 200 with no SIP. Successful bridge emits its resolved claim, including uniquely resolved legacy calls.

xAI keeps C05 65536-byte exact signed-text verification before JSON, overflow 413/signature 401 and signed malformed/irrelevant ACK 200. Negative/thrown/malformed/duplicate bind starts no session, bearer lookup, tools, fallback or cleanup. Successful first bind supplies real resolved claimId; every config/isolation/orchestrator/after-fallback/normal-end cleanup uses that captured identity and incoming xaiCallId. Preserve genuine OAuth→API-key fallback for the same bound session.

C11 keeps auth-first 8192-byte header-independent JSON, current malformed/consent 422 and domain 409/config 503. It uses actual claimed.claimId for sixth-argument provider metadata and exact settlement. Confirmed accepted 200 versus unconfirmed thrown/resolved-negative settlement 202 pending remain distinct; unknown status 0/5xx/nominal 2xx without usable SID stays 502 pending with no release/redial. Checked definite-failure/config settlement must expose pending if unconfirmed. Remove sole old route RPC and `markDialed` export together, without final alias/shim.

Live forwarding of the proposed claim header remains **unverified**; missing header with multiattempt unknown xAI identity intentionally sacrifices availability instead of choosing latest. Strict two-hour live admission is unchanged and is **not lifetime exactly-once dialing/cancellation proof**. No timeout, age, missing SID, absent callback or log silence proves nonplacement. A10's two MAJOR findings remain open until actual final remediation proof/re-review; Main alone runs the full union and lifecycle/security gates. Original 89 disposition counts, nine concrete-open findings, external CALL/DEV/owner/provider acceptance and phase-35 hold remain unchanged.

## Secure Runtime and Stage Readiness — Tpolicy31-provenance

New canonical interim task `Tpolicy31-provenance`, correlation `ut-mvvqwxsa-84f89805`, records the actual investigations before implementation. Canonical metadata confirms IN_PROGRESS/attempt 1 with no upstream tasks; fresh missing own-task handover is expected. Parent records prior `Tcb31-provenance` DONE, old final `Tphase34-evidence` still BLOCKED/reserved, same exclusive serial A15 writer. Only the eight existing GSD artifacts are edited in the primary integration checkout, not a new milestone/policy file/requirement set or old-worktree whole-file copy.

Artifacts of record: `local://ut-mvvqwxsa-84f89805-node-runtime-inspection.json` (A11 read-only runtime/CI inspection), `local://ut-mvvqwxsa-84f89805-node24-runtime-proof.json` (parent portable official-binary observation), and `local://ut-mvvqwxsa-84f89805-stage-readiness-diagnosis.json` (A06 static diagnosis). Neither investigation ran the proposed repair's tests/build/lint/browser checks or authorizes a production workaround. Parent's ready implementation base is `0c67f7d` or a later actual exclusive handoff, not a stale snapshot inferred from these reports.

### Exact two-cohort scope before source edits

| Cohort | Exact existing write paths | Contract and observable acceptance |
|--------|----------------------------|-----------------------------------|
| Secure Node runtime (5) | `package.json`; `package-lock.json`; `scripts/build.mjs`; `scripts/preflight.mjs`; `.github/workflows/ci.yml` | Bounded major-24 floor `^24.22.1`, actual bundled Undici `>=7.30.1`, shared no-dependency guard before CI install/build deploy/preflight child work; preserve actual cached Node 24/pinned actions/Omega read-only-cache policy |
| Stage test readiness (2) | `e2e/stage.spec.ts`; `e2e/case-study-stage.spec.ts` | Real input intent, stable retained scroll and valid orbit readiness only; preserve **all** original HUD/DOM/opacity/reticle/layout/camera/pixel assertions, deadline values and reduced-motion contracts; no production ping/motion change |

### Runtime evidence, floor and non-goals

The actual inspected latest historical CI run `41099593228`, job `124214137075`, selected `/opt/hostedtoolcache/node/24.22.1/x64`, printed Node `v24.22.1`, and succeeded on its recorded main checkpoint. It did **not** print `process.versions.undici`; the bundle version there is established by the official release/source, not a separate CI measurement. “npm cache not found” was the package-download cache, not a Node tool-cache miss. Omega's documented read-only root-owned cache includes 24.22.1 and requires completion markers; retain the Omega pool and pinned setup-node action requesting `24`, with check-latest false/default. Do not force unproven cached 24.22.2, Node 26, GitHub-hosted/side runners, cache writes/redirection or host replacement.

Official Node [24.22.1 security release](https://nodejs.org/en/blog/release/v24.22.1) establishes the minimum official baseline and bundled Undici 7.30.1; 24.22.2 is a published follow-up available upstream, **not proven present in Omega's cache**. Parent's owned temporary official 24.22.2 binary reports bundled 7.30.1 at the portable path in its proof; no system/runner/deployed runtime was changed. Supplied host 24.18.0/bundled 7.28 is below the proposed official floor, but version strings alone prove neither missing vendor backports nor exploitable production impact.

`package.json` declares `engines.node: "^24.22.1"` and the lockfile root mirrors it without dependency churn/overrides. Engine metadata selects compatibility/Vercel major, not patch installation or actual runtime proof. Add one numeric version-tuple guard in existing `scripts/build.mjs` validating actual Node major 24/minimum 24.22.1 and actual `process.versions.undici >=7.30.1`; missing/malformed/prerelease/unsupported values fail with concise observed/required diagnostics. Its `--check-runtime` mode exits without dependency imports/build/deploy and is reusable before `npm ci`.

Normal build checks **before** reading deployment credentials or spawning children while preserving existing Convex production/preview policy, exit status and log flushing. Preflight invokes that same guard using `process.execPath` and a script-relative path before `tsImport`, provider dry-run preparation or child work; forward failure, no duplicated policy/side-effect import. CI invokes it immediately after existing setup-node and before `npm ci`; preserve pinned actions, `node-version: 24`, Omega labels and read-only tool-cache policy. Correct stale workflow runtime commentary without treating a system/default PATH version as selected job runtime.

Global fetch/EventSource/WebSocket use Node's **bundled** Undici; a userland lockfile update does not patch that bundle or native TLS/DNS/Brotli. No global-fetch patch, dependency override, new package, host replacement, infrastructure change or fake Vercel exact-patch property. Vercel selects major 24 and controls build/function patches, which may differ; **deployed patches remain unknown** and need separate authorized operator evidence. These five paths guard CI/build/preflight only: no independent hard-gate claim for dev/start/direct `build:e2e` or function startup.

### Stage diagnosis, preserved assertions and unknown cause

The original camera failure occurred on initial empty orbit text before any changed-camera/pixel assertion. `.is-engine` precedes a valid telemetry sample; a fixed sleep is not sample readiness. The scroll helper sampled immediately after `scrollTo`, while production startup pinning can restore top on later scroll/RAF; label geometry settlement alone does not establish retained scroll. A null `elementFromPoint` must not satisfy the optional-chain hit predicate. These are confirmed helper/readiness issues, not proof of production HUD/XSS/3D defects.

In the two existing specs only, use genuine native wheel intent at a truthfully hit-tested noninteractive stage point to release startup pinning, then recalculate target/max scroll and observe near-target retention in later callbacks/consecutive samples. Require at least two consecutive retained samples within the **existing 5000 ms** helper deadline; no synthetic dispatch, pointermove-only release, test-only production escape or longer sleep. Restore/stabilize top before camera baseline.

Replace camera's initial fixed sleep with nullable full parseable orbit/pitch/distance polling under existing `ENGINE_TIMEOUT`; retain the actual satisfying sample rather than an unguarded reread or zero-angle fallback. Keep the original four shares `.25/.5/.75/1`, five distinct valid readings, valid changed camera at each share, changed stage screenshot hash at each share, existing **20-second** camera/pixel bounds and **120-second** test deadline. Preserve all other variant/colour/still-frame/reduced-motion tests.

Keep the exact `Migrating <Plugin> hosts` HUD equality, child-element counts zero/no plugin node, sec-4 opacity `>=0.5`, genuine hover reticle lock and all layout/collision/bounds assertions. Keep the original final units-ok ping assertion and **1250 ms** deadline unchanged. Latest parent actual-hit normal-media seven-click probe eventually restored ping/orbit, but lacks per-click timing/full-suite-load attribution; it does not prove the original deadline passed or a production race cause. Anime replacement semantics do not prove simultaneous uncancelled writers. No `lib/motion/hud.ts`, `spine.ts`, `live.ts`, rendering cadence/3D or ping production fix is authorized. If ping still fails, Main must obtain actual event/clock/writer/frame evidence before a separately scoped production proposal.

Parent's newly published `/login` SSR Google/X/email/wallet keys and phone “Soon” establish **surface presence only**, not authentication/device success or SMS enablement. CAPTCHA remains off; phase-54/56 human checks and wallet/Reown/provider/owner/device barriers remain. Existing title advice is not a global hard 60-character policy/bulk rewrite; preserve authored titles/brand/actual requirement scope. Original phase-43/46/48 freshness still needs final manager/digest evidence, pre-FE 72-cell and narrower post-FE seven-scenario proofs remain distinct, and this task creates no phase pass/fingerprint/security waiver or phase-35 advance. Main alone supplies actual repair/union verification.


## Final Claim 3 — Current Evidence Disposition and Preserved Scope

Task `Tphase34-evidence` / `ut-mvvqwxsa-84f89805`, fresh canonical final attempt3. This is the authorized existing-artifact rollup after completed input receipt `...-phase34-final-writer-input-receipt.json` SHA `18ce53eb0d3ee248a2708eb8d3de2f66f2ac320f5de1bc02ef90dec12daeeeb1`; no original plan is re-executed and no competing milestone/requirement IDs are created. Earlier ready/held/source-dispatch prose above remains chronological provenance, superseded here only where actual final proof now exists.

Original requirement authority stays **FIX-02/03/04**. The current VERIFICATION reconciles **all36 original truths** as18automated/12mixed/5source-only/1lifecycle gap; VALIDATION reconciles **all19 existing rows** as16automated/1mixed/2source-only. Source-only original backstops are not new manual-only requirements or falsely passing runtime branches. The immutable61-path input proposal includes actual source/test/harness/contracts with reasons; it is neither61reviewed files nor a final generated fingerprint.

Main actually verified source **f56f7f9**: full196files4027PASS; targeted33/1243PASS; raw typegen/frontend+Convex types0; preflight/normal keyless build0; lint0errors/2unchangedwarnings; meet/voice/phone4984/4977/1762tokens; localHTTP68PASS. Fresh post-repair room cues9/speech4/keyboard12/resize11/sweep72 allPASS, errorsinteger0/resultsdictionary72. Main actually viewed144newPNGs in12labelledsheets+3criticaloriginals without a new layout defect. Exact P1–P4 sources/limits are in VERIFICATION; no specialist reruns/provider calls.

The prior46c baseline, FEseven-scenario evidence and stage38/frozen8aa proof retain their distinct scopes; current freshroom72 is separate and does not retrofit earlier artifacts. Parent's currentf56 NFT168/164/165/all49/no privatepaths attestation is separate from historical`nft-proof.json`167/164/165. Local retained.next/HTTP/published login inspection is not current hosted deployment/function patch or live provider/auth acceptance. Parent-integrated README R2 afterf56 is docs-only overlay, not secretly covered by f56 tests.

### Nine authorized repairs and final source-proof boundary

Existing exact scopes and pre-dispatch acceptance above remain authoritative: lens1/F2 limiter; F3 exhaustive23readers/12tools with six preserved existing-cap exclusions and protocol/body budgets; F6 canonical emitted origin versus unchanged cookie-bound previewPKCE; F7 shared safe shape parsing; lens2/EH1 motion recovery; EH2 durable fenced outbound/CB10→CB11→C11; EH3 booking conflict; lens3/T1 notify; lens4/E5 env inventory. Joined-source behavior now has actual parent software proof. This does **not** formally close AgentSwarm security/review/QA findings or prove live header forwarding. Node-five/stage-two and separate docsOG remain separately authorized additions, not originalFIX requirements or extra89audit rows.

All89 unique(lens,id) dispositions stay **4shipped/9concrete/26duplicate-refuted/49optional-deferred/1external provider-blocked query-key migration**. Nine repairs are not89runtime fixes. Optional refactors create no newmilestone; deferredintake stays deferred. Preserve user SEO titles/brand/actual contracts: no new global hard60/titlecopy test/bulk rewrite/SEO regeneration.

### Actual lifecycle choices, reachable review and remaining blockers

A01 ordinary delegated autonomous coordination explicitly selected **VIEW** of existingUI-REVIEW, actually read its historical2026-10-13/cb7a15d/21of24 scope and exited the documentedView route: **viewed_existing_closed**. UI-REVIEW/UI-SPEC stay **UNTOUCHED**. No fake human permission, `--auto`/config change, mandatorynewA04audit, newscore or new six-pillar/device/brand approval. Main144 current application images are separate evidence.

Current registered **Treviewf56-review/A09/review.code IN_PROGRESS, resultPENDING** is reachable at the actualmarketingroot through canonicaldispatch; PR is not a prerequisite for this read-only non-gate capability. Exact93A/M scope is `c25a75b..f56f7f9` plus README_R2overlay, docs/lockfile included and planning excluded, per `...-phase34-controller-dispositions.json` and actualstrictprompt. Neverhistorical582fallback/61filesreviewed/empty-scopepass. REVIEW records future phase-core explicit39paths plus12harnesssource supplemental mapping and the actual.planning-not-lockfile postfilter. No sourcefixer/`--auto`/`--fix`/unsignedGSDagent or fabricated result.

Actual A10 R1 assessment SHA`2a2a0188189acd3bce04804ec0658ce9e2eed7854a4320ea2de4bfb5cfb3605c` covers12existing threats/FIX02–04/configASVS1/blockHIGH. SECURITY is **draft / currentT-34-SCOPENhigh / threats_open1** for unresolvedwhole-tree supply-chain/operatorVEXauthority—not an ordinarynewunfixedcodefinding. Seven source mitigation controls supported; four historical low riskacceptances **notrenewed**. Immutable c1a adjudication remains15records11high4low; recommendations are not formalVEX/nativeSecPASS. SEC-OUTBOUND-01/02 source remediation is supported but formalfindings stayOPEN.

Runtime-owner artifact records rootplanningCOMPLETED/KICKEDOFF but isolatedA01launch **REFUSED_BEFORE_CHILD_CREATION**, isolationfalse/nullbase→protected`~/.omp/wt`, proposedruntimecorrelationnotpersisted, no source/lease/PR/activation. Exactoperatorstep: interactive `omp --cwd=/root/src/repos/agent-swarm --resume=01a190c0-e8ab-719c-868d-5a536e08ede5`; session-only isolationtrue and ownedabsolute worktreebase outside`.omp`/`.swarm`, **without `/save`**, readbackeffectivevalues. No chat/config-file/flags bypass/signingdeficit assumption. Formal QA E-CONTRACT and separate securityVEXAUTH barriers remain.

VALIDATION is currentpartial (`validated`,nyquistfalse,wave0true), not fabricated manualskip/newaudit identity. CurrentVERIFICATION stays **gaps_found**, binding explicitly unbound pending authorizedfinalverifier after actualblockinghook disposition and stable inputs. No copied historicaldigest/manualSHA/`passed`/phasecomplete. Later actual A09 result may receive a bounded authorized docs update; do not idle thiswriter merely awaiting it.

Keep phase34 the first blockingrefresh, **phase35HOLD** and the25-phase queue unadvanced; preserve existingowner liveposition39 and actualdeferred-human pause/re-entry rules. CALL04/DEV01..07, realTavus/Daily payload/audio, actualOAuth/wallet/SMS/provider delivery, realdevices/screenreader/owner glass, phase54/56 human checks and Reownlicence/build gating remain unmet where alreadyrecorded. CAPTCHAoff, Ethereum/Solana/catch-all wallets, site-wide3D, owner-deferred`intake:recentIntake` and reservedfourvideo/oneaudio rooms remain unchanged.


## Wave 2 Unit 2A Hardening Record (2026-11-21, SPE-34646 / SPE-35597)

Targeted local hardening only (n3): all four ROADMAP Success Criteria and EC-01/EC-02 were re-checked against this tree. Criteria 1–4 already pass in code owned by earlier plans — `lib/camera-deck.ts` `shareStarted`/`shareEnded` + `deckCue` (mapped, fallback, clamp), `lib/room-events.ts` `speechParts` over the draft card's `BANNED`, and `components/draft/MingRoom.tsx` sharing effect + three `SpeechText` sites — so no code was edited outside the Unit 2A owned files. The one failing edge found in owned files was the PII-unsafe hop log: `app/api/tavus/webhook/route.ts` and `lib/tavus-tool-body.ts` logged `err.message`; both now log `err.name` only (`"unknown"` fallback), mirroring `lib/convex/server.ts`. Placement, graceful-state, and live-acceptance remainder (CALL04/DEV/live) are recorded in `aimee-34-04-SUMMARY.md` Unit 2A addendum; the phase is **not** marked passed.
