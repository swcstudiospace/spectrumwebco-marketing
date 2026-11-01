---
phase: aimee-47-news-stage-parity
verified: 2026-11-01T08:40:43Z
status: human_needed
score: "5 of 6 success criteria verified in code and logs; SC4 and SC5 closed by recorded owner decisions; SC6 e2e clause open (final run 383 of 384, one out-of-scope failure, rerun 2 of 2 passed); HEAD a147187 (code HEAD 28e19a9)"
covered_files:
  - .planning/phases/aimee-47-news-stage-parity/aimee-47-01-PLAN.md
  - .planning/phases/aimee-47-news-stage-parity/aimee-47-01-SUMMARY.md
  - app/globals.css
  - app/news/[slug]/page.tsx
  - app/news/news-pages.test.ts
  - app/news/news.css
  - app/news/page.tsx
  - components/news/NewsCard.tsx
  - components/seo/seo.css
  - e2e/fixtures/news/e2e-lead-story.md
  - e2e/fixtures/news/e2e-second-story.md
  - e2e/hero-clearance.spec.ts
  - e2e/stage.spec.ts
  - lib/content.ts
  - lib/motion/hud.ts
  - lib/motion/live.ts
  - lib/motion/spine.ts
  - lib/news-stage.test.ts
  - lib/news-stage.ts
  - lib/news.ts
  - lib/rigs/book.ts
  - lib/rigs/casestudy-stage-contract.test.ts
  - lib/rigs/casestudy.ts
  - lib/rigs/engine.ts
  - lib/rigs/kit.ts
  - lib/rigs/library.ts
  - lib/rigs/meta.ts
  - lib/rigs/news-rigs.test.ts
  - lib/rigs/news-stage-geometry.test.ts
  - lib/rigs/paper.ts
  - lib/rigs/states/casestudy.ts
  - lib/rigs/states/paper.ts
  - lib/rigs/states/realm.ts
  - lib/rigs/states/wire.ts
  - lib/rigs/wire.ts
  - package.json
  - playwright.config.ts
covered_digest: "v3:sha256:fca5f4d997067f689d7287c25e66bd426a54f51a6adf579522745cb248e5aae9"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: "4 of 6 at HEAD e453dcc (code HEAD 28e19a9), digest v3:sha256:abf36bbd1d494939119004a4f618f5453bf9251d5bce7bdc5f257e400b9fcf3f"
  gaps_closed:
    - "SC4 / NST-04 wording: REQUIREMENTS.md:85 now states the owner-accepted meaning (centred on its own anchor, owner decision 2026-10-31)"
    - "SC5 other-rig half / NST-05: REQUIREMENTS.md:86 and ROADMAP.md:400 now state the case-study floor ping per owner decisions q1 and q6 (2026-11-01)"
    - "Phase 48 'from the deck' plan text (aimee-48-01-PLAN.md:103): superseded by owner decisions q1 and q6; historical plan not edited; no longer open"
  gaps_remaining:
    - "SC6 e2e clause: the final full Playwright run at a147187 is 383 passed, 1 failed of 384 (e2e/auth-phone.spec.ts:109, not covered code). Targeted rerun 2 of 2 passed. No clean full run is recorded, and the flake classification is not an owner decision."
  regressions: []
  notes: "Re-verified at HEAD a147187 with the uncommitted closeout changes in the working tree: app/globals.css, components/seo/seo.css, .planning/REQUIREMENTS.md and .planning/ROADMAP.md. Code HEAD is 28e19a9: git diff --stat 28e19a9 HEAD over app components lib e2e package.json playwright.config.ts next.config.ts is empty, so no covered code changed by commit after 28e19a9. The closeout changed app/globals.css (digest abf36 was computed before that edit) and components/seo/seo.css, which is now in covered_files because Breadcrumbs.tsx imports it and the news pages render Breadcrumbs (app/news/page.tsx:41, app/news/[slug]/page.tsx:107). Digest over the list without seo.css is v3:sha256:42219885ea99bf9b894fa7b459d739c173c054eb10cac542a390114c038f8fa4; with it, v3:sha256:fca5f4d997067f689d7287c25e66bd426a54f51a6adf579522745cb248e5aae9 (recorded). covered_files and covered_digest computed with node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint plus the covered files."
owner_decisions:
  - item: "NST-04 centred meaning"
    decision: "Owner accepted that centred means each formation is centred on its own anchor: wire desk formation (lib/rigs/wire.ts:128-134) and library feature centre (lib/rigs/library.ts:141-147). No code change. Wording now in REQUIREMENTS.md:85."
    accepted_by: "Owner, relayed by Main"
    accepted_at: "2026-10-31T15:43:39Z"
  - item: "SC5 case-study ping (owner q1 and q6)"
    decision: "Owner q1 removed the case-study surface (ede0145), so the case-study ping stays on the floor (lib/rigs/casestudy.ts:22 has no surface argument). Owner q6 keeps the floor ping. No code change. Wording now in REQUIREMENTS.md:86 and ROADMAP.md:400."
    accepted_by: "Owner, relayed by Main"
    accepted_at: "2026-11-01"
  - item: "Phase 48 plan text 'from the deck' (aimee-48-01-PLAN.md:103)"
    decision: "Superseded by owner decisions q1 and q6: the click ping reaches the cubes from the floor for the case study, not from the deck. The historical plan is not edited."
    accepted_by: "Owner, relayed by Main"
    accepted_at: "2026-11-01"
human_verification:
  - item: "SC6 e2e clean run (OPEN)"
    reason: "/tmp/swc-orch/e2e-a147187-final.log: 383 passed, 1 failed of 384. The failure is e2e/auth-phone.spec.ts:109 (390x844 disabled Soon key, tap outside viewport, log lines 104 and 420). Targeted rerun /tmp/swc-orch/e2e-auth-phone-soonkey-rerun.log: 2 of 2 passed. The closeout CSS is scoped to min-width 900px or .news-figure__caption a (globals.css:1205, :2668; seo.css:35), so it does not reach a 390px sign-in page [INFERENCE from selectors]. The flake classification is the orchestrator's; no root cause is recorded and it is not an owner decision. To close: a clean full Playwright run at the closeout tree, or an owner decision recorded in owner_decisions that accepts the classification. Not marked passed."
  - item: "Responsive audit owner decision 2 (OPEN; not one of the six criteria)"
    reason: "Audit runs (/tmp/swc-audit/results-final*-a147187) record raw overshoot of div.final__floor > span (escape_raw 1 on / at all widths) clipped by ancestors, with visible overshoot 0 in every run. Owner decision 2 is still open on whether this counts as a defect. Listed so the status rule holds; it does not change SC1 to SC6 results."
open_items:
  - item: "SC6 e2e clean run or owner acceptance of the auth-phone.spec.ts:109 flake"
    reason: "Final full run 383 of 384; rerun 2 of 2. See human_verification."
  - item: "Responsive audit owner decision 2 (div.final__floor > span raw overshoot)"
    reason: "Visible overshoot 0; owner has not decided whether it counts as a defect."
---

# Phase 47: News Stage Parity Verification Report

**Phase Goal:** /news and /news/[slug] match the Blog stages in rig identity, content binding, motion and size, text clearance, click ping and cards.
**Verified:** 2026-11-01T08:40:43Z
**Status:** human_needed (5 of 6 criteria verified; SC6 e2e clause open)
**Re-verification:** Yes. Prior record (HEAD e453dcc, code 28e19a9, digest abf36bbd) re-checked at HEAD a147187 with the uncommitted closeout changes in the working tree.

Scope: read-only. No vitest, playwright, tsc, eslint, build or preflight was run in this pass. Evidence is code read at file:line, git history, the uncommitted working-tree diff, and the logs in /tmp/swc-orch and /tmp/swc-audit named below.

Closeout changes in the working tree (uncommitted, `git status`):
- `.planning/REQUIREMENTS.md:85-86` and `.planning/ROADMAP.md:400`: NST-04, NST-05 and SC5 wording aligned with the owner decisions.
- `app/globals.css:1205-1213`: reduced-motion dark surface for `.chapter--step .chapter__inner` and `.chapter--dark .chapter__inner` at min-width 900px. `app/globals.css:2668-2671`: `.news-figure__caption a` padding-block 6px, inside the max-width 899px block opened at `:2419`.
- `components/seo/seo.css:35-46`: `.chapter--hero .breadcrumbs` gets `max-width: 100%` at `:45`, inside `@media (min-width: 900px)` at `:35`. The file is imported by `components/seo/Breadcrumbs.tsx:2`, and the news pages render that component at `app/news/page.tsx:41` and `app/news/[slug]/page.tsx:107`, so it is now in covered_files.

## Goal Achievement

### Observable Truths (Roadmap Success Criteria)

| # | Criterion | Status | Evidence |
|---|-----------|--------|----------|
| 1 | /news/[slug] shows the Edition Stack, distinct from every other rig; /news keeps the Newswire Tower (NST-01) | ✓ VERIFIED | `app/news/[slug]/page.tsx:67` `rig="paper"`; `app/news/page.tsx:30` `rig="wire"`. `app/news/news-pages.test.ts:38` asserts `data-rig="wire"`, `:47` asserts `data-rig="paper"`. Labels: `lib/rigs/meta.ts:35` Newswire Tower, `:37` Edition Stack (re-read this pass). No covered rig code changed since 28e19a9. |
| 2 | Scene-key and label binding mirrors the blog; unknown values fall back to plain scene (NST-02) | ✓ VERIFIED | `lib/news-stage.ts:17-20` `deskScene` returns `${base}.${key}` or the plain base; `lib/news-stage.ts:24` `SECTION_LABEL_MAX = 48`; `lib/news-stage.ts:75` labels up to `sectionCount` sections. `lib/rigs/states/paper.ts:4` `sections: 16`. `lib/news-stage.test.ts:57` describes `deskScene`, `:154` labels at most sectionCount sections, `:162` caps long labels on a word boundary. Vitest at a147187: 196 of 196 files, 4032 of 4032 tests (`/tmp/swc-orch/preflight-a147187-phase52.log:1484-1485`). |
| 3 | Zero text intrusion for non-hero chapters at four widths; hero and 1024x768 at or under blog reference (NST-03) | ✓ VERIFIED | Geometry: `lib/rigs/news-stage-geometry.test.ts:71` VIEWPORTS are 1920x1080, 1440x900, 1366x768, 1280x800, 1024x768; overlap suite `:270`; non-hero zero-intrusion at 1280 and wider `:277-289`; 1024 reference check `:291`. Passed in the 196-file vitest run at a147187 (`preflight-a147187-phase52.log:1484-1485`). **Hero clearance:** `/tmp/swc-orch/e2e-a147187-final.log:287-289` shows `e2e/hero-clearance.spec.ts:199`, `:210`, `:222` passed in the final run, which includes the closeout `seo.css` hero breadcrumb rule (`components/seo/seo.css:40-45`, the block the spec measures per the comment at `seo.css:30-34`). The earlier serial run at f53af40 (`/tmp/swc-orch/e2e-hero-f53af40.log:33-35`, 3 passed) remains consistent. **Responsive audit (advisory for layout):** `/tmp/swc-audit/results-final4-a147187/summary.md` (latest, after the reduced-motion surface rule at `app/globals.css:1205`): reduced motion at 1024, 1280, 1536 and 1920 px, 92 runs, 0 contrast failures, 0 card escapes, 0 visible-clip escapes, 0 overlaps. `results-final2-a147187/summary.md`: reduced motion at 320, 360, 390, 414 and 768 px, 115 runs, 0 contrast failures, 0 card escapes, 0 visible escapes, 0 overlaps. Normal-motion contrast counts sit on below-fold reveals and are not at-rest defects (see Advisory). |
| 4 | ORBIT_MOVE at scale 1 for hero, BODY_MOVE with BODY_SCALE for body, "centred", no frac wrap, at most 45 degrees per keyframe; book and library keep their values (NST-04) | ✓ VERIFIED (code; owner decision 2026-10-31) | Constants: `lib/rigs/kit.ts:36-38` (`ORBIT_MOVE {6, 0.4}`, `BODY_MOVE {8, 0.5}`, `BODY_SCALE 0.72`). News hero orbits: wire `lib/rigs/wire.ts:102-103` `ring(3.25, 2.3, 0.26)` with `ORBIT_MOVE` (used by `lib/rigs/states/wire.ts:18`); paper `lib/rigs/paper.ts:59-60` `ring(2.8, 1.7, 0.22)` with `ORBIT_MOVE` (used by `lib/rigs/states/paper.ts:39`, `:84`). Body formations with `BODY_MOVE` and `BODY_SCALE`: wire `lib/rigs/wire.ts:107-109, :115-117, :124-126, :132-134, :143-145`; paper `:66-68, :71-73, :81-83`. Wire desk formation, centred on its own anchor `[-2.4, boardY + rows[row], 0.86]` with radius 0.36: `lib/rigs/wire.ts:128-134`. Library feature formation, centred on its own feature point `c` (default `[0, 2.5, 2.4]`, `lib/rigs/library.ts:142`), scale 0.72 at `:145`, `BODY_MOVE` at `:147`. No `frac` call in `lib/rigs/wire.ts`, `lib/rigs/paper.ts` or `lib/rigs/library.ts`; `frac` appears in `lib/rigs/book.ts:3, :98` (book keeps its own values) and is defined at `lib/rigs/kit.ts:392`. Per-keyframe turn limit of 45 degrees tested at `lib/rigs/news-stage-geometry.test.ts:247-261`. Book and library timings tested at `lib/rigs/news-stage-geometry.test.ts:306-315`. The meaning of "centred" is the owner decision recorded in owner_decisions (2026-10-31); REQUIREMENTS.md:85 now states it. ROADMAP.md:399 keeps the criterion text unchanged and is satisfied by that meaning. |
| 5 | Click ping on the plinth deck or stack base; other rigs ping as before (NST-05) | ✓ VERIFIED (news half in code; other-rig half by owner decisions q1 and q6) | News half: `lib/rigs/kit.ts:45` `surface: number`; `kit.ts:257` `surface: options.surface ?? 0`; `lib/rigs/wire.ts:37` `surface: WIRE.deck` (0.56, `lib/rigs/states/wire.ts:11`); `lib/rigs/paper.ts:6` `surface: PAPER.base` (0.34, `lib/rigs/states/paper.ts:4`). The ping reads `rig.surface` at `lib/motion/live.ts:138, 199, 214`. Formations within ping reach: `lib/rigs/news-stage-geometry.test.ts:247-261`. Surface assertions: `lib/rigs/news-stage-geometry.test.ts:317-324` (news rigs on decks, book, library and catalogue on floor 0). Other rigs: `lib/rigs/news-rigs.test.ts:170-178` asserts only wire and paper have a surface greater than 0; `lib/rigs/engine.ts:71` is `surface: 0`. Case study: `lib/rigs/casestudy.ts:22` is `createKit({ floor: 4.2, unitIdle: CASESTUDY_IDLE })` with no surface, so the ping stays on the floor, as owner decisions q1 (ede0145) and q6 (2026-11-01) direct. REQUIREMENTS.md:86 and ROADMAP.md:400 now say so. The Phase 48 plan text at `.planning/phases/aimee-48-case-study-engine-stage/aimee-48-01-PLAN.md:103` ("reaches every cube from the deck") is superseded by q1 and q6 and is not edited. |
| 6 | Cards carry product-card classes; only post and end are dark on article; tsc, lint, vitest, e2e and keyless build pass (NST-06, NST-07, NST-08) | ✗ PARTIAL: all gates pass except one e2e failure in the final full run (SC6 e2e clause OPEN) | Cards: `components/news/NewsCard.tsx:14-18` `cardClass` returns `product-card post-card news-card` (lead: `news-card--lead`; compact: `product-card--compact`). `app/news/news.css:10` holds `.news-card--lead`. Dark scenes: `lib/rigs/states/paper.ts:59` (post) and `:83` (end), the only `dark: true` flags in that table; `:67` sources is `blueprint: true`. Gates at a147187 (`/tmp/swc-orch/preflight-a147187-phase52.log`): `ok lint` (line 19; 0 errors, one pre-existing warning at `lib/meetings-plan-sms.test.ts:1:64`, not a covered file); `ok typecheck:convex` (line 24); vitest 196 of 196 files and 4032 of 4032 tests (lines 1484-1485, `ok test` line 1489); `CONVEX_DEPLOY_KEY not set: building Next.js only` (line 1495); `ok build` (line 1684). The app-level type check runs inside `next build`: `scripts/build.mjs:124` runs `npx next build` and `next.config.ts` does not disable build type errors [INFERENCE from the build configuration]. Prior app tsc at 28e19a9: `/tmp/swc-orch/tsc-28e19a9.log` `tsc_rc=0`. **E2E:** `/tmp/swc-orch/e2e-a147187-final.log` has 383 passed, 1 failed of 384 (summary line 444). All news tests in that run passed: hero clearance `:287-289`, mobile-fit `/news` and `/news/e2e-lead-story` at 320, 360, 390, 414 and 768 `:301-362`, stage render for `/news`, `/news/e2e-lead-story`, `/blog`, `/blog/bots-vs-agents`, `/case-studies` and `/case-studies/ompos` `:369-374`, ping `/news` `:375`, card test `news cards link stories and share the pointer spotlight` `:384`. The one failure is `e2e/auth-phone.spec.ts:109` (`text sign-in, 390x844 ... disabled Soon key`, "Element is outside of the viewport", log lines 104 and 420), which is not covered code. Targeted rerun `/tmp/swc-orch/e2e-auth-phone-soonkey-rerun.log`: 2 of 2 passed. SC6 requires the Playwright suite to pass; a single full run with one failure does not show that, so this clause stays OPEN until a clean full run or an owner decision accepting the classification. |

**Score:** 5 of 6 criteria verified. SC4 and SC5 are closed by owner decisions recorded in owner_decisions, with REQUIREMENTS.md and ROADMAP.md aligned. SC6 is open on its e2e clause only.

### Deferred Items

None.

### Required Artifacts

| Artifact | Status | Details |
|----------|--------|---------|
| `lib/rigs/kit.ts` (constants, `surface` option and default 0) | ✓ VERIFIED | `kit.ts:36-38, 45, 257`. |
| `lib/rigs/wire.ts`, `lib/rigs/library.ts`, `lib/rigs/book.ts` | ✓ VERIFIED | Formations as cited under SC4. |
| `lib/rigs/paper.ts`, `lib/rigs/states/paper.ts` | ✓ VERIFIED | Edition Stack, surface `PAPER.base`, 16 sections, dark on post and end. |
| `lib/rigs/casestudy.ts` | ✓ VERIFIED | `:22` has no surface argument (ede0145, owner q1 and q6). Case-study surface count is 0. |
| `lib/rigs/news-rigs.test.ts` | ✓ VERIFIED | `:170-178` ping-surface suite: only wire and paper have a surface. |
| `lib/rigs/casestudy-stage-contract.test.ts` | ✓ VERIFIED | `:178-183` "reaches every cube" checks bounding radius only; no deck surface pinned. |
| `components/news/NewsCard.tsx`, `app/news/news.css` | ✓ VERIFIED | Product-card classes. |
| `app/globals.css` | ✓ VERIFIED | Reduced-motion dark surface at `:1205-1213` (min-width 900px). Mobile block `@media (max-width: 899px)` at `:2419`; figure caption padding at `:2668-2671` inside it. |
| `components/seo/seo.css` | ✓ VERIFIED | `.chapter--hero .breadcrumbs` max-width 100% at `:45` inside min-width 900px block at `:35`; ellipsis truncation kept. |
| `lib/content.ts` | ✓ VERIFIED | `site` export `:13-43`, `news` export `:1545-1670`, both untouched since f53af40. Changes since then (cd2424d, a0e7a01, 95377c6, 28e19a9) are inside `tools` (starts `:1708`); none is news copy. |
| `lib/rigs/meta.ts`, `lib/rigs/states/realm.ts` | ✓ VERIFIED | News labels `:35, :37` unchanged. |
| `e2e/hero-clearance.spec.ts` | ✓ VERIFIED | Unchanged since f53af40. Final run at a147187: 3 passed (`e2e-a147187-final.log:287-289`). |

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| `app/news/[slug]/page.tsx` | `lib/rigs/paper.ts` (Edition Stack) | `rig="paper"` at `:67` | ✓ WIRED |
| `app/news/page.tsx` | `lib/rigs/wire.ts` (Newswire Tower) | `rig="wire"` at `:30` | ✓ WIRED |
| `lib/news-stage.ts` | `lib/content.ts` `news` export | `import { news }` at `:2`; `news` is `:1545-1670`, untouched since f53af40 | ✓ WIRED |
| `lib/news.ts` | `lib/content.ts` `site` export | `import { site }` at `:5`; `site` is `:13-43`, untouched since f53af40 | ✓ WIRED |
| `lib/rigs/kit.ts` `surface` | `lib/motion/live.ts` ping | `rig.surface` at `live.ts:138, 199, 214` | ✓ WIRED |
| `components/seo/seo.css` | news hero trail | `Breadcrumbs.tsx:2` imports the stylesheet; `app/news/page.tsx:41` and `app/news/[slug]/page.tsx:107` render it | ✓ WIRED |

### Anti-Patterns Found

None in the covered changes. The closeout edits add CSS rules and wording only.

## Advisory (not gaps)

1. **Flaky e2e tests.** The e2e-a147187-final failure at `auth-phone.spec.ts:109` is listed under SC6. Earlier news card flake: `/tmp/swc-orch/e2e-copy-rig-after.log:125` (failed, passed on retry at `:128`, at HEAD ef9e938). The card test passed first time in the final run (`e2e-a147187-final.log:384`).
2. **Final e2e log has no HEAD header.** `e2e-a147187-final.log` header reads only the playwright start. It is tied to a147187 by file name and the closeout brief. Earlier logs `e2e-30-working.log` (HEAD 6fa66c2, overlaid 17 files) and `e2e-hero-f53af40.log` (overlaid 0 files) remain as history.
3. **Preflight tree state.** `preflight-a147187-phase52.log` ends with "note: tracked files are modified". The modified files are the closeout changes listed above.
4. **Audit normal-motion counts.** Normal-motion contrast counts (e.g. `results-final4-a147187` `/` at 1024x768: 21 of 254) sit on below-fold reveal elements measured while still fading. Reduced-motion rows for the same pages are 0. Normal-motion card-escape elements appeared in earlier runs (`results-final-a147187`: `/blog` 1280x800, `/tools/agent-swarm` 1920x1080; `results-final2-a147187`: `/case-studies` 1024x768, `/tools/omega` 1280x800; `results-final3-a147187`: `/guides` 1280x800). The matching reduced-motion rows show 0 card escapes, and `results-final4-a147187` (normal 1024 only) shows none. Normal 1280 and 1920 were not re-run after the last change, so this is recorded, not resolved.
5. **Stage labels.** `stage-label` elements are faded by design in normal motion (computed opacity 0.13 to 0.51). They are not card text, and reduced-motion runs show 0 failures.
6. **Touch targets (not an SC criterion).** The figure-credit link fix is at `app/globals.css:2668-2671`. The remaining `label.contact-pref__option > input` is a 22px glyph inside a 46px label; owner decision q2 makes the label the 44px target.
7. **Evidence corrections carried forward.** `mobile-after-14px.log` does not exist in `/tmp/swc-orch`. `vitest-after-swarm15.log` predates the ede0145 fix and is not cited as post-fix. `tsc-30.log` is 0 bytes and is not cited.

## Human Verification

Closed by recorded owner decisions (not open):
- SC4 / NST-04 meaning and wording: owner decision 2026-10-31; REQUIREMENTS.md:85 aligned.
- SC5 other-rig half / NST-05: owner decisions q1 and q6, 2026-11-01; REQUIREMENTS.md:86 and ROADMAP.md:400 aligned.
- Phase 48 plan text "from the deck" (`aimee-48-01-PLAN.md:103`): superseded by q1 and q6; historical plan not edited.

Open:
- **SC6 e2e clean run (OPEN).** Final full run 383 of 384, with the single failure at `e2e/auth-phone.spec.ts:109` outside covered code; targeted rerun 2 of 2 passed. Needs either a clean full Playwright run at the closeout tree, or an owner decision recorded in owner_decisions accepting the flake classification.
- **Responsive audit owner decision 2 (OPEN; outside the six criteria).** Raw overshoot of `div.final__floor > span` is clipped by ancestors (visible overshoot 0 in every run). Owner has not decided whether it counts as a defect.

## Gaps Summary

No code gaps. SC1, SC2, SC3, SC4 and SC5 are verified in code and logs, with SC4 and SC5 closed by owner decisions. SC6 gates (lint, convex typecheck, vitest 196 of 196 files and 4032 of 4032 tests, keyless build) pass at a147187; its e2e clause is open on one full-run failure outside covered code, which passed 2 of 2 on rerun.

Status is human_needed by the rules, because SC6's e2e clause is not verified by a passing run and no owner decision accepts it. The record moves to passed when either a clean full Playwright run is logged at the closeout tree, or an owner decision in owner_decisions accepts the auth-phone.spec.ts:109 classification. The responsive audit item (owner decision 2) also needs an owner answer before passed.

---

_Verified: 2026-11-01T08:40:43Z_
_Verifier: the agent (gsd-verifier)_
