---
phase: aimee-37-voice-consent-payload-and-pre-provisioning-gate
plan: aimee-37-02
type: execute
wave: 2
depends_on:
  - aimee-37-01
files_modified:
  - lib/preflight.ts
  - lib/preflight.test.ts
  - scripts/preflight.mjs
  - package.json
  - lib/tavus-pal-script.test.ts
  - MEETINGS-SETUP.md
autonomous: true
requirements:
  - FIX-08
must_haves:
  truths:
    - offlineEnv strips every TAVUS_, MOBILE_MESSAGE_ and HINDSIGHT_ key plus the seven named credentials, keeps unrelated keys, and returns a fresh copy without mutating its input, per D-11.
    - dryRunArgs always carries the dry-run and skip-documents flags with the outbound flag only for voice, and promptTokens returns the token count from the budget line and null when it is missing, per D-10 and D-12.
    - Both dry-run tests run through the shared helpers with the budget asserted strictly below the exported limit, per D-12.
    - npm run preflight exits 0 only when both offline dry runs pass their budget check plus lint, tests and build, prints ok per step with only the two budget lines from the dry runs, the gated commit and an informational dirty-tree note, stops at the first failure, and builds with the deploy key stripped so no Convex deploy can run, per D-09, D-10 and D-11.
    - MEETINGS-SETUP.md carries the gate subsection after the payload-preview block and gates the cutover step on a zero exit, per D-13, and the gate evidence run is recorded with both budget lines and the gated commit, per D-14.
  artifacts:
    - lib/preflight.ts exports the token limit, offlineEnv, dryRunArgs and promptTokens with no framework imports and no path aliases.
    - lib/preflight.test.ts pins the strip list, the argument lists and the parse plus no-match cases.
    - scripts/preflight.mjs loads the helpers through tsImport, runs the five steps in order with the stripped env, and reports the gated commit.
    - package.json carries the preflight script with no dependency change.
    - MEETINGS-SETUP.md carries the Pre-provisioning gate subsection and the gated cutover step.
  key_links:
    - Shared helpers through tsImport into the gate and through import into both dry-run tests, so the budget rule cannot drift between them.
    - Stripped child env into every gate step, so the build cannot deploy and the dry runs cannot reach a provider.
    - Gate exit 0 into the phase 38 entry criterion.
---

<objective>
Ship the pre-provisioning gate that must be green before any PAL is re-provisioned: shared offline helpers, a committed gate script behind npm run preflight, the dry-run tests reusing the helpers, operator docs, and one recorded zero-exit gate run. Purpose: make the v2.2 code set provably shippable while making an accidental provider write during the gate impossible. Output: lib/preflight.ts with tests, scripts/preflight.mjs, the package script, the refactored dry-run tests, the MEETINGS-SETUP.md gate section, and the D-14 evidence. Per D-01 this gate is the entry criterion of phase 38.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-37-voice-consent-payload-and-pre-provisioning-gate/aimee-37-CONTEXT.md
@.planning/phases/aimee-37-voice-consent-payload-and-pre-provisioning-gate/aimee-37-RESEARCH.md
@.planning/phases/aimee-37-voice-consent-payload-and-pre-provisioning-gate/aimee-37-PATTERNS.md
@.planning/phases/aimee-37-voice-consent-payload-and-pre-provisioning-gate/aimee-37-VALIDATION.md
@lib/tavus-pal-script.test.ts
@lib/webhook.ts
@scripts/build.mjs
@scripts/convex-env.mjs
@scripts/tavus-pal.mjs
@package.json
@MEETINGS-SETUP.md
</context>

<tasks>

<task type="tracer">
  <name>Task 1: Shared preflight helpers, gate script and npm entry</name>
  <files>lib/preflight.ts, lib/preflight.test.ts, scripts/preflight.mjs, package.json</files>
  <read_first>CONTEXT D-09, D-10, D-11 and D-12; PATTERNS lib/preflight, scripts/preflight and package.json sections with the webhook.ts, build.mjs, convex-env.mjs and tavus-pal.mjs header analogs plus gotchas 9 to 13; RESEARCH Patterns 3 and 4; package.json scripts block for insertion point</read_first>
  <action>Create node-only lib/preflight.ts with no framework imports and no at-slash aliases so tsImport resolves it from the gate, exporting the 5000 token limit constant, an offlineEnv function that copies its input and removes the three provider prefixes plus the seven named credentials from D-11 while keeping unrelated keys, a dryRunArgs function returning the PAL script path with the dry-run and skip-documents flags plus the outbound flag only for voice, and a promptTokens function returning the token group of the System prompt budget line or null on no match, using string lists and prefix checks rather than member reads so the env-name scanner stays quiet. Cover it in lib/preflight.test.ts with a relative import: every stripped key gone with SITE_URL kept, both argument lists carrying the offline flags, the parse returning the count, the no-match returning null, and proof the input object is not mutated. Create scripts/preflight.mjs loading the four helpers through tsImport from tsx slash esm slash api exactly as the PAL script header does, computing one stripped env up front and passing it to every child per the never-deploy ruling; run the meet then voice dry runs captured with a generous maxBuffer and a two-minute timeout, failing on spawn error, non-zero status, missing budget line or tokens at or above the limit while printing only ok step lines with the token counts; then run lint, test and build inheriting stdio with the win32 shell switch, stopping at the first failure with a FAIL step line carrying the exit code; finish by printing the short HEAD commit with an informational note when the tracked tree is dirty, then exit 0. Add the preflight script entry to package.json scripts in alphabetical position with no dependency change per D-03. No live call per D-02.</action>
  <acceptance_criteria>Helper tests pin the full strip list, both argument lists, the parse and the no-match case with input untouched; the gate script parses under node check; the package script entry exists with no dependency diff; end-to-end exit-0 proof is deferred to task 3, which runs after all code is merged.</acceptance_criteria>
  <verify>
    <automated>npx vitest run lib/preflight.test.ts</automated>
    <fails_when>non-zero exit, or a failing test count in the summary line</fails_when>
    <automated>node --check scripts/preflight.mjs</automated>
    <fails_when>non-zero exit, meaning the gate script has a syntax error</fails_when>
  </verify>
  <done>Helpers, gate and npm entry exist with unit proof; the gate run itself comes last.</done>
</task>

<task type="auto">
  <name>Task 2: Dry-run tests reuse the shared helpers with the strict budget</name>
  <files>lib/tavus-pal-script.test.ts</files>
  <read_first>CONTEXT D-12 reuse rules; PATTERNS tavus-pal-script.test.ts section with the current inline code and gotchas 8 and 9; the new lib/preflight.ts exports from task 1</read_first>
  <action>Replace both inline key-stripping loops with offlineEnv of process.env, keeping the retired conferencing switches set on top of the stripped copy in the second test. Replace both inline argument arrays with dryRunArgs of the outbound flag. Replace the inline budget regex and missing-line throw with promptTokens, asserting the returned count is defined and strictly below the exported limit. Rename the first budget test so it says under rather than within. Keep the execFileSync shape with cwd, env, utf8 encoding and the two-minute timeout, and keep every conferencing, overlays and pal-section assertion unchanged.</action>
  <acceptance_criteria>Both dry-run profiles run through the helpers with tokens strictly below the shared limit; the retired-switches test still sets them after stripping; no inline env loop, arg array or budget regex remains.</acceptance_criteria>
  <verify>
    <automated>npx vitest run lib/tavus-pal-script.test.ts</automated>
    <fails_when>non-zero exit, or a failing test count in the summary line</fails_when>
  </verify>
  <done>Test and gate agree on one budget rule from one module.</done>
</task>

<task type="auto">
  <name>Task 3: Gate docs and the recorded zero-exit evidence run</name>
  <files>MEETINGS-SETUP.md</files>
  <read_first>CONTEXT D-10, D-13 and D-14; PATTERNS MEETINGS-SETUP.md docs section with the heading anchors and house style plus gotchas 14 and 16; RESEARCH Pitfalls 5 and 6; the Preview the whole payload block and the Cutting over to a new PAL step list in MEETINGS-SETUP.md</read_first>
  <precondition>Phases 34, 35 and 36 are merged into gsd/live-launch, since the evidence run must gate FIX-01 through FIX-07 with OPTIN-01 through OPTIN-05 in place per D-14.</precondition>
  <action>Insert the Pre-provisioning gate subsection directly after the Preview the whole payload fenced block and before Create Ming, anchored on those headings rather than line numbers because plan 01 shifted them: give the npm run preflight command in a bare fenced block per house style, list the five steps in order, state the ok and FAIL line shapes with exit 0 versus exit 1 semantics including missing budget line and prompt at or over the limit, state the offline guarantees covering the stripped keys, skip-documents and the keyless build, state what the gate does not prove covering live delivery, recrawl and live calls, and state that re-provisioning, the recrawl and live --check start only after a zero exit on the merged and deployed commit. Prefix the first cutover step with the gate-exit condition. Before the gate run delete any leftover phase-28 harness dist, results or shell.html artefacts that would fail lint. Run npm run preflight once and record both budget lines with the gated short commit in the plan SUMMARY; if it fails only on the known inbound-SMS future-timestamps flake, re-run once and record both runs.</action>
  <acceptance_criteria>The gate subsection exists after the preview block with the command, five steps, exit codes, offline guarantees and non-proofs; the cutover step is gated on the zero exit; the SUMMARY records both budget lines, exit 0 and the gated commit.</acceptance_criteria>
  <verify>
    <automated>grep -F 'npm run preflight' MEETINGS-SETUP.md</automated>
    <fails_when>non-zero exit, meaning the gate command is absent from the setup doc</fails_when>
    <automated>npm run preflight</automated>
    <fails_when>non-zero exit, or any step line starting with FAIL, or a missing budget line in the output</fails_when>
  </verify>
  <done>Gate documented and green once on the merged tree with evidence recorded.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Operator shell env → gate child processes | Live credentials in the shell cross into lint, tests and build |
| Dry-run stdout → gate console output | Prompt and tool payloads cross into operator-visible output |
| Gate exit code → phase 38 provisioning | A false green crosses into live PAL writes |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-37-02-01 | Tampering | gate build step | high | mitigate | Every child gets the stripped env per D-11, so the build runs keyless Next.js only and cannot invoke the Convex deploy branch; a test pins the deploy key in the strip list (ASVS L1 V14) |
| T-37-02-02 | Tampering | gate dry-run steps | high | mitigate | Argument lists always carry the dry-run and skip-documents flags from one helper, and the gate never runs from vitest so it cannot recurse into itself (ASVS L1 V14) |
| T-37-02-03 | Information disclosure | gate console output | medium | mitigate | Dry-run stdout is captured and only the two budget lines are printed with the script redactions in force; step lines carry names and the commit only (ASVS L1 V14) |
| T-37-02-04 | Tampering | prompt budget overrun | low | mitigate | Strict below-limit check in both the shared test and the gate with the measured headroom noted; the limit is never raised to fit (ASVS L1 V5) |
| T-37-02-SC | Tampering | npm installs | low | accept | No package-manager installs in this plan per D-03, so the legitimacy gate does not trigger |
</threat_model>

<verification>
Targeted suites the executor runs per task: npx vitest run lib/preflight.test.ts plus node check of the gate script, then npx vitest run lib/tavus-pal-script.test.ts, then the setup-doc grep plus npm run preflight exit 0 with both budget lines and the gated commit recorded. Between waves the orchestrator runs tsc, lint and the full suite; the task 3 gate run itself executes lint, tests and build as its evidence.
</verification>

<success_criteria>
Helper unit tests green with the strip list pinned; refactored dry-run tests green under the strict limit; gate docs present with the cutover gated; npm run preflight exits 0 once on the merged tree with both budget lines and the gated commit in the SUMMARY.
</success_criteria>

<output>
Create `.planning/phases/aimee-37-voice-consent-payload-and-pre-provisioning-gate/aimee-37-02-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- lib/preflight.ts (new): exported token limit, offlineEnv, dryRunArgs and promptTokens with no framework imports and no path aliases.
- lib/preflight.test.ts (new): strip-list, argument-list, parse, no-match and fresh-copy cases over literal env objects.
- scripts/preflight.mjs (new): tsImport-loaded five-step gate with captured dry runs, inherited lint/test/build stdio, first-failure stop and gated-commit report.
- package.json (modified): preflight npm script only, no dependency change.
- lib/tavus-pal-script.test.ts (modified): both dry-run tests through the shared helpers with the strict limit.
- MEETINGS-SETUP.md (modified): Pre-provisioning gate subsection and gated cutover step 1.
- Interface consumed downstream: npm run preflight exit 0 is the entry criterion read by phase 38; no other phase consumes these symbols.

## Hard boundaries

- No live Tavus, Daily, Resend, Mobile Message or Hindsight calls; scripts/tavus-pal.mjs runs only with the dry-run flag inside keyless children.
- The gate never runs from vitest; vitest files never import scripts/preflight.mjs.
- Never export or print CONVEX_DEPLOY_KEY or any provider key; dry-run stdout beyond the budget lines never reaches the console.
- No new dependency.
- Never touch .mcp.json, SUPABASE-*.md, convex/_generated/ or supabase/migrations/.
