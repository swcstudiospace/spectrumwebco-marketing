---
phase: aimee-52-mobile-legibility-and-fit
verified: 2026-11-10T18:55:55Z
status: human_needed
score: "0 of 4 roadmap success criteria verified by evidence at HEAD a0104f6; all 4 present in code and unverified at HEAD for the audited runtime behaviour. MOB-01 and MOB-04 open. MOB-02 and MOB-03 are ticked in REQUIREMENTS.md but their measured evidence predates two HEAD changes (see Scope)."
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
covered_digest: "v3:sha256:e3796102d8050eecb8a08712f66c46677cd40fc5a890ba1f92b0eccccfd43d78"
behavior_unverified: 4
overrides_applied: 0
re_verification:
  previous_status: human_needed (record at committed HEAD 69d2a54, verified 2026-11-04T21:28:20Z)
  gaps_closed: "None. No measured result from the 69d2a54 record is carried to HEAD a0104f6 without the re-derivation in Scope."
  gaps_remaining: "Owner decisions P5, 2, 3, 4 and P6 (open, not recorded here). Browser evidence at HEAD: 200% reduced motion; normal motion at 1536 and 1920 px; desktop contrast under the changed chapter surfaces; touch targets at 768 px and below; figure-caption cell; the full audit harness on the final build. No phase SECURITY.md."
  regressions: "None found in covered paths by code reading. The covered paths are byte-identical between 1d4517d and a0104f6, and the 69d2a54 to a0104f6 changes are described in Scope; they change the rendered result of the audited surfaces and are unmeasured."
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
