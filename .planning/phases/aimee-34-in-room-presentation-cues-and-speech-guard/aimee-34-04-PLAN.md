---
phase: aimee-34-in-room-presentation-cues-and-speech-guard
plan: "04"
type: execute
wave: 3
depends_on: [aimee-34-01, aimee-34-02, aimee-34-03]
files_modified:
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/daily-js.ts
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/convex-react.ts
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/checks.mjs
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md
autonomous: true
requirements: [FIX-02, FIX-03, FIX-04]
estimate:
  tokens: 38000
  raw_tokens: 25000
  tasks: 3
  confidence: low
must_haves:
  truths:
    - "share-frame-open at 1440x900 and 390x844 shows exactly one data-zone frame that is the shared slide video with a bare label and no chapter iframe, the PiP holds Ming's camera, and presenting is true"
    - "share-frame-stop continuing the open page shows no frame zone, no PiP, Ming's camera on the main video, and the same Daily session"
    - "cue-doc-open resolves qa-doc-member-dashboard to the member-dashboard PDF page 1 iframe with focus and tab aria-expanded unchanged across the cue"
    - "cue-page-clamp at qa-doc-video-intake page 7 gives the exact title Chapter deck: Video intake with a src ending #page=1"
    - "cue-unmapped with an unknown id and nothing open shows the live-plan video-intake chapter"
    - "cue-share-stop with a mapped cue then share start then share stop leaves no iframe, not presenting, and face live, carrying the mapped label and pressed Member dashboard chip during the share, and rescuing Hide-chapter focus to the Chapters tab on share start"
    - "cue-legacy-ignored opens no frame for canvas_show_page with a slug and keeps an open chapter on canvas_stop"
    - "chapter-while-sharing passes unchanged and camera-error-alert is unchanged"
    - "QA_SPEECH at 1440x900 and 390x844 proves a spoken banned pal sentence never appears in the caption or the Live log while the placeholder and the clean sentence do, and the visitor 50k line shows verbatim"
    - "A fully held pal line keeps its Ming label and row with exactly the placeholder text in both the caption and the log"
    - "The harness checks selector matches the shared slide by label prefix, and the full sweep sharing state is the first frame-without-iframe state covered"
    - "QA_KEYBOARD, QA_RESIZE, and the full sweep pass with no animated stage element in the reduced-motion pass"
    - "cue.json holds exactly 9 scenarios (share-frame-open at 2 viewports plus share-frame-stop, cue-doc-open, cue-page-clamp, cue-unmapped, cue-share-stop, cue-legacy-ignored, camera-error-alert) and speech.json holds exactly 4 scenarios (speech-caption and speech-log at 2 viewports); the full sweep holds 72 cells, QA_RESIZE 11, and QA_KEYBOARD 12, all unchanged"
  artifacts:
    - "qa-harness/stubs/daily-js.ts (FakeCall.startSharing, window.__qaStartSharing)"
    - "qa-harness/run.mjs (rewritten QA_CUES cells, new QA_SPEECH proof writing speech.json)"
  key_links:
    - "Every harness event uses real Daily payload shapes through window.__qa hooks; product code is never edited for QA"
    - "The join fixture map uses qa-doc-slug ids for all six chapters, matching the joinRoom return shape"
    - "Generated dist, results, and shell.html are deleted before lint"
  prohibitions:
    - statement: "Product code is never edited for QA; the harness drives production paths only"
      status: enforced
      verification: explicit
    - statement: "No live provider call, provisioning run, recrawl, deploy, or new dependency in this plan"
      status: enforced
      verification: explicit
---

<objective>
Harness proof for the stage cutover, the cue map, and the speech guard (FIX-02, FIX-03, FIX-04).

Purpose: Browser proof that the shared slide carries the frame zone, document_id cues open the right chapter, legacy names do nothing, and banned speech never reaches text on the page.
Output: Stub hooks and fixtures, rewritten QA_CUES cells, the new QA_SPEECH proof, the checks selector fix, and README updates.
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
@.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs
@.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/daily-js.ts
</context>

<tasks>

<task type="tracer">
  <name>Tracer: share start hook, fixture map, and frame cells</name>
  <files>.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/daily-js.ts, .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/convex-react.ts, .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs, .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/checks.mjs</files>
  <read_first>
    - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/daily-js.ts (shareOff flag at 215, stopSharing at 233-241, cue at 252-260, participants at 300-310, hooks at 333-354, Window interface at 13-23, fixture turns at 181-191)
    - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/convex-react.ts (ok join fixture at 37-49)
    - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs (cueCells at 969-1114, recordScenarioError at 977-983, continued-page pattern at 1024-1052, media and presenting reads, QA_CUES switch at 1303-1308, live-plan transcript flag at 97, speak hook reads at 716 and 738)
    - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/checks.mjs (zoneRect frame at 392, slide selector at 395, band exemption at 164, pipClearance)
  </read_first>
  <acceptance_criteria>
    - The ok join fixture carries chapterDocuments with qa-doc-slug ids for all six chapters in id to slug shape
    - startSharing flips a shareOn flag so participants reports screenVideo playable with the slide track then emits participant-updated and track-started, stopSharing clears shareOn, and window.__qaStartSharing is declared and registered beside __qaStopSharing
    - share-frame-open waits on the frame-zone video at both viewports and asserts one frame zone, no chapter iframe, the bare label, a live PiP, and presenting true
    - share-frame-stop continues the open page and asserts no frame, no PiP, face live, and the same session
    - The checks slide selector uses the label prefix form
    - QA_CUES=1 node run.mjs from the qa-harness directory writes cue.json with no failing scenario for the frame cells
  </acceptance_criteria>
  <action>Per D-18 add FakeCall.startSharing setting a shareOn flag so participants reports screenVideo playable with the slide track then emitting participant-updated then track-started, make participants prefer shareOn over the screen playable flag, make stopSharing clear shareOn as well, add and declare window.__qaStartSharing beside __qaStopSharing, and keep the cue and __qaCue signatures. Add chapterDocuments with qa-doc-slug ids for all six chapters to the ok join fixture. In run.mjs build share-frame-open at 1440x900 and 390x844 waiting on the frame-zone video rather than an iframe and asserting exactly one data-zone frame, no iframe titled Chapter deck, the exact bare label, a live PiP holding Ming's camera, and presenting true, and build share-frame-stop continuing the 1440x900 open page with its own pageerror listener asserting no frame zone, no PiP, the main video live, and the same session. Change the checks.mjs slide selector to the prefix form video with aria-label starting The slide Ming is sharing. Keep the QA_CUES output as cue.json with per-scenario records and screenshots that never crash.</action>
  <verify>
    <automated>node build.mjs</automated>
    <fails_when>non-zero exit, or any line containing ERROR in the output</fails_when>
    <automated>QA_CUES=1 node run.mjs</automated>
    <fails_when>non-zero exit, or any scenario with pass false in cue.json, or a missing cue.json</fails_when>
  </verify>
  <done>Tracer slice committed: the share hook, fixture map, and frame cells prove the track-only stage in the browser.</done>
</task>

<task type="auto">
  <name>Cue cells for the document map and legacy names</name>
  <files>.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs</files>
  <read_first>
    - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs (result of the tracer task, clamp cell assertions, camera-error-alert cell, cue.json output)
  </read_first>
  <acceptance_criteria>
    - cue-doc-open gives iframe src /ming/presentations/member-dashboard.pdf#page=1 with the same active element before and after the cue and no glass tab aria-expanded change
    - cue-page-clamp gives the exact title Chapter deck: Video intake and a src ending #page=1
    - cue-unmapped with an unknown id in the live-plan state opens video-intake
    - cue-share-stop asserts the mapped label The slide Ming is sharing: Member dashboard and the pressed Member dashboard chip during the share, Hide-chapter focus rescued to the Chapters tab on share start, and no iframe with face live after the stop
    - cue-legacy-ignored opens nothing for canvas_show_page with a slug and keeps an open chapter on canvas_stop
    - chapter-while-sharing and camera-error-alert pass unchanged
    - QA_CUES=1 node run.mjs writes cue.json holding exactly 9 scenarios with no failing scenario: share-frame-open at 1440x900 and 390x844, share-frame-stop, cue-doc-open, cue-page-clamp, cue-unmapped, cue-share-stop, cue-legacy-ignored, camera-error-alert
  <action>Per D-18 replace the three canvas-name cue cells with cue-doc-open firing __qaCue with a neutral name and document_id qa-doc-member-dashboard and asserting the member-dashboard PDF page 1 src plus unchanged active element and tab aria-expanded, cue-page-clamp firing qa-doc-video-intake at page 7 and asserting the exact title and page 1 src, cue-unmapped firing an unknown id in the live-plan state and asserting the video-intake chapter, cue-share-stop firing the mapped member-dashboard cue then __qaStartSharing then the stop hook and asserting the exact mapped label and pressed chip during the share plus rescued Chapters-tab focus after focusing the frame Hide chapter before the start plus no iframe face-live after the stop, and cue-legacy-ignored firing canvas_show_page with a slug for no frame and canvas_stop with a chapter open for the chapter kept. Keep the fresh-page-per-cell shape, the continued-page pattern where used, the zero-page-errors requirement on every cell, and the unchanged chapter-while-sharing and camera-error-alert cells. Read the caption zone before opening any sheet where a speech read shares the page.</action>
  <verify>
    <automated>QA_CUES=1 node run.mjs</automated>
    <fails_when>non-zero exit, or any scenario with pass false in cue.json, or a missing cue.json, or cue.json holding other than 9 scenarios</fails_when>
  </verify>
  <done>Cue cells prove mapped, clamped, unmapped, share-clearing, and legacy-ignored behaviour in the browser.</done>
</task>

<task type="auto">
  <name>Speech proof and harness docs</name>
  <files>.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs, .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md</files>
  <read_first>
    - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs (cueCells skeleton, speak hook reads, QA_CUES switch block, caption-hidden-while-sheet behaviour)
    - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md (Run block at 127-195, check list at 225-226, evidence at 260-279, hooks at 155 and 172, cue-frame evidence at 276-279)
    - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/daily-js.ts (fixture turns, to keep new speech BANNED-clean)
  </read_first>
  <acceptance_criteria>
    - QA_SPEECH=1 node run.mjs at both viewports writes speech.json holding exactly 4 scenarios with no failing scenario: speech-caption and speech-log at 1440x900 and 390x844
    - After the pal line the caption and the log never contain two weeks and contain both the placeholder and Then Ove confirms the plan in writing, read before any sheet opens and before the visitor speaks
    - After the fully held pal line the caption speaker label is Ming with exactly the placeholder text and the last data-line-id log row matches
    - The visitor 50k line shows verbatim in the log and the caption
    - QA_KEYBOARD=1 still passes its 12 cells with its follow-up fixture lines rendering verbatim, and QA_RESIZE=1 still passes its 11 cells
    - README lists the new hooks and cells, the QA_SPEECH entry with speech.json, the updated evidence names, and the prefix selector quote
  </acceptance_criteria>
  <action>Per D-18 add the QA_SPEECH proof beside the QA_CUES switch writing speech.json with per-scenario records and screenshots: speak The first slice takes about two weeks. Then Ove confirms the plan in writing. as pal and assert the caption zone and the room-panel-transcript log never contain two weeks while containing the placeholder and the clean sentence, then speak That would cost around $40k. as pal and assert the Ming label with exactly the placeholder text in the caption and in the last data-line-id log row, then speak Our budget is about $50k. as visitor and assert it shows verbatim. Read the caption zone textContent before opening any sheet and before the visitor speaks, and read the log textContent even while its container is visually hidden. Update the README Run block with the QA_CUES=1 cells and a QA_SPEECH=1 entry writing speech.json, the evidence list with the new cell names, the hooks list with __qaStartSharing beside __qaStopSharing and __qaSpeak, and the selector quote to the prefix form. Delete generated dist results and shell.html before lint. Keep every new fixture line BANNED-clean except the deliberate probe lines.</action>
  <verify>
    <automated>QA_SPEECH=1 node run.mjs</automated>
    <fails_when>non-zero exit, or any scenario with pass false in speech.json, or a missing speech.json, or speech.json holding other than 4 scenarios</fails_when>
    <automated>QA_KEYBOARD=1 node run.mjs</automated>
    <fails_when>non-zero exit, or the chapter-while-sharing scenario with pass false, or a missing keyboard proof file</fails_when>
  </verify>
  <done>Speech proof shows banned pal sentences held and visitor lines verbatim, and the harness docs match the new cells.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| qa-stub→product | Synthesized Daily and join payloads cross into production code paths |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-34-10 | Spoofing | qa-harness stubs | low | accept | Stubs emit real Daily payload shapes only in the harness; the README documents the synthesized-events limit and product code is never edited for QA |
| T-34-11 | Information disclosure | speech probe lines in run.mjs | low | mitigate | Probe amounts appear only in harness assertions and screenshots, never in product strings or docs |
| T-34-SC | Tampering | npm installs | high | mitigate | No new dependency in this plan; package-legitimacy gate passes vacuously |
</threat_model>

<verification>
node build.mjs, QA_CUES=1 node run.mjs, QA_SPEECH=1 node run.mjs, QA_KEYBOARD=1 node run.mjs, QA_RESIZE=1 node run.mjs, and the full sweep from the qa-harness directory, then rm -rf dist results shell.html before npm run lint.
</verification>

<success_criteria>
All harness cells pass: frame open and stop, mapped and clamped and unmapped and share-clearing and legacy-ignored cues, speech holding with verbatim visitor lines, and the unchanged keyboard, resize, and full sweeps.
</success_criteria>

<output>
Create `.planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-04-SUMMARY.md` when done
</output>

## Artifacts this phase produces

Symbols and files created by this plan: FakeCall.startSharing, window.__qaStartSharing, the qa-doc-slug join fixture map, rewritten QA_CUES cells, the QA_SPEECH proof with speech.json, and the prefix checks selector. No new product file paths.
