---
phase: aimee-43-remove-desktop-scroll-snapping
plan: aimee-43-01
type: execute
wave: 1
depends_on: []
files_modified:
  - lib/motion/sticky.ts
  - lib/motion/detent.ts
  - lib/motion/detent.test.ts
  - lib/motion/index.ts
autonomous: true
requirements:
  - SCR-01
  - SCR-02
  - SCR-03
must_haves:
  truths:
    - On a desktop (fine pointer, reduced motion off), a 40-event flick totalling 1,578px ends at 1,578px with 0 of 40 wheel events cancelled on `/`, `/services` and `/about`, because the scripted detent that caught the flick on each text block is deleted and nothing replaces it, per D-01, D-02, D-04 and D-09.
    - The scroll-snapping engine is gone: `lib/motion/sticky.ts`, `lib/motion/detent.ts` and `lib/motion/detent.test.ts` are deleted, `lib/motion/index.ts` no longer imports or starts `setupSticky`, and nothing under `lib app components scripts` references the engine, per D-05.
    - The unrelated device-pixel helper `lib/motion/snap.ts` and its test still exist, and `scroll-padding-top` is still present in `app/globals.css`, per D-06.
    - The removal covers every input path the engine ever handled (fine pointer is the repo definition of desktop); touch, keyboard, scrollbar drag and reduced-motion scrolling were never intercepted and are untouched, per D-07.
    - No new permanent test exists; the permanent evidence is the removal plus the recorded before/after browser measurements in the SUMMARY and VERIFICATION, per D-08.
    - CSS scroll-snap, scroll libraries and any other wheel `preventDefault` were ruled out as causes and remain absent; the pinned 3D stage stays as layout, not snapping, per D-03 and D-11.
    - The orchestrator rebuild plus the exact before/after wheel probe passes on all three pages, and `npm test`, `npm run lint`, `npm run build` and `npm run preflight` pass, per D-09.
    - Environment limits are reported honestly and the owner gets one concise desktop scroll-feel validation request after deploy, per D-10.
    - The change ships as its own pull request with no dependency on phases 34-42 and lands before the live QA session, per D-12.
  artifacts:
    - lib/motion/sticky.ts is deleted.
    - lib/motion/detent.ts is deleted.
    - lib/motion/detent.test.ts is deleted.
    - lib/motion/index.ts carries no `setupSticky` import and no `setupSticky` entry in the `local` array, with the other four entries in order and the `local.forEach` disposal untouched.
    - .planning/phases/aimee-43-remove-desktop-scroll-snapping/aimee-43-01-SUMMARY.md records the removal and the static-guard results.
  key_links:
    - The `local` array disposal in `initPage` still runs every remaining setup through `local.forEach`.
    - The engine-reference grep returning nothing proves no surviving importer of the deleted modules.
---

<objective>
Delete the scripted desktop scroll detent so wheel and trackpad scrolling is fully native on every page that mounts the spine, and prove the removal with file and source-text guards. Purpose: the owner asked for the snap-onto-text behaviour to be removed, not tuned or replaced (D-04). Output: three deleted files, one edited import/call site, and recorded guard results.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-43-remove-desktop-scroll-snapping/aimee-43-CONTEXT.md
@lib/motion/index.ts
@lib/motion/sticky.ts
@lib/motion/detent.ts
@lib/motion/idle.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Tracer — delete the detent engine and unwire setupSticky</name>
  <files>lib/motion/sticky.ts, lib/motion/detent.ts, lib/motion/detent.test.ts, lib/motion/index.ts</files>
  <read_first>CONTEXT D-01, D-02, D-04 and D-05 lock what the snap is, that removal (not tuning) is the fix, and the exact four-file scope; lib/motion/index.ts lines 14 and 134-140 give the import and the `local` array entry to remove; lib/motion/sticky.ts line 1 and lib/motion/detent.ts confirm the only importers are the files being deleted</read_first>
  <action>Delete `lib/motion/sticky.ts`, `lib/motion/detent.ts` and `lib/motion/detent.test.ts` entirely, per D-05 (the test pins only the removed engine, so it is deleted with its subject, never re-pinned, per D-05). In `lib/motion/index.ts` remove the `import { setupSticky } from "@/lib/motion/sticky";` line and the `spine ? setupSticky(spine, reduce) : () => {},` entry of the `local` array in `initPage`; the remaining four entries (reveals, spine, hud, FAQ) keep their order and their disposal through `local.forEach`. Touch no other file: `lib/motion/snap.ts`, `lib/motion/snap.test.ts`, `app/globals.css`, `lib/motion/faq.ts`, `lib/motion/spine.ts`, `reveal.ts`, `hud.ts`, `nav.ts`, `logo.ts` and every historical `.planning` document stay byte-identical, per D-06. Add no flag, no commented-out code and no replacement effect, per D-04. Run no build, lint, test or git-write command.</action>
  <acceptance_criteria>The three engine files are gone; `index.ts` has no `setupSticky` import or call with the other four entries ordered and disposed as before; the device-pixel helper and its test survive; no engine reference remains under `lib app components scripts`; `package.json` and `package-lock.json` show no diff.</acceptance_criteria>
  <verify>
    <automated>test ! -e lib/motion/sticky.ts && test ! -e lib/motion/detent.ts && test ! -e lib/motion/detent.test.ts</automated>
    <fails_when>non-zero exit, meaning at least one of the three engine paths still exists</fails_when>
  </verify>
  <verify>
    <automated>test -e lib/motion/snap.ts && test -e lib/motion/snap.test.ts</automated>
    <fails_when>non-zero exit, meaning the unrelated device-pixel helper or its test was removed by mistake (D-06)</fails_when>
  </verify>
  <verify>
    <automated>grep -rnE "setupSticky|motion/sticky|motion/detent|createDetent|mergeStops|measureStops" lib app components scripts</automated>
    <fails_when>prints any line (exit 0), meaning a surviving reference to the deleted engine; pass is no output with exit 1</fails_when>
  </verify>
  <verify>
    <automated>git diff --stat -- package.json package-lock.json</automated>
    <fails_when>prints any line, meaning an unintended dependency or lockfile change; pass is empty output</fails_when>
  </verify>
  <verify>
    <automated>git status --porcelain -- lib app components scripts</automated>
    <fails_when>lists any path other than the three deletions and the `lib/motion/index.ts` modification, meaning an edit outside D-05 scope</fails_when>
  </verify>
  <done>The single end-to-end change is complete: engine deleted, call site unwired, survivors intact, no reference or dependency drift.</done>
</task>

<task type="auto">
  <name>Task 2: Static guards — no wheel hijack, no scroll-snap, header offset kept</name>
  <files>lib/motion/index.ts, lib/motion/idle.ts, app/globals.css</files>
  <read_first>CONTEXT D-03, D-06 and D-11 lock what was ruled out (CSS scroll-snap, libraries, other wheel preventDefault), what stays (`scroll-padding-top` header offset, FAQ pin, load-time top pin) and that the pinned 3D stage is kept layout; lib/motion/index.ts line 18 (`INTENT`) and lib/motion/idle.ts line 3 (`WAKE`) are the two legitimate array-indirect `"wheel"` strings that force the precise patterns below</read_first>
  <action>Run the four read-only guard commands below and record their exact output in the SUMMARY. Modify nothing: this task is reads only. Pattern note, per the code read: the naive `["']wheel["']` pattern is NOT used because it matches two legitimate passive listeners that are not scrolling hijacks — `INTENT` in `lib/motion/index.ts:18` (consumed at line 62 with `{ passive: true }`, release-only for the load-time top pin, never calls `preventDefault`, never moves scroll) and `WAKE` in `lib/motion/idle.ts:3` (consumed at line 38 with `{ passive: true, capture: true }`, wakes the animation engine on input, never calls `preventDefault`, never moves scroll). The precise direct-registration pattern plus the `passive: false` pattern below cover every way a cancelling wheel listener could be registered, and both allowlists are stated here so the verifier can re-check them. Run no build, lint, test or git-write command.</action>
  <acceptance_criteria>No direct wheel listener registration or `onWheel` handler exists; no non-passive listener exists; no `scroll-snap` declaration exists; `scroll-padding-top` is still present in `app/globals.css`.</acceptance_criteria>
  <verify>
    <automated>grep -rnE "addEventListener\(\s*['\"]wheel['\"]|onWheel" lib app components scripts</automated>
    <fails_when>prints any line (exit 0), meaning a direct wheel listener registration or handler survives; pass is no output with exit 1. The INTENT/WAKE array-indirect passive registrations do not match this pattern and are allowlisted in the action above with reasons.</fails_when>
  </verify>
  <verify>
    <automated>grep -rnE "passive:\s*false" lib app components scripts</automated>
    <fails_when>prints any line (exit 0); the only non-passive listener in the repo was `sticky.ts:134`, so any hit is a surviving cancelling listener. Pass is no output with exit 1.</fails_when>
  </verify>
  <verify>
    <automated>grep -rn "scroll-snap" app components lib</automated>
    <fails_when>prints any line (exit 0), meaning a CSS scroll-snap declaration exists; pass is no output with exit 1 (D-03, D-11).</fails_when>
  </verify>
  <verify>
    <automated>grep -n "scroll-padding-top" app/globals.css</automated>
    <fails_when>no match (non-zero exit); pass is the match at line 40, proving the header anchor offset was kept (D-06).</fails_when>
  </verify>
  <done>Static evidence recorded: no wheel hijack path, no CSS snap, header offset intact, with the two legitimate passive wheel strings allowlisted and justified.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Executor file edits → repo tree | Only the four D-05 paths may change; every other path must stay byte-identical |
| Removed engine → surviving importers | Any missed importer breaks the build; the reference grep must be empty |
| Browser input → page scroll | After removal no page script may cancel or redirect wheel input |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-43-01 | Tampering | Wrong-file deletion (`lib/motion/snap.ts` or `snap.test.ts` removed by mistake) | high | mitigate | Task 1 survival command `test -e lib/motion/snap.ts && test -e lib/motion/snap.test.ts`; fails the task on non-zero exit (D-06) |
| T-43-02 | Tampering | Surviving wheel listener or timer after the edit (direct registration, `onWheel` handler, or non-passive listener) | high | mitigate | Task 1 engine-reference grep plus task 2 direct-registration grep and `passive: false` grep; any printed line fails the task |
| T-43-03 | Tampering | Unintended dependency or lockfile change | medium | mitigate | Task 1 command `git diff --stat -- package.json package-lock.json` must print nothing; no install command appears in any task |
| T-43-04 | Tampering | Edit outside D-05 scope (restyle, smoothing, touch/keyboard change, `.planning` rewrite) | medium | mitigate | `files_modified` is exactly the four D-05 paths and task 1 command `git status --porcelain -- lib app components scripts` must list only those; every other scroll behaviour rests on untouched files plus the orchestrator gates in `<verification>` |
</threat_model>

<verification>
Orchestrator-run only; NOT executor tasks. After the executor lands:
1. D-09 rebuild and real-browser probe: `npm run build`, serve with `next start`, and repeat D-02 exactly (isolated headless Chrome 153 over CDP, 1440x900, `pointer: fine` init script, real `page.mouse.wheel` input) on `/`, `/services` and `/about`. Pass per page: the 40-event flick totalling 1,578px ends at 1,578 within 2px with 0 of 40 events cancelled; nudges (10x100) end at 1,000; reverse (8 down + 3 up of 100) ends at 500; zero distinct wheel `preventDefault` callers.
2. Repo gates on the changed tree: `npm test`, `npm run lint`, `npm run build`, `npm run preflight` (phase-38 D-02 rule: tracked code change, so the gate runs again before any provider write).
3. SCR-03's unchanged-behaviour claims (keyboard, scrollbar and touch scrolling, reduced motion, anchor/hash links under the fixed header, load-time top pin, FAQ pin, spine scroll-scrubbed timeline and reveals, room scroll-into-view) rest on those files not being touched — enforced by the task-1 `git status` guard — plus the green gates above.
4. The owner's desktop scroll-feel validation (D-10: scroll a few pages by wheel and trackpad after deploy, confirm the page moves freely and stops where the scroll stops) is a `human_verification` item for the verifier, not an executor task.
</verification>

<success_criteria>
SCR-01 (native desktop scroll): flick ends at 1,578px with nothing cancelled on all three probe pages. SCR-02 (engine gone): three files deleted, `index.ts` unwired, reference grep empty, `snap.ts` and its test surviving. SCR-03 (everything else unchanged): guarded files untouched, `scroll-padding-top` present, no `scroll-snap`, gates green, owner validation requested.
</success_criteria>

<output>
Create `.planning/phases/aimee-43-remove-desktop-scroll-snapping/aimee-43-01-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- `lib/motion/index.ts` (modified): no `setupSticky` import and no `setupSticky` entry in the `local` array of `initPage`; the other four entries keep their order and disposal.
- `lib/motion/sticky.ts`, `lib/motion/detent.ts` and `lib/motion/detent.test.ts` (deleted): the scroll detent engine, its stop measurement and the tests that pin only it.
- `.planning/phases/aimee-43-remove-desktop-scroll-snapping/aimee-43-01-SUMMARY.md` (new): what was removed, the guard outputs, and what was not run.
- No new symbol, flag, dependency, test or file other than the SUMMARY; `lib/motion/snap.ts` and `lib/motion/snap.test.ts` are unchanged.
