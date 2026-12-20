---
phase: aimee-52-mobile-legibility-and-fit
verified: 2026-11-26T16:43:00Z
status: human_needed
score: "3 of 4 must-haves verified at HEAD 849c762. SC1/MOB-01, SC2/MOB-02 (with D-03 cyber.css warning), SC3/MOB-03 verified on source inspection plus targeted guard-test runs; SC4/MOB-04 is present but behavior-unverified at HEAD (vitest guards pass 35/35, but the widened Playwright fit guard, audit harness and tsc/lint/build gates have no run on the HEAD build). Owner items kept open: P5, decisions 2/3/4, P6, UAT 11 defects 1 and 4, D-03 cyber.css. Full suites were not run (per assignment); only the two guard test files were run."
covered_files:
  - .planning/milestones/v2.2-REQUIREMENTS.md
  - .planning/milestones/v2.2-phases/aimee-52-mobile-legibility-and-fit/aimee-52-01-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-52-mobile-legibility-and-fit/aimee-52-01-SUMMARY.md
  - .planning/milestones/v2.2-phases/aimee-52-mobile-legibility-and-fit/aimee-52-UAT.md
  - .planning/milestones/v2.2-phases/aimee-52-mobile-legibility-and-fit/aimee-52-audit-result-2026-11-18.json
  - app/contact/page.tsx
  - app/content-card.css
  - app/cyber.css
  - app/globals.css
  - app/members.css
  - app/news/news.css
  - components/Hud.tsx
  - components/auth/auth.css
  - components/seo/seo.css
  - e2e/mobile-fit.spec.ts
  - lib/contrast-tokens.test.ts
  - lib/mobile-fit-guard.test.ts
  - lib/mobile-fit-guard.ts
  - lib/motion/nav.ts
  - lib/motion/reveal.ts
  - lib/motion/spine.ts
  - lib/rigs/casestudy-stage-geometry.test.ts
  - scripts/audit/run-audit.mjs
  - scripts/responsive-rest-contrast.mjs
  - scripts/visual-audit/audit.spec.ts
covered_digest: "v3:sha256:bb0d401e3f310b3d7108e0f2a49363bf073dd20e84da938075dd4981f94d9378"
behavior_unverified: 1
overrides_applied: 0
re_verification:
  previous_status: human_needed (2026-11-26, HEAD 9214d5d, 3/4)
  previous_score: "3 of 4"
  gaps_closed:
    - "No gap fully closed: SC4/MOB-04 remains the single behavior-unverified truth (see gaps_remaining)."
  gaps_remaining:
    - "SC4/MOB-04 at HEAD: the vitest token guard and the new lib/mobile-fit-guard vitest both PASS at HEAD (35/35, run in this refresh — see Spot-Checks). But the truth also requires the Playwright fit guard, the external audit harness zero-defect run on the final build, and tsc/lint/vitest/keyless build. The widened e2e/mobile-fit.spec.ts (200% text, direct rect clip detection, 1440x900) has never been executed; the only saved harness output (aimee-52-audit-result-2026-11-18.json, 2026-11-18T12:12:04Z) predates HEAD and carries 1656+564 axe incomplete nodes. No tsc/lint/full-vitest/e2e/build run was performed in this refresh (assignment forbids full suites), so the 2026-11-19 claim 'e2e 107/107, tsc/eslint/vitest/keyless build pass' is NOT re-proven at HEAD."
    - "Owner decisions kept open per assignment (not closed by source inspection): P5 (animated motion counts as at rest), decision 2 (decorative div.final__floor > span as MOB-04 defect), decision 3 (harness in repo, D-08), decision 4 (1920px and 200% evidence sufficient), P6 (inline text-link targets under 44px). aimee-52-UAT.md tests 1-5 record owner answers, but aimee-52-01-SUMMARY.md still lists all five as blocked per Unit 5B — the two documents disagree and this refresh does not reconcile them."
    - "UAT 11 defects 1 and 4 remain owner visual checks: docs/OWNER-ACTIONS-v2.2.md 'Phone layout' row (home text panel vs 3D tower; autonogrammer hero paleness). No evidence in the tree shows it returned."
    - "D-03 cyber.css: CONTEXT/SUMMARY claim the overflow pattern was applied in app/cyber.css, but the file at HEAD contains no minmax(0,1fr) grid and only two overflow:hidden rules (lines 739, 748). Recorded as an owner item per assignment, not a FAIL, because measured audits report 0 overflow on audited pages."
  regressions: []
behavior_unverified_items:
  - truth: "The audit harness reports zero contrast, overflow and card-escape defects on the final (HEAD) build, and tsc, lint, vitest and the keyless build pass (MOB-04)."
    test: "Run the widened e2e/mobile-fit.spec.ts, npm run audit:mobile against a production build of HEAD, plus tsc/lint/full vitest/keyless build; compare to the D-06 transient list."
    expected: "Zero contrast, overflow and card-escape defects apart from the D-06 transients; all gates exit 0. The stricter direct-rect clip detection may surface clipped-ancestor escapes the old guard passed as 'contained' — any such finding is a real defect, not a regression."
    why_human: "Presence and wiring checks cannot execute a browser sweep; the new guard code has never run, so its pass/fail at HEAD is unobserved. Requires a device/server run."
human_verification:
  - test: "HEAD build gates: e2e/mobile-fit.spec.ts (widened), audit harness, tsc, lint, full vitest, keyless build."
    expected: "All pass; harness 0 defects apart from D-06 transients."
    why_human: "No browser/server run performed in this refresh (full suites forbidden); vitest guards alone (35/35) do not cover SC4."
  - test: "P5, decisions 2, 3, 4, P6 owner decisions."
    expected: "Each decision recorded; UAT/SUMMARY disagreement reconciled."
    why_human: "Owner decisions; source inspection cannot close them."
  - test: "UAT 11 defects 1 (home hero panel vs 3D tower, 390 wide) and 4 (autonogrammer hero paleness, 390 wide) on a phone."
    expected: "Owner fills the 'Phone layout' row of docs/OWNER-ACTIONS-v2.2.md section 4b with pass or defect description per phone."
    why_human: "Visual paleness/occlusion is not measured by any harness; lib/rigs/casestudy-stage-geometry.test.ts covers fill, not paleness."
audit_acknowledged:
  milestone: v2.3
  at: 2026-12-20
  status: human_needed
---

# Phase 52: Mobile Legibility and Fit Verification Report

**Phase Goal:** Card text is readable on white, bubbles stay inside their cards, and every page fits every screen size.
**Verified:** 2026-11-26T16:43:00Z
**Status:** human_needed
**Re-verification:** Yes — after fix commit 849c762 (WR-01..WR-04)

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1/MOB-01: Every audited text on a card meets WCAG AA (4.5:1, 3:1 large) at 320-1920px, fixed in tokens/shared components, card text bound to card on mobile (D-01, D-02). | ✓ VERIFIED | `app/globals.css:18` `--muted: #675c88`; `lib/contrast-tokens.test.ts` asserts light tokens on `--white/--lilac-50/--lilac-100` at 4.5, dark tokens on `--night` at 4.5, plus (new in 849c762) `--white` on `--violet-600/700/800`, `--violet-400` large-text 3:1, D-06 `--muted` on `--night` 3:1 pin, token-coverage scan over `color: var(--x)` in globals.css+cyber.css; `lib/motion/spine.ts:26` `SCRUB_IDLE = 0.9` equals `app/globals.css:777` `.scrub` `opacity: 0.9` (pinned to owner value 0.9, not just equality). Vitest: 35/35 pass at HEAD (this refresh). Fix STRENGTHENS: no truth voided. |
| 2 | SC2/MOB-02: No chip/tag/badge/bubble outside its card; no sideways scroll at 320-1920px or 200% text (D-03, D-04). | ✓ VERIFIED | `lib/mobile-fit-guard.ts:22-31` `FIT_VIEWPORTS` sweeps 320-1920 including 1440x900; `:31-32` `TEXT_SIZE_FACTOR = 2` on `/tools /news /blog`; `e2e/mobile-fit.spec.ts` injects `outsideCardAmount`/`cardEscapeExempt` source (single source of truth) and uses direct rect comparison (clipped ancestors no longer exempt — `cardEscapeExempt(false,"hidden")===false` pinned in `lib/mobile-fit-guard.test.ts`); 200%-text describe block doubles root font and re-runs checks. Harness `scripts/audit/run-audit.mjs:193` sets 200% root font; saved result: 0 overflowing, 0 clipped on 6 pages. Fix STRENGTHENS (200% now in-repo; clip-as-escape). Wiring verified; execution of the new e2e is SC4's unverified part. D-03 cyber.css warning stands (see Gaps). |
| 3 | SC3/MOB-03: Interactive targets ≥44×44px at 768px and below (D-05). | ✓ VERIFIED | `app/globals.css:2803-2871` 44px min-height/min-width rules for footer/back/list/credit links at ≤768px; harness saved result: 54 targets checked, 0 undersized. Unchanged by 849c762 (CSS diff vs 9214d5d empty). |
| 4 | SC4/MOB-04: Vitest token guard + Playwright fit guard in repo; harness zero defects on final build apart from D-06 transients; tsc/lint/vitest/keyless build pass (D-07, D-08). | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Guards present and wired: `lib/contrast-tokens.test.ts` (7.1K), `lib/mobile-fit-guard.test.ts` (2.5K), `lib/mobile-fit-guard.ts` (2.0K), `e2e/mobile-fit.spec.ts` (11.3K), `scripts/audit/run-audit.mjs` wired as `npm run audit:mobile` (package.json:17). Vitest guards PASS at HEAD in this refresh (35/35). But the widened Playwright guard and harness have no HEAD run; saved harness output predates HEAD with 2220 axe-incomplete nodes; no tsc/lint/e2e/build run performed (forbidden). New clip detection is stricter — its HEAD result is unobserved. |

**Score:** 3/4 truths verified (1 present, behavior-unverified)

Note: `git diff 9214d5d..HEAD -- app/globals.css app/cyber.css app/members.css app/news/news.css` is empty, so the 2026-11-18/19 measured CSS behavior still describes HEAD CSS; only guard code changed.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `app/globals.css` | Corrected tokens, card/dark-chapter overrides, overflow pattern, 1099px header breakpoint | ✓ VERIFIED | `--muted #675c88` (:18), `.scrub` opacity 0.9 (:777), 44px rules (:2803+), `@media (max-width: 1099px)` header (:2529) |
| `lib/motion/spine.ts` | `SCRUB_IDLE` in step with `.scrub` | ✓ VERIFIED | `SCRUB_IDLE = 0.9` (:26), comment cites owner decision 2026-11-01; pinned by test |
| `lib/motion/nav.ts` | Closes menu from computed display, not hard-coded width | ✓ VERIFIED | `getComputedStyle(toggle).display === "none"` (:38); CSS breakpoint single source |
| `lib/contrast-tokens.test.ts` | Vitest token guard | ✓ VERIFIED | Widened in 849c762: pairs + token-coverage scan + SCRUB pin; 35/35 with fit-guard tests pass |
| `e2e/mobile-fit.spec.ts` + `lib/mobile-fit-guard.ts` | Playwright fit guard | ✓ VERIFIED (present/wired) | Shared predicates, 1440 + 200% coverage; never executed at HEAD — see SC4 |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `app/globals.css` `.scrub` | `lib/motion/spine.ts` `SCRUB_IDLE` | Equality pinned at 0.9 | ✓ WIRED | Test parses both values; both 0.9 at HEAD |
| `app/globals.css` 1099px breakpoint | `lib/motion/nav.ts` | Computed display of toggle | ✓ WIRED | nav.ts:38 reads `getComputedStyle(toggle).display` |
| `lib/contrast-tokens.test.ts` | `app/globals.css` (+cyber.css) `:root` | Reads `:root` tokens | ✓ WIRED | `rootTokens` parses `:root` block; coverage scan reads `color: var(--x)` |
| `e2e/mobile-fit.spec.ts` | `lib/mobile-fit-guard.ts` | Import + source injection into page | ✓ WIRED | `CARD_HELPERS` rebuilds predicates via `new Function` in page; vitest pins same source |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Vitest token + fit guards pass at HEAD | `node node_modules/vitest/vitest.mjs run lib/contrast-tokens.test.ts lib/mobile-fit-guard.test.ts` | 2 files, 35 tests passed, 732ms | ✓ PASS |
| Playwright fit guard / harness / tsc / lint / build at HEAD | — | Not run (full suites forbidden) | ? SKIP → human |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| MOB-01 | aimee-52-01 | Card text meets AA at 320-1920px | ✓ SATISFIED | Token guard (widened) + 35/35 run; CSS unchanged since measured runs |
| MOB-02 | aimee-52-01 | No escape/sideways scroll 320-1920px + 200% | ✓ SATISFIED | Fit guard widened (200%, clip, 1440) present/wired; harness 0/0 on saved run |
| MOB-03 | aimee-52-01 | ≥44px targets ≤768px | ✓ SATISFIED | globals.css 44px rules; harness 0 of 54 undersized |
| MOB-04 | aimee-52-01 | Guards + harness zero defects + gates pass | ? NEEDS HUMAN | Guards present; vitest pass; e2e/harness/gates unrun at HEAD |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `app/cyber.css` | whole file | D-03 pattern absent (no `minmax(0,1fr)`, only two `overflow:hidden` at 739/748) while CONTEXT claims it applied | ⚠️ Warning | Owner item; measured audits report 0 overflow, so not a FAIL |

### Human Verification Required

See `human_verification` frontmatter: HEAD gates run, P5/decisions 2, 3, 4/P6, UAT 11 defects 1 and 4, plus the HEAD MOB-04 harness/gate run (behavior_unverified_items).

### Gaps Summary

No truth failed. The 849c762 fix strengthens SC1 (pair coverage, token-coverage scan, 0.9 pin — verified passing 35/35 at HEAD) and SC2 (in-repo 200% text, direct rect clip detection, 1440x900 — present and wired, execution unobserved). It voids nothing. What remains unproven is SC4's execution half: the stricter guard has never run at HEAD, the saved harness output predates HEAD (1656+564 incomplete nodes), and full gates were not run in this refresh. Owner items (P5, 2, 3, 4, P6, UAT 11 defects 1+4, D-03 cyber.css) stay open per assignment; UAT says answered while SUMMARY says blocked — left for the owner.

---
_Verified: 2026-11-26T16:43:00Z_
_Verifier: gsd-verifier (HEAD 849c762, source inspection + targeted guard-test run; no full suites)_
