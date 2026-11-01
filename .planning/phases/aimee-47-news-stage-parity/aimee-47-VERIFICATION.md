---
phase: aimee-47-news-stage-parity
verified: 2026-10-31T15:43:39Z
status: passed
score: "6/6 roadmap success criteria verified (SC4 under the owner's binding interpretation of 'centred'; SC5 fixed in ede0145)"
covered_files:
  - .planning/phases/aimee-47-news-stage-parity/aimee-47-01-PLAN.md
  - .planning/phases/aimee-47-news-stage-parity/aimee-47-01-SUMMARY.md
  - app/globals.css
  - app/news/[slug]/page.tsx
  - app/news/news-pages.test.ts
  - app/news/news.css
  - app/news/page.tsx
  - components/news/NewsCard.tsx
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
covered_digest: "not-regenerated: verification.fingerprint was not run in this read-only pass; the 7b06010 digest is superseded"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: "4/6"
  gaps_closed:
    - "SC5 / NST-05 other-rigs clause: casestudy rig surface lifted by 914669a was reverted by ede0145 (lib/rigs/casestudy.ts:22 now has no surface argument)"
    - "news-rigs.test.ts ping guard edited to match the regression: now admits wire and paper only (lib/rigs/news-rigs.test.ts:174)"
    - "casestudy-stage-contract.test.ts pinned the deck ping: the assertion is removed (lib/rigs/casestudy-stage-contract.test.ts:178)"
    - "NST-04 'centred': owner decision recorded (binding, relayed by Main); requirement satisfied under the owner's interpretation"
  gaps_remaining: []
  regressions: []
  notes: "Refreshed at HEAD 6fa66c2 (branch feat/autonomous-quality-closeout). Commits since the 7b06010 baseline that touch covered code: 6d5fd98 (copy only, lib/content.ts), ede0145 (ping surface, three lines in lib/rigs), 6fa66c2 (README only). No covered news, NST rig geometry, NewsCard, news CSS or e2e NST spec changed since the baseline except as listed. Evidence is the run logs named below plus code read in this pass. No test, build, lint or e2e was re-run."
human_verification_resolved:
  - item: "NST-04 'centred' meaning"
    decision: "Accept the current layout. 'Centred' means each formation is centred on its own anchor: the wire desk formation (lib/rigs/wire.ts:128-133) and the library feature's own centre (lib/rigs/library.ts:141-146). No code change."
    accepted_by: "Owner, relayed by Main"
    accepted_at: "2026-10-31T15:43:39Z"
    requirement_wording: "REQUIREMENTS.md NST-04 (line 85) still reads 'centred' and 'book and library use them, value-identical'. Amending that wording is a GSD workflow item and has NOT been done here."
---

# Phase 47: News Stage Parity Verification Report

**Phase Goal:** /news and /news/[slug] match the Blog stages in rig identity, content binding, motion and size, text clearance, click ping and cards.
**Verified:** 2026-10-31T15:43:39Z
**Status:** passed
**Re-verification:** Yes. The previous gaps_found record (4/6, SC5 failed) is refreshed at HEAD 6fa66c2. SC5 is now met. SC4 is met under the owner's interpretation.

Scope: read-only. No vitest, playwright, tsc, eslint, build or preflight was run in this pass. Behaviour evidence is the cited run logs in /tmp/swc-orch/.

## Goal Achievement

### Observable Truths (Roadmap Success Criteria)

| # | Criterion | Status | Evidence |
|---|-----------|--------|----------|
| 1 | /news/[slug] shows the Edition Stack, distinct from every other rig; /news keeps the Newswire Tower (NST-01) | ✓ VERIFIED | `app/news/[slug]/page.tsx:67` `rig="paper"`; `app/news/page.tsx:30` `rig="wire"`. `app/news/news-pages.test.ts:38` asserts `data-rig="wire"` and `:47` asserts `data-rig="paper"`. `lib/rigs/meta.ts:37` labels paper "Edition Stack". No diff to `lib/rigs/paper.ts`, `lib/rigs/states/paper.ts`, `lib/rigs/wire.ts` or `lib/rigs/states/wire.ts` since the baseline. |
| 2 | Scene-key and label binding mirrors the blog; unknown values fall back to plain scene (NST-02) | ✓ VERIFIED | `lib/news-stage.ts:17-20` `deskScene` returns `base.desk` or the plain base. `lib/news-stage.ts:24` `SECTION_LABEL_MAX = 48`. `lib/news-stage.ts:75` labels `sectionCount` sections. `lib/rigs/states/paper.ts:4` `sections: 16`. `lib/news-stage.test.ts:151-169` covers the section-count cap and the label clamp. Vitest 196 files / 4031 tests passed (`/tmp/swc-orch/vitest-after-swarm15.log`, same code as ede0145). |
| 3 | Zero text intrusion for non-hero chapters at four widths; hero and 1024x768 at or under blog reference (NST-03) | ✓ VERIFIED | `lib/rigs/news-stage-geometry.test.ts:71-77` `VIEWPORTS` = 1920x1080, 1440x900, 1366x768, 1280x800, 1024x768. The geometry test passed in the vitest run above. `app/globals.css:2410` `@media (max-width: 899px)` holds the mobile-only rules, so the canvas layout is untouched. The e2e run `/tmp/swc-orch/e2e-copy-rig-after.log` covers `e2e/mobile-fit.spec.ts` (rc=0). **Carried, not re-read:** the hero-clearance spec result cited by the prior record (`mobile-after-14px.log`, 98 passed) was not in this pass's file set. |
| 4 | ORBIT_MOVE at scale 1 for hero, BODY_MOVE with BODY_SCALE for body, "centred", no frac wrap, at most 45 degrees per keyframe; book and library keep their values (NST-04) | ✓ VERIFIED (owner interpretation) | Constants: `lib/rigs/kit.ts:36-38` (`ORBIT_MOVE {6, 0.4}`, `BODY_MOVE {8, 0.5}`, `BODY_SCALE 0.72`). Hero orbit is `ring(3.25, 2.45)` at `lib/rigs/library.ts:139`, centred on the origin, with `ORBIT_MOVE` at :140. "Centred" per owner: each formation is centred on its own anchor. Wire desk anchor: `lib/rigs/wire.ts:128-133`, centre `[-2.4, boardY+rows, 0.86]` ± 0.36 radius, `BODY_SCALE` at :132, `BODY_MOVE` at :134. Library feature centre: `lib/rigs/library.ts:141-146`, centre `c` from state `extra.feature` (`lib/rigs/states/library.ts:15-17, 28`), default `[0, 2.5, 2.4]` at :142. Guards: hero centroid |x|,|z| < 0.05 at `lib/rigs/news-rigs.test.ts:134-150`; no wrap jump per keyframe at `:152-166`; 45-degree yaw per keyframe and ping-reach radius at `lib/rigs/news-stage-geometry.test.ts:247-261`. Note, not a finding: `library.ts:145,158` and `book.ts:105` pass a literal `0.72` where `BODY_SCALE` exists; `library.ts:4` does not import `BODY_SCALE`. The value is identical. Also, `news-rigs.test.ts:122-132` bounds body centroid x only one-sidedly (< 0.4). Both are facts the owner has accepted. |
| 5 | Click ping on the plinth deck or stack base; other rigs ping as before (NST-05) | ✓ VERIFIED | News half: `lib/rigs/kit.ts:45` `surface: number`; `kit.ts:257` `surface: options.surface ?? 0`; `wire.ts:37` `surface: WIRE.deck`; `paper.ts:6` `surface: PAPER.base`. Ping reads `rig.surface` at `lib/motion/live.ts:138, 199, 214`. Other-rigs half: `lib/rigs/casestudy.ts:22` is `createKit({ floor: 4.2, unitIdle: CASESTUDY_IDLE })` with no surface, so it takes the default 0. `lib/rigs/engine.ts:71` is 0. `grep surface:` across `lib/rigs` and `lib/motion` finds only wire, paper and kit default. Before 914669a, `casestudy.ts:39` was `createKit({ floor: 4.2 })`, so the surface is unchanged from the pre-change baseline. `lib/motion/live.ts` and `lib/rigs/kit.ts` changed since 914669a^ only in loop cancellation and disposal, not in surface or floor. Guard: `lib/rigs/news-rigs.test.ts:170-177` admits surface > 0 only for wire and paper, else 0 for every rig name. Reach: `news-stage-geometry.test.ts:247-261`. Fixed by ede0145 (`git show ede0145`: casestudy surface removed, guard and contract pin reverted). E2E: `e2e/stage.spec.ts:83-103` covers the ping on /news and the lead story only. |
| 6 | Cards carry product-card classes; only post and end are dark on article; tsc, lint, vitest, e2e and keyless build pass (NST-06, NST-07, NST-08) | ✓ VERIFIED | `components/news/NewsCard.tsx:14-18` returns `product-card post-card news-card` (plus lead and compact variants). `app/news/news.css:10-18` holds the `.news-card--lead` rules. Dark article scenes: `lib/rigs/states/paper.ts:59` (`post`) and `:83` (`end`); `:67` `sources` is `blueprint: true`. Gates: vitest 196 files / 4031 passed (`vitest-after-swarm15.log`). `/tmp/swc-orch/preflight-ede0145.log`: lint 0 errors (1 warning in `lib/meetings-plan-sms.test.ts`, untouched by this work), `ok build`, `gated commit ede0145`. The Playwright run `/tmp/swc-orch/e2e-copy-rig-after.log` on the tree that became ede0145: 114 passed, 1 flaky, rc=0 (see advisory). |

**Score:** 6/6 criteria verified. SC4 holds under the owner's binding interpretation. SC5 was fixed at ede0145.

### Required Artifacts

| Artifact | Status | Details |
|----------|--------|---------|
| `lib/rigs/kit.ts` (ORBIT_MOVE, BODY_MOVE, BODY_SCALE, surface default 0) | ✓ VERIFIED | `kit.ts:36-38, 45, 257`. |
| `lib/rigs/wire.ts`, `lib/rigs/library.ts`, `lib/rigs/book.ts` | ✓ VERIFIED | Formations as cited under SC4. |
| `lib/rigs/paper.ts`, `lib/rigs/states/paper.ts` | ✓ VERIFIED | Edition Stack, surface `PAPER.base`. |
| `lib/rigs/casestudy.ts` | ✓ VERIFIED | `:22` has no surface argument (fixed in ede0145). |
| `lib/rigs/news-rigs.test.ts` | ✓ VERIFIED | `:170-177` title and body agree: only wire and paper have a surface. |
| `lib/rigs/casestudy-stage-contract.test.ts` | ✓ VERIFIED | `:175-181` "reaches every cube" no longer pins a deck surface. |
| `components/news/NewsCard.tsx`, `app/news/news.css` | ✓ VERIFIED | Product-card classes. |
| `app/globals.css` | ✓ VERIFIED | Mobile rules inside `@media (max-width: 899px)` at `:2410`. |
| `lib/content.ts` | ✓ VERIFIED | News export unchanged; 6d5fd98 touches copy elsewhere. |
| `lib/rigs/meta.ts`, `lib/rigs/states/realm.ts` | ✓ VERIFIED | Paper and wire labels unchanged. |

### Key Link Verification

Not re-run from plan frontmatter. Links checked: `live.ts` `ping()` reads `Rig.surface` (`live.ts:138, 199, 214`); `kit.ts` `finish()` returns `surface` (`kit.ts:257`); `app/news/[slug]/page.tsx` imports `PAPER.sections` (verified in prior pass, unchanged).

### Data-Flow Trace (Level 4)

Not applicable to the changed inputs. News data still flows through `lib/news.ts` and the e2e fixtures, neither changed.

### Behavioral Spot-Checks

Skipped by instruction (read-only pass). Behaviour evidence is the run logs above. No single named test was run here. `behavior_unverified: 0`.

### Probe Execution

No probes declared for this phase.

### Requirements Coverage

| Requirement | Status | Evidence |
|-------------|--------|----------|
| NST-01 | ✓ SATISFIED | SC1. |
| NST-02 | ✓ SATISFIED | SC2. |
| NST-03 | ✓ SATISFIED | SC3. |
| NST-04 | ✓ SATISFIED (owner interpretation) | SC4. Owner decision recorded in frontmatter `human_verification_resolved`. REQUIREMENTS.md wording not amended (GSD workflow item). |
| NST-05 | ✓ SATISFIED | SC5. News surface at `kit.ts:45`, `wire.ts:37`, `paper.ts:6`; other rigs at default 0; guard `news-rigs.test.ts:170-177`. |
| NST-06 | ✓ SATISFIED | SC6. |
| NST-07 | ✓ SATISFIED | SC6. Only post and end are dark. |
| NST-08 | ✓ SATISFIED | Guards exist (`news-rigs.test.ts`, `news-stage-geometry.test.ts`, `news-stage.test.ts`, `e2e/stage.spec.ts`). Cited run logs passed at ede0145 (vitest, preflight, e2e with one flaky test that passed on retry). |

**Orphaned requirements:** none. REQUIREMENTS.md maps NST-01..NST-08 to Phase 47 only.

## Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `lib/rigs/news-rigs.test.ts` | 170-177 | Previously a guard edited to match a regression | Resolved | Now matches its title. |
| `lib/rigs/casestudy.ts` | 22 | Previously a news-only ping surface on the case study rig | Resolved (ede0145) | Other rigs unchanged. |
| `lib/rigs/casestudy-stage-contract.test.ts` | 175-181 | Previously pinned the deck ping | Resolved (ede0145) | Assertion removed. |
| `lib/rigs/library.ts` | 145, 158 | Literal `0.72` where `BODY_SCALE` exists | ℹ️ Info | Same value. Owner accepted the layout. Not a gap. |
| `lib/rigs/news-rigs.test.ts` | 122-132 | Centroid guard is one-sided (x < 0.4) | ℹ️ Info | Owner accepted the layout. Not a gap. |

No TODO, FIXME, TBD or XXX markers in the changed hunks.

## Advisory (not gaps)

1. **Flaky e2e test.** `e2e/stage.spec.ts:145` "news cards link stories and share the pointer spotlight" failed once on `.style.getPropertyValue("--sx")` (`/tmp/swc-orch/e2e-copy-rig-after.log`) and passed on retry #1. Run exit was 0, with 114 passed and 1 flaky. The test covers NST-06 card behaviour, so a stable re-run is worth having. It does not change the status.
2. **REQUIREMENTS.md NST-04 wording** still says "centred" and "book and library use them, value-identical". The owner's interpretation is recorded here; the wording amendment is a GSD workflow item not done in this pass.
3. **Hero-clearance spec** result is carried from the prior record (`mobile-after-14px.log`), not re-read in this pass.
4. **Case study ping coverage.** The e2e ping test covers /news and the lead story only. The other-rigs clause is covered by the unit guard `news-rigs.test.ts:170-177`, not by e2e.
5. **covered_digest** was not regenerated (read-only pass; `verification.fingerprint` not run).

## Human Verification

None outstanding. The only prior human item (NST-04 "centred") is resolved by the owner's binding decision: accept the current layout, with "centred" meaning centred on each formation's own anchor.

## Gaps Summary

None. SC5's other-rigs clause, which the prior record failed, is fixed at ede0145. SC4 is satisfied under the owner's interpretation. All other criteria were verified against code and the cited logs.

---

_Verified: 2026-10-31T15:43:39Z_
_Verifier: the agent (gsd-verifier)_
