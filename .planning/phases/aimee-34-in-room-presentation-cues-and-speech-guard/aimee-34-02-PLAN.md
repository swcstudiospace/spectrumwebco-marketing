---
phase: aimee-34-in-room-presentation-cues-and-speech-guard
plan: "02"
type: execute
wave: 2
depends_on: [aimee-34-01]
files_modified:
  - lib/room-events.ts
  - lib/room-events.test.ts
  - components/draft/MingRoom.tsx
autonomous: true
requirements: [FIX-04]
estimate:
  tokens: 38000
  raw_tokens: 25000
  tasks: 3
  confidence: low
must_haves:
  truths:
    - "Only lines with who ming are guarded; visitor lines render verbatim including amounts and dates"
    - "Every sentence of a Ming line that BANNED matches is held and adjacent held sentences merge into one placeholder, and a clean line renders as one part equal to its text"
    - "If the joined kept text would still match BANNED, the whole line is one held part, so no rendered non-held Ming text ever matches BANNED"
    - "A held sentence shows exactly (Ove confirms that in writing.) as emphasized text in the surface secondary colour, and nothing of the held sentence reaches the DOM in any text node, hidden copy, title, aria-label, or data attribute"
    - "A fully held line keeps its row or caption, its speaker label, its key, and its data-line-id"
    - "The caption plate, the Live transcript panel, and the post-call page transcript all render through the one guard renderer, and the lines state stays raw so the genui request body is unchanged"
    - "Within one line the parts render in spoken order separated by single spaces, then the streaming ellipsis while not final, then the interrupted suffix when set"
    - "HELD_SPEECH is BANNED-clean by unit assertion"
    - "Harmless sentences that BANNED matches are held anyway: Ove follows up this week, A first-rate stack, and Do you have a rough cost in mind each return one held part"
    - "A growing sentence shows as plain text until BANNED matches, then flips to the placeholder in place"
    - "The transcript log textContent carries the placeholder and never the held words, so the polite log announces exactly what is shown while the caption plate stays aria-hidden"
    - "No reader of the old tool-call name and no verbatim speech render remains in MingRoom"
    - { statement: "The post-call page transcript uses the same renderer and speechParts, and the static gate proves no verbatim render remains, but no harness cell renders the page section after a call",
      verification: backstop }
    - { statement: "A held part followed by the streaming ellipsis or the interrupted suffix keeps those siblings where they are, with no cell interrupting a held line",
      verification: backstop }
    - { statement: "A long Ming line with a placeholder in the two-line caption keeps the newest two lines by the unchanged flex-end clip, and textContent reads include the placeholder either way",
      verification: backstop }
    - { statement: "The placeholder colours pass AA at 5.31 to 1 on glass over white and 4.56 to 1 on the white page block, with no automated check reading the emphasized colour",
      verification: backstop }
    - { statement: "Share start, share stop, and cue changes carry no live announcement; the change rides the accessible name for mapped cues, the pressed chip, the sharing line, and Ming's own speech in the polite log",
      verification: backstop }
  artifacts:
    - "lib/room-events.ts (SpeechPart, speechParts, HELD_SPEECH)"
    - "components/draft/MingRoom.tsx (file-local SpeechText renderer)"
  key_links:
    - "speechParts feeds the single SpeechText renderer used at the page transcript, the stage transcript panel, and the caption plate"
    - "lines state stays raw so /api/meetings/genui keeps receiving raw final lines"
    - "audio, attachTrack, and Daily are untouched by the guard"
  prohibitions:
    - statement: "The BANNED regex itself is unchanged; the guarantee is exactly BANNED, nothing more and nothing less"
      status: enforced
      verification: explicit
    - statement: "Visitor lines are never guarded"
      status: enforced
      verification: explicit
    - statement: "No live provider call, provisioning run, recrawl, deploy, or new dependency in this plan"
      status: enforced
      verification: explicit
non_goals:
  - "Phrases BANNED does not match still render as text (We could ship by March, I will check that next Tuesday, Costs vary); widening BANNED is the owner deferred decision"
  - "At default punctuation levels a screen reader voices neither the parentheses nor the emphasis, so the log reads the placeholder as her sentence; same pre-existing limit as (interrupted), locked by D-15"
---

<objective>
Display-side speech guard on Ming's lines (FIX-04).

Purpose: A price, date, effort, or team-size phrase Ming speaks never shows as text in the room transcript or captions, using the same guard as the draft card, while her audio is unchanged.
Output: Sentence-level speechParts helper, one render choke point across the three Ming text sites, and guard unit tests.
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
@lib/room-events.ts
@convex/lib/draft.ts
@components/draft/MingRoom.tsx
</context>

<tasks>

<task type="tracer">
  <name>Tracer: sentence-level hold for one banned Ming sentence</name>
  <files>lib/room-events.ts, lib/room-events.test.ts</files>
  <read_first>
    - lib/room-events.ts (TranscriptLine, applyRoomMessage line replacement, header comment)
    - lib/room-events.test.ts (describe and it style, streaming and utterance fixture builders)
    - convex/lib/draft.ts (BANNED at 25-37, SAY.blocked at 80, cleanBeat at 130-135)
    - lib/call-scene.ts (client-side BANNED import pattern)
  </read_first>
  <acceptance_criteria>
    - speechParts on The first slice takes about two weeks returns one held part, and on a clean line returns one part equal to the line text
    - HELD_SPEECH is exactly (Ove confirms that in writing.) and BANNED.test of it is false
    - speechParts on a visitor line returns one non-held part with the full text
    - npx vitest run lib/room-events.test.ts exits 0
  </acceptance_criteria>
  <action>Per D-13 through D-15 add the SpeechPart type with text and held fields, the HELD_SPEECH constant with the exact parenthesised string, and speechParts taking a TranscriptLine: split Ming text at a run of period exclamation or question mark followed by whitespace or end of text using lookahead or a manual scan and never lookbehind, test each sentence with the unchanged imported BANNED, merge adjacent held sentences into one part, return one held part for the whole line when the joined non-held text still matches, return one part equal to the text for a clean line, pass visitor lines through as one non-held part, and cache results per line object in a module WeakMap. Import BANNED from @/convex/lib/draft and update the file header comment since the module is pure but no longer dependency-free. Never build a global-flag copy of BANNED.</action>
  <verify>
    <automated>npx vitest run lib/room-events.test.ts</automated>
    <fails_when>non-zero exit, or 0 passed in the summary line</fails_when>
  </verify>
  <done>Tracer slice committed: one banned Ming sentence holds to the exact placeholder under unit test.</done>
</task>

<task type="auto">
  <name>Guard expansion: merging, straddle, streaming, and the invariant sweep</name>
  <files>lib/room-events.ts, lib/room-events.test.ts</files>
  <read_first>
    - lib/room-events.ts (result of the tracer task)
    - lib/room-events.test.ts (result of the tracer task, fixture builders)
    - .planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-RESEARCH.md (Finding 6 probe phrases)
  </read_first>
  <acceptance_criteria>
    - Two adjacent held sentences give one held part while a clean sentence between two held ones stays separate
    - A line whose kept text would straddle-match returns one held part for the whole line
    - Feeding growing streaming events flips the line to held exactly when the banned word arrives
    - Every RESEARCH Finding 6 probe phrase that BANNED matches yields no non-held matching text, and the over-block trio each return one held part
    - npx vitest run lib/room-events.test.ts exits 0
  </acceptance_criteria>
  <action>Per D-14 extend the guard tests to cover sentence holding and merging, the straddle case where the joined kept text still matches, streaming growth by feeding growing streaming events through the existing feed builder and calling speechParts on each resulting line, visitor lines verbatim, the invariant sweep asserting no rendered non-held Ming text matches BANNED over every Finding 6 probe phrase, and the accepted over-block pins where Ove follows up this week, A first-rate stack, and Do you have a rough cost in mind each return one held part. Keep the split regex local to the module and keep all BANNED tests stateless on the non-global import.</action>
  <verify>
    <automated>npx vitest run lib/room-events.test.ts</automated>
    <fails_when>non-zero exit, or 0 passed in the summary line</fails_when>
  </verify>
  <done>Guard semantics fully pinned: merging, straddle, streaming growth, visitor passthrough, and the BANNED invariant.</done>
</task>

<task type="auto">
  <name>One render choke point across the three Ming text sites</name>
  <files>components/draft/MingRoom.tsx</files>
  <read_first>
    - components/draft/MingRoom.tsx (page Transcript render at 226 with speaker labels at 221-223, TranscriptPanel render at 454 with labels at 449-451, caption plate at 1491-1495 with labels at 1487-1489, Notice file-local component style at 189-192, never-HTML comment at 392, lines state at 609, genui body at 1029)
  </read_first>
  <acceptance_criteria>
    - grep for line.text or lastLine.text in components/draft/MingRoom.tsx returns nothing
    - Speaker labels, keys, data-line-ids, the streaming ellipsis, and the interrupted suffix are unchanged at all three sites
    - The held placeholder renders as emphasized text in GLASS_TEXT_SECONDARY on glass and in #7c7094 on the page section, separated from neighbouring parts by a single space text node
    - npx tsc --noEmit -p . exits 0 and npx vitest run lib/room-events.test.ts exits 0
  </acceptance_criteria>
  <action>Per D-16 add one file-local renderer in the style of the Notice component taking the line and the held colour, rendering speechParts fragments as React text nodes and emphasized elements with a single space between parts and never HTML, and replace only the verbatim text expression at the three sites: the page Transcript span, the TranscriptPanel body, and the caption plate span. Keep the lines state raw, keep the genui request body raw, keep every speaker label and key and data-line-id, keep the streaming ellipsis and interrupted siblings exactly where they are, use GLASS_TEXT_SECONDARY for the held emphasis on both glass surfaces and #7c7094 on the page surface, and leave audio attachTrack and Daily untouched. The caption plate text stays aria-hidden and obeys the same hold rule.</action>
  <verify>
    <automated>npx tsc --noEmit -p .</automated>
    <fails_when>non-zero exit, or any line starting with error TS in the output</fails_when>
    <automated>grep -n "{line.text}\|{lastLine.text}" components/draft/MingRoom.tsx</automated>
    <fails_when>any output line at all</fails_when>
    <automated>npx vitest run lib/room-events.test.ts</automated>
    <fails_when>non-zero exit, or 0 passed in the summary line</fails_when>
  </verify>
  <done>All three Ming text sites render through the one guard with no verbatim path left and types clean.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| tavus-speech→page | Ming's transcribed words cross into DOM text |
| genui-body→model | Raw transcript lines cross into the scene request |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-34-05 | Information disclosure | SpeechText renderer in MingRoom.tsx | high | mitigate | Hold every BANNED-matching sentence to the fixed placeholder at render on all three Ming sites, letting nothing of the held sentence reach the DOM |
| T-34-06 | Information disclosure | speechParts in lib/room-events.ts | high | mitigate | Enforce the invariant that concatenated non-held text never matches BANNED, including the straddle fallback to one held part |
| T-34-07 | Information disclosure | genui request body | low | accept | Body stays raw by design and the server already drops BANNED lines before the model |
| T-34-SC | Tampering | npm installs | high | mitigate | No new dependency in this plan; package-legitimacy gate passes vacuously |
</threat_model>

<verification>
npx vitest run lib/room-events.test.ts, npx tsc --noEmit -p ., npm run lint, npm test, plus the verbatim-render grep. Phase gate adds npm run build and the QA_SPEECH harness proof.
</verification>

<success_criteria>
FIX-04 criterion 4 holds at code level: no BANNED-matching Ming sentence renders as text in the caption plate, Live transcript panel, or page transcript, while audio and the raw genui feed are unchanged.
</success_criteria>

<output>
Create `.planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-02-SUMMARY.md` when done
</output>

## Artifacts this phase produces

Symbols and files created by this plan: SpeechPart, speechParts, HELD_SPEECH, and the file-local SpeechText renderer in MingRoom. No new file paths.
