---
phase: aimee-52-mobile-legibility-and-fit
verified: 2026-11-12T08:21:07Z
status: human_needed
score: "0 of 4 roadmap success criteria verified by evidence at HEAD b8ab49f; all 4 present in code and unverified at HEAD for the audited runtime behaviour. MOB-01 and MOB-04 open. MOB-02 and MOB-03 are ticked in REQUIREMENTS.md but their measured evidence predates later changes to covered paths (see Scope)."
covered_files:
  - .planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-01-PLAN.md
  - .planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-01-SUMMARY.md
  - app/contact/page.tsx
  - app/cyber.css
  - app/globals.css
  - app/members.css
  - app/news/news.css
  - components/seo/seo.css
  - e2e/mobile-fit.spec.ts
  - lib/contrast-tokens.test.ts
  - lib/motion/nav.ts
  - lib/motion/spine.ts
covered_digest: "v3:sha256:20466134f075511e3d5174157014e5d88ffcda9c3aeba4d2553ac22ddd81b69e"
behavior_unverified: 4
overrides_applied: 0
re_verification:
  previous_status: human_needed (record at committed HEAD 69d2a54, verified 2026-11-04T21:28:20Z)
  gaps_closed: "None. No measured result from the 69d2a54 record is carried to HEAD a0104f6 without the re-derivation in Scope."
  gaps_remaining: "Owner decisions P5, 2, 3, 4 and P6 (open, not recorded here). Browser evidence at HEAD: 200% reduced motion; normal motion at 1536 and 1920 px; desktop contrast under the changed chapter surfaces; touch targets at 768 px and below; figure-caption cell; the full audit harness on the final build. No phase SECURITY.md."
  regressions: "None found in covered paths by code reading. Covered paths changed between a0104f6 and b8ab49f: app/globals.css (case-study stage mask and clip-path, chapter scroll-margin, max-height:500px band) and lib/motion/spine.ts (cached copy boxes and label placement sweep). Neither change has a measurement at HEAD."
security_gate: "No SECURITY.md exists for this phase. Gap recorded; not created by this verification."
human_verification:
  - "P5: whether normal (animated) motion counts as 'at rest' for MOB-01, MOB-02 and MOB-04. Why human: requirement interpretation. Owner decision open."
  - "Decision 2: whether the decorative div.final__floor > span counts as a defect for MOB-04. Why human: acceptance-measure decision. Owner decision open."
  - "Decision 3: whether the audit harness must live in the repository (D-08). Why human: scope decision. Owner decision open."
  - "Decision 4: sufficiency of 1920 px and 200% evidence for MOB-01 and MOB-02. Why human: evidence-sufficiency decision. Owner decision open."
  - "P6: whether inline text-link targets in running text fall under the MOB-03 44px requirement. Why human: requirement interpretation. Owner decision open."
  - "Browser run (a), authorised: reduced motion at 200% text size at 320 and 390 px at HEAD, with card-text contrast, card-escape and visible-clip metrics after settle. Why human: browser run needs owner authorisation."
  - "Browser run (b), authorised: normal motion at 1536 and 1920 px at HEAD. The 69d2a54 record shows 250 contrast failures at 1920 px normal motion, stale against HEAD. Why human: browser run needs owner authorisation."
  - "Browser run (c), authorised: desktop contrast at 900 px and wider at HEAD. The chapter card surfaces changed after the measured build (Scope item 2). Why human: browser run needs owner authorisation."
  - "Browser run (d), authorised: touch-target sizes at 768 px and below at HEAD, including the figure caption link (`.news-figure__caption a`, app/globals.css:2738-2742), which has no repository guard. Why human: browser run needs owner authorisation."
  - "Browser run (e), authorised: the full audit harness on the final build, with its output saved. The harness is not in the repository (`/tmp/swc-audit`). Why human: depends on decision 3 and browser authorisation."
  - "Visual review on a phone and a desktop at HEAD of the changed layouts: the hero stack and scroll cue (app/globals.css:834-886), the 899px-and-below reading window mask (app/globals.css:2553-2570), and the step and breather spacing (app/globals.css:2129-2146). Why human: real-device and visual judgement; these rules changed after the measured build."
---

> Verifier note (2026-11-12). Re-run at HEAD `b8ab49f`. The `a0104f6` findings below are historical and no longer describe HEAD for two covered files: `app/globals.css` and `lib/motion/spine.ts` changed after `a0104f6` (`git diff a0104f6 HEAD`: +25/-1 and +128/-27). Both are unmeasured. `npx vitest run lib/contrast-tokens.test.ts` at HEAD: 18 passed. The e2e spec and audit harness were not run. Fingerprint `v3:sha256:2046…` is from `gsd_run query verification.fingerprint` over the covered set. Status unchanged: `human_needed`, 0 of 4 criteria verified at HEAD, no gap found by code reading.

> Orchestrator note (2026-11-10). Verified at HEAD a0104f6, the merge of `origin/feat/mob-closeout-2` with upstream 2de9701. The owner's decisions are still open and are not recorded here. MOB-01 and MOB-04 stay open. This record does not change REQUIREMENTS.md, ROADMAP.md, STATE.md or any product file.

# Phase 52: Mobile Legibility and Fit Verification Report

**Phase goal:** Card text is readable on white, bubbles stay inside their cards, and every page fits every screen size.
**Verified:** 2026-11-10T18:55:55Z
**Status:** human_needed
**Score:** 0 of 4 roadmap success criteria verified by evidence at HEAD. Each criterion is present in code. None is confirmed at HEAD for its runtime behaviour, and the owner decisions remain open.
**Re-verification:** Yes. The previous record was at committed HEAD 69d2a54 (2026-11-04).

## Scope

- **Verified commit:** `a0104f69023c494b88b23cdc3d4349f1faa12509` (branch `feat/mob-closeout-2`), a merge of origin's `feat/mob-closeout-2` with upstream `2de9701` (voice outbound, EH-2). The working tree was clean when checked.
- **Covered paths at HEAD equal those at `1d4517d`.** `git diff 1d4517d a0104f6 -- <covered paths>` is empty. The merge only brought in `app/api/voice/outbound/*`, `MEETINGS-SETUP.md` and `.planning/STATE.md`, none of which is covered by this phase.
- **Measurements in the 69d2a54 record do not transfer to HEAD.** Between 69d2a54 and a0104f6, four covered files changed. The changes relevant to the audited surfaces are:
  1. `.scrub` opacity and `SCRUB_IDLE` moved from 0.72 to **0.9** (`app/globals.css:764`, `lib/motion/spine.ts:23`). Opacity-floor contrast failures at 0.72 in the 69d2a54 runs are therefore not a HEAD result. The key link still holds at HEAD: both values are 0.9.
  2. The desktop (`min-width: 900px`) chapter card now has a light surface with `--ink` text, and the dark chapter surface applies in every motion mode, not only reduced motion (`app/globals.css` around lines 1215-1230). Card contrast at 900 px and wider changed, and no HEAD measurement exists.
  3. A new `.home .chapter--hero` and `.home .scroll-cue` layout, a 899px-and-below reading-window mask on the four engine pages (`app/globals.css:2553-2570`), larger prose gaps and fixed-height breathers on listing pages were added. Their effect on overflow and on touch targets is not measured at HEAD.
  4. `lib/contrast-tokens.test.ts` changed (the 69d2a54 record lists a removed violet-500 assertion, and the test is now the AA invariant over every text token).
- **Requirement ticks.** `.planning/REQUIREMENTS.md:146-147` ticks MOB-02 and MOB-03. Their measured support is the 69d2a54-era result and predates items 1-3 above, so the ticks are not verified at HEAD by this record. REQUIREMENTS.md was not edited.

## Method and evidence rules

- Code read at HEAD by path and line. The file list for the digest is the phase's covered set (below).
- **Whole-tree evidence at HEAD (supplied by the orchestrator for this verification; not re-run here):** offline preflight `env -u CONVEX_DEPLOY_KEY node scripts/preflight.mjs` passed: lint, Convex typecheck, 4469 of 4469 Vitest tests, keyless Next build (298 pages; two pre-existing `lib/blog.ts:149` tracing warnings).
- **Earlier full Playwright run:** 397 of 397 passed before the merge, including `e2e/booking-conflict.spec.ts:164` and `e2e/case-study-stage.spec.ts:213`. The record does not name the commit it ran on. Because the covered paths at `1d4517d` equal those at HEAD, the mobile-fit results (77 tests) are taken as evidence for those paths [INFERENCE]. The record does not list per-file counts for this spec.
- **Not run in this verification, by instruction:** builds, tests, the audit harness, and any browser run. No live provider was called. No product code was changed.
- **Live provider, real-device, owner-decision and dashboard gates remain human and are not marked passed.**
- **Digest:** `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/phases/aimee-52-mobile-legibility-and-fit <covered files>` at HEAD produced `v3:sha256:e3796102d8050eecb8a08712f66c46677cd40fc5a890ba1f92b0eccccfd43d78`. The 69d2a54 digest (`v3:sha256:ea43b7…`) no longer matches because the covered impl files changed.

## Requirement and success-criteria status at HEAD

| # | Success criterion (ROADMAP) | Evidence at HEAD | Status |
|---|---|---|---|
| SC1 / MOB-01 | Every audited card text meets WCAG AA at 320 to 1920 px | Token pairs: `lib/contrast-tokens.test.ts` passes in the preflight. `--muted: #675c88` (`app/globals.css:18`), `--violet-600` (`:11`) and the card-ink overrides are in place. Runtime measurement at HEAD: none. The only at-rest measurements (69d2a54) are at 320-768 and 1024 px, and 1920 px normal motion is stale with 250 failures. | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED |
| SC2 / MOB-02 | No chip, tag, badge or bubble extends outside its card, and no sideways scroll, from 320 to 1920 px and at 200% text size | Guard: `e2e/mobile-fit.spec.ts` (5 phones 320-414 and 768 px on 15 pages, `:27-33`, `:9-25`; 1024 px header, `:173-203`; card and chip escape checks, `:82-84`, `:123-150`). Passed in the pre-merge full run. Overflow CSS: `overflow-wrap: anywhere` and `minmax(0, …)` tracks, e.g. `app/globals.css:199, 1161, 2505`. Not covered at HEAD: 200% text size, 900 to 1920 px, and the new 899px reading window. | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED (320-768 px partly evidenced) |
| SC3 / MOB-03 | Interactive targets at least 44px at 768 px and below | CSS: 44px rules for footer, list, back, text links and the contact label (`app/globals.css:2698-2720`), and the figure caption link (`:2738-2742`). The spec has **no** target-size assertion (grep finds none). The 69d2a54 audit reported 44 standalone failures at 768 px and below, under the previous build. Inline text-link targets are owner item P6. | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED |
| SC4 / MOB-04 | Audit harness reports zero defects on the final build; a Playwright spec guards overflow; tsc, lint, vitest and keyless build pass | Gates: preflight at HEAD passed lint, Convex typecheck, vitest (4469/4469) and the keyless build. The overflow spec is present and passed in the pre-merge run. Harness: `/tmp/swc-audit`, not in the repository, not run at HEAD. Owner decisions 2 and 3 are open. | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED (harness not run at HEAD) |

**Score:** 0 of 4 criteria verified at HEAD. 4 present and unverified.

## Artifact and key-link checks at HEAD

| Artifact / link | Check | Result |
|---|---|---|
| `app/globals.css` tokens, card and dark-chapter overrides, overflow pattern, 1099px header breakpoint | Present (`:18`, `:2399`, `:2457`, `:2553`) | ✓ present, wired to pages |
| `lib/motion/spine.ts`: `SCRUB_IDLE` equal to `.scrub` opacity | `SCRUB_IDLE = 0.9` (`:23`) and `.scrub { opacity: 0.9 }` (`app/globals.css:764`) | ✓ WIRED (key link holds at HEAD) |
| `lib/motion/nav.ts`: close from the toggle's computed display | `getComputedStyle(toggle).display === "none"` (`:38`) | ✓ present |
| `lib/contrast-tokens.test.ts` reads `:root` of `app/globals.css` | Test reads `globals.css` and `cyber.css` (`:7-14`) | ✓ wired |
| `e2e/mobile-fit.spec.ts` under `test:e2e` | 77 tests (75 phone tests plus 2 header tests) | ✓ present; passed in the pre-merge run |

No stub, placeholder or debt marker (TBD, FIXME, XXX, TODO, HACK, PLACEHOLDER) was found in the covered impl files at HEAD. No artifact is missing or orphaned. No truth has been shown FAILED at HEAD.

## Findings carried from the phase review

- **F-01** (`aimee-52-REVIEW.md`, case-study idle loops not cancelled on unmount): not in a phase 52 file. Fixed in phase 48 (`lib/rigs/kit.ts:241-243, 272-273`). Verified clean for this phase.
- The 69d2a54 record's Finding 3 (a removed `violet-500 as non-text` assertion) still applies. The AA invariant over every text token now covers this, and violet-500 is used only as a fill, border, outline or gradient stop (`app/globals.css:2003` is the footer icon fill).

## Human verification required (all open)

1. **P5, motion at rest:** whether normal (animated) motion counts as at rest for MOB-01, MOB-02 and MOB-04. Owner decision, open.
2. **Decision 2:** whether the decorative `div.final__floor > span` counts as a defect for MOB-04. Owner decision, open.
3. **Decision 3:** whether the audit harness must live in the repository (D-08). Owner decision, open.
4. **Decision 4:** sufficiency of 1920 px and 200% evidence for MOB-01 and MOB-02. Owner decision, open.
5. **P6:** whether inline text-link targets fall under the MOB-03 44px requirement. Owner decision, open.
6. **Browser run (a), authorised:** reduced motion at 200% at 320 and 390 px at HEAD, with contrast, card-escape and visible-clip metrics after `settle()`.
7. **Browser run (b), authorised:** normal motion at 1536 and 1920 px at HEAD. The 69d2a54 result (250 failures at 1920 px) is stale.
8. **Browser run (c), authorised:** desktop contrast at 900 px and wider at HEAD, given the changed chapter surfaces.
9. **Browser run (d), authorised:** touch-target sizes at 768 px and below at HEAD, including `.news-figure__caption a`, which has no repository guard.
10. **Browser run (e), authorised:** the full audit harness on the final build, output saved. Depends on decision 3.
11. **Visual review, phone and desktop:** the hero stack and scroll cue (`app/globals.css:834-886`), the 899px-and-below reading-window mask (`:2553-2570`), and the step and breather spacing (`:2129-2146`). These changed after the measured build.

## Gaps Summary

- **Blockers:** none. No must-have is shown FAILED at HEAD, and no artifact is missing or stubbed.
- **Why not `passed`:** every criterion depends on runtime evidence that does not exist at HEAD, and five owner decisions and the browser runs are open.
- **Why not `gaps_found`:** no defect is evidenced at HEAD. The 69d2a54 failures are stale against HEAD and are not used as HEAD defects.
- **Security:** no phase `SECURITY.md`. Gap recorded; not created here.

## Files written

- `.planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-VERIFICATION.md` (this file). Nothing else in the repository was written, staged, committed or stashed. REQUIREMENTS.md, ROADMAP.md, STATE.md and product code were not edited.

---

_Verified: 2026-11-10T18:55:55Z_
_Verifier: gsd-verifier (committed HEAD a0104f6, clean worktree)_

## Historical evidence from the incoming branch

The following excerpts preserve the incoming branch’s conflicting report text as historical evidence. Dates, commits, digests, findings and any approvals in these excerpts apply only to their original context; they do not verify the merged tree or close any outstanding human or security gate.

### Incoming report excerpt (original conflict at line 3)

````````text
verified: 2026-11-04T21:28:20Z
status: human_needed
score: "0 of 4 MOB requirements closed. MOB-02 and MOB-03 are satisfied on measured evidence, each with an open owner item. MOB-01 and MOB-04 are open."
````````

### Incoming report excerpt (original conflict at line 25)

````````text
covered_digest: "v3:sha256:ea43b7aa65bdd5cbf6a36cf2e4f0c5faac26f999bb9a7e4a81c9163707a04ca8"
behavior_unverified: 3
overrides_applied: 0
re_verification:
  previous_status: human_needed (prior record refreshed at a147187 with uncommitted closeout edits)
  gaps_closed: "No new closure. The closeout edits are committed at HEAD in a different form for the figure-caption rule (see Build identity)."
  gaps_remaining: "Owner decisions P5, 2, 3, 4 and P6. No 200% reduced-motion run. 1536 and 1920 px normal-motion cells are stale. The figure-caption cell is unmeasured at HEAD. tsc, lint, full vitest, the e2e spec and the keyless build are not run at HEAD. No phase SECURITY.md."
  regressions: "None in product CSS or components between the measured build and HEAD. One guard assertion was removed at HEAD (violet-500 as non-text); see Findings 3."
  note: "Verified at committed HEAD 69d2a54, not at a147187. Verdicts are re-derived from HEAD code and from the result files named below."
security_gate: "No SECURITY.md exists for this phase. Gap recorded; not created by this verification."
human_verification:
  - "P5: whether normal (animated) motion counts as 'at rest' for MOB-01, MOB-02 and MOB-04. Why human: requirement interpretation."
  - "Decision 2: whether the decorative div.final__floor > span counts as a defect for MOB-04. Why human: acceptance-measure decision."
  - "Decision 3: whether the audit harness must live in the repository (D-08). Why human: scope decision."
  - "Decision 4: sufficiency of 1920 px and 200% evidence for MOB-01 and MOB-02. Why human: evidence-sufficiency decision."
  - "P6: whether inline text-link targets fall under the MOB-03 44px requirement. Why human: requirement interpretation."
  - "Runs needed before MOB-01 and MOB-04 can close (authorised browser runs): reduced-motion 200% at 320 and 390 px; normal-motion 1536 and 1920 px on the final build; the figure-caption cell at HEAD. Why human: browser run needs owner authorisation."
---

> Orchestrator note (2026-11-04). The full Playwright run at e18d0aa passed `e2e/mobile-fit.spec.ts` (77 tests) on committed HEAD, without the owner's uncommitted `app/globals.css` edits. MOB-04 stays open until the owner records decisions P5, 2 and 3 and confirms decision 4 (1920 and 200 percent).
````````

### Incoming report excerpt (original conflict at line 76)

````````text
**Verified:** 2026-11-04T21:28:20Z
**Status:** human_needed
**Score:** 0 of 4 MOB requirements closed. MOB-02 and MOB-03 are satisfied on measured evidence, each with an open owner item. MOB-01 and MOB-04 are open.

## Scope of this record

- This record covers committed HEAD **69d2a54** (branch `feat/mob-closeout-2`), checked out as a detached worktree at `/tmp/swc-verify-52`.
- The owner's uncommitted working-tree edits (`app/globals.css`, `app/news/news.css`, `lib/motion/reveal.ts`, `lib/motion/spine.ts`) are excluded. Nothing was read from the owner's working tree.
- The phase's `covered_files` list was incomplete. `app/news/news.css`, `lib/motion/nav.ts` and `lib/motion/spine.ts` are in the PLAN's `files_modified` and are added here.

## Build identity: what the measurements apply to

The prior record's HEAD `a147187` is not an ancestor of 69d2a54. Its measured build is commit **e139f33**, which is `a147187` plus exactly the closeout edits the prior record describes. I checked this with `git diff a147187 e139f33` on the covered paths: the only changes are the reduced-motion dark chapter surface (`app/globals.css:1205-1211`), the figure-caption `padding-block: 6px` rule, and the hero breadcrumb `max-width: 100%` (`components/seo/seo.css:45`). e139f33 is not in 69d2a54's history.

Relative to that measured build, HEAD differs in two places only (`git diff e139f33 69d2a54` on the covered paths):

1. **`.news-figure__caption a`** (`app/globals.css:2668-2672`). The measured build used `padding-block: 6px`. HEAD uses `display: inline-flex; align-items: center; min-height: 44px`. **The HEAD form was never measured.** Its figure-caption result is unverified.
2. **`lib/contrast-tokens.test.ts`**. HEAD no longer has the test "--violet-500 stays a fill token, not a text token". Commit 164695c removed it, with the message "remove the test that pinned violet-500 as a failing text colour; the AA invariant over every text token stays".

Every other measured result below therefore carries over to HEAD on the audited pages. The exception is the figure-caption cell.

Branch note: `69d2a54` is on `feat/mob-closeout-2`. `e139f33` is on `feat/autonomous-quality-closeout` in the owner's repository.

## Method and evidence rules

- Phase documents read at HEAD: CONTEXT, PLAN, SUMMARY, REVIEW, and the prior VERIFICATION (used only for the criteria list and the list of run sets).
- Code checked at HEAD by reading the cited lines. Line numbers below are HEAD's.
- **Test run at HEAD:** `npx vitest run lib/contrast-tokens.test.ts` gave 1 file, 18 tests passed, exit 0.
- **Result files re-read:** the four run sets under `/tmp/swc-audit/results-*-a147187/results.json` were parsed with a read-only script. Counts were computed per run and per cell. They were not taken from the prior summary. These files come from the e139f33-equivalent build, not from HEAD.
- **Digest:** `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/phases/aimee-52-mobile-legibility-and-fit` with the nine covered source files as arguments, run at HEAD. Output copied verbatim.
- **Not run, by method:** tsc, lint, full vitest, Playwright (including `e2e/mobile-fit.spec.ts`), the keyless build, and the audit harness. No live provider was called, and no code was changed.

## Code verification at HEAD

| Item | HEAD location | Result |
|---|---|---|
| `--muted: #675c88` | `app/globals.css:18` | Present |
| Text-token AA guard | `lib/contrast-tokens.test.ts:36-55`; 18 tests pass | Present, pass |
| `overflow-x: clip` on html and body | `app/globals.css:41`, `:52` | Present |
| Reduced-motion dark chapter surface (900px and up) | `app/globals.css:1205-1211` | Present |
| Mobile card-text binding, `.chapter__inner` ink on white 0.92 | `app/globals.css:2494-2502` | Present, inside `@media (max-width: 899px)` (opens `:2419`, closes `:2697`) |
| Dark chapter cards take moon | `app/globals.css:2504-2508` | Present |
| Dark-chapter badge overrides | `app/globals.css:1167-1168` | Present |
| Dark-chapter founder role | `app/members.css:995-1009` | Present |
| `.scrub` idle opacity 0.72 | `app/globals.css:759-765` (`opacity: 0.72` at `:763`) | Present |
| `SCRUB_IDLE = 0.72` | `lib/motion/spine.ts:23`, used at `:546-547` | Present and matches |
| Primary button top stop `#7a45ee` | `app/cyber.css:252-256` | Present. White label on it is 5.37:1 (computed); the old violet-500 gave 4.23:1 |
| Cyber scrub opacity 0.72 | `app/cyber.css:563` | Present |
| Locked nav link violet-700 | `app/members.css:95-98` | Present |
| Stage label 11px, wraps on mobile | `app/globals.css:2458-2466` | Present |
| Hamburger breakpoint 1099px | `app/globals.css:2361` | Present |
| Nav compression at 1279px and 1119px | `app/globals.css:2345`, `:2355` | Present |
| Nav script follows computed toggle display | `lib/motion/nav.ts:12-15` (`:14`, `:38`) | Present; no hard-coded 900 |
| HUD `max-width: calc(100vw - 24px)` | `app/globals.css:1017` | Present |
| Dead `.case-study-breadcrumb` removed | grep over `app`, `components`, `lib` | No references |
| Breadcrumb width rule (900px and up) | `components/seo/seo.css:35-47`, `max-width: 100%` at `:45` | Present |
| News grids `minmax(0, 1fr)` | `app/news/news.css:93`, `:149`, `:345`, `:353` | Present |
| Members grids `minmax(0, 1fr)` and `min-width: 0` | `app/members.css` (11 and 3 occurrences) | Present |
| Cyber overflow pattern | `app/cyber.css` has no `minmax(0`, no `min-width: 0`, no `overflow-wrap` | See Finding 2 |
| Touch targets 44px, footer, list and back links | `app/globals.css:2627-2641` (`.site-footer__item`, `.site-footer__list a`), `:2644-2654` (back and text links, `case-study-entry__pdf`) | Present, inside the 899px block |
| Inline body links 14px block padding | `app/globals.css:2657-2660`, `:2663-2665` | Present |
| Figure caption link, HEAD form | `app/globals.css:2668-2672` | Present. **Unmeasured** (Build identity, item 1) |
| Contact preference label 44px; radio 22px | `app/globals.css:2683-2693`; markup `app/contact/page.tsx:64-67` | Present |
| Focus ring | `app/globals.css:85-89` | Present, unchanged |
| Final floor clip | `app/cyber.css:736-747` (`.final` overflow hidden, `.final__floor` `left/right -30%`, overflow hidden, pointer-events none) | Present |
| Playwright guard, pages, phones, header | `e2e/mobile-fit.spec.ts:9-25` (15 pages), `:27-33` (5 phones), `:82-83` (CHIPS), `:84` (CARDS), `:157` (test), `:173-203` (1024 header) | Present. **Not run at HEAD** |
| Requirements ticks at HEAD | `.planning/REQUIREMENTS.md:137-140` | MOB-01 and MOB-04 unticked; MOB-02 and MOB-03 ticked. Table `:425-428` shows MOB-01 and MOB-04 open |

Violet-500 as a text colour, checked by grep over the covered CSS: every use is a fill, border, outline, scrollbar, gradient stop, or the footer SVG icon (`app/globals.css:2003`). None is text. The guard that asserted this was removed (Finding 3).

## Re-derived measurements (read from result files, not browser-run)

Cells are per 23-run set unless marked. "Opaque" means computed opacity 1. "Below 1" means the element sits under a fade or tween.

| Cell | Run set | Runs | Contrast fails (opaque / below 1) | Card escapes | Visible-clip escapes | Sideways scroll |
|---|---|---|---|---|---|---|
| 320 to 768 px, reduced | final2 | 115 | 0 of 22,765 tested | 0 | 0 | 0 |
| 320 to 768 px, normal | final2 | 115 | 36 (0 / 36), opacity 0.061 to 0.853 | 0 | 0 | 0 |
| 200% at 320 and 390 px, normal | final2 | 46 | 10 (0 / 10), opacity 0.121 to 0.833 | 0 | 0 | 0 |
| 200%, reduced | not run | 0 | n/a | n/a | n/a | n/a |
| 1024 px, reduced | final4 | 23 | 0 | 0 | 0 | 0 |
| 1024 px, normal | final4 | 23 | 239 (195 / 44) | 0 | 0 | 0 |
| 1280 px, reduced | final4 | 23 | 0 | 0 | 0 | 0 |
| 1280 px, normal | final3 | 23 | 214 (177 / 37) | 1 (`/guides`, h1.hero__title, 3.9 px) | 0 | 0 |
| 1536 px, reduced | final4 | 23 | 0 | 0 | 0 | 0 |
| 1536 px, normal | final2 (stale) | 23 | 243 (204 / 39) | 0 | 0 | 0 |
| 1920 px, reduced | final4 | 23 | 0 of 7,883 tested | 0 | 0 | 0 |
| 1920 px, normal | final2 (stale) | 23 | 250 (215 / 35) | 0 | 0 | 0 |

Totals, re-derived:
- **At rest (reduced motion), 320 to 1920 px:** 207 runs, 0 contrast failures, 0 card escapes, 0 visible-clip escapes.
- **Sideways scroll:** `scrollWidth > innerWidth` in 0 of 667 runs (final2, final3 and final4), including the 46 at 200%.
- **Visible-clip escapes:** 0 in 966 runs (final1 299, final2 460, final3 92, final4 115).
- **Raw (unclipped) escapes:** only on `/`, the decorative floor. Runs with a raw escape: 13, 20, 4 and 5 across the four sets.
- **Card escapes in the current cells:** one, `/guides` at 1280 px normal, 3.9 px. Its element is the hero `h1`, not a chip. Under P5.
- **Standalone targets under 44 px, mobile (final2):** 24 hits, all `label.contact-pref__option > input` at 22 x 22 px. This is 10 normal, 10 reduced and 4 at 200%.
- **Inline targets under 44 px, mobile (final2):** 1,729 hits (720 normal, 720 reduced, 289 at 200%). The harness does not save their selectors, so they are unclassified (P6).

Normal-motion desktop failures are opaque chapter text. Example from final4 at 1024 px on `/`: `div.chapter__inner > p.eyebrow`, #c3aefc on #ffffff, 1.95:1. Desktop R1 was left unchanged by decision D-06, so these are open under P5.

## Goal achievement

| # | Truth | Status | Evidence |
|---|---|---|---|
| 1 | Text tokens meet AA on white and lilac surfaces | VERIFIED (token level) | `app/globals.css:18`; `lib/contrast-tokens.test.ts` 18 of 18 pass. Rendered result: MOB-01 |
| 2 | Card text is bound to its card on mobile | VERIFIED in code; measured at rest; no in-repo behavioural test | `app/globals.css:2494-2508`. Reduced-motion 320 to 768 px: 0 failures in 22,765 tested |
| 3 | No chip, tag, badge or bubble leaves its card | VERIFIED at rest, 320 to 1920 px. Normal-motion 1280 px `/guides` open under P5 | Reduced: 0 card escapes in 207 runs. `e2e/mobile-fit.spec.ts:82-84, :157` covers 320 to 768 px; not run at HEAD |
| 4 | No page scrolls sideways | VERIFIED (measured) | `app/globals.css:41, :52`; 0 of 667 runs with `scrollWidth > innerWidth` |
| 5 | Interactive targets are at least 44px at 768px and below | VERIFIED for standalone targets under q2; inline targets open under P6; figure caption unmeasured at HEAD | `app/globals.css:2627-2686`, all inside the 899px block. Standalone measurement: Build identity, Re-derived measurements |
| 6 | The audit harness reports zero contrast, overflow and card-escape defects on the final build | NOT MET as worded | Normal-motion desktop contrast (P5); decorative floor (decision 2); 200% reduced not run; 1536 and 1920 normal stale |
| 7 | A Playwright fit guard is in the repository and passes | PRESENT; NOT RUN at HEAD | `e2e/mobile-fit.spec.ts`: 15 pages x 5 phones = 75, plus 2 header tests = 77 |
| 8 | tsc, lint, vitest and the keyless build pass | NOT VERIFIED at HEAD | Only `lib/contrast-tokens.test.ts` run (18 pass). The other gates were not run. The prior preflight log is for a147187 and is not evidence for HEAD |

**Behaviour-unverified count (3):** truths 2, 5 and 6 have behavioural evidence only from the external harness, which is not in the repository. Truths 3, 4 and 7 have a repository test or an in-repo check, but it was not run at HEAD.

## MOB decisions

| Req | Verdict | Basis |
|---|---|---|
| MOB-01 | **OPEN**, human_needed | At rest (reduced motion, 320 to 1920 px): 0 failures in 207 runs, and the code binds card text at `app/globals.css:2494-2508`. Open: normal-motion desktop failures (P5); 200% at rest not run; 1536 and 1920 normal cells stale |
| MOB-02 | **SATISFIED ON MEASUREMENT, human_needed** | 0 sideways scroll in 667 runs; 0 visible-clip escapes in 966 runs; 0 card escapes at rest, and 0 at 200% normal at 320 and 390 px. Open: the 1280 `/guides` card escape under P5; decision 4 for 1920 px and 200% |
| MOB-03 | **SATISFIED ON MEASUREMENT for standalone targets, human_needed** | Contact label `min-height: 44px` (`app/globals.css:2684-2686`), inside the 899px block. Open: inline targets (P6); figure caption unmeasured at HEAD; q2 is cited only in the prior record (Finding 4) |
| MOB-04 | **OPEN** | Guards present (vitest passes at HEAD; spec present, not run). Open: P5, decisions 2 and 3, 200% reduced run, stale cells, and the tsc, lint, full vitest, e2e and build gates, none run at HEAD |

## Findings for the owner and the orchestrator

No code criterion fails on the evidence I could read at HEAD, so the status is `human_needed`, not `gaps_found`. If P5 is answered "normal motion counts as at rest", Truth 6 fails on measured desktop contrast (195 to 215 opaque failures per desktop set) and on the 1280 `/guides` escape, and the status becomes `gaps_found`. Closing that gap would reopen desktop R1, which D-06 excluded.

1. **Figure-caption rule at HEAD is unmeasured.** The HEAD rule differs from the measured rule (Build identity, item 1). Fix: run the harness at HEAD for `/news` and the news pages at 320 to 768 px, and confirm the caption link is at least 44px and does not change its wrap. Alternatively, restore the measured rule. Owner or orchestrator choice.
2. **D-03 says cyber pages got the same overflow fixes.** At HEAD, `app/cyber.css` changed only in the button top stop and the scrub opacity (commit 914669a). It has no `minmax(0`, `min-width: 0` or `overflow-wrap` declarations. Cyber-page fit rests on measurement only, and the measurements are clean. Fix: correct D-03 in CONTEXT, PLAN and SUMMARY, or add the fixes if they are needed.
3. **Violet-500 non-text guard removed at HEAD** (164695c, deliberate). D-02's rule holds by grep, but no test enforces it now. Fix (optional): restore a guard that checks the text-colour usages, or accept.
4. **q2 is not in any committed document at HEAD.** The prior record cites "q2 (recorded)" as an owner decision. Nothing at HEAD carries it. Fix: owner records q2 in a committed document, or confirms it in writing.
5. **REQUIREMENTS.md ticks MOB-02 and MOB-03 as complete.** The record's evidence leaves both with open owner items (P5, decision 4, P6). Fix: owner or orchestrator reconciles the ticks. This verifier did not edit the file.
6. **ROADMAP.md:105 reads "(completed 2026-10-26)" next to an unticked box.** Line 382 says human-needed. Fix: owner or orchestrator makes these agree. This verifier did not edit the file.
7. **No phase SECURITY.md.** Gap carried. The PLAN threat T-52-01 is mitigated by the spec and the audit, and no reviewer finding contradicts it. The file was not created here.

## Not verified at HEAD (required before MOB-01 and MOB-04 can close)

- `npx tsc --noEmit`, `npm run lint`, full `npx vitest run`, `npm run test:e2e -- e2e/mobile-fit.spec.ts`, keyless `npm run build`. Not run here by method.
- The audit harness at HEAD, for: reduced-motion 200% at 320 and 390 px; normal-motion 1536 and 1920 px; the figure-caption cell. Browser run, owner authorisation required.
- The radio-label measurement (123 to 135 by 46 CSS px at 320, 390 and 768 px) is owner-supplied. The script was not re-run.
- Playwright and the e2e log cited in the prior record (77 `mobile-fit` entries passed, and one unrelated `auth-phone` flake classified by a rerun) are for a147187. Not evidence for HEAD.

## Human verification

### 1. Normal (animated) motion: does it count as "at rest"? (P5; MOB-01, MOB-02, MOB-04)

**Test:** Decide whether "at rest" in MOB-01, MOB-02 and MOB-04 means reduced motion only.
**Expected:** A recorded owner decision. If normal motion counts, Truth 6 fails and the status becomes `gaps_found`. If not, MOB-01 and MOB-02 close on the reduced-motion runs, and the 200% and stale-cell items stay open.
**Why human:** requirement interpretation.

### 2. Decorative floor (decision 2; MOB-04)

**Test:** Confirm that the visible-clip metric, not the raw rect metric, is the acceptance measure. Raw escapes occur only on `/` (`div.final__floor > span`); visible-clip escapes are 0 in every run.
**Expected:** Owner records the decision, or accepts the floor under D-06.
**Why human:** acceptance-measure decision.

### 3. Harness location (decision 3; MOB-04)

**Test:** Owner states whether D-08 stands (harness stays outside the repository).
**Expected:** If yes, MOB-04 closes on the external run's output at HEAD. If no, the harness is committed under `scripts/` and re-run.
**Why human:** scope decision.

### 4. 1920 px and 200%: sufficiency (decision 4; MOB-01, MOB-02)

**Test:** Owner confirms the evidence scope. Current scope: 1920 px reduced (0 failures in 23 runs); 1920 px normal (stale, 250 failures); 200% normal at 320 and 390 px only (10 failures, all below opacity 1; 0 card escapes; 0 sideways scroll). No 200% reduced run.
**Expected:** Owner confirms that this scope is sufficient, or requires the runs in item 6.
**Why human:** evidence-sufficiency decision.

### 5. Inline text-link targets (P6; MOB-03)

**Test:** Decide whether inline targets in running text fall under the MOB-03 44px requirement. WCAG 2.5.8 and 2.5.5 exempt inline targets. If they do not, the harness must save selectors so that each of the 1,729 hits can be listed and fixed.
**Expected:** Owner records the decision.
**Why human:** requirement-interpretation decision.

### 6. Runs needed to close MOB-01 and MOB-04 (authorised browser runs)

**Test (a):** Reduced-motion 200% at 320 and 390 px on HEAD, with card-text contrast, card-escape and visible-clip metrics after `settle()`.
**Test (b):** Normal-motion 1536 and 1920 px on HEAD.
**Test (c):** The figure-caption cell (`.news-figure__caption a`) on HEAD at 320 to 768 px.
**Expected:** Zero card escapes and visible-clip escapes; card-text contrast at rest at or above AA; caption link at least 44px.
**Why human:** browser runs need owner authorisation.

## Notes carried

- The e2e spec covers 320 to 768 px only, and only element rects, not `scrollWidth`. It has no 200% case and no 1280 to 1920 px case.
- Prior-record line references drifted at HEAD. Current references are in the code table above.
- Results for the removed 1024 `/case-studies` card escape (34.8 px, final2) are fixed at HEAD by `components/seo/seo.css:35-47`, and final4 shows 0 at 1024 px.

## Files written

- `/tmp/swc-verify-out/52/aimee-52-VERIFICATION.md` (this file).
- Nothing in the owner repository was written, staged, committed, pushed or stashed. No code, test, config, REQUIREMENTS.md, ROADMAP.md or STATE.md was edited.

---

_Verified: 2026-11-04T21:28:20Z_
_Verifier: gsd-verifier (committed HEAD 69d2a54, clean worktree)_
````````

