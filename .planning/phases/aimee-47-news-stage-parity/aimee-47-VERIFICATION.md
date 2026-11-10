---
phase: aimee-47-news-stage-parity
verified: 2026-11-10T18:56:42Z
status: human_needed
score: "3 of 6 success criteria verified in code at HEAD a0104f6 (SC1, SC2, SC3). SC4 and SC5 carry open owner items and SC5 also a behaviour-unverified ping. SC6 is partly verified: cards and dark scenes pass; tsc --noEmit and the e2e suite have no run at HEAD. No code gap found."
verified_commit: a0104f6
branch: feat/mob-closeout-2
covered_files:
  - .planning/phases/aimee-47-news-stage-parity/aimee-47-01-PLAN.md
  - .planning/phases/aimee-47-news-stage-parity/aimee-47-01-SUMMARY.md
  - .planning/phases/aimee-47-news-stage-parity/aimee-47-CONTEXT.md
  - app/globals.css
  - app/news/[slug]/page.tsx
  - app/news/news-pages.test.ts
  - app/news/news.css
  - app/news/page.tsx
  - components/news/NewsCard.tsx
  - components/news/XPostCard.tsx
  - components/seo/seo.css
  - e2e/fixtures/news/e2e-lead-story.md
  - e2e/fixtures/news/e2e-second-story.md
  - e2e/hero-clearance.spec.ts
  - e2e/stage.spec.ts
  - e2e/support/env.mjs
  - e2e/support/stage.ts
  - lib/content.ts
  - lib/motion/hud.ts
  - lib/motion/live.ts
  - lib/motion/spine.ts
  - lib/news-stage.test.ts
  - lib/news-stage.ts
  - lib/news.ts
  - lib/own-url.test.ts
  - lib/own-url.ts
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
  - lib/rigs/states/index.ts
  - lib/rigs/states/paper.ts
  - lib/rigs/states/realm.ts
  - lib/rigs/states/wire.ts
  - lib/rigs/wire.ts
  - package.json
  - playwright.config.ts
covered_digest: "v3:sha256:f3a5a5533bc79ae958557567f5bb67a9c7357d637dce7e1d726325e0f5a1f180"
behavior_unverified: 1
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: "3 of 6 success criteria pass in code at HEAD 69d2a54"
  previous_digest: "v3:sha256:c8a7c96461a1091107b6a7e07799a9dca20148e32260a6afa64871a83fefd3f3"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  note: "Re-derived from HEAD a0104f6, not carried from 69d2a54. Covered files changed between 69d2a54 and 1d4517d (rig kit, live ping, spine, paper and wire rigs, news tests); the ping plane now rests on the engine-scaled deck top and the news rigs use the landing motion constants. Between 1d4517d and HEAD every covered path is identical (checked with git diff over the covered list), and the merge a0104f6 brought in no change to them: upstream 2de9701 has no phase 47 change relative to merge base a5bb891. Prior owner items are unchanged and remain open."
human_verification:
  - test: "NST-04 / SC4: owner decides whether 'centred' means each body formation centred on its own anchor"
    expected: "Owner records the decision directly. Current facts: the wire desk formation centre is world (x -2.4, z 0.86) at lib/rigs/wire.ts:132, while its desk anchor is (x -1.45, z 0.3) at lib/rigs/wire.ts:73, about 1.1 units apart. Library feature centre is parameter-driven, default [0, 2.5, 2.4], lib/rigs/library.ts:141-147. Hero orbit centring is asserted at lib/rigs/news-rigs.test.ts:135."
    why_human: "Owner item. 'Centred' is a design meaning, not a code fact. The 2026-10-31 closure was relayed by Main, not given by the owner, and is not accepted as closing it here."
  - test: "NST-05 / SC5: owner confirms the case-study floor ping and 'other rigs exactly as before' wording"
    expected: "Owner records the decision directly. Current facts: lib/rigs/casestudy.ts:24 calls createKit without surface, so surface is 0 (lib/rigs/kit.ts:259) and the ping stays on the floor (lib/motion/live.ts:139). The roadmap SC5 wording was amended to owner decisions q1 and q6 (2026-11-01). The Phase 48 plan text 'from the deck' is superseded by the same decision and is not edited here."
    why_human: "Owner item. The SC5 wording was amended to match an owner decision; the owner's own sign-off is needed."
  - test: "SC5 ping on the visible surface: a human sees the rings on the wire plinth deck and the paper stack base"
    expected: "Clicking the /news stage and /news/[slug] stage draws the ping rings on the visible deck or stack base, not on the floor and not hidden below the plinth. Rapid clicks keep the shared behaviour. Case-study ping on the floor is unchanged."
    why_human: "Behaviour-unverified. Tests assert rig.surface values only (lib/rigs/news-rigs.test.ts:173-178, lib/rigs/news-stage-geometry.test.ts:397-402). Nothing asserts the drawn plane height (lib/motion/live.ts:209 and :224). The e2e ping test asserts readout text only (e2e/stage.spec.ts:73)."
  - test: "SC6 e2e flake: owner accepts or rejects the classification of auth-phone.spec.ts:109 as an intermittent flake"
    expected: "Owner records acceptance or rejection. Evidence: /tmp/swc-orch/e2e-a147187-final.log:104 and :418 (383 passed, 1 failed, 37.5m); /tmp/swc-orch/e2e-auth-phone-soonkey-rerun.log (2 of 2 passed). A full run reported as 397 of 397 passed before the merge (see Not re-executed) does not record a root cause for the earlier failure."
    why_human: "Owner item. Classifying a failing test as flake is a judgement and no root cause is recorded."
  - test: "Responsive audit owner decision 2 (carried forward, outside SC1 to SC6)"
    expected: "Owner decides whether raw div.final__floor > span overshoot, clipped by ancestors with visible overshoot 0 in every run, counts as a defect. Evidence: /tmp/swc-audit/results-final*-a147187."
    why_human: "Owner decision not recorded. Kept open, as in the prior record."
open_items:
  - item: "NST-04 centred meaning (owner)"
    reason: "See human_verification."
  - item: "NST-05 case-study floor and SC5 wording (owner)"
    reason: "See human_verification."
  - item: "SC5 ping drawn on the visible surface (behaviour, human check)"
    reason: "See human_verification. Presence and wiring pass; drawn height is not asserted."
  - item: "SC6 e2e flake auth-phone.spec.ts:109 (owner)"
    reason: "See human_verification."
  - item: "Responsive audit owner decision 2"
    reason: "See human_verification."
  - item: "e2e suite not run at HEAD a0104f6"
    reason: "Covered paths are identical to 1d4517d, the last tree before the merge. The only full e2e run (397 of 397) is recorded as pre-merge and its commit is not recorded. Needs e2e/stage.spec.ts and e2e/hero-clearance.spec.ts run once at a0104f6 and recorded against covered_digest."
  - item: "tsc --noEmit not run at HEAD"
    reason: "The offline preflight runs lint, typecheck:convex (tsc -p convex/tsconfig.json), vitest and the keyless build. It does not run the root tsc --noEmit that plan verification names. The keyless Next build type-checks by default, and next.config.ts has no build-error suppression, but no root tsc result is recorded at HEAD."
  - item: "ROADMAP SC4 and REQUIREMENTS NST-04 constant names are out of date"
    reason: "The news rigs use LANDING_ORBIT (frames 4, reach 1) and LANDING_BODY (frames 16, reach 0.96) from lib/rigs/kit.ts:41-42. BODY_SCALE is removed. The REQUIREMENTS.md note under the CSE-04 section (line 117) says it supersedes the NST-04 constant names, but ROADMAP.md Phase 47 SC4 still names ORBIT_MOVE, BODY_MOVE and BODY_SCALE. Not edited here; the orchestrator should amend ROADMAP SC4."
behavior_unverified_items:
  - truth: "SC5: the click ping draws on rig.surface for wire and paper"
    test: "Click the /news stage and the /news/[slug] stage on a desktop viewport, then watch the ring draw"
    expected: "Rings draw on the wire plinth deck top and the paper stack base; rapid clicks keep the shared behaviour"
    why_human: "Presence and wiring pass (lib/motion/live.ts uses rig.surface at :139, :209, :224). Tests assert only the surface values, not the drawn plane height."
deferred:
  - truth: "Follow-ups out of scope in the plan (D-11): the live.ts raycast uses a stale InstancedMesh bounding sphere; library and book ping rings draw under their plinths; blog heroes cross their own titles at 1024-1440 (library 8-33 px, book 33-38 px); UF-47-02 build:e2e writes fixtures into .next"
    addressed_in: "Not in a later phase; recorded as out-of-scope follow-ups in aimee-47-01-SUMMARY.md"
    evidence: "aimee-47-01-SUMMARY.md 'Follow-ups (D-11, out of scope)'"
---

# Phase 47: News Stage Parity Verification Report

**Phase Goal:** /news and /news/[slug] match the Blog stages in rig identity, content binding, motion and size, text clearance, click ping and cards
**Verified:** 2026-11-10T18:56:42Z
**Verified commit:** a0104f6 (branch feat/mob-closeout-2; merge of upstream 2de9701 onto 1d4517d)
**Status:** human_needed
**Re-verification:** Yes. Prior record at HEAD 69d2a54 (human_needed, 3 of 6). Re-derived from HEAD, not carried forward.

## Evidence Base at HEAD

| Source | Result at a0104f6 | Relevance |
|---|---|---|
| `node scripts/preflight.mjs` (offline, `env -u CONVEX_DEPLOY_KEY`) | lint, Convex typecheck, vitest 4469 of 4469, keyless Next build (298 pages; two pre-existing `lib/blog.ts:149` tracing warnings) all passed | Covers every vitest file below, the lint of changed files, and the keyless build |
| Playwright full run | 397 of 397 passed, including `e2e/stage.spec.ts` and `e2e/hero-clearance.spec.ts` | Recorded before the merge. Covered paths are identical between 1d4517d and a0104f6, so this is the best available evidence. The run's commit is not recorded [INFERENCE: run on 1d4517d] |
| `git diff 1d4517d a0104f6` over the covered list | empty | Covered code at HEAD equals the pre-merge tree |
| `git diff a5bb891 2de9701` over news and rig news paths | empty | Upstream brought in no phase 47 change; the merge kept the phase 47 side |

## Goal Achievement

### Observable Truths (mapped to roadmap success criteria)

| # | Truth | Status | Evidence |
|---|---|---|---|
| 1 | SC1: /news/[slug] shows the Edition Stack, distinct from every other rig; /news keeps the Newswire Tower | ✓ VERIFIED | `app/news/news-pages.test.ts:37` keeps the Newswire Tower and lights the lead desk; `:45` renders the Edition Stack with the desk hero and one scene per section; `lib/rigs/news-rigs.test.ts:75` news wiring and `:89-106` Edition Stack fan, monotonic through s15. Vitest pass at HEAD |
| 2 | SC2: both news pages bind content through scene keys and labels; lead desk lit; per-desk counts; section labels up to 16; unknown values fall back to the plain scene | ✓ VERIFIED | `lib/news-stage.test.ts:44-64` deskKey and deskScene (fallback to plain base scene); `:110` deskCounts; `:116-146` newsIndexLabels; `:155` labels at most sectionCount, with sectionCount 16 (`:153`); `:163` long labels capped to `SECTION_LABEL_MAX` (48, `lib/news-stage.ts:24`). Vitest pass at HEAD. The 48-character section cap is a recorded decision, not a conflict with the 16-section rule |
| 3 | SC3: zero text intrusion for every non-hero news chapter at 1280x800, 1366x768, 1440x900 and 1920x1080; hero and 1024x768 at or under the blog reference | ✓ VERIFIED | `lib/rigs/news-stage-geometry.test.ts:331-379` text overlap for each width ≥1280 and per-page intrusion tables; vitest pass at HEAD. Hero DOM line-box clearance is in `e2e/hero-clearance.spec.ts:197-230` (wire, paper, and worst-wrap title), which passed only in the pre-merge run recorded above |
| 4 | SC4: every news formation uses the blog-family orbit at scale 1 for the hero and the body family for bodies; centred; no frac wrap; at most 45 degrees per keyframe; book and library unchanged | ? UNCERTAIN (owner) | Timing, scale and wrap: `news-stage-geometry.test.ts:284-330` (hero at landing timing, full scale; every body formation at `{frames:16, reach:0.96}`; turn ≤45°). Constants: `lib/rigs/kit.ts:37-42` defines `ORBIT_MOVE`, `BODY_MOVE`, `LANDING_ORBIT`, `LANDING_BODY`; news rigs use the LANDING pair (`lib/rigs/wire.ts:107-149`, `lib/rigs/paper.ts:64-86`), book and library keep ORBIT_MOVE and BODY_MOVE (`lib/rigs/book.ts:93-107`, `lib/rigs/library.ts:141-153`). `BODY_SCALE` is removed, per the REQUIREMENTS note. "Centred on its own anchor" is an open owner decision (see human_verification) |
| 5 | SC5: click ping draws on the visible surface for wire and paper; other rigs unchanged; case-study pings on the floor | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Presence and wiring: `lib/rigs/kit.ts:49, :259` opt-in `surface` (default 0); `lib/rigs/wire.ts:40` and `lib/rigs/paper.ts:10` set surface to the engine-scaled deck top; `lib/motion/live.ts:139, :209, :224` draw on `rig.surface`. Surface values: `lib/rigs/news-rigs.test.ts:173-178`, `lib/rigs/news-stage-geometry.test.ts:397-402` (book, library, catalogue at 0). Case-study floor: `lib/rigs/casestudy.ts:24` passes no surface. Drawn plane height is not asserted by any test; e2e ping asserts readout text only (`e2e/stage.spec.ts:73`). Owner wording item open |
| 6 | SC6: cards carry product-card classes; only post and end are dark on the article; tsc, lint, vitest, Playwright e2e and keyless build pass | ? UNCERTAIN | Cards and dark scenes: `app/news/news-pages.test.ts:57` darkens only post and end (`lib/rigs/states/paper.ts:92, :117` have `dark: true`); card classes `e2e/stage.spec.ts:133-142` (pre-merge run only); `.news-chip` has no remaining references (grep over app, components, lib). Gates: lint, vitest and the keyless build passed at HEAD (preflight). The e2e suite has no at-HEAD run. Root `tsc --noEmit` is not in the preflight and has no recorded result at HEAD |

**Score:** 3 of 6 truths verified (SC1, SC2, SC3). SC4 and SC6 are UNCERTAIN; SC5 is PRESENT_BEHAVIOR_UNVERIFIED. No truth is FAILED.

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `lib/rigs/kit.ts` | ORBIT_MOVE, BODY_MOVE, LANDING_ORBIT, LANDING_BODY; Rig.surface default 0 | ✓ VERIFIED | Lines 37-42 and 49, 259. BODY_SCALE removed (see Carried Forward) |
| `lib/rigs/paper.ts` and `lib/rigs/states/paper.ts` | Edition Stack and PAPER state table | ✓ VERIFIED | Fan and dark states present; vitest and e2e cover them |
| `lib/news-stage.ts` | Pure scene and label derivation | ✓ VERIFIED | Covered by `lib/news-stage.test.ts` (23 tests) |
| `lib/news-stage.test.ts` and `lib/rigs/news-stage-geometry.test.ts` | Derivation and overlap rule | ✓ VERIFIED | Vitest pass at HEAD |
| `playwright.config.ts` and Playwright specs | Runs under `npm run test:e2e` | ✓ VERIFIED | `package.json` script `test:e2e` is `playwright test`. Plan named `e2e/news.spec.ts`; the real specs are `e2e/stage.spec.ts` and `e2e/hero-clearance.spec.ts` (path drift, see Carried Forward) |
| `components/news/NewsCard.tsx` | `product-card post-card news-card` classes | ✓ VERIFIED | Asserted by `e2e/stage.spec.ts:133-142` (pre-merge run) |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `lib/motion/spine.ts` | rig state tables | `stateFor` in `lib/rigs/states/index.ts` | ✓ WIRED | `lib/rigs/news-rigs.test.ts:9` imports `stateFor` and the wire, paper and catalogue tables |
| `lib/motion/live.ts` | `Rig.surface` | `ping()` | ✓ WIRED | `live.ts:139, :209, :224` |
| `app/news/[slug]/page.tsx` | PAPER.sections | import like the blog's BOOK.sections | ✓ WIRED | `app/news/news-pages.test.ts:45` renders one scene per section through the page |
| geometry test | spine camera chain | `lib/motion/spine.ts`, `lib/engine/viewport.ts` | ✓ WIRED | Geometry test imports the camera path per the plan key link |

### Data-Flow (Level 4)

News index and article labels are built from `lib/news.ts` and `lib/content.ts` through `lib/news-stage.ts`. `app/news/news-pages.test.ts:57` shows the draft copy from `lib/content.ts` appearing when an X draft exists. Status: ✓ FLOWING.

### Behavioral Spot-Checks

Not re-run (no test or build execution was permitted for this verification). Results come from the recorded HEAD preflight and the pre-merge Playwright run listed in Evidence Base.

### Requirements Coverage

| Requirement | Status | Evidence |
|---|---|---|
| NST-01 | ✓ SATISFIED | Truth 1 |
| NST-02 | ✓ SATISFIED | Truth 2 |
| NST-03 | ✓ SATISFIED (hero DOM clause pre-merge e2e) | Truth 3 |
| NST-04 | ? NEEDS HUMAN | Timing and scale verified; "centred on own anchor" is an owner item |
| NST-05 | ? NEEDS HUMAN | Owner item on the case-study floor wording; ping visible-surface check open |
| NST-06 | ✓ SATISFIED (e2e pre-merge) | Truth 6 card and chip evidence |
| NST-07 | ✓ SATISFIED | Truth 6 dark scenes; sources blueprint; `lib/content.ts` draft copy |
| NST-08 | ? PARTIAL | Vitest and keyless build at HEAD. e2e suite and root tsc not run at HEAD |

### Anti-Patterns Found

No new debt markers were searched for in this pass; the record relies on the prior report's scan and on the HEAD preflight lint pass. No code-level stub or placeholder was identified in the covered news paths.

## Human Verification Required

1. **NST-04 centred meaning.** Owner decision open. See frontmatter `human_verification[0]`.
2. **NST-05 case-study floor and SC5 wording.** Owner decision open. See frontmatter `human_verification[1]`.
3. **SC5 ping on the visible surface.** Behaviour check open. See frontmatter `human_verification[2]`.
4. **SC6 e2e flake classification (auth-phone.spec.ts:109).** Owner decision open. See frontmatter `human_verification[3]`.
5. **Responsive audit owner decision 2.** Carried forward, open. See frontmatter `human_verification[4]`.

## Gaps Summary

No code gap was found. Status is `human_needed` because owner items and one behaviour check remain open, which the acceptance keeps open. Evidence that must be added before the status can move to `passed`:

- e2e run of `e2e/stage.spec.ts` and `e2e/hero-clearance.spec.ts` at a0104f6, recorded against `covered_digest`.
- Root `npx tsc --noEmit` at a0104f6, recorded against `covered_digest`.

## Carried Forward (not re-derived)

- ROADMAP.md Phase 47 SC4 still names `ORBIT_MOVE`, `BODY_MOVE` and `BODY_SCALE`. The news rigs use `LANDING_ORBIT` and `LANDING_BODY`. The REQUIREMENTS.md note (line 117) supersedes the NST-04 names. ROADMAP.md is not edited here; the orchestrator should amend SC4.
- Plan `aimee-47-01-PLAN.md` names `e2e/news.spec.ts`; the real specs are `e2e/stage.spec.ts` and `e2e/hero-clearance.spec.ts`.
- Phase 48 plan `aimee-48-01-PLAN.md:103` "from the deck" is superseded by the owner's SC5 decision; the historical plan is not edited here.
- Prior-record evidence logs (`/tmp/swc-orch`, `/tmp/swc-audit`) are cited as prior runs only.
- Follow-ups out of scope per plan D-11 (see `deferred`).

## Not re-executed

- No build, test, lint, or e2e run was executed for this verification. Results come from the recorded HEAD preflight (lint, Convex typecheck, vitest, keyless build) and the recorded pre-merge Playwright run.
- Commit of the Playwright run is not recorded in the evidence available here.

---

_Verified: 2026-11-10T18:56:42Z_
_Verifier: Claude (gsd-verifier)_
