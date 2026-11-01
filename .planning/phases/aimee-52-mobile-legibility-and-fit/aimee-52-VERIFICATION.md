---
phase: aimee-52-mobile-legibility-and-fit
verified: 2026-11-01T00:00:00Z
status: human_needed
score: 2/4 MOB requirements verified (MOB-02, MOB-03); MOB-01 and MOB-04 open
previous_status: human_needed (refresh at 3cfd21a; MOB-01 and MOB-04 open)
covered_files:
  - .planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-01-PLAN.md
  - .planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-01-SUMMARY.md
  - .planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-CONTEXT.md
  - .planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-REVIEW.md
  - app/contact/page.tsx
  - app/cyber.css
  - app/globals.css
  - app/members.css
  - components/seo/seo.css
  - e2e/mobile-fit.spec.ts
  - lib/contrast-tokens.test.ts
covered_digest: "v3:sha256:7593c99d95c653664082fea9c4d0d7db725ce82d8228288525c7108227caf5d8"
behavior_unverified: 2
overrides_applied: 0
security_gate: "No SECURITY.md exists for this phase. Gap recorded; not created by this verification."
owner_decisions:
  - "q2 (recorded): the contact preference label is the 44px target (MOB-03)."
  - "2 (open): whether the decorative floor counts as a defect (MOB-04)."
  - "3 (open): whether the harness must live in the repository, D-08 (MOB-04)."
  - "4 (evidenced, awaiting owner confirmation): 1920 px and 200% sufficiency. Scope in MOB-01 and Human Verification 4."
  - "P5 (proposed by this record, open): whether normal (animated) motion counts as 'at rest' for MOB-01, MOB-02 and MOB-04."
  - "P6 (proposed by this record, open): whether inline text-link targets fall under the MOB-03 44px requirement."
---

# Phase 52: Mobile Legibility and Fit Verification Report

**Phase Goal:** Card text is readable on white, bubbles stay inside their cards, and every page fits every screen size
**Verified:** 2026-11-01
**Status:** human_needed (MOB-01 and MOB-04 open; MOB-02 satisfied at rest; MOB-03 satisfied under owner decision q2)
**Re-verification:** Yes. HEAD is a147187. `git diff --stat 3cfd21a a147187` over the covered code paths is empty, so no committed code changed since the 3cfd21a read. The working tree adds two uncommitted closeout edits, both covered by the digest:
- `app/globals.css`: +14 lines. Reduced-motion dark chapter surface at lines 1204-1211; figure-credit link padding at lines 2667-2670.
- `components/seo/seo.css`: +1 line. `max-width: 100%` on the hero breadcrumb at line 45.

## Method and evidence rules

- Line numbers come from the working tree at a147187 with the closeout edits.
- **Digest:** `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/phases/aimee-52-mobile-legibility-and-fit` with the covered files as arguments. The value is copied from the command output. `components/seo/seo.css` is now covered because the closeout edit changes a hero breadcrumb measured at 1024 and 1280 px. The harness is outside the repository (D-08) and is not in the digest.
- **Browser runs (patched harness, outside the repository):** `/tmp/swc-audit/responsive-audit.mjs` with `settle()` at line 547 (called at 583 and 723), the visible-clip metric at lines 299-300, and the 44px touch threshold at line 428. The four run sets below were read from their `results.json` files. Counts were computed per run.
- The 2026-10-26 runs (`/tmp/swc-audit/results-int/`, `results-d1-final/`, `results-d1b/`, `results-d1d/`, `results-d1-mobile/`) predate the phase commits and have no settle step. They are not used.
- This refresh did not run any build, test, harness, browser or radio script. All figures are read from the files named here.

### Run sets

| Run set (path) | Build state | Runs | Used for |
|---|---|---|---|
| `/tmp/swc-audit/results-final-a147187/` (summary.md, results.json) | Before the figure-credit fix | 299 | Baseline only. Figure credit links at 32.2 px (6 entries in mobile lists). |
| `/tmp/swc-audit/results-final2-a147187/` (summary.md, results.json) | After the figure-credit fix; before both closeout rules | 460 | 320, 360, 390, 414, 768 px normal and reduced (115 + 115); 200% normal at 320 and 390 (46); 1024, 1280, 1536, 1920 normal and reduced (superseded except 1536 and 1920 normal, see below). |
| `/tmp/swc-audit/results-final3-a147187/` (summary.md, results.json) | After the breadcrumb fix; before the reduced dark-surface rule | 92 | 1280 normal (current). |
| `/tmp/swc-audit/results-final4-a147187/` (summary.md, results.json) | Final build (both closeout rules) | 115 | 1024 normal (current); 1024, 1280, 1536, 1920 reduced (current). |

Why the 320 to 768 px runs are current: both closeout rules are scoped to `min-width: 900px` (`components/seo/seo.css:35`, `app/globals.css:1205`), so they cannot change layout at 768 px and below. The figure-credit fix (`app/globals.css:2668-2670`) is in final2.

Why the 1536 and 1920 px normal-motion runs are not current: they are from final2, which predates the breadcrumb rule (`components/seo/seo.css:35-45`). That rule applies from 900 px up. Those two cells must be re-run on this build (Human Verification 5).

## Measured results

Counts are per run set. "Opacity 1 / below 1" splits each contrast failure by the computed opacity the harness recorded for the element.

| Cell | Run set | Runs | Contrast fails (opacity 1 / below 1) | Card escapes | Visible-clip escapes | Sideways scroll |
|---|---|---|---|---|---|---|
| 320-768 px, reduced motion | final2 | 115 | 0 | 0 | 0 | 0 |
| 320-768 px, normal motion | final2 | 115 | 36 (0 / 36) | 0 | 0 | 0 |
| 200% at 320 and 390 px, normal motion | final2 | 46 | 10 (0 / 10) | 0 | 0 | 0 |
| 200%, reduced motion | not run | 0 | n/a | n/a | n/a | n/a |
| 1024 px, reduced motion | final4 | 23 | 0 | 0 | 0 | 0 |
| 1024 px, normal motion | final4 | 23 | 239 (195 / 44) | 0 | 0 | 0 |
| 1280 px, reduced motion | final4 | 23 | 0 | 0 | 0 | 0 |
| 1280 px, normal motion | final3 | 23 | 214 (177 / 37) | 1 (`/guides`, 3.9 px past its card) | 0 | 0 |
| 1536 px, reduced motion | final4 | 23 | 0 | 0 | 0 | 0 |
| 1536 px, normal motion | final2 (stale) | 23 | 243 (204 / 39) | 0 | 0 | 0 |
| 1920 px, reduced motion | final4 | 23 | 0 | 0 | 0 | 0 |
| 1920 px, normal motion | final2 (stale) | 23 | 250 (215 / 35) | 0 | 0 | 0 |

Totals derived from the table:
- **At rest (reduced motion), 320 to 1920 px:** 207 runs (115 at 320 to 768 px, 92 at 1024 to 1920 px) with 0 contrast failures, 0 card escapes and 0 visible-clip escapes.
- **Sideways scroll:** `scrollWidth` is no greater than `innerWidth` in every run of final2, final3 and final4 (667 runs, including the 46 at 200%).
- **Visible-clip escapes:** 0 in every run of all four sets (299 + 460 + 92 + 115 runs).
- **Raw (unclipped rect) escapes:** only on `/`, the decorative floor (`div.final__floor > span`). Counts: 13 runs in final1, 20 in final2, 4 in final3, 5 in final4.
- **Figure credit links:** no `news-figure__caption` entry in the final2 mobile runs. final1 listed six at 32.2 px.
- **Standalone targets under 44 px, mobile (final2):** 24 hits, all `label.contact-pref__option > input` at 22 x 22 px inside the 46 px label (owner decision q2).
- **Inline targets under 44 px, mobile (final2):** 1,729 hits across 276 mobile runs (1,155 in final1). The harness counts them but does not save their selectors. Not classified; see P6 and Gap 4.

Normal-motion failures, characterised from the result files:
- **320 to 768 px and 200%:** every failing entry has computed opacity below 1. The below-1 entries span opacity 0.061 to 0.853 across final2 normal-motion runs. The most frequent classes are `faq-list__index`, `body-copy`, `social-links__handle`, `faq-list__title` and `stage-label`. This fits a fade state. The mechanism was not re-read in CSS.
- **1024 to 1920 px:** most failing entries have opacity 1. Examples at 1024 px on `/` (final4): `div.chapter__inner > p.eyebrow`, #c3aefc on #ffffff, 1.95:1; `div.step > h3.step__title`, #f1ecff on #ffffff, 1.15:1. The reduced dark surface (`app/globals.css:1205-1211`) applies only under `prefers-reduced-motion`, so it does not change these normal-motion cells. The cause of the normal-motion desktop failures was not traced in this record.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Text tokens meet WCAG AA on white and lilac card surfaces | ✓ VERIFIED (token level) | `--muted: #675c88` at `app/globals.css:18`. `lib/contrast-tokens.test.ts:36-48` asserts the text tokens against the surfaces. Rendered result: see MOB-01. |
| 2 | Card text is bound to its card on mobile | ✓ VERIFIED at rest, 320 to 768 px | `.chapter__inner` white surface and ink text at `app/globals.css:2494-2500`; dark variants at `:2504-2509`. Reduced-motion runs: 0 contrast failures at 320 to 768 px (115 runs). |
| 3 | No chip, tag, badge or bubble leaves its card | ✓ VERIFIED at rest, 320 to 1920 px and 200% | Reduced-motion card escapes: 0 across 207 runs. Normal-motion: 1 element (`/guides`, 1280 px, 3.9 px). `e2e/mobile-fit.spec.ts:157` passes at 320 to 768 px. |
| 4 | No page scrolls sideways | ✓ VERIFIED | `overflow-x: clip` on `html` and `body` at `app/globals.css:41` and `:52`. `scrollWidth <= innerWidth` in all 667 runs of final2, final3 and final4, including 200%. |
| 5 | Interactive targets are at least 44px at 768px and below | ✓ VERIFIED for standalone targets under owner decision q2 | Label `min-height: 44px` at `app/globals.css:2682-2684`, inside `@media (max-width: 899px)` (opens `:2419`, closes `:2695`). Figure link padding at `:2668-2670`. Inline targets are not classified (P6). |
| 6 | Zero contrast, overflow and card-escape defects in the audit harness on the final build | ✗ NOT MET as worded; MET at rest under reduced motion (320 to 1920 px) | Normal-motion desktop fails are measured on the final build (see Measured results). Reduced-motion 200% not run. Decision P5 sets which state the requirement means. |
| 7 | A Playwright spec guards overflow and passes | ✓ VERIFIED | `e2e/mobile-fit.spec.ts:1-5` (header), `:9-25` (15 pages), `:27-33` (5 phones), `:157` (test), `:173-177` (1024 px header, 2 URLs). `/tmp/swc-orch/e2e-a147187-final.log`: 77 `mobile-fit` entries passed (75 page x phone plus 2 header). The spec has no 200% case and no 1280 to 1920 px case. |
| 8 | tsc, lint, vitest and keyless build pass | ✓ VERIFIED at a147187 (preflight log) | `/tmp/swc-orch/preflight-a147187-phase52.log`: lint `0 errors, 1 warning` (line 17); `ok typecheck:convex` (line 24); `Test Files 196 passed (196)` (line 1484); `Tests 4032 passed (4032)` (line 1485); `ok build` (line 1684). The exit code is not in the log; the brief reports exit 0. The full root `tsc` result at a147187 is not in the logs read. `/tmp/swc-orch/ci-parity-7cf99ec.log` (`tsc rc=0`) covers the same phase files. |

**Score:** MOB-02 and MOB-03 verified. MOB-01 open. MOB-04 open.

### MOB decisions

| Req | Decision | Basis |
|-----|----------|-------|
| MOB-01 | ◐ OPEN (evidenced at rest under reduced motion; 200% at rest not measured; normal-motion desktop open under P5) | Reduced-motion contrast: 0 failures at 320 to 1920 px (207 runs). 200%: normal motion at 320 and 390 only; 10 failures, all below opacity 1. Normal-motion 1024 to 1920 px: 177 to 215 opaque failures per set. See MOB-01. |
| MOB-02 | ✓ SATISFIED at rest (320 to 1920 px and 200%); one normal-motion card escape noted under P5 | No sideways scroll in 667 runs. Card escapes 0 in reduced-motion runs at all widths, and 0 in all 200% runs. Normal-motion 1280 px `/guides` (3.9 px) under P5. |
| MOB-03 | ✓ SATISFIED under owner decision q2 for standalone targets; inline targets open under P6 | Label `min-height: 44px` at `app/globals.css:2682-2684`. Figure links clear (0 entries). Owner-supplied label measurement 123 to 135 by 46 CSS px at 320, 390 and 768 px. See MOB-03. |
| MOB-04 | ✗ OPEN | Visible-clip escapes: 0 in all 966 runs. At-rest contrast and card escapes: 0 at 320 to 1920 px under reduced motion. Open: 200% reduced-motion run, normal-motion desktop failures (P5), stale 1536 and 1920 normal cells, decorative floor (decision 2), harness location (decision 3). See MOB-04. |

### MOB-01: open (evidenced at rest; four items open)

- **Token level (passes):** `--muted: #675c88` at `app/globals.css:18`. `lib/contrast-tokens.test.ts:36-48` asserts AA for the listed text tokens against the white and lilac surfaces.
- **At rest, 320 to 768 px (reduced motion, final2):** 115 runs, 0 failures out of 22,765 tested entries.
- **At rest, 1024 to 1920 px (reduced motion, final4):** 92 runs, 0 failures out of 28,100 tested entries. The reduced dark chapter surface (`app/globals.css:1205-1211`) is what clears these cells; it is scoped to `min-width: 900px` and `prefers-reduced-motion: reduce`.
- **200%, normal motion (final2, 320 and 390 px):** 46 runs, 10 failures out of 10,359 tested entries, all below opacity 1. Not a reduced-motion run. **Open:** no 200% reduced-motion run exists.
- **Normal motion, 1024 to 1920 px:** 177 to 215 opaque failing entries per 23-run set (1024: final4; 1280: final3; 1536 and 1920: final2). Examples are in Measured results. **Open under P5.** If normal motion counts as "at rest", MOB-01 is a gap.
- **Viewport 1920 px:** reduced motion measured on final4 (23 runs, 0 failures). Normal motion measured on final2 (stale, see Run sets).
- **Header logo:** outside card text and excluded by D-06 (`aimee-52-CONTEXT.md:56`).

### MOB-02: satisfied at rest, scope caveats

- **No sideways scroll:** `overflow-x: clip` at `app/globals.css:41` and `:52`. Measured `scrollWidth <= innerWidth` in every run of final2, final3 and final4 (667 runs), including all 200% runs.
- **Decorative floor:** the only raw escape is `div.final__floor > span` on `/`. Its box is `left: -30%; right: -30%` (`app/cyber.css:742-743`), so 160% of its containing block. `overflow: hidden` on `.final__floor` (`app/cyber.css:746`) clips it, `pointer-events: none` (`:747`) keeps it non-interactive, and `.final` has `overflow: hidden` (`app/cyber.css:736-737`). The visible-clip metric is 0 in every run. The containing block of `.final__floor` was not confirmed in code.
- **Card escapes at rest:** 0 in 207 reduced-motion runs (320 to 1920 px), and 0 in 46 200%-normal runs.
- **Normal motion:** one card escape, `/guides` at 1280 px, 3.9 px past its card (final3). Under P5.
- **Scope:** `e2e/mobile-fit.spec.ts` covers 320 to 768 px only. 1024 to 1920 px and 200% are covered by the harness only.
- **Owner decision 4:** the 1920 px and 200% portions are evidenced as described in MOB-01. Awaiting owner confirmation.

### MOB-03: satisfied under q2 for standalone targets (inline open under P6)

**Standalone targets (owner decision q2: the label is the 44px target).**
- **CSS:** `.contact-pref__option { min-height: 44px }` at `app/globals.css:2682-2684`, inside `@media (max-width: 899px)`. The radio is `.contact-pref__option input { width: 22px; height: 22px }` at `:2687-2693`.
- **Box model:** `.contact-pref__option` is `inline-flex` with `padding: 10px 16px` and `border: 1px` (`app/members.css:259-272`), font-size 15px at `:268`. The 46px height is consistent with the owner's measurement [INFERENCE on line-height inheritance; the selector was not re-read].
- **Markup:** each radio sits in its own label, `<label className="contact-pref__option"><input type="radio" …/>…</label>` (`app/contact/page.tsx:64-67`). A native label activates its control on any press inside it, so the touch target is the label.
- **Measured (owner-supplied, q2):** at 320, 390 and 768 px each label is 123 to 135 by 46 CSS px. The harness reports the 22 x 22 glyph as its only standalone small target (24 hits in final2 mobile).
- **Figure link:** fixed. `.news-figure__caption a` gets `padding-block: 6px` (`app/globals.css:2668-2670`), lifting the 32 px link to 44 px. final2 mobile runs show no entry for it.
- **Groups A and B:** `p.body-copy > a.text-link` (`:2657-2660`) and `.prose li > a` (`:2663-2665`) take 14px block padding, giving about 45px from a 17px line [INFERENCE from arithmetic]. They are inline links, so the harness counts them in its inline class, not the standalone list. Their measured boxes are not recorded (see P6).

**Inline targets (open, P6).** The harness classifies a target as inline when it is an inline element inside a longer text run (`responsive-audit.mjs:431`). final2 mobile runs report 1,729 inline targets under 44 px across 276 runs. The harness does not save their selectors, so they cannot be attributed to the padded text-link groups or to other links. WCAG 2.5.8 (AA) and 2.5.5 (AAA) exempt inline targets. MOB-03's wording does not state that exception. Owner decision P6 needed.

**Keyboard and focus (confirmed, not changed).** The radio is a native `<input type="radio" name="preferred">` (`app/contact/page.tsx:65`). Nothing in the phase CSS hides it. The focus ring `:focus-visible { outline: 2px solid var(--violet-500) }` (`app/globals.css:85-89`) applies to it.

### MOB-04: open

Evidence in hand:
- **Visible-clip escapes: 0** in every run of final1 (299), final2 (460), final3 (92) and final4 (115).
- **Patched harness run on the final build:** done. Runs are listed under Run sets. The 2026-10-26 runs are superseded.
- **At-rest contrast and card escapes: 0** at 320 to 1920 px under reduced motion (207 runs).

Open:
1. **200% at rest:** no reduced-motion 200% run exists. The only 200% runs are normal motion at 320 and 390 px.
2. **Normal-motion desktop:** 1024 to 1920 px contrast failures on opaque chapter text (177 to 215 per set), and one normal-motion card escape at 1280 px (`/guides`, 3.9 px). Acceptance depends on P5.
3. **Stale cells:** 1536 and 1920 px normal motion predate the breadcrumb rule. They must be re-run on this build.
4. **Decorative floor:** the raw rect count includes `div.final__floor > span` on `/`. The visible-clip metric excludes it (0). Whether that is the acceptance measure is decision 2.
5. **Harness location:** D-08 (`aimee-52-CONTEXT.md:62`) keeps the harness outside the repository. Decision 3.

## Anti-Patterns

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `app/globals.css` | 2657-2665 | Padding-only hit-area growth on inline links | ℹ️ Info | Intended. Hit areas overlap adjacent line boxes by about 14px. Hit-test overlap is not measured. |
| `app/cyber.css` | 736-747 | Decorative floor wider than its section, clipped | ℹ️ Info | Intended. Clipped and not interactive. Raw rect overshoot only. |
| `components/seo/seo.css` | 35-47 | Breadcrumb width rule at `min-width: 900px` | ℹ️ Info | Fixes the 1024 px card escape on case studies (final2: 34.8 px; absent in final3 and final4). |
| — | — | `TODO/FIXME/XXX/TBD/PLACEHOLDER` in phase files | None | Not found in the files read. |

## Gaps (open)

No FAILED truth on current evidence, except that Truth 6 fails as worded under normal motion (P5). No MISSING or STUB artifact and no NOT_WIRED link was found. The open items below are evidence that has not been produced, or decisions not yet made. Each names its closing action.

1. **Normal-motion desktop contrast (MOB-01, MOB-04; P5).** Opaque failing chapter text: 195 at 1024 px (final4), 177 at 1280 px (final3), 204 at 1536 px and 215 at 1920 px (final2, stale). Closes by P5: if normal motion does not count as "at rest", close on the reduced-motion runs; if it does, these are gaps under Rule 1.
2. **200% at rest (MOB-01, MOB-02, MOB-04).** No reduced-motion 200% run. Normal 200% covers 320 and 390 px only (10 contrast failures, all below opacity 1; 0 card escapes; 0 sideways scroll). Closes by Human Verification 5(a).
3. **Stale cells (MOB-01, MOB-02, MOB-04).** 1536 and 1920 px normal motion are from final2, before the breadcrumb rule. Closes by Human Verification 5(b).
4. **Inline targets (MOB-03; P6).** 1,729 inline targets under 44 px in final2 mobile runs, unlisted and unclassified. Closes by P6 (exception accepted), or by the harness saving selectors so that each can be attributed.
5. **Normal-motion card escape (MOB-02, MOB-04; P5).** `/guides` at 1280 px, 3.9 px past its card (final3). Closes by P5 or by a re-run.
6. **Decision 2 (MOB-04).** Decorative floor. Closes on the owner's recorded decision.
7. **Decision 3 (MOB-04).** Harness location. Closes on the owner's recorded decision.

## Status routing (GSD definitions)

1. **Rule 1 (gaps_found):** not fired on the reading that "at rest" means reduced motion. It fires if P5 is answered "normal motion counts", because Truth 6 then fails on measured normal-motion desktop contrast and one normal-motion card escape.
2. **Rule 2 (human_needed):** fired. MOB-01 and MOB-04 are behaviour-unverified (⚠️ PRESENT_BEHAVIOR_UNVERIFIED). They appear in `behavior_unverified: 2` and in Human Verification.
3. **Rule 3 (passed):** not available. Decisions 2 and 3 are open, and human items exist.

Result: **human_needed**.

## Notes Carried

- **REQUIREMENTS.md:** `MOB-01` (`:137`) and `MOB-04` (`:140`) are still ticked `[x]`. The Complete table lists MOB-01 to MOB-04 as Complete (`:425-428`). MOB-01 and MOB-04 should be unticked (and their Complete rows reset) while they are open. MOB-02 and MOB-03 can stay ticked. This verifier did not edit the file. Uncommitted edits to REQUIREMENTS.md at lines 85-86 (NST-04 and NST-05) are outside this record.
- **ROADMAP.md:** Phase 52 is ticked at `:105` ("completed 2026-10-26"). Reopen it while MOB-01 or MOB-04 is open. This verifier did not edit it.
- **Test count correction:** the prior record said the spec covers 16 pages. `e2e/mobile-fit.spec.ts:9-25` lists 15.
- **e2e:** `/tmp/swc-orch/e2e-a147187-final.log`: 383 passed, 1 failed. The failure is `e2e/auth-phone.spec.ts:109` ("the key is a disabled Soon key…", ✘ at line 104, listed at 418), outside the phase 52 files. The rerun `/tmp/swc-orch/e2e-auth-phone-soonkey-rerun.log` passed 2 of 2. The flake classification rests on that rerun alone. The earlier logs `e2e-copy-rig-after.log` and `e2e-30-working.log` are superseded.
- **Preflight:** see Truth 8. `tsc-30.log` (0 bytes) is not relied on.
- **Radio measurement script:** `/tmp/swc-orch/radio-measure.mjs` was not re-run. The 123 to 135 by 46 figures are owner-supplied.
- **Security gate:** no `*-SECURITY.md` for phase 52. Gap recorded; no file created.
- **Digest:** `v3:sha256:7593c99d…` at a147187 with `components/seo/seo.css` added to covered files.

## Human Verification

### 1. Normal (animated) motion: does it count as "at rest"? (P5; MOB-01, MOB-02, MOB-04)

**Test:** Decide whether "at rest" in MOB-01, MOB-02 and MOB-04 means the reduced-motion state (static), or also the normal animated state.
**Evidence:** Reduced-motion at 320 to 1920 px: 0 contrast failures, 0 card escapes, 0 visible-clip escapes (207 runs). Normal motion: opaque failing chapter text at 1024 px (195), 1280 px (177), 1536 px (204, stale), 1920 px (215, stale); one card escape at 1280 px (`/guides`, 3.9 px).
**Expected:** A recorded owner decision in `owner_decisions`. If normal motion counts, Truth 6 fails and the phase routes to gaps_found. If it does not, MOB-01 and MOB-02 close on the reduced-motion runs, and the 200% item stays open.
**Why human:** Requirement-interpretation decision.

### 2. Decide whether the decorative floor counts as a defect (decision 2; MOB-04)

**Test:** Confirm that the visible-clip metric, not the rect metric, is the acceptance measure for MOB-04.
**Evidence:** Raw escapes occur only on `/` (`div.final__floor > span`; 20 runs in final2, 4 in final3, 5 in final4). Visible-clip escapes: 0 in every run.
**Expected:** Owner records the decision, or accepts the floor under D-06.
**Why human:** Requirement-interpretation decision. Still open.

### 3. Decide whether the harness must live in the repository (decision 3; MOB-04)

**Test:** Owner states whether D-08 stands.
**Expected:** If yes, the harness is committed under `scripts/` and MOB-04 can close on its output. If no, MOB-04 closes on the output of the external run listed under Run sets.
**Why human:** Scope decision. Still open.

### 4. 1920 px and 200%: sufficiency (decision 4; MOB-01, MOB-02)

**Status:** Evidenced in part; awaiting owner confirmation.
**Evidence:**
- 1920 px: reduced motion (final4, 23 runs, 0 failures, 0 card escapes, 0 visible-clip escapes); normal motion (final2, stale, 23 runs, 250 failures, 215 opaque; 0 card escapes).
- 200%: normal motion at 320 and 390 px only (final2, 46 runs, 10 failures, all below opacity 1; 0 card escapes; 0 sideways scroll). No 200% reduced-motion run. No 200% run at 1024 px or wider.
**Expected:** Owner confirms that this scope is sufficient, or requires item 5(a).
**Why human:** Evidence-sufficiency decision.

### 5. Missing runs needed to close MOB-01 and MOB-04 (not decisions; need an authorised run)

**Test (a):** Reduced-motion 200% run at 320 and 390 px (the same harness, `--zoom` and `--reduced` flags), with the card-text contrast, card-escape and visible-clip metrics recorded after `settle()`.
**Test (b):** Normal-motion runs at 1536 and 1920 px on this build, to replace the stale final2 cells.
**Expected:** Zero card escapes and visible-clip escapes; card-text contrast at rest at or above AA.
**Why human:** Browser run, not performed in this refresh. Owner authorisation.

### 6. Inline text-link targets (P6; MOB-03)

**Test:** Decide whether inline targets in running text fall under the MOB-03 44px requirement (WCAG 2.5.8 and 2.5.5 exempt inline targets). If they do, the harness must save selectors so each of the 1,729 hits can be listed and fixed.
**Expected:** Owner records the decision.
**Why human:** Requirement-interpretation decision.

## Not Verified

- The patched harness was run on this build for the sets listed under Run sets. Nothing else was run in this refresh.
- 200% at rest under reduced motion has no measurement.
- 1536 and 1920 px normal motion on the final build has no measurement (final2 cells are stale).
- Normal-motion desktop failures have not been traced to a cause.
- Card containment at 1280 to 1920 px in the e2e spec: not covered (spec covers 320 to 768 px).
- Groups A and B of MOB-03 are arithmetic (about 45px from a 17px line), and the harness does not flag them as standalone small targets. Their hit-test overlap is not measured.
- Inline small-target selectors: not saved by the harness; 1,729 hits unclassified.
- The containing block of `.final__floor` was not confirmed in code.
- The radio measurements (123 to 135 by 46 at 320, 390 and 768 px) are owner-supplied under q2. The script was not re-run.
- The exit status of `/tmp/swc-orch/preflight-a147187-phase52.log` is not in the log; the brief reports exit 0.

## Files Written

- `.planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-VERIFICATION.md` (this file).
- No code, copy, test, config, REQUIREMENTS.md, ROADMAP.md or STATE.md was edited.

---

_Verified: 2026-11-01_
_Verifier: gsd-verifier (refresh at HEAD a147187 with uncommitted closeout edits)_
