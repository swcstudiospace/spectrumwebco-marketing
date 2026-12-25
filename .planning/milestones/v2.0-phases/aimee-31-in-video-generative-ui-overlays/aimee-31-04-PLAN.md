---
phase: 31
plan: 4
type: execute
wave: 3
depends_on:
  - aimee-31-02
  - aimee-31-03
files_modified:
  - docs/ming/27-call-visuals.md
  - docs/ming/09-tools-slides-and-voice.md
  - MEETINGS-SETUP.md
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/checks.mjs
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/entry.tsx
autonomous: true
requirements:
  - OVL-07
---

<objective>
Close the phase: position wording in docs and the QA script, the harness updated for in-video geometry and selectors, and the visual QA sweep with screenshots as proof.

Purpose: Docs describe the room visitors actually join, and the harness checks the new zones instead of the old around-the-video layout.
Output: Doc edits, harness updates, QA screenshots and results in the phase directory.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-CONTEXT.md
@.planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-UI-SPEC.md
@docs/ming/27-call-visuals.md
@docs/ming/09-tools-slides-and-voice.md
@MEETINGS-SETUP.md
@.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md
@.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/checks.mjs
@.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs
@.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/entry.tsx
</context>

<tasks>

<task type="auto">
  <name>Task 1: Position wording in docs and QA script</name>
  <files>docs/ming/27-call-visuals.md, docs/ming/09-tools-slides-and-voice.md, MEETINGS-SETUP.md</files>
  <read_first>UI-SPEC Copywriting docs-and-comments rule (allowed position words); CONTEXT copy-that-names-positions list; docs/ming/27-call-visuals.md lines 8-9; docs/ming/09-tools-slides-and-voice.md around line 140; MEETINGS-SETUP.md human QA script positions</read_first>
  <action>Reword position language using only the allowed words (top corners, left column, right column, bottom strip, caption, call bar, tab row, sheet, picture-in-picture, chapter frame): docs/ming/27-call-visuals.md lines 8-9 and any under/beside the video lines; docs/ming/09-tools-slides-and-voice.md around line 140; MEETINGS-SETUP.md human QA script positions. Describe the frosted-glass surfaces, the clear central band, the tab row and sheets on phones, and presenting with Ming in picture-in-picture. Keep third-party names, vendor categories and the SI wording from phase 30; put no price, date, effort or team size on any surface; invent no clients; leave the GenUI scene contract description unchanged.</action>
  <acceptance_criteria>No under/beside the video wording remains in the three files; positions use only allowed words; KB still lists its documents; SI wording intact.</acceptance_criteria>
  <verify>
    <automated>npx vitest run lib/stage-float.test.ts lib/call-visuals.test.ts</automated>
    <fails_when>Doc edits break no tests by themselves, so any failure here means an earlier plan regressed and must be fixed first.</fails_when>
  </verify>
  <done>Docs and QA script describe the in-video room.</done>
</task>

<task type="auto">
  <name>Task 2: Harness update for in-video geometry and selectors</name>
  <files>.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/checks.mjs, .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs, .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/entry.tsx</files>
  <read_first>UI-SPEC Verification Hooks (attribute list and harness checks to update); current checks.mjs bandHits/overlayHits/deck selector/sticky logic; run.mjs states, viewports and QA_RESIZE/QA_KEYBOARD flows; entry.tsx fixtures</read_first>
  <action>Update the one harness, not a second: checks.mjs asserts every data-zone rect inside the stage rect with no room element in page flow beside or below the stage, redefines bandHits per the band invariant including the presenting exemptions (chapter frame, PiP, sheets and alert plate exempt while presenting; stripTop is the alert-plate top while it shows), asserts below-sheet tops at or below ceil(0.5H) with side sheets inside the left zone, no sheet or alert plate intersecting the PiP, alert plate height at or under 96 with internal scroll, columns bounded by m plus top plus g to callBarY minus g while scrollHeight exceeds clientHeight, call bar inside the viewport right after join at 1280x720, 1440x900, 844x390, 640x360 and 568x320, the narrow scrolled pinning rule (root top equals header height with call bar inside while the LiveContent wrapper bottom still allows it, else root bottom equals wrapper bottom), no page horizontal scroll at 360x740 and 390x844, 44px narrow targets, surface alpha 0.70 with contrast ratios per the token table, one agenda live region per cell, QA_KEYBOARD order/Escape/focus-ring and reduced-motion transition checks; change the deck selector from aria-label Deck beside prefix to section aria-label Call deck. Extend run.mjs and entry.tsx only as needed for the chapter/sharing and tab-sheet drives plus the QA_RESIZE survival across chapter open/close and the 640/1100 crossings with no session restart. Keep the README-accurate states, viewports and env filters (QA_STATE, QA_VIEWPORT, QA_OUT, QA_RESIZE, QA_KEYBOARD).</action>
  <acceptance_criteria>Every UI-SPEC harness check is implemented; old deck selector and old band definition gone; no second harness created.</acceptance_criteria>
  <verify>
    <automated>node --check .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/checks.mjs</automated>
    <fails_when>Node reports a syntax error in the updated checks file.</fails_when>
  </verify>
  <done>Harness checks the in-video geometry.</done>
</task>

<task type="auto">
  <name>Task 3: Full gates and visual QA sweep with evidence</name>
  <files>MEETINGS-SETUP.md</files>
  <read_first>qa-harness README build/run sections; UI-SPEC viewport-fit table and UI Considerations harness rows</read_first>
  <action>Run the full gates (npm test with 76 files 1046 tests, npm run lint with 0 errors ignoring the 4 pre-existing untracked convex _generated warnings, npx tsc --noEmit -p ., npm run build) then the harness sweep (node shell.mjs, node build.mjs, node run.mjs) across states live-empty, live-plan, chapter and sharing at 1440x900, 1280x720, 768x1024, 390x844 and 360x740 plus the short-landscape pin checks, saving screenshots and results.json in .planning/phases/aimee-31-in-video-generative-ui-overlays/ as new evidence files. Record the outcome in MEETINGS-SETUP.md only where the QA script changed; real video, iOS Safari and Android Chrome stay human checks per the backstop rows. Do not edit product code in this task; failures go back to plans 01-03.</action>
  <acceptance_criteria>Gates green; sweep shows every data-zone inside the stage, bandHits 0 outside the presenting exemptions, call bar inside the viewport per the fit table, pinning per the wrapper rule; screenshots committed as evidence.</acceptance_criteria>
  <verify>
    <automated>npm test</automated>
    <fails_when>Any test file fails, meaning product or test changes from plans 01-03 regressed and must be fixed there.</fails_when>
  </verify>
  <done>Visual proof in the phase directory; human device checks recorded as deferred.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Harness fixtures → headless Chrome | Synthetic 32-hex tokens and catalogue scenes only; no real credentials |
| QA screenshots → phase directory | Stand-in canvas video labelled STAND-IN, not Tavus video |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-31-01 | Tampering | npm installs | high | mitigate | No new dependency in this plan; puppeteer-core from the existing global bun install |
| T-31-05 | Information disclosure | QA evidence | low | accept | Fixture tokens and stand-in video only; screenshots contain no real visitor data or secrets |
</threat_model>

<verification>
npm test passes (76 files, 1046 tests); npm run lint shows 0 errors; npm run build passes; harness results.json shows fatalErrors 0 with bandHits 0 outside presenting exemptions; screenshots present in the phase directory.
</verification>

<success_criteria>
Docs describe in-video positions with allowed words only; harness checks the new geometry and selectors; gates and sweep are green with screenshots as proof; device and live-video checks remain explicit human follow-ups.
</success_criteria>

<output>
Create `.planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-04-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- docs/ming/27-call-visuals.md, docs/ming/09-tools-slides-and-voice.md, MEETINGS-SETUP.md (position wording only).
- qa-harness checks.mjs, run.mjs, entry.tsx (in-video geometry, Call deck selector, tab-sheet and resize drives).
- .planning/phases/aimee-31-in-video-generative-ui-overlays/ screenshots and results.json (new evidence files).
- Explicit non-artifacts: no second harness; no product-code edits for QA; no live Tavus calls, real-device checks, provisioning, recrawl or deployment (allocation-gated human follow-ups).

## must_haves

truths:
  - Room copy, docs/ming 09 and 27, MEETINGS-SETUP.md, lib/stage-float and its tests, and the QA harness describe and check the in-video layout.
  - Every UI Considerations explicit row is checked by unit vectors or the harness; the six backstop rows (chapter PDF paint, real-video legibility, compact stages under 220px, small portrait stages under 432px, long-caption clip, chapter-title ellipsis) are covered by unit vectors or recorded human checks.
  - Empty states show visible text in every panel; the caption plate is absent with no lines except the waiting note.
  - Columns scroll inside their zone; tab and call-bar rows scroll inside themselves with no page horizontal scroll at 360px.
  - Short landscape keeps the call bar reachable with the compact presenting rule and iframe at or above 160px on supported viewports.
  - Narrow pinning holds the root under the header while notes scroll beneath, releasing normally at the wrapper bottom.
  - Keyboard order, Escape-to-tab, join/leave focus and reduced-motion transition checks pass in QA_KEYBOARD.
artifacts:
  - Updated docs, QA script, harness checks and sweep evidence exist.
  - npm run lint, npm test and npm run build pass.
key_links:
  - Call deck selector to the plan-02 aria-label change.
  - Harness band definition to checker rule (a) stripTop and rule (b) compact left-zone alert.
  - Resize survival across chapter open/close to the plan-03 track invariant.
