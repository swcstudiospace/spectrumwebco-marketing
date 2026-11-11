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
  - lib/rigs/states/paper.ts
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

> Orchestrator note (2026-11-04). The full Playwright run at e18d0aa passed `e2e/stage.spec.ts` (33 tests) and `e2e/hero-clearance.spec.ts` (3 tests). That is the DOM hero-clearance evidence this record lacked (previously only at a147187). The SC4 "centred" decision, the SC5 floor surface and the SC6 flake classification remain owner items. Status unchanged.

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

## Not Re-executed (per method)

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

No code gap.

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `lib/rigs/kit.ts` | ORBIT_MOVE, BODY_MOVE, LANDING_ORBIT, LANDING_BODY; Rig.surface default 0 | ✓ VERIFIED | Lines 37-42 and 49, 259. BODY_SCALE removed (see Carried Forward) |
| `lib/rigs/paper.ts` and `lib/rigs/states/paper.ts` | Edition Stack and PAPER state table | ✓ VERIFIED | Fan and dark states present; vitest and e2e cover them |
| `lib/news-stage.ts` | Pure scene and label derivation | ✓ VERIFIED | Covered by `lib/news-stage.test.ts` (23 tests) |
| `lib/news-stage.test.ts` and `lib/rigs/news-stage-geometry.test.ts` | Derivation and overlap rule | ✓ VERIFIED | Vitest pass at HEAD |
| `playwright.config.ts` and Playwright specs | Runs under `npm run test:e2e` | ✓ VERIFIED | `package.json` script `test:e2e` is `playwright test`. Plan named `e2e/news.spec.ts`; the real specs are `e2e/stage.spec.ts` and `e2e/hero-clearance.spec.ts` (path drift, see Carried Forward) |
| `components/news/NewsCard.tsx` | `product-card post-card news-card` classes | ✓ VERIFIED | Asserted by `e2e/stage.spec.ts:133-142` (pre-merge run) |

Fix the owner or orchestrator must make: run the phase 47 e2e gate (`e2e/stage.spec.ts`, `e2e/hero-clearance.spec.ts`), tsc, lint and the keyless build once at HEAD 69d2a54, and record them against this digest.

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

`behavior_unverified: 1`. The ping draws on the surface plane (SC5): the tests assert `rig.surface` values only, and the e2e ping test asserts readout text only. Nothing asserts the drawn plane height.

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

## Historical evidence from the incoming branch

The following excerpts preserve the incoming branch’s conflicting report text as historical evidence. Dates, commits, digests, findings and any approvals in these excerpts apply only to their original context; they do not verify the merged tree or close any outstanding human or security gate.

### Incoming report excerpt (original conflict at line 3)

````````text
verified: 2026-11-04T21:27:03Z
status: human_needed
score: "3 of 6 success criteria pass in code at HEAD 69d2a54 (SC1, SC2, SC3). SC4, SC5 and SC6 are code-verified in part and each carries an owner item: NST-04 centred meaning (SC4), NST-05 case-study floor and SC5 conflict (SC5), SC6 e2e flake classification (SC6). No code gap."
````````

### Incoming report excerpt (original conflict at line 39)

````````text
  - lib/own-url.ts
  - lib/own-url.test.ts
````````

### Incoming report excerpt (original conflict at line 68)

````````text
covered_digest: "v3:sha256:c8a7c96461a1091107b6a7e07799a9dca20148e32260a6afa64871a83fefd3f3"
````````

### Incoming report excerpt (original conflict at line 77)

````````text
  previous_score: "5 of 6 success criteria verified in code and logs (record at HEAD a147187, code HEAD 28e19a9, digest v3:sha256:fca5f4d997067f689d7287c25e66bd426a54f51a6adf579522745cb248e5aae9)"
  gaps_closed: []
  gaps_remaining:
    - "NST-04 / SC4 centred meaning: owner item. The prior closure by a relayed owner decision (2026-10-31) is not accepted as closing it in this record."
    - "NST-05 / SC5 conflict: owner item. The case-study floor wording (owner decisions q1 and q6, 2026-11-01) is not accepted as closing it in this record."
    - "SC6 e2e flake auth-phone.spec.ts:109: owner item. Classification is not accepted as closing it in this record."
    - "Responsive audit owner decision 2 (div.final__floor > span raw overshoot): outside the six criteria, carried forward unchanged."
  regressions: []
  note: "Re-verified in a fresh worktree at committed HEAD 69d2a54 (clean checkout, node_modules and convex/_generated copied in). Covered code moved after 28e19a9. The closeout CSS (app/globals.css reduced-motion surface and figure-caption target, components/seo/seo.css hero breadcrumb max-width) is now committed. lib/news.ts moved isOwnUrl to lib/own-url.ts (behaviour-equivalent; no remaining importers of the old export). playwright.config.ts and e2e/support/env.mjs moved the e2e environment into e2eEnv() (NEWS_CONTENT_DIR seam retained at env.mjs:37). covered_files gained components/news/XPostCard.tsx, lib/own-url.ts, lib/own-url.test.ts, e2e/support/env.mjs and e2e/support/stage.ts because they now sit on the news import path. No regression found in the targeted vitest run or code read."
human_verification:
  - test: "NST-04 / SC4: owner decides whether 'centred' means each formation centred on its own anchor"
    expected: "Owner records the decision directly. Current facts: wire desk formation centre is world (x -2.4, z 0.86) at lib/rigs/wire.ts:132, while its desk anchor is (x -1.45, z 0.3) at lib/rigs/wire.ts:73, about 1.1 units apart. Library feature centre is parameter-driven, default [0, 2.5, 2.4], lib/rigs/library.ts:141-147."
    why_human: "Owner item. The wording is a design meaning, not a code fact, and the earlier acceptance was relayed by Main rather than given by the owner directly."
  - test: "NST-05 / SC5: owner confirms the SC5 wording for the case-study floor ping and 'other rigs exactly as before'"
    expected: "Owner records the decision directly. Current facts: lib/rigs/casestudy.ts:22 passes no surface, so its ping stays on the floor (lib/motion/live.ts:138 floor plane when surface is 0); lib/rigs/kit.ts:257 defaults surface to 0. Roadmap SC5 at .planning/ROADMAP.md (Phase 47) reads 'the case-study rig pings on the floor (owner decisions q1 and q6, 2026-11-01)'. Phase 48 plan text 'from the deck' is superseded by the same decision."
    why_human: "Owner item. The success-criterion wording was amended to match an owner decision, so the conflict with the original SC5 wording needs the owner's own sign-off."
  - test: "SC6 e2e flake: owner accepts or rejects the classification of auth-phone.spec.ts:109 as an intermittent flake"
    expected: "Owner records acceptance. Evidence: /tmp/swc-orch/e2e-a147187-final.log:104 and :418 (383 passed, 1 failed, 37.5m); /tmp/swc-orch/e2e-auth-phone-soonkey-rerun.log (2 of 2 passed). No root cause recorded; no clean full run exists at any HEAD."
    why_human: "Owner item. Classification of a failing test as flake is a judgement; no root cause is recorded. The full run that carries the evidence used the pre-e2eEnv playwright.config.ts (see Not re-executed)."
  - test: "Responsive audit owner decision 2 (carried forward, outside SC1 to SC6)"
    expected: "Owner decides whether raw div.final__floor > span overshoot, clipped by ancestors with visible overshoot 0 in every run, counts as a defect. Evidence: /tmp/swc-audit/results-final*-a147187."
    why_human: "Owner decision not recorded. Kept open so the status rule holds, as in the prior record."
open_items:
  - item: "NST-04 centred meaning (owner)"
    reason: "See human_verification."
  - item: "NST-05 case-study floor and SC5 conflict (owner)"
    reason: "See human_verification."
````````

### Incoming report excerpt (original conflict at line 164)

````````text
**Phase Goal:** /news and /news/[slug] match the Blog stages in rig identity, content binding, motion and size, text clearance, click ping and cards.
**Verified:** 2026-11-04T21:27:03Z
**Status:** human_needed (SC1, SC2, SC3 pass in code; SC4, SC5, SC6 pass in code with owner items open; no code gap)
**Commit verified:** HEAD 69d2a54 in a clean detached worktree at /tmp/swc-verify-47. The record covers committed HEAD only. The owner's uncommitted working-tree edits (app/globals.css, app/news/news.css, lib/motion/reveal.ts, lib/motion/spine.ts) are excluded. Nothing was written to the owner repo.

## Method and What Was Run

- Read every committed phase file: CONTEXT.md, 01-PLAN.md, 01-SUMMARY.md, VERIFICATION.md (prior record). The six success criteria were taken from `.planning/ROADMAP.md` Phase 47, not from the prior record.
- Re-derived each verdict from code at HEAD, at the file:line cited below.
- Ran once, in the worktree, with `source /tmp/gates/env.sh && hash -r` and CONVEX_DEPLOY_KEY unset:
  - `npx vitest run lib/news-stage.test.ts lib/rigs/news-stage-geometry.test.ts lib/rigs/news-rigs.test.ts app/news/news-pages.test.ts lib/rigs/casestudy-stage-contract.test.ts`: 5 files passed, 106 tests passed, exit 0.
- covered_digest: computed with `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint` over the non-.planning covered files listed above.
````````

### Incoming report excerpt (original conflict at line 196)

````````text
- Playwright e2e (`e2e/stage.spec.ts`, `e2e/hero-clearance.spec.ts`), tsc, eslint, `scripts/build.mjs` and the full vitest suite were not run at HEAD. Their evidence cited below is from prior logs at a147187 and is labelled as such. Those logs are not evidence for HEAD: `git show 28e19a9:playwright.config.ts` has no `e2eEnv` and HEAD has five references, so the e2e harness changed after the logs were produced.
- Hero DOM line-box clearance (NST-03, "real line boxes") is asserted only by `e2e/hero-clearance.spec.ts:199`, `:210`, `:222`. Passing evidence: `/tmp/swc-orch/e2e-a147187-final.log:287-289`, a147187 only.

## Success Criteria

| # | Criterion (ROADMAP Phase 47) | Verdict | Evidence at HEAD 69d2a54 |
|---|---|---|---|
| 1 | /news/[slug] shows the Edition Stack, distinct from every other rig; /news keeps the Newswire Tower (NST-01) | pass | `app/news/[slug]/page.tsx:67` `rig="paper"`; `app/news/page.tsx:30` `rig="wire"`. Titles unique: `lib/rigs/meta.ts:35` "Newswire Tower", `:37` "Edition Stack", `:39` "Dispatch Press". Registry `lib/rigs/registry.ts:37,39` (wire, paper lazy). Vitest `app/news/news-pages.test.ts:36` (keeps Newswire Tower, `data-rig` wire) and `:44` (renders Edition Stack, one scene per section): pass. |
| 2 | Both pages bind through scene keys and labels: lead desk lit, per-desk counts, section labels up to 16, fallback to plain scene (NST-02) | pass | Index: `app/news/page.tsx:45` `deskScene("latest", …)`; `lib/news-stage.ts:44-63` `newsIndexLabels` (lead title, "N more stories", desk counts via `deskCounts`). Article: `app/news/[slug]/page.tsx:56` `deskScene("hero", …)`, `:55` `s${min(k,15)}`; `lib/news-stage.ts:75` labels `slice(0, sectionCount)` with `sec-k` (`newsArticleLabels`, `:65`); `lib/rigs/states/paper.ts:4` `sections: 16`, `:98-108` one scene per section. Fallback: `lib/news-stage.ts:17-20` `deskScene` returns the plain base for unknown categories; `lib/rigs/states/index.ts:79` `stateFor` returns the rig's `hero` state for an unknown key. Vitest `lib/news-stage.test.ts:58` (suffix), `:63` (fallback), `:154` (at most sectionCount), `:162` (long labels cut on word): pass. Fan monotonic: `lib/rigs/news-rigs.test.ts:89` and `:104`: pass. |
| 3 | Geometry: zero intrusion for every non-hero news chapter at 1280x800, 1366x768, 1440x900, 1920x1080; hero and 1024x768 at or under the blog reference (NST-03) | pass (vitest); hero DOM clause prior-run only | `lib/rigs/news-stage-geometry.test.ts:277-289` (widths >= 1280: non-hero zero intrusion, hero no worse than the blog hero reference), `:291-302` (1024 reference checks). Vitest run at HEAD: pass. Hero line-box clause: `e2e/hero-clearance.spec.ts:199,210,222` present; passing at a147187 only (`e2e-a147187-final.log:287-289`); not re-run. Stage labels: `e2e/stage.spec.ts:311-370` (layout gates and label sweep at five sizes, 1280 and 1024), present, not re-run. |
| 4 | Hero is `ring()` at scale 1 with `ORBIT_MOVE` {6, 0.4}; body uses `BODY_MOVE` {8, 0.5} and `BODY_SCALE` 0.72; centred; no frac wrap; at most 45 degrees per keyframe; book and library keep values (NST-04) | pass in code; "centred" is OWNER ITEM | Constants `lib/rigs/kit.ts:36-38`. Hero: `lib/rigs/wire.ts:102-103` `ring(3.25, 2.3, 0.26)` + `ORBIT_MOVE`; `lib/rigs/paper.ts:59-60` `ring(2.8, 1.7, 0.22)` + `ORBIT_MOVE`. Body with `BODY_MOVE` and `BODY_SCALE`: wire `:105-109, :111-117, :119-126, :128-134, :136-145`; paper `:61-68, :69-73, :74-83`. No `frac` in `lib/rigs/wire.ts`, `lib/rigs/paper.ts`, `lib/rigs/states/wire.ts`, `lib/rigs/states/paper.ts` (grep). Book and library values: `lib/rigs/book.ts:3`, `lib/rigs/library.ts:4`, unchanged. Vitest: `lib/rigs/news-stage-geometry.test.ts:223` (orbit), `:235` (body scale), `:247-261` (<= 45 degrees per keyframe), `:307-313` (book and library timings); `lib/rigs/news-rigs.test.ts:122,134,152`: all pass. **Centred:** owner item (see Human items). |
| 5 | Click ping on the wire plinth deck or stack base; other rigs ping as before; case-study rig pings on the floor (owner decisions q1 and q6) (NST-05) | news half pass in code; other-rig/case-study half is OWNER ITEM | News half: `lib/rigs/kit.ts:45` `surface: number`, `:257` `surface: options.surface ?? 0`; `lib/rigs/wire.ts:37` `surface: WIRE.deck` (0.56, `lib/rigs/states/wire.ts:11`); `lib/rigs/paper.ts:6` `surface: PAPER.base` (0.34, `lib/rigs/states/paper.ts:4`). Ping reads it: `lib/motion/live.ts:138` (floor plane at -surface), `:199` and `:214` (rings and disc at surface + offsets). Other rigs: surface 0 (`lib/rigs/book.ts:47`, `lib/rigs/library.ts:31`, `lib/rigs/catalogue.ts:10`, `lib/rigs/engine.ts:71`). Pre-phase constants at cfc753f (`lib/motion/live.ts:138,199,214`: 0, 0.03, 0.02) match the surface-0 output. Case-study floor: `lib/rigs/casestudy.ts:22` no surface. Vitest: `lib/rigs/news-stage-geometry.test.ts:247-261` (formations inside ping reach), `:317-324` (decks and floors), `lib/rigs/news-rigs.test.ts:170-178` (only wire and paper lift). Vitest asserts the surface value only; it does not assert the drawn plane position. e2e ping test (`e2e/stage.spec.ts:73-86`) checks readout text, not plane height. **Owner item:** SC5 conflict and case-study floor wording. |
| 6 | Cards carry product-card classes; only post and end dark on the article; tsc, lint, vitest, Playwright e2e and keyless build pass (NST-06, NST-07, NST-08) | pass in code; e2e flake is OWNER ITEM; tsc, lint, build, e2e not re-run at HEAD | Cards: `components/news/NewsCard.tsx:14-18` `cardClass` returns `product-card post-card news-card` (+ `--compact`, `news-card--lead`). Old `.news-chip` absent (grep). Dark: `lib/rigs/states/paper.ts:59` (post, `dark: true`) and `:83` (end); the only other states are not dark (`:43-73`, `:82-89`). Vitest `app/news/news-pages.test.ts:56` (darkens only post and end): pass. Card classes asserted by `e2e/stage.spec.ts:134-137` (not vitest; not re-run). Gate evidence at a147187 only (`/tmp/swc-orch/preflight-a147187-phase52.log`: lint line 19, typecheck line 24, vitest 196/196 files and 4032/4032 tests lines 1484-1485, build line 1684). **Flake:** `auth-phone.spec.ts:109`, see Human items. |

**Score:** 3 of 6 pass in code at HEAD (SC1, SC2, SC3). SC4, SC5 and SC6 pass in code with owner items open. No criterion fails in code.

## Gaps
````````

### Incoming report excerpt (original conflict at line 231)

````````text
Verification gaps (not code):
- The e2e gate, tsc, lint and build were not re-executed at HEAD 69d2a54 under this method. The e2e evidence predates the `e2eEnv` harness change in `playwright.config.ts` and `e2e/support/env.mjs`.
- The hero DOM line-box clause (NST-03) has passing evidence only at a147187.
````````

### Incoming report excerpt (original conflict at line 248)

````````text
## Behavioural Coverage
````````

### Incoming report excerpt (original conflict at line 282)

````````text
## Carried Forward (not re-derived)

- Prior-record evidence logs (/tmp/swc-orch, /tmp/swc-audit) are cited as prior runs only.
- Phase 48 plan `aimee-48-01-PLAN.md:103` "from the deck" is superseded by the owner's SC5 decision; the historical plan is not edited here.
- The responsive audit owner decision 2 remains open (see human_verification).

## Cleanup

Worktree removal and dependency cleanup are recorded in the return to the orchestrator.
````````

