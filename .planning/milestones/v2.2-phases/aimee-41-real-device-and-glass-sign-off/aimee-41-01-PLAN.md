---
phase: aimee-41-real-device-and-glass-sign-off
plan: aimee-41-01
type: execute
wave: 1
depends_on: []
files_modified:
  - .planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RESULTS.md
  - .planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RUNBOOK.md
autonomous: false
requirements:
  - DEV-01
  - DEV-02
  - DEV-03
must_haves:
  truths:
    - The owner has a runbook that names, per D-02, the device and browser, the exact action, the expected observation drawn from the ROADMAP success criteria and CONTEXT D-03, and the evidence to record for the iPhone, Android and laptop joins.
    - The runbook quotes what automation already proved per D-05 (phase-28 harness geometry checks, MEETINGS-SETUP Human QA script steps 1 to 3 and Visual QA harness section), so each real-device check names only what a real device can prove.
    - The runbook states per D-04 that the text-link joins are unverified for memory by design (no memory tags, nothing retained, nothing recalled) and that this is expected, not a defect.
    - A results file in the phase directory holds one row per DEV id with pass, fail, gap or change request, device and OS and browser versions, and an evidence reference, per D-02 and the CONTEXT specifics.
    - No executor action touches a device, call, email or text, and no screenshot, email address, phone number or transcript is copied into a planning file, per D-02.
    - The pass runs inside phase 40's session and spends no allocation of its own, after the phase 39 confirmed number exists, per D-01.
  artifacts:
    - .planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RESULTS.md carries one row per DEV id (DEV-01 to DEV-07) with verdict, device and OS and browser version columns, and an evidence-reference column.
    - .planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RUNBOOK.md carries the device sections for DEV-01, DEV-02 and DEV-03 with the automation-proved quotes and the real-device-only checks.
  key_links:
    - Each runbook check to the ROADMAP Phase 41 success-criteria item it grades, so the owner verdict closes the named DEV requirement.
    - Each results row to the runbook section that produced it, so a failure reproduces from the recorded device and OS and browser versions.
---

<objective>
Create the results-file scaffold for all seven DEV rows and the owner runbook sections for the phone and laptop joins (DEV-01, DEV-02, DEV-03), then have the owner run the phone pass on the live call.

Purpose: the owner's real-device verdicts on iPhone and Android are the only proof automation cannot give, and they must be recorded in a reproducible row per D-02.
Output: the RESULTS scaffold, the RUNBOOK device sections, and the owner's recorded phone verdicts.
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
@MEETINGS-SETUP.md
@.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md
@CLAUDE.md
</context>

<tasks>

<task type="tracer">
  <name>Task 1: Results-file scaffold with seven DEV rows</name>
  <files>.planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RESULTS.md</files>
  <read_first>CONTEXT D-02 locks the one-row-per-DEV shape with verdict, device versions and evidence reference plus the no-secret rule, and the specifics line requires exact iOS and Android versions and browsers; REQUIREMENTS DEV-01 to DEV-07 give the seven row ids</read_first>
  <action>Create aimee-41-RESULTS.md in the phase directory as the thin end-to-end proof of the recording shape: a table with one row per DEV id from DEV-01 to DEV-07, columns for requirement id, verdict limited to pass, fail, gap or change request, device model, OS version, browser name and version, evidence reference, and notes. Seed every verdict cell with the word pending and leave device cells blank for the owner. State at the top that verdicts are recorded inside phase 40's live session per D-01, that screenshot files stay outside the repo or masked per D-02, and that only environment-variable names and ids appear, never secret values, addresses, numbers or transcript text. Create no other file in this task.</action>
  <acceptance_criteria>RESULTS file exists with seven data rows whose first cells read DEV-01 through DEV-07 in order, every verdict cell reads pending, and the header names device model, OS version, browser name and version, and evidence reference columns.</acceptance_criteria>
  <verify>
    <automated>grep -c '^| DEV-0' .planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RESULTS.md</automated>
    <fails_when>non-zero exit, or the count printed is not 7</fails_when>
  </verify>
  <done>The seven-row scaffold exists and later tasks fill verdicts into it.</done>
</task>

<task type="auto">
  <name>Task 2: Runbook device sections for DEV-01, DEV-02 and DEV-03</name>
  <files>.planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RUNBOOK.md</files>
  <read_first>CONTEXT D-02 locks the per-check shape of device plus browser, exact action, expected observation and evidence to record; D-03 gives the DEV-01 to DEV-03 observations from the success criteria; D-04 gives the expected text-link memory sentence; D-05 names the harness README as the automated reference; MEETINGS-SETUP Human QA script steps 1 to 3 and the Visual QA harness section give the quotable automation-proved lines; the harness README Reading-the-geometry-JSON section names the proven geometry checks</read_first>
  <action>Create aimee-41-RUNBOOK.md with an opening section that quotes what automation already proved so the owner skips it: the harness mounts the real room components in headless Chrome with programmatic geometry checks for no horizontal scroll, zones inside the stage, the face band clear, the stuck stage holding the call bar while scrolled, 44px targets and glass contrast ratios, plus QA script steps 1 to 3 as the live legs. Then write three device sections, one each for the real iPhone in iOS Safari, the real Android phone in Android Chrome, and the laptop. Each section names the device and browser, the exact owner action of joining from the emailed link and separately from the text link after the YES reply, the expected observations of the stage pinned under the header, the reachable call bar, no sideways scrolling, minimum-size touch targets, the Agenda sheet legible over the lower video on phones and the columns clear of the middle face band with the caption low on the laptop, the evidence to record as the row verdict plus device and OS and browser versions, and the D-04 sentence that the text-link join carries no memory behaviour by design and is expected. Name only environment variables and ids, never values or personal data.</action>
  <acceptance_criteria>RUNBOOK exists with an automation-proved section naming the harness geometry checks, three device sections each naming its browser, both join actions, the pinned-stage and reachable-bar and sheet observations, and the expected text-link memory sentence; no email address, phone number, secret value or transcript appears in either phase file.</acceptance_criteria>
  <verify>
    <automated>grep -c -i -e 'iOS Safari' -e 'Android Chrome' -e 'laptop' .planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RUNBOOK.md</automated>
    <fails_when>non-zero exit, or the count printed is less than 3</fails_when>
  </verify>
  <done>The owner can run the phone and laptop joins from the runbook alone.</done>
</task>

<task type="checkpoint:human-verify">
  <name>Task 3: Owner phone pass on iPhone and Android (DEV-01, DEV-02)</name>
  <files>.planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RESULTS.md</files>
  <read_first>CONTEXT D-01 places this pass inside phase 40's session after the phase 39 confirmed number exists with no allocation of its own, and D-02 requires the verdict plus device and OS and browser versions per row; the RUNBOOK phone sections from task 2 give the exact actions and observations</read_first>
  <action>The owner, on the live call, follows the RUNBOOK iPhone section then the Android section: join from the emailed link and separately from the text link on each phone, observe the pinned stage, reachable call bar, sideways scroll, target sizes and Agenda sheet legibility, and record pass, fail, gap or change request with exact device model, OS version and browser version in the DEV-01 and DEV-02 rows of the RESULTS file, with an evidence reference that points outside the repo or to a masked capture. The executor performs no join, call, email or text and starts no conversation. If the text-link join shows no recall, record it as expected per the runbook, not as a defect.</action>
  <acceptance_criteria>DEV-01 and DEV-02 rows each carry a verdict of pass, fail, gap or change request with device model, OS version, browser name and version filled in, and any failure names the reproducing versions.</acceptance_criteria>
  <verify>
    <automated>grep -E '^\| DEV-0[12] \| (pass|fail|gap|change request) \|' .planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RESULTS.md</automated>
    <fails_when>non-zero exit, or either row still reads pending</fails_when>
  </verify>
  <done>The owner's iPhone and Android verdicts are recorded reproducibly.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Owner device → RESULTS file | Verdicts and versions cross from the owner's hands into the repo |
| Runbook → owner action | Written instructions cause joins on real devices over real video |
| Phase dir → repo | New planning files must not carry secrets or personal data |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-41-01 | Information disclosure | RESULTS and RUNBOOK files | high | mitigate | Tasks 1 and 2 name env vars and ids only; screenshots stay outside the repo or masked; no email, number, secret value or transcript per D-02; task 2 verify greps the device coverage without echoing values |
| T-41-02 | Elevation of privilege | Executor scope | high | mitigate | Task 3 states the executor performs no join, call, email or text and starts no conversation; the phone pass is a checkpoint:human-verify owned by the owner inside phase 40's session per D-01 |
| T-41-03 | Tampering | Wrong-target write | medium | mitigate | Tasks 1 and 2 write only the two named phase-directory files; no product code, config, ROADMAP, STATE or other phase directory is touched |
</threat_model>

<verification>
Executor-run: the grep row-count check after task 1 expecting 7, the device-mention check after task 2 expecting at least 3, and the verdict-pattern check after task 3 for the DEV-01 and DEV-02 rows. Owner-run: the phone joins and observations in task 3. No build, test, lint or provider call is run by any task in this plan.
</verification>

<success_criteria>
RESULTS scaffold holds seven pending rows; RUNBOOK carries the automation-proved quotes and the three device sections with the expected text-link memory sentence; DEV-01 and DEV-02 rows carry owner verdicts with reproducing versions; no secret, address, number or transcript in either file.
</success_criteria>

<output>
Create `.planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-01-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- .planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RESULTS.md (created in plan 01, filled across both plans): one row per DEV id with verdict, device and OS and browser versions, and evidence reference.
- .planning/phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RUNBOOK.md (device sections in plan 01, glass and sign-off sections in plan 02): the full owner runbook with automation-proved quotes and real-device-only checks.
- Interface consumed downstream: phase 42 reads the RESULTS rows and any gap or change request when recording the verification closeout.

## Hard boundaries

- No executor action touches a device, call, email or text; no Tavus conversation or preview is started.
- No product code, style, config, ROADMAP, STATE, REQUIREMENTS or other phase directory change.
- No screenshot is committed to the repo; captures stay outside it or masked.
- No secret value, email address, phone number or transcript text in any planning file; env vars and ids by name only.
- A glass-tint or layout change request is filed as a gap or change request, never implemented here.
