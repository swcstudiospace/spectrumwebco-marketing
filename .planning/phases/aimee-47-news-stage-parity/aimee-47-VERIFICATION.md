---
phase: aimee-47-news-stage-parity
verified: 2026-10-31T13:49:21Z
status: gaps_found
score: "4/6 roadmap success criteria verified (SC4 needs an owner decision on centred; SC5 fails its other-rigs clause)"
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
covered_digest: "v3:sha256:19436d8e69caf5f699ea4c6cf7b7fa9d999b1d04ec8bfe7c5b4d56b76e5878c4"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: "4/6"
  gaps_closed: []
  gaps_remaining:
    - "SC5 other rigs ping exactly as before: casestudy rig surface lifted to CASESTUDY.deck by commit 914669a (PR #96)"
  regressions: []
  notes: "Re-verified at HEAD 7b06010 (branch feat/autonomous-quality-closeout). Covered code is clean in git (no uncommitted change under app, lib, components or e2e). Changes since the previous record at 2e4e988: fe2a962 and 7b06010 touch only the tools and Realm copy in lib/content.ts (hunks at lines 1828-2044, the news export at 1545-1707 is untouched) and a Realm refusal string. Since dea6f92 the only covered-path changes are the 14px mobile-only rules in app/globals.css (d297ee2), the realm count in lib/rigs/states/realm.ts (realm rig only), the hive, reactor, realm and tools strings in lib/rigs/meta.ts (wire and paper strings unchanged) and the Realm copy in lib/content.ts. No NST rig, news lib, news component, geometry test or NST spec changed since dea6f92. The digest changed because casestudy.ts and the casestudy contract test were added to the covered set and the 7b06010 content was recomputed with verification.fingerprint."
gaps:
  - truth: "SC5 / NST-05: a click on either news stage pings on the plinth deck or stack base, and other rigs ping exactly as before"
    status: failed
    reason: "The news half holds: kit.ts:45,257 defines Rig.surface (default 0), wire.ts:37 uses WIRE.deck, paper.ts:6 uses PAPER.base, and live.ts:138,199,214 draws the floor and ping from rig.surface. The other-rigs half fails. Commit 914669a (2026-10-27) set casestudy.ts:22 to surface: CASESTUDY.deck, so the case study ping moved from the floor (surface 0, the state before 914669a) to the deck. The same commit edited the guard at news-rigs.test.ts:174 to accept casestudy, though its title still says every other rig stays on the floor, and it added casestudy-stage-contract.test.ts:178-180, which pins the deck. No ROADMAP or REQUIREMENTS text for Phase 47 authorises moving the case study ping. Phase 48 SC5 (ping behaves exactly as before) and CSE-05 carry the same wording, so the change also breaks Phase 48 as written."
    artifacts:
      - path: "lib/rigs/casestudy.ts"
        issue: "line 22: createKit({ floor: 4.2, surface: CASESTUDY.deck, unitIdle: CASESTUDY_IDLE }). Before 914669a the call was createKit({ floor: 4.2 }) and the ping rested on the floor."
      - path: "lib/rigs/news-rigs.test.ts"
        issue: "lines 170-177: the guard expects casestudy surface > 0 (line 174), and its title says every other rig stays on the floor. The guard was edited to match the regression."
      - path: "lib/rigs/casestudy-stage-contract.test.ts"
        issue: "lines 178-181: asserts r.surface equals CASESTUDY.deck, which pins the changed behaviour."
    missing:
      - "Default fix (code): in lib/rigs/casestudy.ts:22 remove surface: CASESTUDY.deck so the case study rig takes the default surface 0. Change news-rigs.test.ts:174 to expect surface > 0 for wire and paper only, and drop casestudy from that list. Change casestudy-stage-contract.test.ts:178-181 to expect the floor (surface 0). Then re-run lib/rigs/news-rigs.test.ts, lib/rigs/casestudy-stage-contract.test.ts and e2e/stage.spec.ts for the case study ping."
      - "Alternative (owner decision only): if the owner wants a deck ping on case studies, amend the ROADMAP SC5 text of Phase 47 and Phase 48 and the REQUIREMENTS NST-05 and CSE-05 wording first. Until that amendment is recorded, the code contradicts the written criteria."
deferred: []
advisory: []
behavior_unverified_items: []
coincidental_reliance_items: []
human_verification:
  - test: "Owner decides what NST-04 'centred' means for body formations. Option (a): blog-family formations, each anchored to a part as the blog's library:feature is. Option (b): literal centring, centroid |x| near 0 for every body formation."
    expected: "The owner records (a) or (b) in the phase record. Under (a), NST-04 becomes VERIFIED. Under (b), wire:desks (lib/rigs/wire.ts:128-133, centroid x about -2.4 against desk tabs at x about -2.12) must be re-centred or re-anchored, the desks camera retuned in lib/rigs/states/wire.ts, lib/rigs/news-stage-geometry.test.ts and e2e/hero-clearance.spec.ts re-run, and the one-sided guard at news-rigs.test.ts:122-132 tightened to a per-formation bound."
    why_human: "ROADMAP SC4 and REQUIREMENTS NST-04 use 'centred' without defining it. The guard only asserts centroid x < 0.4. The blog's own library:feature formation has centroid about 2.33 (VALIDATION W-1). This is an owner design decision, not a code defect, and it does not gate the status by itself."
---

# Phase 47: News Stage Parity Verification Report

**Phase Goal:** /news and /news/[slug] match the Blog stages in rig identity, content binding, motion and size, text clearance, click ping and cards.
**Verified:** 2026-10-31T13:49:21Z
**Status:** gaps_found
**Re-verification:** Yes. The previous gaps_found record (4/6) is refreshed at HEAD 7b06010. SC5 remains failed on the same evidence.

Scope: read-only. No vitest, playwright, tsc, eslint, build or preflight was run in this pass. Behaviour evidence is the cited run logs and the 7b06010 preflight log at /tmp/swc-orch/preflight-final-7b06010.log.

## Goal Achievement

### Observable Truths (Roadmap Success Criteria)

| # | Criterion | Status | Evidence |
|---|-----------|--------|----------|
| 1 | /news/[slug] shows the Edition Stack, distinct from every other rig; /news keeps the Newswire Tower (NST-01) | ✓ VERIFIED | `app/news/[slug]/page.tsx:67` uses `rig="paper"`; `app/news/page.tsx:30` uses `rig="wire"`. `lib/rigs/paper.ts`, `lib/rigs/states/paper.ts`, `lib/rigs/wire.ts`, `lib/rigs/states/wire.ts` have no diff since dea6f92. `rigMeta.paper` = "Edition Stack" and `rigMeta.wire` = "Newswire Tower" (meta.ts:35, 37) are unchanged. |
| 2 | Scene-key and label binding mirrors the blog; unknown values fall back to plain scene (NST-02) | ✓ VERIFIED | `lib/news-stage.ts` (deskScene, sectionCount slice, `N more stories` label) and `lib/news.ts` have no diff since dea6f92. `PAPER.sections = 16` (`lib/rigs/states/paper.ts:4`) caps section labels; `SECTION_LABEL_MAX = 48`. `lib/news-stage.test.ts` and `app/news/news-pages.test.ts` are unchanged. Vitest 196 files / 4032 tests passed at 7b06010 (preflight log). |
| 3 | Zero text intrusion for non-hero chapters at four widths; hero and 1024x768 at or under blog reference (NST-03) | ✓ VERIFIED | `lib/rigs/news-stage-geometry.test.ts` (viewports at lines 72-76) is unchanged since dea6f92 and passed in the 7b06010 vitest run. `d297ee2` adds padding only inside `@media (max-width: 899px)` in `app/globals.css`, so the canvas layout is untouched. `e2e/hero-clearance.spec.ts` passed on the 14px CSS: `mobile-after-14px.log` 98 passed (mobile-fit, hero-clearance, case-study-layout). |
| 4 | ORBIT_MOVE at scale 1 for hero, BODY_MOVE with BODY_SCALE for body, "centred", no frac wrap, at most 45 degrees per keyframe; book and library keep their values (NST-04) | ? HUMAN (the word "centred") | Constants present: `lib/rigs/kit.ts:36-38` (`ORBIT_MOVE {6, 0.4}`, `BODY_MOVE {8, 0.5}`, `BODY_SCALE 0.72`). `wire.ts:128-133` and `library.ts:138-146` use them. The guard at `news-rigs.test.ts:122-132` is one-sided (centroid x < 0.4). See human_verification. |
| 5 | Click ping on the plinth deck or stack base; other rigs ping as before (NST-05) | ✗ FAILED (other-rigs clause) | News half VERIFIED: `kit.ts:45,257`, `wire.ts:37` (WIRE.deck), `paper.ts:6` (PAPER.base), `lib/motion/live.ts:138,199,214`; `e2e/stage.spec.ts:83-103` covers the ping on /news and the lead story. Other-rigs half FAILED: `casestudy.ts:22` sets `surface: CASESTUDY.deck` (commit 914669a). The only rigs with a non-zero surface are now wire, paper and casestudy; `engine.ts:71` is 0. See gaps. |
| 6 | Cards carry product-card classes; only post and end dark on article; tsc, lint, vitest, e2e and keyless build pass (NST-06, NST-07, NST-08) | ✓ VERIFIED | `components/news/NewsCard.tsx:15-17` returns `product-card post-card news-card` (+ lead and compact variants). Dark scenes in `lib/rigs/states/paper.ts`: `post` (line 59) and `end` (line 83) only; `sources` is `blueprint: true` (line 67). `.news-card` rules live only in `app/news/news.css`; `.news-chip` has no hits. Gates at 7b06010 from `/tmp/swc-orch/preflight-final-7b06010.log`: lint 0 errors (one unrelated warning in `lib/meetings-plan-sms.test.ts`); `typecheck:convex` ok; vitest 196 files / 4032 passed; keyless `next build` ok, including Next's TypeScript pass (`Finished TypeScript`); gated commit 7b06010. Playwright NST gates: `e2e/stage.spec.ts` ping, render, reduced motion, WebGL fallback, 404 and card classes passed in `/tmp/swc-auth/e2e-fix-run.log` (run at dea6f92; `stage.spec.ts` unchanged since); `hero-clearance` and mobile gates passed 98/98 on the 14px CSS. |

**Score:** 4/6 criteria verified. SC4 needs an owner decision on "centred". SC5 fails its other-rigs clause.

### Required Artifacts

| Artifact | Status | Details |
|----------|--------|---------|
| `lib/rigs/kit.ts` (ORBIT_MOVE, BODY_MOVE, BODY_SCALE, surface) | ✓ VERIFIED | Constants unchanged since dea6f92; `surface` default 0. |
| `lib/rigs/wire.ts`, `lib/rigs/library.ts`, `lib/rigs/book.ts` | ✓ VERIFIED | Use shared constants. |
| `lib/rigs/paper.ts`, `lib/rigs/states/paper.ts` | ✓ VERIFIED | Edition Stack, unchanged since dea6f92. |
| `lib/rigs/casestudy.ts` | ✗ WRONG | Line 22 sets `surface: CASESTUDY.deck`, breaking SC5's other-rigs clause. |
| `lib/rigs/news-rigs.test.ts` | ⚠️ WEAKENED | Lines 170-177: guard accepts casestudy > 0 under a title that says the opposite. |
| `lib/rigs/casestudy-stage-contract.test.ts` | ⚠️ PINS REGRESSION | Lines 178-181 assert the deck ping. |
| `components/news/NewsCard.tsx` | ✓ VERIFIED | Product-card classes. |
| `app/globals.css` | ✓ VERIFIED | `d297ee2` rules are inside `@media (max-width: 899px)` and touch no NST surface. |
| `lib/content.ts` | ✓ VERIFIED | Changes since 2e4e988 are in the tools and Realm exports (hunks 1828-2044). The news export (1545-1707) is unchanged. |
| `lib/rigs/meta.ts`, `lib/rigs/states/realm.ts` | ✓ VERIFIED | Changes are in hive, reactor, realm and tools strings and the Realm count. Wire and paper strings unchanged. |

### Key Link Verification

Not re-run from plan frontmatter. Key links in `aimee-47-01-PLAN.md` were checked in the prior pass and none of the changed inputs since then touch them: `spine.ts` to `states/index.ts` to the wire and paper tables; `live.ts` `ping()` reads `Rig.surface` (verified above); `app/news/[slug]/page.tsx` imports `PAPER.sections` (line 55, 60).

### Data-Flow Trace (Level 4)

Not applicable to the changed inputs: they are CSS, copy and rig geometry. News data continues through `lib/news.ts` and the e2e fixtures, which are unchanged.

### Behavioral Spot-Checks

Skipped. This pass was read-only by instruction (no vitest, playwright, tsc, eslint, build). Behaviour evidence is the cited run logs and the 7b06010 preflight. No single named test was run here. `behavior_unverified: 0`.

### Probe Execution

No probes declared for this phase. Not applicable.

### Requirements Coverage

| Requirement | Status | Evidence |
|-------------|--------|----------|
| NST-01 | ✓ SATISFIED | Criterion 1. |
| NST-02 | ✓ SATISFIED | Criterion 2. |
| NST-03 | ✓ SATISFIED | Criterion 3. |
| NST-04 | ? NEEDS HUMAN | Constants and formations present. "Centred" undefined in ROADMAP and REQUIREMENTS; owner decision. |
| NST-05 | ✗ BLOCKED (other-rigs clause) | News half satisfied. Case study ping moved to the deck by 914669a. |
| NST-06 | ✓ SATISFIED | Criterion 6. |
| NST-07 | ✓ SATISFIED | Criterion 6. Only post and end are dark; sources stays blueprint. |
| NST-08 | ✓ SATISFIED | Guards exist and the cited runs passed. The NST stage spec was last run at dea6f92; its inputs are unchanged since, and the later CSS change is mobile-only. |

**Orphaned requirements:** none. REQUIREMENTS.md maps NST-01..NST-08 to Phase 47 only, and all are declared in the plan.

## Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `lib/rigs/news-rigs.test.ts` | 170-177 | Test title says "leaves every other rig on the floor"; body expects casestudy surface > 0 | ⚠️ Warning | The guard was edited to match the regression rather than catch it. |
| `lib/rigs/casestudy.ts` | 22 | Non-news rig given the news-only deck ping surface | 🛑 Blocker (SC5) | Changes ping behaviour on another rig. |
| `lib/rigs/casestudy-stage-contract.test.ts` | 178-181 | Test pins the deck ping for casestudy | ⚠️ Warning | Keeps the regression green. |
| `e2e/news.spec.ts` (named in PLAN artifacts) | - | Path does not exist | ⚠️ Warning | News e2e coverage lives in `e2e/stage.spec.ts`, `e2e/hero-clearance.spec.ts` and the mobile specs. No roadmap criterion is affected. The PLAN artifact list is stale. |

No TODO, FIXME, TBD or XXX markers in the changed hunks. No debt-marker blocker.

## Human Verification Required

### 1. NST-04 "centred": which meaning is intended?

**Test:** Owner decides whether "centred" means (a) blog-family formations anchored to a part, like `library:feature`, or (b) literal centring (centroid near x = 0). Then checks `lib/rigs/wire.ts:128-133` (`wire:desks`, centroid x about -2.4).
**Expected:** Under (a), record it and NST-04 becomes VERIFIED. Under (b), re-centre `wire:desks` at x = 0 or re-anchor the desk tabs, re-tune the desks camera in `lib/rigs/states/wire.ts`, re-run `lib/rigs/news-stage-geometry.test.ts` and `e2e/hero-clearance.spec.ts`, and tighten `news-rigs.test.ts:122-132` to a per-formation bound.
**Why human:** ROADMAP SC4 and REQUIREMENTS NST-04 use "centred" without defining it. The guard is one-sided, and the blog's own feature formation is off-centre (centroid about 2.33).

## Gaps Summary

One code gap blocks the phase: SC5's "other rigs ping exactly as before" clause. Commit 914669a gave the case study rig a deck ping (`lib/rigs/casestudy.ts:22`) and edited the guard to match. Fix (default): remove `surface: CASESTUDY.deck` so the case study rig uses the default floor, restore the guard to wire and paper only, and update `casestudy-stage-contract.test.ts:178-181` to match. The owner may instead amend the SC5 wording of Phases 47 and 48 and NST-05 and CSE-05. That is an owner decision; until it is recorded, the code contradicts the written criteria. Phase 48 SC5 and CSE-05 are affected by the same commit and are not re-verified here.

NST-04 stays human_needed for the reason in the human section. It does not gate this status by itself. Status is gaps_found because rule 1 of the decision tree applies (a truth FAILED) and takes precedence over the human item.

---

_Verified: 2026-10-31T13:49:21Z_
_Verifier: the agent (gsd-verifier)_
