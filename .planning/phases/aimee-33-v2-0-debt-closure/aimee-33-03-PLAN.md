---
phase: aimee-33-v2-0-debt-closure
plan: aimee-33-03
type: execute
wave: 1
depends_on: []
files_modified:
  - lib/ming-kb.ts
  - lib/ming-kb.test.ts
  - app/ming/kb/route.test.ts
  - docs/ming/README.md
  - scripts/tavus-pal.mjs
  - lib/tavus-pal-script.test.ts
  - lib/tavus-drift.ts
  - lib/tavus-drift.test.ts
  - .env.example
  - MEETINGS-SETUP.md
  - docs/ming/09-tools-slides-and-voice.md
autonomous: true
requirements:
  - DEBT-03
  - DEBT-09
  - DEBT-11
  - DEBT-13
must_haves:
  truths:
    - The operator README is not listed, served or ingested as a knowledge document with the README count at 32, per D-15.
    - The meet prompt carries the in-video room sentence with no Beside-your-video wording inside the prompt budget, and the outbound prompt has no Overlays section, per D-11.
    - The meet PAL carries no conferencing identity or env switches, provisioning converges to no conferencing layer, and check reports a live layer as drift, per D-12.
    - Check compares per-tool URL, method, auth header and parameter name sets with template text ignored, per D-13.
    - Check compares the ready swc-ming document name set from listDocuments against the kb manifest names with unreported fields unknown, per D-13 and D-15.
    - Both dry runs print at most 5000 by the chars-per-4 estimate, per D-11.
  artifacts:
    - lib/ming-kb.ts excludes README case-insensitively from listing, serving and the manifest.
    - lib/tavus-pal-script.test.ts guards the in-video prompt sentence and the absence of tavusinvite reads.
    - lib/tavus-drift.ts compares precise tool rows and document name sets with unknown for unreported fields.
    - scripts/tavus-pal.mjs carries the in-video sentence, no conferencing construction, and precise check expectations.
    - docs/ming/README.md names 32 documents.
  key_links:
    - listDocuments exclusion to the kb manifest the script ingests and to the check expected document names.
    - Authored tool URL, method, auth and parameter names to the live GET tools response fields confirmed in the Tavus API reference.
    - Prompt length to both dry-run budget prints.
---

<objective>
Close the PAL script and drift debt: the README leaves the knowledge base, the prompt describes the in-video room, the conferencing identity is removed, and check compares tools and documents precisely. Purpose: the provisioned PAL matches the room visitors see and drift is detectable without false count alarms. Output: the kb exclusion, prompt and conferencing edits, precise drift comparison, script-scan guards, env and doc updates, and proof both dry runs stay in budget.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-33-v2-0-debt-closure/aimee-33-CONTEXT.md
@.planning/phases/aimee-33-v2-0-debt-closure/aimee-33-RESEARCH.md
@.planning/phases/aimee-33-v2-0-debt-closure/aimee-33-PATTERNS.md
@scripts/tavus-pal.mjs
@lib/tavus-drift.ts
@lib/ming-kb.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Exclude the operator README from the knowledge base</name>
  <files>lib/ming-kb.ts, lib/ming-kb.test.ts, app/ming/kb/route.test.ts, docs/ming/README.md</files>
  <read_first>CONTEXT D-15 exclusion rule with the 32-document count; PATTERNS D-15 analogs for the listDocuments predicate, the kb and route test updates and the README heading lines</read_first>
  <action>Skip README.md case-insensitively in the listDocuments predicate so it is not listed, served or manifested, move README into the kb and route test reject and 404 cases with an explicit not-to-contain case for a lower-case readme file, and change the docs/ming/README.md heading and count to 32 documents numbered 00 to 31. Leave the manifest routes unchanged since they inherit through listDocuments, and leave lib/ming-venue.test.ts untouched.</action>
  <acceptance_criteria>Listing the knowledge base never contains README in any casing; requesting the README slug returns 404; the README index names 32 documents; the manifest test passes without a README entry.</acceptance_criteria>
  <verify>
    <automated>npx vitest run lib/ming-kb.test.ts app/ming/kb/route.test.ts</automated>
  </verify>
  <done>Operator README out of listing, serving and ingestion with count at 32.</done>
</task>

<task type="auto">
  <name>Task 2: In-video prompt sentence and conferencing removal</name>
  <files>scripts/tavus-pal.mjs, lib/tavus-pal-script.test.ts, lib/tavus-drift.ts, lib/tavus-drift.test.ts, .env.example, MEETINGS-SETUP.md, docs/ming/09-tools-slides-and-voice.md</files>
  <read_first>CONTEXT D-11 exact replacement sentence with the header and safety clauses kept plus D-12 full-removal list with env and doc sites; PATTERNS D-11/D-12 analogs for the overlaysSection lines, the conferencing removal sites, the unconditional remove-PATCH convergence, the AST-evaluation and disk-scan test idioms, and the drift null-branch that stays</read_first>
  <action>Replace only the overlaysSection body sentence with the D-11 in-video sentence keeping the Overlays header and safety clauses and no extra sentence, remove the conferencing username and allowlist construction with its dry-run, pre-check, create, update, print and check-hint branches so provisioning always converges to no conferencing layer through the unconditional remove PATCH, delete the TAVUS_CONFERENCING, TAVUS_CONFERENCING_USERNAME and TAVUS_INVITE_ALLOWLIST lines from .env.example together with the script env reads, reduce the drift expectation to the no-identity rule where a live username or allowlist is drift, rewrite the MEETINGS-SETUP.md conferencing mentions to state no invite identity with PATCH-away convergence and check-as-drift, and create the lib script-scan test asserting the in-video sentence present with no Beside wording, the outbound prompt without the Overlays section, and no tavusinvite or conferencing env reads in the script without ever importing it.</action>
  <acceptance_criteria>Both dry runs print at most 5000; the meet prompt carries the in-video sentence and the outbound prompt carries no Overlays section; the script has no conferencing identity or env reads; a live conferencing layer reports drift; the env-example guard passes.</acceptance_criteria>
  <verify>
    <automated>npx vitest run lib/tavus-pal-script.test.ts lib/tavus-drift.test.ts lib/ming-kb.test.ts lib/env-example.test.ts</automated>
  </verify>
  <done>Prompt describes the in-video room and the conferencing identity is fully removed.</done>
</task>

<task type="auto">
  <name>Task 3: Precise tool and document comparison in check</name>
  <files>scripts/tavus-pal.mjs, lib/tavus-drift.ts, lib/tavus-drift.test.ts</files>
  <read_first>CONTEXT D-13 comparison rules with the Tavus reference-first requirement and the fixture genericisation; PATTERNS D-13 analogs for the text, set and compare row helpers, the checkDrift live-body and expected-object sites, and the required drift and not-drift cases</read_first>
  <action>Read the Tavus API reference for the GET PAL tools and document-list response shapes before choosing field paths and keep any undocumented field out of the comparison, replace the drift tool-names comparison with the tools name-set row plus per-tool URL with trailing-slash normalisation, method, auth header name and location, and parameter and required name-set rows that ignore body template text and schema ordering, replace the ready-count document row with the ready tagged swc-ming name-set comparison fed by listDocuments plus CHAPTERS, keep full live tool objects and document names through checkDrift, keep unreported fields as unknown, and rewrite the drift tests for wrong URL, wrong auth, missing and extra parameter names as drift with template-placeholder differences, same-names-different-count and unreported fields as not-drift plus stale and renamed document drift, genericising the retired fixture ids.</action>
  <acceptance_criteria>Wrong URL, wrong auth, missing and extra parameter names each report drift; template placeholder differences do not; stale or renamed documents report drift while count-only differences do not; unreported fields report unknown; document names come from the README-excluded manifest.</acceptance_criteria>
  <verify>
    <automated>npx vitest run lib/tavus-drift.test.ts lib/tavus-pal-script.test.ts</automated>
  </verify>
  <done>Check compares definitions and document sets precisely with no guessed fields.</done>
</task>

<task type="auto">
  <name>Task 4: MEETINGS-SETUP.md voice-recap timing note</name>
  <files>MEETINGS-SETUP.md</files>
  <read_first>CONTEXT D-05 two-step rules; PATTERNS D-05 analog for the MEETINGS-SETUP.md paragraph style with backticked field names and the 90-second lease phrasing</read_first>
  <action>Rewrite the MEETINGS-SETUP.md voice-recap paragraph to describe the two-step contract fixed in CONTEXT D-05: transcription_ready stores the transcript and arms voiceRecapDueAt, recap_ready sends when the transcript is present and claimable, and the sweep fallback sends through the voice-recap notify kind bounded by MAX_RECAP_ATTEMPTS, keeping field names in backticks and the 90-second lease style. Docs only; it needs no code from plan 01 and touches no code file.</action>
  <acceptance_criteria>The paragraph names both arrival steps, the voice-recap kind and the attempt bound; a docs diff shows only the paragraph changed.</acceptance_criteria>
  <verify>
    <automated>grep -q voiceRecapDueAt MEETINGS-SETUP.md && grep -q voice-recap MEETINGS-SETUP.md && grep -q MAX_RECAP_ATTEMPTS MEETINGS-SETUP.md && grep -q recap_ready MEETINGS-SETUP.md</automated>
  </verify>
  <done>Setup guide describes the shipped voice-recap timing.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| kb manifest → Tavus knowledge ingestion | Operator-only docs cross into visitor-reachable retrieval |
| Authored PAL definition → live Tavus PAL | Drift between script truth and provisioned identity |
| Tavus API reference → comparison fields | Only documented response fields enter the check |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-33-03-01 | Information disclosure | README knowledge ingestion | medium | mitigate | README exclusion per D-15 removes operator instructions from listing, serving and the ingested manifest |
| T-33-03-02 | Spoofing | conferencing invite identity | medium | mitigate | Full removal per D-12 converges provisioning to no conferencing layer; the embedded room stays the only venue |
| T-33-03-03 | Tampering | live PAL drift | medium | mitigate | Precise tool and document-set comparison per D-13 with unknown for unreported fields; no guessed field paths |
| T-33-03-04 | Tampering | npm installs | high | mitigate | No new dependency in this plan; package-legitimacy gate not triggered |
</threat_model>

<verification>
Targeted tests the executor runs: npx vitest run lib/ming-kb.test.ts app/ming/kb/route.test.ts, then npx vitest run lib/tavus-pal-script.test.ts lib/tavus-drift.test.ts lib/ming-kb.test.ts, then npx vitest run lib/tavus-drift.test.ts lib/tavus-pal-script.test.ts. PAL budget proof the executor runs with no network: node scripts/tavus-pal.mjs --dry-run and node scripts/tavus-pal.mjs --dry-run --outbound, each exiting 0 with both budgets at most 5000. The orchestrator runs tsc, lint, the full suite, build and the harness between waves; the executor never runs gates.
</verification>

<success_criteria>
README excluded with count at 32; prompt carries the in-video sentence in budget on both profiles; conferencing identity fully removed; check proves precise tool and document drift with unknown for unreported fields.
</success_criteria>

<output>
Create `.planning/phases/aimee-33-v2-0-debt-closure/aimee-33-03-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- lib/ming-kb.ts (modified): README-excluded listing, serving and manifest.
- scripts/tavus-pal.mjs (modified): in-video overlays sentence, no conferencing construction or checks, precise check expectations from listDocuments plus CHAPTERS.
- lib/tavus-pal-script.test.ts (new): in-video prompt and tavusinvite-absence guards that read the script as text.
- lib/tavus-drift.ts (modified): no-identity conferencing rule, per-tool definition rows and document name-set row.
- lib/tavus-drift.test.ts (modified): precise drift and not-drift cases with generic fixture ids.
- .env.example, MEETINGS-SETUP.md, docs/ming/README.md, docs/ming/09-tools-slides-and-voice.md (modified): env lines, conferencing wording, the voice-recap timing paragraph, counts and budget figures.
- Interface consumed downstream: listDocuments output feeding plan 04 only through coexistence, no shared edits in the same wave.

## Hard boundaries

- No live Tavus, Daily, Resend, Mobile Message or Hindsight calls; provisioning proof uses --dry-run only with no network.
- No provisioning without --dry-run; no recrawl, deploy or provider writes of any kind.
- No new dependency.
