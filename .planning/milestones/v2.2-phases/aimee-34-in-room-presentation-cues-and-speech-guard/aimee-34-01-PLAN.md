---
phase: aimee-34-in-room-presentation-cues-and-speech-guard
plan: "01"
type: execute
wave: 1
depends_on: []
files_modified:
  - lib/camera-deck.ts
  - lib/camera-deck.test.ts
  - lib/room-events.ts
  - lib/room-events.test.ts
  - convex/lib/room.ts
  - convex/room.ts
  - convex/meetings.test.ts
  - lib/room-session.ts
  - lib/room-session.test.ts
  - components/draft/MingRoom.tsx
  - components/draft/OrbitPanels.tsx
autonomous: true
requirements: [FIX-02, FIX-03]
estimate:
  tokens: 55000
  raw_tokens: 36000
  tasks: 4
  confidence: low
must_haves:
  truths:
    - "When Ming's presentation screenVideo track reaches loading or playable, the shared slide shows in the frame rect with her face in picture-in-picture; when it leaves, the frame closes and her camera returns to the main video in the same session"
    - "screenVideo states off, interrupted, blocked, sendable, junk, or a missing track mean face only"
    - "A tool call named canvas_show_page with slug or URL arguments opens nothing, and canvas_stop closes nothing"
    - "The stage holds two slots and the shown chapter is cue ?? pick; a visitor pick sets pick and clears cue; Hide chapter clears both; a cue sets cue only; share end clears cue and keeps pick; session leave clears cue"
    - "No-op transitions return the same StageDeck object, so chapter effects do not re-fire"
    - "A mapped document_id cue resolves to its chapter with mapped true; an unmapped id resolves to the shown chapter, else the notes plan, with mapped false; a call without document_id resolves nothing"
    - "No cue names a page outside its chapter PDF: page and page_number clamp to the resolved chapter on the mapped route and both fallback routes"
    - "With TAVUS_CHAPTER_DOCUMENTS unset, every id is unmapped and the track path is unaffected"
    - "joinRoom returns chapterDocuments on the new, rejoin, and adopted paths when the env var is set, and omits it when unset"
    - "The pressed chip is the shown chapter; a cue is never reported to the notes"
    - "A share-end transition applies in a layout effect before paint"
    - "sharedSlideLabel returns exactly The slide Ming is sharing for null and for every unmapped cue, and appends the chapter title only for a mapped cue"
    - "While sharing, at most one data-zone frame exists and no stage Hide chapter renders; the Chapters sheet holds the only Hide chapter"
    - "A share start that unmounts a focused frame control moves focus to the Chapters tab; a cue never moves focus and never closes a sheet"
    - "\"Your chapter comes back when she stops\" stays true: a pick made before or during a share returns when the share ends"
    - { statement: "A cue never moves focus and never closes a sheet, including the stale-flag sequence of pick during a share, Hide chapter, then a trackless cue, is covered only by code reading since no component test environment exists, Hide chapter clears frameFocusPending, the A7 effect consumes the flag only while deck.cue is null, and the cue path never sets the flag or calls setOpenTab",
      verification: backstop }
    - { statement: "The compact and iframe-focus halves of the share-start rescue share the same branch as the regular half but no compact viewport or iframe-focus step runs in QA_CUES",
      verification: backstop }
    - { statement: "No compact stage Hide chapter floats over a shared slide in S5/S6; the compact floating Hide chapter renders on compactFrameShown and the regular header unmounts with the frame, confirmed by static reading since QA_CUES has no compact viewport",
      verification: backstop }
    - { statement: "A cue arriving before the track may paint the iframe for one negotiation, then the shared slide takes the frame rect and the cue clears at share end so the iframe never returns",
      verification: backstop }
    - { statement: "Leaving the session clears the cue next to the existing onShowChapterRef.current(null), and the stage unmounts on leave in any case",
      verification: backstop }
  artifacts:
    - "lib/camera-deck.ts (StageDeck, EMPTY_STAGE, shownChapter, pickChapter, hideStage, cueStage, shareEnded, deckCue, StageCue, sharedSlideLabel)"
    - "convex/lib/room.ts (CHAPTER_SLUGS, parseChapterDocuments, formatChapterDocuments, JoinResult.chapterDocuments)"
    - "lib/room-session.ts (BrowserRoom.chapterDocuments)"
  key_links:
    - "deckCue output feeds cueStage in the MingRoom app-message listener, reading the map from session.chapterDocuments"
    - "joinRoom chapterDocuments flows through openRoom into session and the cue path re-validates every slug through chapterSlug"
    - "share-end layout effect clears the cue before paint so the attach effect never blanks the main video for a frame"
  prohibitions:
    - statement: "No tool-call name opens or closes anything; slug, chapter, name, document_name, url, and document_url arguments open nothing"
      status: enforced
      verification: explicit
    - statement: "No cue resolves a page outside its chapter PDF or a chapter outside the allowlist"
      status: enforced
      verification: explicit
    - statement: "No live provider call, provisioning run, recrawl, deploy, or new dependency in this plan"
      status: enforced
      verification: explicit
---

<objective>
Stage cutover to the screenVideo track plus the document-id cue path (FIX-02, FIX-03).

Purpose: A slide Ming presents shows in the room from the signal Tavus documents, and a document_id cue opens the chapter the script uploaded under that id, with no reliance on the undocumented canvas_show_page and canvas_stop names.
Output: Pure stage reducer and cue helpers, Convex env map carriage, and the MingRoom stage wiring with unit and convex tests.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-CONTEXT.md
@.planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-UI-SPEC.md
@lib/camera-deck.ts
@lib/room-events.ts
@convex/lib/room.ts
@components/draft/MingRoom.tsx
</context>

<tasks>

<task type="tracer">
  <name>Tracer: name-agnostic document_id cue through the two-slot stage</name>
  <files>lib/camera-deck.ts, lib/camera-deck.test.ts</files>
  <read_first>
    - lib/camera-deck.ts (current applyDeckCue, slugFromArgs, slugFromUrl, pageNumber, openChapter, reportChapterPick, slideView, and the comments to rewrite)
    - lib/camera-deck.test.ts (page sweep shape at 88-110, slideView suite, title-clamp test)
    - lib/room-focus.ts (pure transition shape for the stage helpers)
  </read_first>
  <acceptance_criteria>
    - deckCue with a mapped id returns the chapter with mapped true; with an unmapped id and a shown chapter returns the shown chapter with mapped false; with neither returns undefined
    - pickChapter, hideStage, cueStage, shareEnded, and shownChapter satisfy precedence cue ?? pick, pick clears cue, hide clears both, cue never touches pick, share end clears cue only, and no-op transitions return the same object
    - sharedSlideLabel of null and of an unmapped cue on each of the six chapters is exactly The slide Ming is sharing; of a mapped cue on each chapter is the exact Surface 2 string
    - npx vitest run lib/camera-deck.test.ts exits 0
  </acceptance_criteria>
  <action>Per D-03 and D-09, add the StageDeck type with pick and cue slots plus EMPTY_STAGE, shownChapter, pickChapter (unknown slug returns the same deck object), hideStage, cueStage (undefined returns the same object, never touches pick), and shareEnded (cue null only, same object when cue is already null). Add deckCue taking arguments, documents, shown, and activePlanId: only a non-empty trimmed top-level string arguments.document_id makes a cue, the tool name is ignored, lookup uses Object.prototype.hasOwnProperty.call on documents (never Object.hasOwn), mapped gives mapped true, fallback to shown then activePlanId gives mapped false, page comes from page then page_number through the existing private pageNumber clamp for the resolved slug, and StageCue is CameraDeck with a mapped boolean field. Add sharedSlideLabel taking only the cue slot: always start with The slide AGENT is sharing built from the AGENT constant, append the chapterTitle suffix only when cue mapped is true. Keep every existing export this task does not replace so the file still compiles for the tasks below.</action>
  <verify>
    <automated>npx vitest run lib/camera-deck.test.ts</automated>
    <fails_when>non-zero exit, or any test name containing FAIL in the output, or 0 passed in the summary line</fails_when>
  </verify>
  <done>Tracer slice committed: mapped and fallback cue resolution plus the two-slot transitions and label helper hold under unit test.</done>
</task>

<task type="auto">
  <name>Cut over the name-based cue path</name>
  <files>lib/camera-deck.ts, lib/camera-deck.test.ts, lib/room-events.ts, lib/room-events.test.ts, components/draft/OrbitPanels.tsx</files>
  <read_first>
    - lib/camera-deck.ts (result of the tracer task)
    - lib/camera-deck.test.ts (page sweep shape at 88-110, slideView suite, title-clamp test)
    - lib/room-events.ts (tool_call variant at type line 27 and parse at 71-75, toolArguments, TranscriptLine, applyRoomMessage)
    - lib/room-events.test.ts (tool-call fixtures at 54-67 and 128)
    - components/draft/OrbitPanels.tsx (stale comment at 21-25)
  </read_first>
  <acceptance_criteria>
    - grep for canvas_show_page or canvas_stop across lib components app convex scripts lists only the negative test in lib/camera-deck.test.ts
    - grep for applyDeckCue, slugFromArgs, or DeckDecision across lib components app convex scripts returns nothing
    - lib/room-events.test.ts contains no canvas_show_page or canvas_stop fixture and tool calls parse with a neutral name and no name field
    - npx vitest run lib/camera-deck.test.ts lib/room-events.test.ts exits 0
  </acceptance_criteria>
  <action>Per D-02 delete DeckDecision, slugFromUrl, slugFromArgs, and applyDeckCue from lib/camera-deck.ts, rewrite the comment at 72-74 and refresh the block at 98-104 whose last line claims nothing changes the deck contract. Per D-02 change the RoomMessage tool_call variant to arguments only with no name field while keeping the non-empty properties.name gate, and update its header comment since the file is pure but no longer dependency-free after the BANNED import added by the speech plan. Rewrite the cue tests for deckCue and the StageDeck helpers including pick survives a cue and a share, keep the exhaustive page sweep over every chapter on the mapped route and both fallback routes for page and page_number, keep reportChapterPick and slideView suites unchanged, move the title-clamp test to deckCue with a mapped id, and add one negative test where canvas_show_page with slug or URL arguments and canvas_stop return the same StageDeck object. Rewrite the room-events tool-call fixtures with a neutral name such as present_document and drop name from expectations. Replace the applyDeckCue name in the OrbitPanels comment with the new cue helper name. MingRoom still calls applyDeckCue until the wiring task lands, so the phase-level type check runs there, not here.</action>
  <verify>
    <automated>npx vitest run lib/camera-deck.test.ts lib/room-events.test.ts</automated>
    <fails_when>non-zero exit, or 0 passed in the summary line</fails_when>
    <automated>grep -rn "canvas_show_page\|canvas_stop" lib components app convex scripts --include=*.ts --include=*.tsx --include=*.mjs</automated>
    <fails_when>any output line outside lib/camera-deck.test.ts</fails_when>
    <automated>grep -rn "applyDeckCue\|slugFromArgs\|DeckDecision" lib components app convex scripts --include=*.ts --include=*.tsx</automated>
    <fails_when>any output line at all</fails_when>
  </verify>
  <done>Name-based cue path deleted and tool calls parse without a name, with the sweep and the single negative test green.</done>
</task>

<task type="auto">
  <name>Carry the chapter map from Convex env to joinRoom callers</name>
  <files>lib/camera-deck.test.ts, convex/lib/room.ts, convex/room.ts, convex/meetings.test.ts, lib/room-session.ts, lib/room-session.test.ts</files>
  <read_first>
    - convex/lib/room.ts (header comment, JoinResult at 42-44)
    - convex/room.ts (ok returns at 145, 166, 206 and env-read pattern at 174)
    - convex/meetings.test.ts (browser room describe at 1507, adopted room at 1739-1757, env setup at 153-166, exact toEqual join assertions)
    - lib/room-session.ts and lib/room-session.test.ts (BrowserRoom type and fixture)
    - lib/camera-deck.test.ts (result of the cutover task)
  </read_first>
  <acceptance_criteria>
    - joinRoom returns chapterDocuments on the new, rejoin, and adopted paths when TAVUS_CHAPTER_DOCUMENTS is set and omits it when unset, with the six existing exact toEqual assertions unchanged apart from the new test
    - parseChapterDocuments and formatChapterDocuments round-trip, skip unknown slugs and bad ids, keep the first duplicate, skip blanks, treat __proto__ and constructor ids as data on a null-prototype result, and never throw
    - npx vitest run lib/camera-deck.test.ts exits 0 and npx vitest run convex/meetings.test.ts exits 0
  </acceptance_criteria>
  <action>Per D-07 add CHAPTER_SLUGS derived from how-we-build plus PLAN_IDS imported from ./draft, parseChapterDocuments trimming and splitting on commas then at the first equals sign, requiring slugs in CHAPTER_SLUGS and ids matching 1 to 64 chars of letters digits underscore hyphen, skipping blank or malformed pairs, first occurrence winning, building on Object.create(null), never throwing, and formatChapterDocuments as the only writer of the inverse format. Per D-08 parse the env once per joinRoom call and spread chapterDocuments into each of the three ok returns only when the map is non-empty, add the optional field to JoinResult, make BrowserRoom.chapterDocuments required, and update the room-session fixture with an empty object. Add the parser and formatter cases to lib/camera-deck.test.ts importing @/convex/lib/room. Add delete process.env.TAVUS_CHAPTER_DOCUMENTS to the meetings-test beforeEach and add one chapter-documents test covering the new, rejoin, and adopted paths plus the unset omission.</action>
  <verify>
    <automated>npx vitest run lib/camera-deck.test.ts</automated>
    <fails_when>non-zero exit, or 0 passed in the summary line</fails_when>
    <automated>npx vitest run convex/meetings.test.ts</automated>
    <fails_when>non-zero exit, or 0 passed in the summary line</fails_when>
  </verify>
  <done>Env map parses defensively and reaches joinRoom callers on every ok path with tests proving each path.</done>
</task>

<task type="auto">
  <name>Wire the two-slot stage and shared-slide frame in MingRoom</name>
  <files>components/draft/MingRoom.tsx</files>
  <read_first>
    - components/draft/MingRoom.tsx (chapter state at 637, sharing at 644, presenting at 648, showChapter and report effect and hideChapter at 767-792, frame-focus and hide-focus effects at 799-824, onShowChapter registration at 870-879, join mapping at 892, changed not-joined branch at 910-915, syncView and appMessage at 924-942, listeners at 965-975, genui fetch at 1029-1039, attach effect at 1071-1074, frame flags at 1161-1162, ChaptersPanel at 1198, PlanPanel at 1224, main video at 1312-1321, PiP at 1322-1341, chapter frames and compact floating Hide chapter at 1371-1420, tab row at 1425-1446)
    - lib/room-focus.ts (phase-31 remembered-element pattern for the focus rescue)
    - .planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-UI-SPEC.md (amendments A4, A7, A8)
  </read_first>
  <acceptance_criteria>
    - No useState of a bare CameraDeck chapter remains; every former reader of chapter reads the derived shown chapter
    - A visitor pick of an unknown slug changes nothing and reports nothing
    - The report effect fires only for visitor picks, and a cue clearing back to a still-set pick does not report
    - The main video carries data-zone frame only while sharing and its aria-label comes from sharedSlideLabel on the cue slot
    - The compact floating Hide chapter never renders while sharing
    - npx tsc --noEmit -p . exits 0
  </acceptance_criteria>
  <action>Per D-04 replace useState of CameraDeck null with useState of StageDeck starting at EMPTY_STAGE and derive chapter as shownChapter of deck, keeping every current reader on the derived value including presenting, frames and iframes, PlanPanel, ChaptersPanel, scene stamp, genui body, and attach effect. Route showChapter through openChapter for the early unknown-slug return then setDeck with pickChapter, keeping its empty deps, and route hideChapter through the hide helper while also clearing frameFocusPending. Change the chapter report effect to fire only on visitor picks so a cue clearing back to a pick does not report, and keep reportChapterPick and manualRef contracts. Replace the appMessage cue branch to read the map from controller.state.session chapterDocuments defaulting to empty, re-validate slugs through chapterSlug, and setDeck with cueStage of deckCue of message.arguments with the shown chapter and activePlanRef. Add a share-end branch in a layout effect keyed on sharing with a previous-value ref applying shareEnded on true to false, reusing the existing mirror ref without adding a second one, and clear cue in the changed not-joined branch beside onShowChapterRef.current(null). Per D-05 add data-zone frame on the main video only while sharing and build its aria-label from sharedSlideLabel of deck.cue so a pick never reaches it. Per the UI-SPEC S1-S6 matrix render the compact floating Hide chapter on compactFrameShown instead of compact and chapter, keep the pressed chip on the shown chapter, and add the share-start focus rescue in the same layout effect using the phase-31 remembered-element pattern: when the last focused stage element was a frame control that the share unmounted and focus fell to body or null, move focus to the Chapters tab. Update the stale applyDeckCue comment at 754-757 for the cue slot, add chapterDocuments defaulting to empty in the join mapping, and never guard a cue on a tool name.</action>
  <verify>
    <automated>npx tsc --noEmit -p .</automated>
    <fails_when>non-zero exit, or any line starting with error TS in the output</fails_when>
    <automated>npx vitest run lib/camera-deck.test.ts lib/room-events.test.ts</automated>
    <fails_when>non-zero exit, or 0 passed in the summary line</fails_when>
  </verify>
  <done>MingRoom holds the two-slot stage, the shared slide is the frame zone with a mapped-only label, and focus rules match the contract with types clean.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| tavus-app-message→cue | Untrusted tool_call arguments cross into stage state |
| convex-env→joinRoom | Operator-set TAVUS_CHAPTER_DOCUMENTS string crosses into the page |
| daily-track→stage | screenVideo track state drives the frame layout |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-34-01 | Tampering | deckCue in lib/camera-deck.ts | high | mitigate | Recognise a cue only by a non-empty string document_id, ignore the tool name, resolve through an own-property lookup, and clamp pages to the allowlisted chapter |
| T-34-02 | Tampering | parseChapterDocuments in convex/lib/room.ts | medium | mitigate | Allowlist slugs against CHAPTER_SLUGS, validate id charset and length, skip malformed pairs, first occurrence wins, null-prototype result, never throw |
| T-34-03 | Tampering | chapter iframe src in MingRoom.tsx | high | mitigate | Build src only from chapterSlug-validated slugs and clamped pages, never from cue or env strings |
| T-34-04 | Tampering | joinRoom chapterDocuments | low | accept | Client re-validates every slug through chapterSlug, so a tampered map degrades to unmapped fallbacks |
| T-34-SC | Tampering | npm installs | high | mitigate | No new dependency in this plan; package-legitimacy gate passes vacuously |
</threat_model>

<verification>
npx vitest run lib/camera-deck.test.ts lib/room-events.test.ts, npx vitest run convex/meetings.test.ts, npx tsc --noEmit -p ., npm run lint, npm test, plus the two static greps above. Phase gate adds npm run build, both tavus-pal dry runs, and the QA_CUES, QA_SPEECH, QA_KEYBOARD, QA_RESIZE, and full harness sweeps.
</verification>

<success_criteria>
FIX-02 criteria 1 and FIX-03 criteria 2 and 3 hold at code level: track-only start and stop, mapped cues open the uploaded chapter, unmapped cues keep the open chapter or notes plan, and no cue escapes its chapter PDF.
</success_criteria>

<output>
Create `.planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-01-SUMMARY.md` when done
</output>

## Artifacts this phase produces

Symbols and files created by this plan: StageDeck, EMPTY_STAGE, shownChapter, pickChapter, hideStage, cueStage, shareEnded, deckCue, StageCue (with mapped), sharedSlideLabel, CHAPTER_SLUGS, parseChapterDocuments, formatChapterDocuments, JoinResult.chapterDocuments, BrowserRoom.chapterDocuments. No new file paths.
