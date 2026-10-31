---
phase: aimee-52-mobile-legibility-and-fit
verified: 2026-10-31T00:00:00Z
status: gaps_found
score: 2/4 roadmap criteria verified (MOB-01, MOB-02 verified; MOB-03 failed; MOB-04 partially verified: its unit, lint, tsc, build and overflow-guard parts pass, its zero-defect audit part fails)
previous_status: passed (2026-10-26, 4/4)
covered_files:
  - .planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-01-PLAN.md
  - .planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-01-SUMMARY.md
  - .planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-CONTEXT.md
  - .planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-REVIEW.md
  - app/cyber.css
  - app/globals.css
  - app/members.css
  - app/news/news.css
  - e2e/mobile-fit.spec.ts
  - lib/contrast-tokens.test.ts
  - lib/motion/nav.ts
  - lib/motion/spine.ts
  - package.json
  - playwright.config.ts
covered_digest: "v3:sha256:bad0f7504f9b8ad2943ffe1f016dd8bab1560802c1f20dcc47c245ce3c6ba4d7"
behavior_unverified: 0
overrides_applied: 0
security_gate: "No SECURITY.md exists for this phase. Gap recorded; not created by this verification."
---

# Phase 52: Mobile Legibility and Fit Verification Report

**Phase Goal:** Card text is readable on white, bubbles stay inside their cards, and every page fits every screen size
**Verified:** 2026-10-31
**Status:** gaps_found
**Re-verification:** Yes. Previous report (2026-10-26) passed 4/4 but its manager record is stale (covered_digest 8b43e7… no longer matches the current inputs; the current digest is bad0f7…). Re-checked against the code at HEAD dea6f92.

## Method and evidence rules

- Code evidence is read from the working tree. The phase's code is committed in `914669a` (ancestor of dea6f92). `git diff HEAD` is empty for `app/`, `lib/motion/`, `lib/contrast-tokens.test.ts`, `e2e/mobile-fit.spec.ts`, `playwright.config.ts` and `package.json`, so the committed content is what the runs below exercised.
- **E2E run:** `local://ut-mvvqwxsa-84f89805-e2e-full-run-summary.json` (job bg_917; 379 passed, 5 failed of 384). Its `failed_tests` list has five entries, none in `e2e/mobile-fit.spec.ts`. The same summary's `specs_not_in_failure_list` names `e2e/mobile-fit.spec.ts` as passing. Individual pass lines were elided from the stored log, so the pass rests on the complete failure list, not on a per-test line.
- **Unit and gate run:** `local://ut-mvvqwxsa-84f89805-post-review-preflight.log` (gated commit dea6f92). Line 1433: `lib/contrast-tokens.test.ts (19 tests)` passed. Lines 1455-1456: `Test Files 196 passed (196)`, `Tests 4032 passed (4032)`. Line 26: `ok lint` (0 errors, 2 warnings, both in files outside this phase). Line 3-4: `SWC_TYPEGEN_PASS`, `SWC_FRONTEND_TSC_PASS`. Line 1656: `ok build`. Line 1658: `SWC_PREFLIGHT_PASS`.
- **Audit harness (external, not in repo):** `/tmp/swc-audit/results-int/summary.md` and `results.json` (312 runs: 192 mobile<=768, 120 desktop, 48 at 200% zoom). Read only; not re-run. This harness is the source of the "zero defects" criterion in MOB-04 and of the touch-target and sideways-scroll sweeps. Per D-08 it is not committed to the repo.
- Not run, per the assignment: vitest, playwright, next build, tsc, eslint, npm install, preflight.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Text tokens meet WCAG AA on light and dark surfaces | ✓ VERIFIED | `--muted: #675c88` at `app/globals.css:18`. The guard `lib/contrast-tokens.test.ts` asserts 18 text/surface pairs plus the violet-500 fill-only case (19 cases), all passing in the preflight log line 1433. |
| 2 | Card text is bound to the card on mobile (R1) | ✓ VERIFIED | `app/globals.css:2480-2486`: `.chapter__inner` sets its own text colour, so tweened stage colour cannot reach a card. Harness: 0 card-escape elements in 312 runs, and mobile card-text contrast samples are all at opacity below 1 (see MOB-01). |
| 3 | No chip, tag, badge or bubble leaves its card | ✓ VERIFIED | Harness `results.json`: `cardEscapeCount` 0 in all 312 runs at 320-1920px and 200% zoom. `e2e/mobile-fit.spec.ts` (card-escape check) passed in the e2e run at 320, 360, 390, 414 and 768px. |
| 4 | No page scrolls sideways at 320-1920 or at 200% | ✓ VERIFIED (with note) | `html` and `body` set `overflow-x: clip` (`app/globals.css:41, 52`), which blocks user horizontal scrolling. Harness `hOverflowByScrollWidth` is false in all 312 runs. Thirteen runs report `hOverflow` from rect measurement: `/` only, `div.final__floor > span` (96-576px past the viewport, all widths and zoom). That is the decorative element excluded by D-06 and counted under MOB-04. |
| 5 | Interactive targets are at least 44px at 768px and below | ✗ FAILED | Harness, `mobile<=768` set: `smallStandalone` sums to 44 across 192 runs (`touch.worst`): `p.body-copy > a.text-link` (24), `label.contact-pref__option > input` (16), `li > a` (4). Zoom 200%: 10 more. See MOB-03 gap. |
| 6 | Zero contrast, overflow and card-escape defects in the audit harness on the final build | ✗ FAILED | Harness totals (`results-int/summary.md` TOTALS): viewport-escape 13, card-escape 0, contrast fails 135 at mobile<=768 and 29 at 200%, small touch 44 at mobile and 10 at 200%. See MOB-04 gap. |
| 7 | A Playwright spec guards overflow and passes | ✓ VERIFIED | `e2e/mobile-fit.spec.ts` (77 tests) is absent from the e2e failure list (`local://…e2e-full-run-summary.json`, `specs_not_in_failure_list`). `playwright.config.ts` contains no skip, grep or testIgnore filter. |
| 8 | tsc, lint, vitest and keyless build pass | ✓ VERIFIED | Preflight log: tsc pass (line 4), lint 0 errors (line 24-26), vitest 196 files / 4032 tests passed (1455-1456), build (1656). |

**Score:** 4 of 8 truths verified as stated; truths 5 and 6 failed; truth 4 verified with the decorative-element caveat; truth 7 and 8 verified from the e2e and preflight runs.

### Required Artifacts

| Artifact | Status | Details |
|----------|--------|---------|
| `app/globals.css` | ✓ VERIFIED | Tokens (`:18`), card binding (`:2480`), overflow pattern (`minmax(0,1fr)`), header breakpoint (`:2352`), 44px rules (`:2613-2666`). |
| `app/cyber.css` | ✓ VERIFIED | `--btn-fill` gradient top stop `#7a45ee` (`:255`). |
| `app/members.css`, `app/news/news.css` | ✓ VERIFIED | Overflow pattern applied (per SUMMARY; present in committed tree). |
| `lib/motion/nav.ts` | ✓ VERIFIED | Resize handler follows `getComputedStyle(toggle).display` (`:38`). |
| `lib/motion/spine.ts` | ✓ VERIFIED | `SCRUB_IDLE = 0.72` constant. |
| `lib/contrast-tokens.test.ts` | ✓ VERIFIED | 19 cases; passed (preflight 1433). |
| `e2e/mobile-fit.spec.ts` | ✓ VERIFIED | 15 pages × 5 phone widths + 2 header tests; not in failure list. |

### Requirements Coverage

| Requirement | Status | Evidence |
|-------------|--------|----------|
| MOB-01 | ✓ SATISFIED (warning) | Token guard passes (preflight 1433). Harness card-text contrast failures at mobile: 28 + 17 FAQ-row samples (`.faq-list__item` is a card in the spec), 8 + 2 stage-label, 2 scrub-number, every one at opacity below 1 (`op` field, mid-reveal). At rest in the harness, no card text fails. The "mid-reveal" attribution is the harness's own; this verifier did not re-run the harness. |
| MOB-02 | ✓ SATISFIED | 0 card escapes at 320-1920 and 200% (312 runs). No sideways scroll (`overflow-x: clip`, `hOverflowByScrollWidth` false). The decorative viewport escape is recorded under MOB-04. Widths 1280-1920 are covered only by the external harness, not by the repo guard. |
| MOB-03 | ✗ BLOCKED | 44 standalone targets below 44px at <=768px remain (harness). Scope was narrowed in CONTEXT D-05 to "footer, list and back links" by the orchestrator, not approved by the owner. MOB-03 as written covers all interactive targets. No e2e guard checks touch size. |
| MOB-04 | ✗ BLOCKED (partial) | Passed: e2e overflow guard (not in failure list); tsc, lint (0 errors), vitest (4032), keyless build all pass (preflight). Failed: "audit harness reports zero defects": harness reports 13 viewport escapes, 135 mobile contrast samples and 44 small targets. The harness is outside the repo (D-08), so the zero-defect claim cannot be reproduced from the repository. |

## Gaps

### Gap 1 (MOB-03, blocker): touch targets below 44px at <=768px

Observed: harness `results-int/results.json`, `touch.worst` for runs with `w<=768`: `p.body-copy > a.text-link` (24), `label.contact-pref__option > input` (16), `li > a` (4).
Exact fix: extend the 44px min-width and min-height rules in `app/globals.css` (block at `:2613-2666`, `@media (max-width: 899px)`) to the `p.body-copy > a.text-link` and blog reference-list `li > a` selectors. For the contact-preference radios, make the wrapping `label.contact-pref__option` the 44px target (or give the input a 44px hit area). Then re-run the harness and confirm `smallStandalone` is 0 at <=768px.
Alternative: if the owner accepts WCAG 2.5.8 inline-link exemptions for body-copy links, record that decision in CONTEXT with the owner's approval. Do not narrow D-05 silently.

### Gap 2 (MOB-04, blocker): audit harness not at zero defects, and not in the repo

Observed:
- Viewport escapes: 13 runs on `/`, all `div.final__floor > span` (decorative, D-06).
- Mobile contrast: 135 samples. 78 are `a.logo > span.logo__word` at opacity 1 (`fixedOver` flag, flip-phase per the CONTEXT out-of-scope list). The rest are FAQ and stage-label samples mid-reveal.
- Touch: 44 (see Gap 1).

Exact fix: (a) add `overflow: hidden` (or `contain: paint`) to the `.final__floor` container so its spans cannot extend the element rects past the viewport, or get owner approval to record it as an accepted residual; (b) confirm the header logo contrast at rest, after the flip has settled, and fix the token or background if it fails at rest; (c) commit the audit harness as a script under `scripts/` (or equivalent) so "zero defects on the final build" is reproducible, or have the owner re-scope MOB-04's wording in REQUIREMENTS.md and ROADMAP.md. Then re-run the harness on the final build.

## Anti-Patterns

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `app/globals.css` | 1994 | `color: var(--violet-500)` on footer icon | ℹ️ Info | Pre-existing SVG icon, not text; no change needed. |
| — | — | `TODO/FIXME/XXX/TBD/PLACEHOLDER` in phase files | None | Not found. |

## Notes Carried

- **Security gate:** No `*-SECURITY.md` exists for phase 52. Gap recorded; no file created.
- **Digest:** `covered_digest` changed from `v3:sha256:8b43e7…` (2026-10-26 report) to `v3:sha256:bad0f7…` with the same covered file list. The per-file change could not be attributed from the stored record. The line numbers cited by the earlier report still match the committed tree.
- **Plan status:** `aimee-52-01-SUMMARY.md` exists, but ROADMAP's Phase 52 header line says `Plans: 0/1 plans complete` while the checklist entry is ticked. The manager should reconcile this when the gaps are closed.
- **REQUIREMENTS.md:** MOB-01..04 are ticked `[x]` and marked Complete. MOB-03 and MOB-04 should be reopened until Gaps 1 and 2 are closed. Owner-live checks belong to phases 39-41; none were used in this verdict.

## Human Verification

None required by this verdict. Owner-feel checks were not used as acceptance criteria.

## Files Written

- `.planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-VERIFICATION.md` (this file).

## Not Verified

- The external harness was read, not re-run; its output is the only evidence for the 320-1920 sweep, the 200% zoom sweep and the touch-target sweep.
- Individual pass lines for `e2e/mobile-fit.spec.ts` are not in the stored e2e log; the pass rests on the failure list being complete.
- The 78 header-logo samples were not traced to a rest-state screenshot; their flip attribution is the phase's own claim.

---

_Verified: 2026-10-31_
_Verifier: gsd-verifier (re-verification)_
