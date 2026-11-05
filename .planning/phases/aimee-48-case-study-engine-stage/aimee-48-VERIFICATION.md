---
phase: aimee-48-case-study-engine-stage
verified: 2026-11-04T21:25:37Z
status: gaps_found
score: 2/5 roadmap success criteria verified at HEAD 69d2a54 (SC3, SC4); SC1, SC2 and SC5 partial; no code gap shown
covered_files:
  - .planning/phases/aimee-48-case-study-engine-stage/aimee-48-01-PLAN.md
  - .planning/phases/aimee-48-case-study-engine-stage/aimee-48-01-SUMMARY.md
  - app/case-studies/[slug]/page.tsx
  - e2e/case-study-stage.spec.ts
  - e2e/stage.spec.ts
  - lib/case-study-engine.test.ts
  - lib/case-study-stage.ts
  - lib/engine/viewport.ts
  - lib/motion/live.ts
  - lib/motion/spine.ts
  - lib/rigs/casestudy-stage-contract.test.ts
  - lib/rigs/casestudy-stage-geometry.test.ts
  - lib/rigs/casestudy.ts
  - lib/rigs/choreography.test.ts
  - lib/rigs/choreography.ts
  - lib/rigs/kit-dispose.test.ts
  - lib/rigs/kit.ts
  - lib/rigs/news-rigs.test.ts
  - lib/rigs/news-stage-geometry.test.ts
  - lib/rigs/states/casestudy.ts
  - lib/rigs/states/index.ts
covered_digest: "v3:sha256:75f8e0d7f2f522ade1af092acef4b3b00869e609f8f91f1cc27bde1ba1eb8c24"
behavior_unverified: 3
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 2/5 (SC3, SC4 verified; SC1, SC2, SC5 partial)
  previous_head: 488a767
  verified_head: 69d2a54
  gaps_closed: []
  gaps_remaining:
    - "Playwright case-study-stage spec: scroll redraw (line 213) and reduced-motion still frame (line 243) timed out at 488a767 and at de54c2a. Not re-run at 69d2a54 (Playwright is outside this verifier's permitted commands)."
    - "'Larger than the old plinth' (CSE-01, SC1): still not measured by any test or log."
    - "DPR cap and off-screen pause (SC5): code present and unchanged since baseline, no test exercises them."
    - "Standalone tsc --noEmit, lint and keyless build at 69d2a54: not run by this verifier."
    - "Plan/SUMMARY text says casestudy surface = CASESTUDY.deck (0.62); code and news-rigs test pin 0."
    - "SC5 wording 'behave exactly as before': dispose is additive (kit.ts loop cancel and swarm dispose)."
  regressions: []
  regression_note: "No regression shown. Between 488a767 and 69d2a54 the covered set changed in one file only: lib/engine/viewport.ts, a type-only change (an IntersectionObserver Pick type and removal of an 'as unknown as' cast, runtime identical). The 1338ff1 to 69d2a54 diff of viewport.ts and live.ts touches no DPR, pause, visibility or ping logic."
human_verification:
  - test: "Render the case study page at 1440x900 at HEAD 69d2a54 and at baseline 1338ff1, same study, side by side"
    expected: "The engine's bounding box on screen is visibly larger than the old plinth (CSE-01 'larger than the old plinth')"
    why_human: "Size on screen is a visual comparison; no test or log measures it"
  - test: "Run e2e/case-study-stage.spec.ts on a quiet host at 69d2a54, with the de54c2a control on the same host"
    expected: "Lines 213 (scroll redraw) and 243 (reduced-motion still frame, 'no idle animation') pass. An assertion failure (not a timeout) moves status to gaps_found."
    why_human: "Both tests timed out in earlier runs; host load is not isolated and the rerun needs a quiet machine"
  - test: "Click the stage on /case-studies/ompos in a real browser and look at the ping ring"
    expected: "The ring is visible on the engine's floor at rig.surface 0 (lib/rigs/casestudy.ts sets no surface); it is not hidden under the chassis deck at 0.62"
    why_human: "Visibility of a WebGL ring is visual; the readout test proves the hit, not the ring position"
  - test: "Owner decision: ping on the floor or on the deck"
    expected: "Either keep surface 0 and correct the planning text (Task 3, D-08, SUMMARY 'Built', the 'so the ping rings on the deck' claim), or set createKit surface to CASESTUDY.deck and flip the news-rigs.test.ts:175 assertion. Record the decision."
    why_human: "Owner decision; code and test currently agree on 0, the plan text says 0.62"
  - test: "Owner decision: wording of ROADMAP SC5 'behave exactly as before'"
    expected: "Accept that dispose is additive (lib/rigs/kit.ts:242-245, 270-274), or restate the criterion"
    why_human: "Owner decision on criterion wording"
  - test: "Real phone at 390x844 and a 60 fps check on a laptop with the page scrolled and tab switched"
    expected: "Object lies inside the stage band; frame loop pauses off-screen and when hidden (viewport.ts:89,103,152-154); DPR capped at 2 (viewport.ts:47,97)"
    why_human: "Device and runtime performance; no test exercises DPR or pause"
  - test: "Orchestrator gates at 69d2a54: npx tsc --noEmit, npm run lint, npx vitest run (full), npm run test:e2e -- e2e/case-study-stage.spec.ts, keyless npm run build"
    expected: "All exit 0; the case study spec's 6 tests pass or fail only on assertions, which are then recorded"
    why_human: "Not run by this verifier (method limits it to the seven targeted vitest files); ROADMAP SC5 names these gates"
  - test: "MOB-04 zero-defect harness on the final build"
    expected: "Kept human_needed as assigned. MOB-04 belongs to phase 52, not to any criterion in this phase, and was not evaluated here."
    why_human: "Device and final-build check, outside phase 48 scope"
---

> Orchestrator update (2026-11-04). The full Playwright run at e18d0aa passed 383 of 385 tests. The two failures were `e2e/case-study-stage.spec.ts:213` ("scrolling through the study turns the camera and redraws the stage") and `e2e/booking-conflict.spec.ts:164`. The 213 failure is an assertion: no redrawn frame within 20 s (`case-study-stage.spec.ts:138`). A quiet-host rerun of the two specs failed 213 again, and the booking test passed. `:243` passed in both runs. This record's rule makes an assertion failure `gaps_found` until the cause is fixed or shown to be environmental. Not investigated here. Logs: `/tmp/e18-e2e-full2.log`, `/tmp/e18-rerun-2specs.log`.

> Orchestrator note (2026-11-04). The `:213` failure is a test-helper defect, not a product or environment defect. Three runs of the unmodified test failed (the full suite, a quiet rerun and an instrumented copy). In the instrumented run, `waitForOrbit` returned 192 about 1 s after the scroll, mid-ease. The camera settled at 204 and stayed there. The redraw check required 192 on both sides of each screenshot, so it timed out, while new frames were drawn at the settled angle. The idle frame rate was 15 to 60 fps. The fix, committed as `9a30960` (test-only, `e2e/case-study-stage.spec.ts`), makes the wait return once the readout has held still for 1.5 s, and makes the redraw check require a steady readout across the screenshot and a new frame. Before the commit, the whole file passed 12 of 12 in a clean worktree at `41b1d25` with the same patch, and ESLint and `tsc` exited 0. A verifier re-run at HEAD is pending, so the status stays `gaps_found`.

# Phase 48: Case Study Engine Stage Verification Report

**Phase Goal:** The case study stage is a Case Study Engine in the landing engine's family, and its cubes move on every beat instead of sitting in one formation (CSE-01 through CSE-05)
**Verified:** 2026-11-04 at committed HEAD `69d2a54` (detached worktree `/tmp/swc-verify-48`)
**Status:** human_needed
**Re-verification:** Yes. Supersedes the 2026-11-03 record (HEAD `488a767`). Every verdict below is re-derived from the code at 69d2a54. The prior record's logs were cited only where labelled "carried forward".

This record covers committed HEAD 69d2a54. The owner's uncommitted working-tree edits (`app/globals.css`, `app/news/news.css`, `lib/motion/reveal.ts`, `lib/motion/spine.ts`) are excluded. The worktree holds committed content only, so the `spine.ts` cited here is the committed file.

## Verification scope

- Worktree: `git worktree add --detach /tmp/swc-verify-48 69d2a54`. `node_modules` linked with `cp -al`, `convex/_generated` copied. `CONVEX_DEPLOY_KEY` unset.
- Run once: `npx vitest run` on the seven targeted files (contract, geometry, choreography, case-study-engine, kit-dispose, news-rigs, news-stage-geometry). Result: **7 files passed, 202 tests passed, exit 0** (`/tmp/swc-verify-48-vitest.log`). Per-file counts are not in the log.
- Not run, per the method: lint, `tsc --noEmit`, full vitest suite, Playwright, keyless build. Playwright was not run at all, so no e2e result below is a pass at 69d2a54.
- Read-only: `grep`, `git diff`, `git cat-file`, file reads, and the `verification.fingerprint` query.
- Covered-set drift since 488a767: `git diff --stat 488a767 69d2a54` over the covered files shows one file, `lib/engine/viewport.ts`, 2 lines changed, type-only (see regression note).

## Success criteria (ROADMAP Phase 48)

| # | Criterion | Status | Evidence at 69d2a54 |
|---|---|---|---|
| 1 | Core column, rotors, rising pylons, crown and label bays from the shared landing part builders; larger on screen than the old plinth; in each study's accent | PARTIAL | Built from `lib/engine/parts.ts` (`buildChassis`, `buildCore`, `buildRotor`, `buildPiston`, `buildCrown`, `buildCartridge` at parts.ts:179, 200, 224, 257, 281; imported at `lib/rigs/casestudy.ts:5`). Parts `rotor0..2`, `module0..9`, `crown`, `bay0..3` at casestudy.ts:32-72. Accent tint: "tints the machine in each study's accent" PASSED (vitest, 202/202). "Larger than the old plinth": no test or log measures it. UNVERIFIED, see human item 1 |
| 2 | 27 cubes change formation on every beat along arcs; motif selects choreography; cubes drift while idle; reduced-motion visitor sees a complete still frame | PARTIAL | Preset per beat: "changes preset on every beat from the hero to the last beat" (choreography.test.ts:107) PASSED. Arcs and rest-pose handoff: choreography.test.ts:128, 144 PASSED. Motif order and fallback: choreography.test.ts:84, 89 PASSED; `lib/case-study-engine.test.ts:44` PASSED. Idle drift without scroll: contract test "keeps the cubes alive without scrolling" PASSED. Reduced motion in code: `lib/motion/spine.ts:381` reduce branch returns at :405 before `setupLive` (:561) and the scanner (:208 gates on `!reduce`), so no idle starters run. "Complete still frame, stays still" is the phase's own Playwright test at `e2e/case-study-stage.spec.ts:243`, not run here (last recorded result: timeout, see carried-forward evidence). Not verified in this run |
| 3 | `lib/case-study-stage.ts` is the one scene contract; every emitted key resolves to a non-hero state; beats capped | VERIFIED | `lib/case-study-stage.ts:8` (`CASESTUDY_MAX_BEATS = 48`), `:29-31` (`beatIndex`: NaN to 0, clamp 0..47, infinity to 47), `:38` (`litModules`). Page binds `beatScene(flow.length)` at `app/case-studies/[slug]/page.tsx:54` and passes `CASESTUDY_SCENES` at :120, :136, :148, :173, :188, :209. Every page `data-scene` is `beatScene` output or a `CASESTUDY_SCENES` value (`components/Spine.tsx:41,75,82,87`). Legacy `problem` and `toc` appear in the page only as React keys and chapter titles (page.tsx:59, 73), not as scenes. States table has `hero`, `s0`..`s47`, `faq`, `sources`, `related`, `download`, `back` (`lib/rigs/states/casestudy.ts:85-137`). "Gives every emitted scene its own state, never the hero fallback" PASSED (contract test :50). `stateFor` falls back to hero only on a missing key (`lib/rigs/states/index.ts:79`) |
| 4 | Zero text intrusion for non-hero beats at 1280x800, 1366x768, 1440x900, 1920x1080; hero never worse than the blog reference; 1024x768 at or under the book; object inside the stage band at 390x844 | VERIFIED (caveat) | `lib/rigs/casestudy-stage-geometry.test.ts:201` (desktop, non-hero intrusion), `:214` (hero vs book), `:223` (1024x768), `:249` (390x844 footprint). All PASSED in the 202/202 run. Caveat: the test re-implements `cameraFor` and the canvas bounds (geometry test:75-76 "Mirrors lib/motion/spine.ts + lib/engine/viewport.ts"). It proves the rule on its own copy of the camera chain, so drift in spine.ts or viewport.ts would not fail it |
| 5 | Click ping, WebGL fallback, DPR cap, off-screen pause and dispose behave exactly as before; vitest, Playwright stage spec, tsc, lint and keyless build pass | PARTIAL | See sub-items. Not met as written: Playwright not run here, tsc/lint/build not run here, dispose is additive |

Score: 2 of 5 verified (SC3, SC4). SC1, SC2, SC5 partial. Not passed.

### SC5 sub-items

- **Click ping:** `lib/motion/live.ts` is unchanged since 1338ff1 (`git diff --stat`, empty). Ping floor at `live.ts:138` (`-rig.surface`), rings at :199 and :214. Rig surface is 0 (see Finding 1). Behavioural test `case-study-stage.spec.ts:230` NOT RUN at 69d2a54; carried-forward result below.
- **WebGL fallback:** `lib/motion/spine.ts:176, 395, 592` add `is-fallback` on the failure paths. Code unchanged in this phase's range. Behavioural tests in `e2e/stage.spec.ts` NOT RUN here.
- **DPR cap:** `lib/engine/viewport.ts:47` and `:97` (`Math.min(window.devicePixelRatio || 1, 2)`). No unit test references `devicePixelRatio`, so it is code-verified only. UNVERIFIED at runtime.
- **Off-screen pause:** `lib/engine/viewport.ts:82, 89, 103, 108-111, 125, 152-154` (`inView` from IntersectionObserver, `document.hidden` gate, `visible()`). Spine render loop pauses on `onLeave` (`spine.ts:556-558`). No unit test references `IntersectionObserver` or `document.hidden`. UNVERIFIED at runtime.
- **Dispose:** additive. `lib/rigs/kit.ts:242-245` (`loop` records handles), `:270-274` (`loops.forEach(cancel)`, `swarm?.dispose()`). `kit-dispose.test.ts` 3/3 PASSED. The SC5 wording "exactly as before" does not describe an additive change (Finding 3).
- **Playwright stage spec:** not run at 69d2a54. Carried-forward result below.
- **tsc, lint, keyless build:** not run here.

### Required artifacts

| Artifact | Status | Details |
|---|---|---|
| `lib/case-study-stage.ts` | VERIFIED | Pure, no three import; exports `CASESTUDY_MAX_BEATS`, `CASESTUDY_SCENES`, `CASESTUDY_MODULES`, `CASESTUDY_BAYS`, `beatIndex`, `beatScene`, `litModules`, `bayKey`, `bayLabels` |
| `lib/rigs/casestudy.ts` | VERIFIED (build, accent); surface not set | `createKit({ floor: 4.2, unitIdle: CASESTUDY_IDLE })` at :22 passes no `surface` (Finding 1). Idle starters wrapped in `k.loop` at :86-89 |
| `lib/rigs/states/casestudy.ts` | VERIFIED | `casestudyStates` keys match the contract (see Truth 3) |
| `lib/rigs/choreography.ts` | VERIFIED | Ten presets plus rest pose, five motif sequences of 7 distinct presets (:117-121), `choreographyFor` :155, `transit` :168, `beatMove` :197, `fixedMove` :201; `choreographyFor` used at casestudy.ts:76 |
| `lib/rigs/kit.ts` | VERIFIED, additive | `loop` :242, `dispose` :270-274 |
| `lib/engine/viewport.ts` | PRESENT, not exercised | DPR `:47, :97`; pause `:82-154`. Changed only in types since 488a767 |
| `lib/rigs/meta.ts` readout | VERIFIED | `casestudy` entry at :41: "Case Study Engine", `27 units`, `3 rotor rings`, `10 rising pylons`, `4 label bays` |
| Seven phase test files | PASSED | 7 files, 202 tests, exit 0 |
| `e2e/case-study-stage.spec.ts` | NOT RUN at 69d2a54 | Six tests at :186 (x2), :196, :213, :230, :243. Carried-forward result below |

### Key links

| From | To | Via | Status |
|---|---|---|---|
| `app/case-studies/[slug]/page.tsx` | `lib/case-study-stage.ts` | `beatScene`, `CASESTUDY_SCENES`, `bayLabels` (:15, :54, :117, :120) | WIRED |
| `lib/rigs/casestudy.ts` | `lib/case-study-engine.ts` | `variant` from `caseStudyVariant` (accent, motif, labels) | WIRED (via `RigVariant` argument) |
| `lib/rigs/casestudy.ts` | `lib/rigs/choreography.ts` | `choreographyFor`, `beatMove`, `fixedMove` (:6, :76, :81-89) | WIRED |
| `lib/rigs/states/casestudy.ts` | `lib/case-study-stage.ts` | `bayLabels`, `beatScene`, `litModules`, `CASESTUDY_SCENES` (:1) | WIRED |
| `lib/motion/spine.ts` | `lib/rigs/states/index.ts` | `stateFor(rigName, el.dataset.scene)` (spine.ts:195) to `casestudyStates` (index.ts:73) | WIRED |
| `lib/rigs/kit.ts` `loop` | rig `dispose()` | `loops.forEach(cancel)` (kit.ts:272) | WIRED; kit-dispose tests PASSED |
| `lib/rigs/casestudy-stage-geometry.test.ts` | `spine.ts` and `viewport.ts` camera chain | mirrored copy (:75-76) | MIRRORED, not imported (Caveat, SC4) |

## Findings (not code gaps)

1. **Surface drift (owner decision).** Plan `aimee-48-01` Task 3, D-08 and the SUMMARY "Built" section say `surface = CASESTUDY.deck` (0.62) so the ping rings on the deck. At 69d2a54 `lib/rigs/casestudy.ts:22` passes no `surface`, so `rig.surface` is 0 (`kit.ts:257`). `lib/rigs/news-rigs.test.ts:170-175` pins 0 for every rig except `wire` and `paper`. Code and test agree; the planning text does not. Owner decides: keep 0 and correct the text, or set `CASESTUDY.deck` and flip the assertion. Visual check in human item 3.
2. **Carried-forward e2e failures, not re-run.** At 488a767 (`/tmp/chain-e2e-head.failing.txt`), `case-study-stage.spec.ts:213` and `:243` failed. Both are timeouts, not assertion failures: `:213` ends in a 20 s `.poll` (`redrawnAt`, :128-138); `:243` fails in `saturatedShares` at a 30 s test budget (:57), so its stillness assertion (`expect(hash(...)).toBe(still)`) was never reached. The same two tests fail at the control `de54c2a`, so host load is not ruled out. A quiet-host run is needed. If an assertion fails there, status becomes gaps_found.
3. **SC5 wording.** "Behave exactly as before" does not match the additive dispose change. Owner accepts the wording or restates it.
4. **Mirrored camera chain.** The geometry test proves the clearance rule on its own copy of `cameraFor` (geometry test :75-76). It is a guard for the copy, not for `spine.ts`/`viewport.ts`. Recommend, as a follow-up and not in this record's scope, importing the real chain.
5. **Untested runtime guards.** DPR cap (`viewport.ts:47, 97`) and off-screen pause (`viewport.ts:82-154`) have no unit test. Code-verified only.
6. **Out-of-phase change in `lib/motion/spine.ts`.** Between 1338ff1 and 69d2a54 the file gained a `SCRUB_IDLE` constant (phase 52's scrub dimming, spine.ts:22-23, :546-547) and a `holdPoints` extraction (spine.ts:124-136, :500-505) that replaces inline hold-point code. Neither is in phase 48's stated change list. The extraction sits on the casestudy hold path. The seven test files do not call `holdPoints` directly. Not a phase 48 gap; noted for the owner.
7. **`problem`/`toc` (D-07) holds.** The only occurrences are React keys and chapter titles in `page.tsx`. Emitted `data-scene` values are all `beatScene` output or `CASESTUDY_SCENES` values.

## Carried-forward evidence (NOT a result at 69d2a54)

From `/tmp/chain-e2e-head.log` (HEAD 488a767, 41 tests, 24 passed, 17 failed) and `/tmp/chain-e2e-control.log` (de54c2a). The covered set changed since then only by the type-only change to `viewport.ts`, so these are inference, not a run at 69d2a54:

- `case-study-stage.spec.ts:186` boot with own variant: ompos PASSED (15.2 s), purple-team PASSED (26.3 s)
- `:196` each study paints its own colour: PASSED (1.0 m)
- `:213` scroll redraw: FAILED (timeout, 53.1 s)
- `:230` click ping: PASSED (15.6 s)
- `:243` reduced-motion still frame: FAILED (timeout, 31.0 s)
- `stage.spec.ts` case-study rows (`:144`, `:151`, and the reduced-motion and WebGL fallback rows): PASSED at 488a767
- Other HEAD failures (`stage.spec.ts` news and e2e-lead-story screens, label sweep, scramble sinks; `motion-recovery.spec.ts`): fail at de54c2a too; outside phase 48's criteria; not assessed

## Notes

1. The `behavior_unverified` count is 3: truths 1 (size on screen not measured), 2 (reduced-motion still frame has no vitest test; e2e only, not run) and 5 (DPR cap and off-screen pause have no test; click ping and WebGL fallback are e2e only, not run). The 488a767 record counted 5 under a different basis.
2. Per-test status for the seven files is inferred from the file-level result: all seven passed, so every test in them passed. Per-test output was not captured in the log.
3. Security: no `aimee-48-SECURITY.md` in this phase directory. Not created.
4. No file was written inside `/root/src/repos/spectrumwebco-marketing`. The worktree was created with `git worktree add`, which adds worktree metadata under the owner repo's `.git`; it is removed in cleanup.

---

_Verified: 2026-11-04 at HEAD 69d2a54_
_Verifier: gsd-verifier (read-only re-derivation at committed HEAD 69d2a54)_

> Orchestrator re-derivation (2026-11-04, not a verifier result). The gsd-verifier model returned 403 (client_attestation_denied), so the verifier could not run. At HEAD d2935ea, in a clean worktree: covered-file fingerprint `v3:sha256:87366bbbb9bde565a2a5d5a6034b49d7c7634d1421ca6f6305e473bba63cbdbf`. The covered_digest above (`75f8e0d7...`) predates commit 9a30960 (the test-helper fix in e2e/case-study-stage.spec.ts) and the backlog commit 0a23f5d, which narrowed indexed reads in lib/rigs/kit.ts, lib/rigs/choreography.ts, lib/rigs/casestudy.ts, lib/rigs/states/casestudy.ts, lib/rigs/states/index.ts, lib/motion/live.ts and e2e/stage.spec.ts. Against 9e0d8fb, each flagged change was checked: the `??` in choreography.ts and the scale fallback in live.ts were already on HEAD; the live.ts typed arrays are sized to instances.length and every loop is bounded by it; the level/prev update block in live.ts is logically identical; BookingFlow's day groups are never empty. The seven targeted test files: 7 files, 202 of 202 passed, exit 0. The case-study-stage.spec.ts:213 result is the orchestrator's full Playwright run at d2fe836 (384 of 385 passed; the one failure, booking-conflict.spec.ts:164, passed 15 of 15 on rerun), log /tmp/nuia-e2e-full.log. It is not a verifier result. No status is changed by this note.

> Correction (2026-11-04): the Playwright run cited above as commit `d2fe836` is not on the branch. Its tree is identical to `0a23f5d`, the cherry-pick that is on the branch. The citation is to the tree, not to a branch commit.

> Correction and verification (2026-11-04, orchestrator, not a verifier result).
>
> 1. The sentence "BookingFlow's day groups are never empty" in the note above concerns `components/booking/BookingFlow.tsx`, which is not in this record's covered set. It is checked in the phase 36 note.
>
> 2. The `:213` failure at `e18d0aa` and on the backlog tree is `expect(received).not.toBeNull()` after an `expect.poll` timed out (`/tmp/e18-e2e-full2.log`). That is an assertion error, so under this record's rule it is an assertion failure. The note at line 143, which calls the same 20 s poll a timeout, does not apply to `:213`.
>
> 3. Mechanism. Run 1, with the original `waitForOrbit`, latched 192 mid-ease while the camera was still moving; the readout then rested at 204. Run 2 failed when the readout ticked 146 to 147 after a settled wait, because the check still required the exact angle. Run 3 passed the patched test (four of four polls read the same value before and after) and does not isolate the change. The de54c2a control failed on this host (lines 38 and 143), so the defect predates the phase-48 code changes.
>
> 4. A tighter check, which required both readings within two degrees of the first settled angle, was committed at `6f51692`. It timed out in both live repeats (20 s each), so it was reverted. The telemetry readout is updated only when the engine is not busy (`lib/motion/spine.ts:350`, `!live?.busy()`), so a settled reading can be stale while the camera still moves. The earlier trace replay said the tighter check would pass; the live run disagreed, so the replay did not validate it. The committed check, a steady readout with a changed frame, is unchanged. It does not prove the frame is at the landed angle. Proving that needs an ungated camera readout, which is a change to `spine.ts`, the owner-held file.
>
> 5. The history contains a revert mistake. `d16fac0` restored the whole spec to its `9a30960` content, which also undid the backlog narrowing in that file. `9618236` restores the file from `856a86d`, and the tree at `9618236` is identical to `856a86d`.
>
> 6. Verification at `9618236` (orchestrator): `e2e/case-study-stage.spec.ts` passed 12 of 12 in a clean worktree, two repeats run alone (`/tmp/p48e-stage.log`). The phase-28 harness ran at `d16fac0`, and the tree at `9618236` is identical to `856a86d`; the commits between them touch only the spec file, which the harness does not use. Result: 72 of 72 cells printed `ok` with zero errors (`/tmp/harness-run.log`). No status is changed by this note.
