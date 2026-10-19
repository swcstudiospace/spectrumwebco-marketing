---
phase: aimee-33-v2-0-debt-closure
plan: aimee-33-02
type: execute
wave: 1
depends_on: []
files_modified:
  - app/api/meetings/genui/route.ts
  - app/api/meetings/genui/route.test.ts
  - components/draft/MingRoom.tsx
  - lib/call-scene.ts
  - lib/call-scene.test.ts
  - docs/ming/27-call-visuals.md
  - lib/camera-deck.ts
  - lib/camera-deck.test.ts
  - lib/ming-decks.test.ts
  - docs/ming/07-sample-build-plans.md
  - lib/ming-plans-docs.test.ts
  - components/draft/OrbitPanels.tsx
  - qa-harness/stubs/daily-js.ts
  - qa-harness/run.mjs
  - qa-harness/README.md
  - scripts/render-emails.tsx
autonomous: true
requirements:
  - DEBT-02
  - DEBT-10
  - DEBT-12
  - DEBT-14
  - DEBT-15
  - DEBT-16
  - DEBT-17
must_haves:
  truths:
    - A plan or chapter switch inside the throttle window calls the model for the new scene and never shows the previous plan scene, with same-key repeats still replaying, per D-06.
    - A mismatched genui response with a non-null planId different from the requested plan is ignored through the pure accept predicate, keeping the catalogue scene with no alert or focus change, per D-06.
    - Deck page numbers clamp to the chapter page count so a 1-page deck title never names a page and how-we-build clamps above page 6, per D-07.
    - Page counts match the real PDFs with MAX_PAGE kept only for unknown slugs, per D-07.
    - Cue-opened chapter frames show PiP with the live camera track and canvas_stop returns Ming to the main video, per D-10.
    - A camera error during a call shows the alert plate inside its slot, per D-10.
    - Chapter frame iframe title on a 1-page deck cued past its last page reads exactly Chapter deck Video intake with src ending page 1, per D-07 and D-10.
    - Chapter frame iframe title for how-we-build cued past page 6 reads page 6 through the unchanged suffix rule, per D-07.
    - Page counts match the real PDFs with 6 and 1 asserted per file, per D-07.
    - Cue-opened chapter frame with PiP holds the live camera track at both viewports, per D-10.
    - canvas_stop cue returns Ming to the main video with frame and PiP zones absent, per D-10.
    - Camera error during a call shows the alert plate inside its slot within maxH, per D-10.
    - Deck and board after a plan switch inside the throttle show the new plan catalogue scene at once through the unchanged stamp gate, per D-06.
    - Deck and board after a chapter switch inside the throttle never replay the other chapter scene, per D-06.
    - Same request repeated inside the throttle replays the cached scene with one model call, per D-06.
    - Mismatched genui responses including a no-plan request answered with the stored card plan are ignored, per D-06.
    - The genui accept predicate accepts null and equal plans and rejects different plans and non-null responses to null requests, per D-06.
    - The dead OrbitPanels wrapper is gone while OrbitPanelsProps stays for PlanPanel, per D-08.
    - All three stale ChapterStage mentions name the chapter frame in MingRoom, per D-09.
    - Tool-call deck cues and Daily camera errors drive the rendered zones through the QA_CUES proof, per D-10.
    - The video-intake Constraints line names one booking form, one room, one agent and one recap inbox with no calendar claim, pinned to the catalogue first slice, per D-16.
    - The newsletter preview item uses the real bots-vs-agents post with its own summary and URL and no brand AI, per D-18.
    - statement: Frame header label and compact frame show no page through unchanged code, checked visually in the cue-frame-open screenshots at both viewports, per D-07.
      verification: backstop
    - statement: Non-fatal video error path exists as a manual hook sharing the camera-error alert plate, per D-10.
      verification: backstop
  artifacts:
    - app/api/meetings/genui/route.ts keys throttle, in-flight set and scene cache by token, plan and chapter.
    - lib/call-scene.ts exports the pure genui accept predicate with unit tests.
    - lib/camera-deck.ts carries per-chapter page counts with clamping by resolved slug.
    - qa-harness run.mjs runs the QA_CUES proof writing cue.json with per-scenario records.
    - qa-harness stubs daily-js.ts exposes window qaCue and qaDailyError hooks in production payload shapes.
  key_links:
    - Scene cache key to planId and normalised chapter on every throttle, in-flight and cache call site.
    - Accept predicate to the MingRoom stale-reply reject condition.
    - CAMERA_CHAPTERS pages to the PDF Count cross-check and the cue-page-clamp cell.
---

<objective>
Close the room, generated-deck and harness debt: scene-keyed genui caching with a mismatched-response guard, per-deck page clamps, removal of the dead OrbitPanels wrapper and stale ChapterStage names, a harness proof that drives cues and Daily errors, a room-only sample plan line, and a real-post email fixture. Purpose: the deck never replays a stale scene or names a missing page, and the harness proves the production event paths. Output: the route, component, deck, harness, doc and fixture changes with their tests.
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
@.planning/phases/aimee-33-v2-0-debt-closure/aimee-33-UI-SPEC.md
@app/api/meetings/genui/route.ts
@components/draft/MingRoom.tsx
@lib/camera-deck.ts
@components/draft/OrbitPanels.tsx
</context>

<tasks>

<task type="auto">
  <name>Task 1: Scene-keyed genui cache with accept predicate</name>
  <files>app/api/meetings/genui/route.ts, app/api/meetings/genui/route.test.ts, lib/call-scene.ts, lib/call-scene.test.ts, components/draft/MingRoom.tsx, docs/ming/27-call-visuals.md</files>
  <read_first>CONTEXT D-06 key rule and client guard; PATTERNS D-06 analogs for the cache-key derivation, the MingRoom stale-reply guard extension and the doc reword; UI-SPEC generated-deck contract including the accept-predicate truth table and the no-plan-request mismatch case</read_first>
  <action>Derive the scene cache key from token, resolved plan id and knownChapter-normalised chapter right after plan resolution in the genui route and use it at every throttle, in-flight and scene-cache call site with the per-scene header comment reword, extract the pure accept predicate over requested versus response plan into lib/call-scene.ts with unit tests for null accept, equal accept, different reject and non-null-response-to-null-request reject, call it from the MingRoom stale-reply reject condition alongside the existing joined, abort, stamp and slides guards, and reword the docs/ming/27-call-visuals.md throttle sentence to name the scene key. Keep the eviction cap, TTL and same-key replay behaviour.</action>
  <acceptance_criteria>A plan switch and a chapter switch inside the throttle each trigger a new model call returning the new scene; a same-key repeat replays with one model call; a mismatched response plan is rejected keeping the catalogue scene; the predicate unit tests cover all four table rows.</acceptance_criteria>
  <verify>
    <automated>npx vitest run app/api/meetings/genui/route.test.ts lib/call-scene.test.ts</automated>
  </verify>
  <done>Stale deck replay closed on server and client with the predicate proven.</done>
</task>

<task type="auto">
  <name>Task 2: Deck page clamps with PDF cross-check and venue guard</name>
  <files>lib/camera-deck.ts, lib/camera-deck.test.ts, lib/ming-decks.test.ts, docs/ming/07-sample-build-plans.md, lib/ming-plans-docs.test.ts</files>
  <read_first>CONTEXT D-07 clamp rules with the title suffix rule and D-16 venue line; PATTERNS D-07 analogs for the pages lookup, applyDeckCue slug-first reorder and the Count cross-check plus the D-16 doc-to-catalogue test analogs; UI-SPEC chapter-frame title contract</read_first>
  <action>Add pages to each CAMERA_CHAPTERS entry with 6 for how-we-build and 1 for every plan deck plus a slug-to-pages lookup, resolve the named or fallback slug before computing the page in applyDeckCue and clamp to the chapter count keeping MAX_PAGE 30 only for unknown slugs, update the camera-deck clamp cases so over-range pages on 1-page decks expect 1 and how-we-build over-range expects 6, add the per-file PDF Count equals pages cross-check in lib/ming-decks.test.ts, rewrite the docs/ming/07-sample-build-plans.md video-intake Constraints line to name one booking form with the rest of the line unchanged while keeping the calendar open question, and add the doc-to-catalogue consistency test pinning the video-intake first slice to BUILD_PLANS with normalised punctuation plus a no-calendar assertion on the Constraints line. Leave lib/ming-venue.test.ts untouched.</action>
  <acceptance_criteria>A cue for page 400 on a plan deck yields page 1 with the plain chapter title; page 7 and 400 on how-we-build yield page 6; every PDF Count equals its constant; the doc first-slice line matches the catalogue and the Constraints line has no calendar claim.</acceptance_criteria>
  <verify>
    <automated>npx vitest run lib/camera-deck.test.ts lib/ming-decks.test.ts lib/ming-plans-docs.test.ts</automated>
  </verify>
  <done>Deck cues never name a missing page and the sample plan matches the room-only venue.</done>
</task>

<task type="auto">
  <name>Task 3: Dead wrapper removal, ChapterStage rewords, cue harness and email fixture</name>
  <files>components/draft/OrbitPanels.tsx, qa-harness/run.mjs, qa-harness/README.md, qa-harness/stubs/daily-js.ts, scripts/render-emails.tsx</files>
  <read_first>CONTEXT D-08 deletion scope keeping OrbitPanelsProps, D-09 three reword sites, D-10 stub hooks and QA_CUES cells plus the camera-error payload, and D-18 real-post fixture values; PATTERNS D-08/D-09, D-10 and D-18 analogs for the wrapper lines, hook shapes, proof dispatch and NewsletterIssueItem shape; UI-SPEC harness-only evidence table</read_first>
  <action>Delete only the OrbitPanels wrapper function while keeping OrbitPanelsProps for PlanPanel, reword the three ChapterStage mentions to name the chapter frame in MingRoom with its data-zone frame hook, add the cue and dailyError FakeCall methods with the conversation tool_call, camera-error and nonfatal-video payload shapes plus the window qaCue and qaDailyError hooks beside qaSpeak, add the QA_CUES proof with cue-frame-open at both viewports, cue-frame-stop continuing the open page before any chip click, cue-page-clamp asserting the plain title and page-1 src, and camera-error-alert asserting the alert plate inside its slot with per-scenario records, screenshots and cue.json that never crash, document the QA_CUES run line with evidence files and the synthesized-events limit in the harness README, and replace the invented newsletter fixture with the real bots-vs-agents title, description summary and slug URL without running the render script. Touch no product code for the harness and delete generated dist, results and shell.html before finishing.</action>
  <acceptance_criteria>Cue-frame-open shows the frame zone, live PiP video and the video-intake page-1 src at both viewports; cue-frame-stop removes frame and PiP with Ming back on the main video; cue-page-clamp shows the plain title with page-1 src; camera-error-alert shows the alert plate inside its slot; no ChapterStage name remains outside archival planning history; the preview fixture carries the real post with no brand AI.</acceptance_criteria>
  <verify>
    <automated>test -z "$(grep -r ChapterStage components/draft/OrbitPanels.tsx .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md)" && test -z "$(grep -rn "OrbitPanels(" components app lib --include='*.tsx' --include='*.ts' | grep -v OrbitPanelsProps)" && grep -q bots-vs-agents scripts/render-emails.tsx && test -z "$(grep -n "production AI" scripts/render-emails.tsx)" && (cd .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness && node build.mjs)</automated>
  </verify>
  <done>Dead code gone, harness drives production event paths, fixture uses real content.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Visitor plan and chapter input → genui model call | Untrusted scene identity crosses into cached model scenes |
| Tool-call cue payloads → chapter frame title and src | Slug and page numbers reach the rendered frame |
| Harness stub → rendered zones | Synthesized events drive real production handlers |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-33-02-01 | Tampering | genui scene cache | medium | mitigate | Scene-identity key per D-06 plus the client accept predicate per D-06 rejects cross-plan replays |
| T-33-02-02 | Tampering | chapter frame title and src | low | mitigate | Page clamp per D-07 keeps title and fragment on pages the PDF has; slug allowlist unchanged |
| T-33-02-03 | Information disclosure | chapter frame iframe | low | accept | Frame loads only allowlisted in-repo decks; page fragment carries no visitor data |
| T-33-02-04 | Denial of service | per-key model calls | low | accept | At most one call per plan-chapter pair per 5 s, bounded by the allowlisted catalogue |
| T-33-02-05 | Tampering | npm installs | high | mitigate | No new dependency in this plan; package-legitimacy gate not triggered |
</threat_model>

<verification>
Targeted tests the executor runs: npx vitest run app/api/meetings/genui/route.test.ts lib/call-scene.test.ts, then npx vitest run lib/camera-deck.test.ts lib/ming-decks.test.ts lib/ming-plans-docs.test.ts. Harness proof for the orchestrator to run: QA_CUES=1 node qa-harness/run.mjs run from the qa-harness directory with QA_OUT set, expecting cue.json with no failing scenario. The orchestrator runs tsc, lint, the full suite, build and the harness between waves; the executor never runs gates.
</verification>

<success_criteria>
Plan and chapter switches fetch the new scene; mismatches are ignored; pages clamp to real decks; harness cue cells assert frame, PiP, clamp and alert zones; fixture uses the real post.
</success_criteria>

<output>
Create `.planning/phases/aimee-33-v2-0-debt-closure/aimee-33-02-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- app/api/meetings/genui/route.ts (modified): scene-keyed throttle, in-flight set and cache.
- lib/call-scene.ts (modified or new export): pure genui accept predicate called by MingRoom.
- components/draft/MingRoom.tsx (modified): mismatched-response guard in the existing reject condition.
- lib/camera-deck.ts (modified): per-chapter pages with slug-first clamping.
- docs/ming/07-sample-build-plans.md (modified): room-only video-intake Constraints line.
- lib/ming-plans-docs.test.ts (new): doc-to-catalogue pin and no-calendar assertion.
- components/draft/OrbitPanels.tsx (modified): dead wrapper gone, comment reworded.
- qa-harness/stubs/daily-js.ts, qa-harness/run.mjs, qa-harness/README.md (modified): cue and Daily-error hooks, QA_CUES proof and docs.
- scripts/render-emails.tsx (modified): real-post newsletter fixture.
- Interface consumed downstream: accept predicate name relied on by no other plan; CAMERA_CHAPTERS pages relied on by the plan 02 clamp cell only.

## Hard boundaries

- No live Tavus, Daily, Resend, Mobile Message or Hindsight calls; harness events are stub-synthesized in production payload shapes only.
- No provisioning without --dry-run; no recrawl, deploy or provider writes of any kind.
- No new dependency.
