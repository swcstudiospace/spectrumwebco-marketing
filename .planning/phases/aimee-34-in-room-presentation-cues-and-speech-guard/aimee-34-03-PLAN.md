---
phase: aimee-34-in-room-presentation-cues-and-speech-guard
plan: "03"
type: execute
wave: 2
depends_on: [aimee-34-01]
files_modified:
  - lib/tavus-drift.ts
  - lib/tavus-drift.test.ts
  - scripts/tavus-pal.mjs
  - scripts/convex-env.mjs
  - .env.example
  - MEETINGS-SETUP.md
autonomous: true
requirements: [FIX-03]
estimate:
  tokens: 38000
  raw_tokens: 25000
  tasks: 3
  confidence: low
must_haves:
  truths:
    - "upsertPresentations and the skip-documents branch return slug and id pairs instead of bare ids while document_ids in the presentation config stays the same list of ids"
    - "Every meet-profile provisioning run prints TAVUS_CHAPTER_DOCUMENTS with its Next convex env set line beside the Presentations line, on create and on reuse"
    - "The meet-only chapter documents check row is ok when the env map equals the live map, drift when different, and unknown with the live value when the env is absent"
    - "The drift suite keeps its exact field order with all-ok and all-null cases updated for the new row"
    - "TAVUS_CHAPTER_DOCUMENTS is listed blank in .env.example and carried by the convex-env KEYS list, and the env-example guard passes unchanged"
    - "MEETINGS-SETUP.md explains the variable in the Tavus PAL section and the Convex env list, set on Sydney loyal-scorpion-703 like TAVUS_PAL_ID, including the joinRoom return shape and the screen-track signal sentence by the slides note"
    - "Both tavus-pal dry runs exit 0 with both system prompts under 5000 tokens, and the tavus-pal-script budget test passes unchanged in shape"
  artifacts:
    - "lib/tavus-drift.ts (PalExpectation.chapterDocuments, PalLive.liveChapterDocuments, chapter documents row)"
    - "scripts/tavus-pal.mjs (slug and id pairs, TAVUS_CHAPTER_DOCUMENTS print, chapter documents check row)"
  key_links:
    - "The script prints the map the operator sets as Convex env, joinRoom returns it, and check compares the env against the live tagged chapter documents"
    - "formatChapterDocuments is the only writer of the env format and the drift row renders the live map through it"
    - "Phase 38 coordination: the PROV-06 Convex env list gains TAVUS_CHAPTER_DOCUMENTS set from the provisioning output, and the PROV-05 check gains the chapter documents row"
  prohibitions:
    - statement: "No live provider call, provisioning run without dry-run, recrawl, deploy, or new dependency in this plan; setting the variable in Sydney Convex is phase 38 operator work"
      status: enforced
      verification: explicit
    - statement: "document_ids in the presentation config stays the same list of ids"
      status: enforced
      verification: explicit
---

<objective>
Script map output, drift row, env plumbing, and docs (FIX-03).

Purpose: The provisioning script hands the operator the slug-to-id map it alone knows, --check verifies it against the live chapter documents, and the docs tell the operator how to set it.
Output: Script pairs and print lines, the drift row with tests, env wiring, and MEETINGS-SETUP.md updates.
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
@scripts/tavus-pal.mjs
@lib/tavus-drift.ts
@scripts/convex-env.mjs
@.env.example
@MEETINGS-SETUP.md
</context>

<tasks>

<task type="tracer">
  <name>Tracer: chapter documents drift row end to end</name>
  <files>lib/tavus-drift.ts, lib/tavus-drift.test.ts</files>
  <read_first>
    - lib/tavus-drift.ts (PalExpectation at 16-40, PalLive at 42-59, unknown and compare helpers at 90-97, default_face_id row at 251-253, documents set at 280, diffPal rows at 247-282)
    - lib/tavus-drift.test.ts (live factory at 83-109, FIELDS ordered list at 114-145, all-ok at 160-165, all-null at 180-218)
    - lib/content.ts (relative import style for script-loaded libs)
  </read_first>
  <acceptance_criteria>
    - PalExpectation gains an optional chapterDocuments string and PalLive gains a nullable liveChapterDocuments map
    - The row is unknown with a not-compared note plus the live value when the expectation is absent or the live map is null, ok when the maps are equal, and drift otherwise, for the meet profile only
    - The live map renders through formatChapterDocuments imported relatively, and the outbound profile never prints a meaningless unknown row
    - npx vitest run lib/tavus-drift.test.ts exits 0
  </acceptance_criteria>
  <action>Per D-11 add the chapter documents row to diffPal following the default_face_id optional-expectation shape: unknown carrying the live value with the text not compared: TAVUS_CHAPTER_DOCUMENTS is not set when the expectation is absent, unknown when liveChapterDocuments is null, otherwise compare of the expected string against the live map rendered through formatChapterDocuments imported from ../convex/lib/room with a relative import. Add chapterDocuments optional to PalExpectation and liveChapterDocuments nullable to PalLive. Decide the outbound handling explicitly so the check never prints a meaningless unknown row for outbound: either the script omits the expectation and passes a null live map for outbound, or the row is skipped for outbound, and pin the choice in a test. Update the live factory, the exact ordered FIELDS list, the all-ok case with a matching expectation string, and the all-null case with the new unknown field.</action>
  <verify>
    <automated>npx vitest run lib/tavus-drift.test.ts</automated>
    <fails_when>non-zero exit, or 0 passed in the summary line</fails_when>
  </verify>
  <done>Tracer slice committed: the chapter documents row reports unknown, ok, and drift with the outbound choice pinned.</done>
</task>

<task type="auto">
  <name>Script pairs, map print, check expectation, and env wiring</name>
  <files>scripts/tavus-pal.mjs, scripts/convex-env.mjs, .env.example</files>
  <read_first>
    - scripts/tavus-pal.mjs (tsImport loader at 4-14, CHAPTERS at 699, upsertPresentationDoc at 1051-1071, upsertPresentations at 1073-1086, presentation attach at 1097-1105, skip-documents branch at 1186-1191, id consumers at 1091, 1100, 1192-1194, 1231, 1251, output at 1240-1257, checkDrift at 1260-1370 with the ready-docs listing at 1316-1326 and defaultFaceId expectation at 1335, dry-run exit at 925)
    - scripts/convex-env.mjs (KEYS at 4-15, empty skip at 31-34)
    - .env.example (Tavus block at 38-49)
    - lib/env-example.test.ts (scan rules at 34-40, blank-value rule at 80-87)
    - lib/tavus-pal-script.test.ts (dry-run budget test at 66-84)
  </read_first>
  <acceptance_criteria>
    - upsertPresentationDoc failures drop out before pairing so formatChapterDocuments never sees a null id, and every downstream id consumer behaves exactly as before
    - The map print and its Next line appear beside Presentations on every meet-profile provisioning run and never on outbound, dry-run, or check runs
    - checkDrift makes no second listTaggedDocuments call and the env literal keeps the exact env("TAVUS_CHAPTER_DOCUMENTS") form the scan reads
    - .env.example lists TAVUS_CHAPTER_DOCUMENTS blank and convex-env KEYS carries it
    - npx vitest run lib/env-example.test.ts lib/tavus-pal-script.test.ts exits 0 and both dry-run commands exit 0 with budgets at most 5000
  </acceptance_criteria>
  <action>Per D-11 load ../convex/lib/room.ts through the existing tsImport Promise.all and destructure formatChapterDocuments, optionally deriving CHAPTERS from CHAPTER_SLUGS so the list has one source. Change upsertPresentations and the skip-documents branch to return slug and id pairs, dropping null ids before pairing, and derive presentationIds from the pairs once so the attach config, capability length, merge, Presentations line, and all five id consumers are untouched. Print the TAVUS_CHAPTER_DOCUMENTS value line and its Next npx convex env set --prod line beside Presentations on every meet-profile provisioning run outside the current-only block and gated on pairs present, never for outbound dry-run or check. In checkDrift reuse the single ready-docs array to derive both the ready names and the chapter id-to-slug map, and add the expectation with the literal env("TAVUS_CHAPTER_DOCUMENTS") form only for meet. Add TAVUS_CHAPTER_DOCUMENTS to convex-env KEYS after TAVUS_MEMORY and as a blank line in the .env.example Tavus block. Keep the new room.ts load offline-safe so the keyless dry-run budget test stays green.</action>
  <verify>
    <automated>npx vitest run lib/env-example.test.ts lib/tavus-pal-script.test.ts</automated>
    <fails_when>non-zero exit, or 0 passed in the summary line</fails_when>
    <automated>node scripts/tavus-pal.mjs --dry-run --skip-documents</automated>
    <fails_when>non-zero exit, or no System prompt line with a token figure at most 5000 in the output</fails_when>
    <automated>node scripts/tavus-pal.mjs --dry-run --skip-documents --outbound</automated>
    <fails_when>non-zero exit, or no System prompt line with a token figure at most 5000 in the output</fails_when>
  </verify>
  <done>Script emits slug-id pairs and the operator map line, check verifies the map, and env plumbing is blank-safe with budgets intact.</done>
</task>

<task type="auto">
  <name>Operator docs for the chapter map</name>
  <files>MEETINGS-SETUP.md</files>
  <read_first>
    - MEETINGS-SETUP.md (Next code block at 74-77, Convex-keep paragraph at 87, Sydney cutover step at 95, production ids at 103, slides note at 116-117, joinRoom return shape at 141, Convex env list at 161-168)
  </read_first>
  <acceptance_criteria>
    - MEETINGS-SETUP.md names TAVUS_CHAPTER_DOCUMENTS in the Tavus PAL section, the Sydney cutover step, the Convex env list, and the joinRoom return shape, each with the variable set on Sydney loyal-scorpion-703 like TAVUS_PAL_ID
    - The slides note carries one sentence on the screen-track signal and the id map
    - No price, date, effort, team-size, client, or AI-brand wording is added anywhere
  </acceptance_criteria>
  <action>Per D-12 explain TAVUS_CHAPTER_DOCUMENTS in the Tavus PAL section and the Convex env list as a non-secret comma-separated slug equals document_id value set on Sydney loyal-scorpion-703 like TAVUS_PAL_ID, add the second Next line to the code block, extend the Sydney cutover step and the production ids, update the joinRoom return shape with the optional chapterDocuments field, and add one sentence by the TAVUS_SLIDES_TRIGGER note stating the screenVideo track is the display signal and the map resolves document_id cues. Record the phase 38 coordination inline: the PROV-06 env list includes the variable set from the provisioning output, and the PROV-05 check row reports unknown unless the operator exports the variable for the check.</action>
  <verify>
    <automated>grep -n "TAVUS_CHAPTER_DOCUMENTS" MEETINGS-SETUP.md</automated>
    <fails_when>no output line at all, or no line mentioning loyal-scorpion-703</fails_when>
  </verify>
  <done>Operator docs explain the variable everywhere the PAL id is explained, with the phase 38 handoff recorded.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| tavus-documents→check | Live tagged document payload crosses into the drift comparison |
| operator-shell→convex-env | Pasted map value crosses into the deployment config |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-34-08 | Tampering | chapter documents check row in scripts/tavus-pal.mjs | low | mitigate | Compare as a map through the same parser the room uses, derive the live map from ready tagged chapter documents only, and report unknown rather than drift when the env is absent |
| T-34-09 | Information disclosure | TAVUS_CHAPTER_DOCUMENTS value | low | accept | Document ids are non-secret capability references; the variable is documented as non-secret and takes effect without a redeploy |
| T-34-SC | Tampering | npm installs | high | mitigate | No new dependency in this plan; package-legitimacy gate passes vacuously |
</threat_model>

<verification>
npx vitest run lib/tavus-drift.test.ts, npx vitest run lib/env-example.test.ts lib/tavus-pal-script.test.ts, both tavus-pal dry runs, npx tsc --noEmit -p ., npm run lint, npm test, plus the MEETINGS-SETUP.md grep.
</verification>

<success_criteria>
FIX-03 criterion 2 holds at code level on the producer side: the script prints the map it uploaded, --check verifies it, and the operator docs explain how to set it.
</success_criteria>

<output>
Create `.planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-03-SUMMARY.md` when done
</output>

## Artifacts this phase produces

Symbols and files created by this plan: PalExpectation.chapterDocuments, PalLive.liveChapterDocuments, the chapter documents drift row, the TAVUS_CHAPTER_DOCUMENTS script output, and the convex-env KEYS entry. No new file paths.
