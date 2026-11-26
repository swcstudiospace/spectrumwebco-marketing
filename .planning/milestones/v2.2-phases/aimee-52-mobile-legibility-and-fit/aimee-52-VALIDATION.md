---
phase: aimee-52-mobile-legibility-and-fit
slug: mobile-legibility-and-fit
status: gaps_found
nyquist_compliant: false
wave_0_complete: true
created: "2026-11-26"
refresh_status: current_tree_reassessed_partial
refresh_task: Validate52 Nyquist refresh
refresh_correlation: validate52-2026-11-26
---

# Phase 52 — Nyquist validation

Coverage audit of plan `aimee-52-01` `must_haves` (MOB-01..MOB-04,
`.planning/milestones/v2.2-REQUIREMENTS.md` lines 150–157; MOB-02/MOB-03 marked `[x]` shipped,
MOB-01/MOB-04 still `[ ]`) against behavior tests on the **current tree**
(HEAD `9214d5d`). There was no prior `aimee-52-VALIDATION.md`; this is the first.
`verification.status` is `stale` (covered file `aimee-52-01-SUMMARY.md` moved since the verifier last
ran; additionally `git log` shows `app/globals.css` changed by phases 59–62 — `3f3e5ff`, `7a9dde7`,
`a5ea4cf` — after the last full verification at `35dd8bc`/`bb70a9a`) and `nyquist_compliant`
stays `false`: the vitest token guard is freshly green, but the browser gates, the render-level
contrast sweep and the full gates were not re-executed here. Historical signal
(`aimee-52-VERIFICATION.md` final run 2026-11-19: 6,008 cards, 6 p05 flags re-measured 5.5–9.1:1
and recorded as backdrop-sampling false positives) is adopted as cited evidence, **not** inherited
as a re-verified result — the saved run files survive in this directory
(`mob01-phone-2026-11-18/final-f21e4ac-plus-fixes-*.json`,
`aimee-52-audit-result-2026-11-18.json`) and corroborate the per-viewport `cardFailP05: 0`, but
re-running the sweep is out of scope for this refresh. Owner decisions P5, 2, 3, 4 and P6, the
MOB-04 harness-at-HEAD question and the `cyber.css` D-03 claim stay open (see Warnings).

Fresh current-tree evidence (this refresh):

- `npx vitest run lib/contrast-tokens.test.ts` → **1 file, 18/18 passed** (0.7 s test time).
- `npx playwright test e2e/mobile-fit.spec.ts --list` → **107 tests enumerated**
  (15 pages × 7 viewports + 2 header tests at 1024×768). Enumerated only; not executed —
  execution needs a built server and is a browser gate out of scope for this refresh.
- Source re-read at HEAD: `--muted: #675c88` (`app/globals.css:18`),
  `--violet-500: #8b5cf6` / `--violet-600: #7137ea` text path (`app/globals.css:10-11`),
  `.scrub { opacity: 0.9 }` (`app/globals.css:772-778`) equals `SCRUB_IDLE = 0.9`
  (`lib/motion/spine.ts:26`),
  `.chapter__inner` card binding with dark-chapter overrides (`app/globals.css:845`, `:1263-1274`),
  hamburger `@media (max-width: 1099px)` (`app/globals.css:2529`),
  `getComputedStyle(toggle).display === "none"` (`lib/motion/nav.ts:38`),
  `minmax(0, 1fr)` grids and `overflow-wrap: anywhere` in `globals.css`/`news.css`/`members.css`,
  44px rules at `app/globals.css:2809-2871` (≤768px).
- `grep "color: var(--violet-500)" app/` → exactly one hit:
  `.site-footer__icon` (`app/globals.css:2122`), a 16px SVG icon, not text. Measured
  `#8b5cf6` on white = **4.23:1** — passes WCAG non-text (3:1), would fail text (4.5:1).
- `grep minmax|min-width: 0|overflow-wrap|grid-template app/cyber.css` → **zero hits**: `cyber.css`
  is skin-only at HEAD (HUD/badge restyle only, e.g. `app/cyber.css:568-597`); the shared layout
  in `app/globals.css` carries the overflow pattern. This falsifies the PLAN Task 2 / SUMMARY
  frontmatter claim that the pattern was applied "in cyber.css" — behaviour is covered, the
  file claim is drift (W-1).
- Pinned MOB-01 run files confirmed present and non-empty in the phase dir:
  `mob01-phone-2026-11-18/final-f21e4ac-plus-fixes-summary.json`
  (1440×900: 149 cards, `cardFailP05: 0`, `unsettledSteps: 0`),
  `scripts/audit/run-audit.mjs` + `scripts/responsive-rest-contrast.mjs` both present
  (harness restored to the repo per owner decision 52-3 — see W-2).
- Not re-run here: full `npx vitest run`, `npx tsc --noEmit`, `npm run lint`, keyless build,
  the e2e execution, and the phone/desktop contrast sweep. The swarm wave gates own those.

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 5.1.1 (`lib/**/*.test.ts`); @playwright/test on bundled Chromium (`testDir: "e2e"`) |
| **Config file** | `vitest.config.mts`, `playwright.config.ts` |
| **Quick run command** | `npx vitest run lib/contrast-tokens.test.ts` |
| **Full phase command** | `npx vitest run lib/contrast-tokens.test.ts && npm run test:e2e -- e2e/mobile-fit.spec.ts` (e2e enumerated, not executed, in this refresh) |
| **Estimated runtime** | vitest about 1 s for this file; e2e is a multi-minute browser gate |

## Requirement Verification Map

| Req | Behaviour | Automated test | Status |
|-----|-----------|----------------|--------|
| MOB-01 | Every text on a card meets WCAG AA (4.5:1, or 3:1 large text) at 320–1920px; fix in tokens/shared components. | Token leg re-run here: `lib/contrast-tokens.test.ts` 18/18 (5 light tokens × 3 light surfaces + 3 dark tokens on `--night`). Render leg: cited, not re-run — `mob01-phone-2026-11-18/final-f21e4ac-plus-fixes-*.json` (149/151/156/164 cards per viewport, `cardFailP05: 0`) and the 2026-11-19 orchestrator run (17 routes at 768×1024 + 15 at 320×700/390×844, 6,008 cards, 6 flags re-measured 5.5–9.1:1 as false positives). Card binding re-read at HEAD (`.chapter__inner` ink / moon in dark chapters, `:845`/`:1263-1274`). | ⚠️ token leg green (re-run); render leg cited-not-re-run; guard blind spot W-3 (no violet-500 usage assertion — the one `color:` hit is a non-text icon at 4.23:1) |
| MOB-02 | No chip/tag/badge/bubble extends outside its card; no sideways scroll 320–1920px or at 200% text. | `e2e/mobile-fit.spec.ts` enumerated 107 (15 pages × 320/360/390/414/768/1024/1920, rect-based escape checks + scrollWidth guard, zero page errors) — exists, not browser-executed here. Overflow pattern re-read at HEAD: `minmax(0, 1fr)` grids, `min-width: 0`, `overflow-wrap: anywhere`, wrapping chips/badges in `globals.css`/`news.css:93,332`/`members.css:207,337`; dead `.case-study-breadcrumb` absent (no hits in `app/`). 200%-text leg rests on the saved harness run (`aimee-52-audit-result-2026-11-18.json`: 200% text 6 pages, 0 overflowing, 12 sr-only exempt) — not re-run. | ⚠️ present, enumerated, not browser-run; 200% leg artefact-cited only |
| MOB-03 | Interactive targets ≥44px by 44px at 768px and below. | Source re-read at HEAD: 44px `min-height` rules in the ≤768px block (`app/globals.css:2809-2871`, plus `app/members.css:911`, `app/news/news.css:664`). Harness leg cited, not re-run: restored harness 18 pages, 0 of 54 undersized (2026-11-18). No standalone committed test pins the 44px rule — coverage is harness-only (owner decision P6 on inline text-link targets under 44px stays **blocked**, SUMMARY Unit 5B). | ⚠️ source-verified; no committed automated guard (harness-only, not re-run) |
| MOB-04 | Playwright audit harness reports zero contrast/overflow/card-escape defects on the final build; e2e spec guards overflow; tsc/lint/vitest/keyless build pass. | Guards present at HEAD: `lib/contrast-tokens.test.ts` (re-run 18/18) + `e2e/mobile-fit.spec.ts` (enumerated 107, not executed). Harness scripts present in repo: `scripts/audit/run-audit.mjs`, `scripts/responsive-rest-contrast.mjs` — the "zero defects" claim rests on saved runs, not a HEAD re-run. Full gates (tsc/lint/vitest-full/build) not re-run here. Owner decisions P5 (animated motion counts as at-rest), 2 (`.final__floor` decorative escape), 3 (harness lives in repo), 4 (1920px + 200% evidence sufficient), P6 stay **blocked**; UAT 11 defects 1 and 4 (owner phone look, `docs/OWNER-ACTIONS-v2.2.md` §4b) stay **human-needed** (SUMMARY Unit 5B, unchanged). | ⚠️ guards present; zero-defect + gates legs cited-not-re-run; owner/human items open |

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 52-01-01 | 01 | 3 | MOB-01 | T-52-01 | CSS tokens only; scroll-scrub opacity affects presentation, no data crosses (bound verified equal: `.scrub` 0.9 = `SCRUB_IDLE` 0.9) | unit | `npx vitest run lib/contrast-tokens.test.ts` | ✅ | ✅ green (re-run 18/18) |
| 52-01-02 | 01 | 3 | MOB-02, MOB-03 | T-52-01 | Layout-only change; escape checks are client-side rect reads | e2e | `npm run test:e2e -- e2e/mobile-fit.spec.ts` | ✅ | ⚠️ present, enumerated 107, not executed |
| 52-01-03 | 01 | 3 | MOB-04 | T-52-02 | `getComputedStyle` reads the page's own element; accepted risk per PLAN | unit-typecheck | `npx tsc --noEmit` (not re-run); nav read re-verified at HEAD (`nav.ts:38`) | ✅ | ⚠️ source-verified; tsc not re-run |
| 52-01-04 | 01 | 3 | MOB-01 | — | N/A | unit | `npx vitest run lib/contrast-tokens.test.ts` | ✅ | ✅ green (re-run 18/18) |
| 52-01-05 | 01 | 3 | MOB-02, MOB-04 | — | N/A | e2e | `npm run test:e2e -- e2e/mobile-fit.spec.ts` | ✅ | ⚠️ present, enumerated 107, not executed |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Row accounting (5 rows): 2 re-run green (token guard via Tasks 1 and 4), 3 present-but-not-executed
(browser gate ×2, tsc leg). No failing test, no missing artifact, no broken key link was found on
the current tree. Key links re-verified: (1) `.scrub` opacity = `SCRUB_IDLE` = 0.9 — note the PLAN's
0.72 is superseded by the owner decision 2026-11-01 (SUMMARY Unit 5B), so the artifact text
"defines SCRUB_IDLE = 0.72" is stale while the key link itself holds; (2) the 1099px CSS breakpoint
drives `nav.ts`; (3) `lib/contrast-tokens.test.ts` reads `:root` of `globals.css` (+ `cyber.css`,
superset of the key-link text); (4) the fit spec runs under `npm run test:e2e`.

## Manual-Only Verifications

| Behaviour | Requirement | Why Manual | Test Instructions |
|-----------|-------------|------------|-------------------|
| Owner phone look: hero text panel vs 3D tower on `/` at 390px (UAT 11 defect 1) and pale hero object behind headline on `/case-studies/autonogrammer` at 390px (defect 4) | MOB-01, MOB-02 | Visual judgement on the owner's own phone; no automated test covers it | Owner fills the "Phone layout" row of `docs/OWNER-ACTIONS-v2.2.md` §4b on each phone; defects 2, 3, 5, 6 remain closed (HUD hidden <900px since 07a2c3d) |
| Owner decisions P5, 2, 3, 4, P6 | MOB-04 | Policy/acceptance calls (motion-as-at-rest, decorative `.final__floor` escape, harness-in-repo, 1920px+200% sufficiency, inline text-link targets) — no code test can close them | Owner answers recorded in `aimee-52-UAT.md` tests 1–5; all five stay **blocked** per SUMMARY Unit 5B until adopted |
| Render-level AA on real cards at 320–1920px (the 6,008-card sweep) | MOB-01 | Needs a built server + scroll sweep harness; multi-minute browser run out of scope here | `node scripts/responsive-rest-contrast.mjs` (and `scripts/audit/run-audit.mjs`) against a local build; expect 0 p05 failures, 0 unsettled steps |
| Fit guard execution + full gates | MOB-04 | Browser gate needs built server; full suites are the orchestrator's wave gates | `npm run test:e2e -- e2e/mobile-fit.spec.ts` (107 tests); `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, keyless `npm run build` |

## Warnings

- **W-1 (doc drift, D-03 file claim):** PLAN Task 2 and the SUMMARY frontmatter claim the overflow
  pattern was applied in `app/cyber.css`; at HEAD `cyber.css` contains zero layout-pattern hits
  (skin-only). Behaviour coverage via `globals.css` is intact — this is a documentation/file-claim
  drift, not a behaviour failure. Owner/HUMAN follow-up: correct the claim or apply the pattern.
- **W-2 (D-08 superseded):** PLAN + first SUMMARY text say the audit harness "stays outside the
  repository (`/tmp/swc-audit`)"; the harness was restored into the repo by commit `20d3425`
  (owner decision 52-3) as `scripts/audit/run-audit.mjs` + `scripts/responsive-rest-contrast.mjs`.
  The MOB-04 harness-at-HEAD question therefore remains open in the sense that the "zero defects"
  verdict has not been re-produced at HEAD by these scripts — the committed verdict rests on the
  saved 2026-11-18/19 runs.
- **W-3 (MOB-01 guard blind spot):** `lib/contrast-tokens.test.ts` asserts token pairs, not usage.
  It would pass if `--violet-500` (#8b5cf6, 4.23:1 on white) were used as card *text*. The removed
  19th "not promoted to a text token" case is not reinstated; today's only `color:` hit is the
  non-text footer icon (4.23:1 passes WCAG non-text 3:1). No BLOCKER — MOB-01's card-text behaviour
  holds at HEAD — but the "never text" invariant is enforced only by code review, not by this test.
- **W-4 (post-verification drift):** `app/globals.css` changed in phases 59–62 (shared cards,
  cinematic stages) after the 2026-11-19 verification. The overflow/44px/card-binding rules were
  re-read at HEAD above, but no browser run at HEAD confirms them; any byte-level change to those
  blocks re-opens MOB-02/MOB-03 in fact until the e2e gate is executed at HEAD.

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none outstanding)
- [x] No watch-mode flags
- [x] Feedback latency < 10s for vitest (0.7 s test time for this file)
- [ ] `nyquist_compliant: true` — **not set**: token guard freshly green (18/18) and fit spec
  enumerated (107), but the render-level contrast sweep, e2e execution, 200%-text leg, full gates
  and owner phone checks were not re-executed here, and `verification.status` is `stale`.

**Approval:** not a current Nyquist pass. Fresh reassessment over HEAD `9214d5d` (token guard
18/18 re-run; e2e enumerated 107; key links `.scrub`/`SCRUB_IDLE` = 0.9, 1099px/nav and
overflow/44px patterns re-read at HEAD). Open: browser-executed fit + contrast gates at HEAD,
owner decisions P5/2/3/4/P6, UAT 11 phone-look defects 1 and 4, and the W-1/W-3 doc/guard drift.
No prior VALIDATION.md sign-off to supersede; `aimee-52-VERIFICATION.md` (`human_needed`) is
untouched by this refresh.
