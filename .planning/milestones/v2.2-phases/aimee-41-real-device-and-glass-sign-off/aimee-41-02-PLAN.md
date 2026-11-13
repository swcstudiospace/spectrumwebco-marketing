---
phase: aimee-41-real-device-and-glass-sign-off
plan: aimee-41-02
type: execute
wave: 2
depends_on:
  - aimee-41-01
files_modified:
  - .planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RUNBOOK.md
  - .planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RESULTS.md
autonomous: false
requirements:
  - DEV-03
  - DEV-04
  - DEV-05
  - DEV-06
  - DEV-07
must_haves:
  truths:
    - The runbook carries the laptop, glass, sharpness and screen-reader sections per D-02, each with the device, the exact owner action, the expected observation from D-03, and the evidence to record.
    - The glass section quotes what automation proved per D-05 (harness glass contrast ratios over synthetic frames) and names only what real Tavus video can prove: readability over busy frames with backdrop-filter on both phone browsers, per D-03 DEV-04.
    - The owner records a sign-off on 0.70 or a change request after the first real call, and 0.70 stays unless he records a change request, per D-03 DEV-05 and the 2026-10-12 decision.
    - The runbook states per D-04 that the text-link joins are unverified for memory by design and that this is expected, not a defect.
    - Every DEV-03 to DEV-07 row of the RESULTS file carries a verdict with device and OS and browser versions, and any glass or layout change request is filed as a gap or change request handled through its own phase, never implemented here.
    - No executor action touches a device, call, email or text, and screenshots stay out of the repo or masked, per D-02.
  artifacts:
    - .planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RUNBOOK.md carries the appended DEV-04, DEV-05, DEV-06 and DEV-07 sections plus a gaps list section.
    - .planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RESULTS.md carries owner verdicts in the DEV-03 to DEV-07 rows.
  key_links:
    - Each glass and sharpness verdict to the recorded device and OS and browser versions, so a failure reproduces.
    - Any change request to the gaps list section, so phase 42 closeout picks it up instead of losing it.
---

<objective>
Append the glass, sign-off, sharpness and screen-reader runbook sections (DEV-04 to DEV-07) with a gaps list, then have the owner run the laptop, glass, DPR and screen-reader checks on the live call and record the verdicts.

Purpose: legibility through the 0.70 tint over real video, DPR 3 sharpness and the frame-title announcement cannot be proven by headless Chrome, and only the owner's sign-off settles the tint.
Output: the completed RUNBOOK, the filled DEV-03 to DEV-07 RESULTS rows, and the 0.70 sign-off or change request.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/REQUIREMENTS.md
@.planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-CONTEXT.md
@.planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-01-SUMMARY.md
@MEETINGS-SETUP.md
@.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md
@CLAUDE.md
</context>

<tasks>

<task type="auto">
  <name>Task 1: Runbook glass, sign-off, sharpness and screen-reader sections</name>
  <files>.planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RUNBOOK.md</files>
  <read_first>CONTEXT D-02 locks the per-check shape and the gaps-as-own-phase rule; D-03 gives the DEV-04 to DEV-07 observations including the 0.70 value as the owner's 2026-10-12 decision; D-05 scopes the harness to the automated reference; the harness README glass field gives the quotable proven line of surface alpha 0.70 with recomputed white and lilac ratios over a white frame; REQUIREMENTS DEV-04 to DEV-07 give the row ids the sections grade</read_first>
  <action>Append four sections plus a gaps list to the RUNBOOK file created in plan 01, touching no existing section. The glass section quotes the harness-proved line that synthetic frames keep every text and control state at WCAG AA at tint 0.70, then names the real-video-only checks: every overlay and caption readable through the 0.70 tint over real Tavus video including busy frames, with backdrop-filter rendering on both iOS Safari and Android Chrome. The sign-off section gives the owner two exclusive outcomes after the first real call, sign-off on 0.70 or a change request, and states the 0.70 value stays unless a change request is recorded. The sharpness section names a real devicePixelRatio 3 phone with real zoom and screen moves and the expectation that the 3D stage stays sharp. The screen-reader section names VoiceOver or TalkBack, the action of asking for a page past the end of the overview deck, and the exact announcement Chapter deck: How we build, page 6. The gaps list section tells the owner to file any tint change request or layout defect there with the reproducing versions, for its own phase. Name only env vars and ids, never values or personal data.</action>
  <acceptance_criteria>RUNBOOK carries four new sections naming the 0.70 tint, busy-frame readability, backdrop-filter on both phone browsers, the sign-off-or-change-request outcomes, DPR 3 zoom and moves, and the VoiceOver or TalkBack check, plus a gaps list section; no secret value, email address, phone number or transcript appears.</acceptance_criteria>
  <verify>
    <automated>grep -c -e '0\.70' -e 'devicePixelRatio 3' -e 'VoiceOver' -e 'gaps' .planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RUNBOOK.md</automated>
    <fails_when>non-zero exit, or the count printed is less than 4</fails_when>
  </verify>
  <done>The owner can grade glass, tint, sharpness and screen reader from the runbook alone.</done>
</task>

<task type="checkpoint:human-verify">
  <name>Task 2: Owner laptop, glass and tint sign-off (DEV-03, DEV-04, DEV-05)</name>
  <files>.planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RESULTS.md</files>
  <read_first>CONTEXT D-01 places this pass inside phase 40's session with no allocation of its own, D-03 gives the laptop column positions with the caption strip and the glass readability rule, and the D-05 note keeps 0.70 unless the owner records a change request; the RUNBOOK laptop and glass sections from plan 01 and task 1 give the exact actions</read_first>
  <action>The owner, on the live call, follows the RUNBOOK laptop section: join on the laptop, observe the left and right columns sitting on the video clear of the middle face band with the caption in the bottom strip, and record the DEV-03 verdict with the laptop OS and browser versions. Then follow the glass section on both phones over real Tavus video including a busy frame: observe every overlay and caption readable through the tint with backdrop-filter on, record the DEV-04 verdict, and record either the 0.70 sign-off or a change request in the DEV-05 row. The executor performs no join, call, email or text and starts no conversation or preview.</action>
  <acceptance_criteria>DEV-03, DEV-04 and DEV-05 rows each carry a verdict of pass, fail, gap or change request with device and OS and browser versions filled in; DEV-05 reads pass only when the owner signs off on the tint, otherwise it reads change request with the request filed in the runbook gaps list.</acceptance_criteria>
  <verify>
    <automated>grep -E '^\| DEV-0[345] \| (pass|fail|gap|change request) \|' .planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RESULTS.md</automated>
    <fails_when>non-zero exit, or any of the three rows still reads pending</fails_when>
  </verify>
  <done>The laptop, glass and tint verdicts are recorded with the sign-off settled.</done>
</task>

<task type="checkpoint:human-verify">
  <name>Task 3: Owner sharpness and screen-reader checks (DEV-06, DEV-07)</name>
  <files>.planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RESULTS.md</files>
  <read_first>CONTEXT D-03 gives the DPR 3 sharpness rule through real zoom and screen moves and the frame-title announcement rule; the RUNBOOK sharpness and screen-reader sections from task 1 give the exact actions and evidence to record</read_first>
  <action>The owner, on the live call, follows the RUNBOOK sharpness section on the real devicePixelRatio 3 phone: zoom and move the screen and observe the 3D stage staying sharp, then record the DEV-06 verdict with the phone model, OS version and browser version. Then follow the screen-reader section with VoiceOver or TalkBack enabled: ask for a page past the end of the overview deck, listen for the deck-and-page announcement the runbook names, and record the DEV-07 verdict with the reader name and the device versions. The executor performs no device, call, email or text action.</action>
  <acceptance_criteria>DEV-06 and DEV-07 rows each carry a verdict of pass, fail, gap or change request with device and OS and browser versions filled in, and DEV-07 names which reader was used.</acceptance_criteria>
  <verify>
    <automated>grep -E '^\| DEV-0[67] \| (pass|fail|gap|change request) \|' .planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RESULTS.md</automated>
    <fails_when>non-zero exit, or either row still reads pending</fails_when>
  </verify>
  <done>Sharpness and screen-reader verdicts are recorded and the seven-row file is complete.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Owner device → RESULTS file | Glass, sharpness and reader verdicts cross from the owner's hands into the repo |
| Runbook → owner sign-off | Written instructions produce the binding 0.70 verdict |
| Phase dir → repo | Appended sections must not carry secrets or personal data |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-41-04 | Information disclosure | Appended RUNBOOK sections and filled rows | high | mitigate | Task 1 names env vars and ids only with no values or personal data; screenshots stay outside the repo or masked per D-02; task 1 acceptance asserts the ban |
| T-41-05 | Elevation of privilege | Executor scope | high | mitigate | Tasks 2 and 3 state the executor performs no device, call, email or text action and starts no conversation or preview; the laptop, glass, sharpness and reader checks are checkpoint:human-verify owned by the owner inside phase 40's session per D-01 |
| T-41-06 | Tampering | Wrong-target write and scope creep | medium | mitigate | Task 1 appends only to the named RUNBOOK file and touches no existing section, product code, config, ROADMAP, STATE or other phase directory; a tint or layout change request is filed as a gap for its own phase per the deferred rule, never implemented here |
</threat_model>

<verification>
Executor-run: the keyword-count check after task 1 expecting at least 4, and the verdict-pattern checks after tasks 2 and 3 for the DEV-03 to DEV-05 and DEV-06 to DEV-07 rows. Owner-run: the laptop, glass, sign-off, sharpness and screen-reader observations in tasks 2 and 3. No build, test, lint or provider call is run by any task in this plan.
</verification>

<success_criteria>
RUNBOOK carries all seven DEV sections plus the gaps list with the harness quotes and the expected text-link memory sentence; DEV-03 to DEV-07 rows carry owner verdicts with reproducing versions; DEV-05 settles 0.70 as sign-off or change request; no secret, address, number or transcript in either file.
</success_criteria>

<output>
Create `.planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-02-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- .planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RUNBOOK.md (completed in plan 02): the full owner runbook with automation-proved quotes, all seven DEV sections and the gaps list.
- .planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RESULTS.md (filled in plan 02): all seven rows carry owner verdicts with device and OS and browser versions and evidence references.
- Interface consumed downstream: phase 42 reads the RESULTS rows, the 0.70 sign-off or change request, and the gaps list when recording the verification closeout.

## Hard boundaries

- No executor action touches a device, call, email or text; no Tavus conversation or preview is started.
- No product code, style, config, ROADMAP, STATE, REQUIREMENTS or other phase directory change; plan 02 appends to RUNBOOK only and never rewrites plan 01 sections.
- No screenshot is committed to the repo; captures stay outside it or masked.
- No secret value, email address, phone number or transcript text in any planning file; env vars and ids by name only.
- A glass-tint or layout change request is filed as a gap or change request, never implemented here.
