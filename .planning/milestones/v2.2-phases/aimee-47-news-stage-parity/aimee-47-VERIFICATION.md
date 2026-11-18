---
phase: aimee-47-news-stage-parity
verified: 2026-11-18T10:05:00Z
status: passed
score: "6 of 6 success criteria verified at HEAD ea6cda0 (SC1-SC6); NST-01..08 all satisfied. 0 behavior-unverified, 0 gaps, 0 human items."
verified_commit: ea6cda0
branch: chore/v22-milestone-closeout
covered_files:
  - .planning/milestones/v2.2-phases/aimee-47-news-stage-parity/aimee-47-01-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-47-news-stage-parity/aimee-47-01-SUMMARY.md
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
  - lib/rigs/news-hero-copy.json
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
covered_digest: "v3:sha256:e0653808c49ce7c4212f252ce88d9313efc3254f0e06649d98446e507b1f3c8e"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: "3 of 6 success criteria verified in code at HEAD b8ab49f (SC1, SC2, SC3)"
  previous_digest: "v3:sha256:6c2e64a8028128c5c07aca85651fd4ec4b4b9a79dcd3429683072ab923c9f931"
  gaps_closed:
    - "SC4: ROADMAP SC4 now names LANDING_ORBIT {4, 1} and LANDING_BODY {16, 0.96} with BODY_SCALE removed (owner decision 2026-11-07); the text matches lib/rigs/kit.ts:41-42 and wire.ts/paper.ts"
    - "SC1/NST-01: the Edition Stack and Newswire Tower are superseded by the Rotary Press and the Newswire Ground Station (phase 63, owner-approved 2026-11-16); ROADMAP SC1 names both; tests name the Rotary Press (b5e1920)"
    - "SC5: the case-study floor ping is recorded in the SC text as owner decisions q1 and q6 (2026-11-01); the ping plane is now proved deterministically (surface == measured deck top, untransformed root, rings placed at rig.surface) plus the e2e ping and rapid-click test"
    - "SC6: full Playwright e2e run (458 tests) at 54d1d8c passed stage.spec; hero-clearance + mobile-fit re-run 110/110 after the a8e1739/069ba60/3ea93c1 fixes; auth-phone passed in the same full run, so the flake question is moot"
    - "NST-03: the 2026-11-07 catalogue machine clearance note (REQUIREMENTS.md:113) is closed; the catalogue machine and chapter tests in lib/rigs/news-stage-geometry.test.ts pass at HEAD"
  gaps_remaining: []
  regressions: []
coincidental_reliance_items:
  - truth: "SC5: the click ping draws on the wire plinth deck and the paper stack base"
    reason: undeclared-precondition
    harden: "lib/rigs/news-stage-geometry.test.ts 'rig surfaces' measures the deck top in world space, while lib/motion/live.ts:210/:225 place rings in rig.root's local frame. They agree only because nothing transforms rig.root (lib/rigs/kit.ts:88; no root.position/scale/rotation writes in lib/motion, lib/rigs or lib/engine). Assert an identity rig.root in that test, or have live.ts convert rig.surface into root space."
---

# Phase 47: News Stage Parity Verification Report

## Re-verification 2026-11-18 (HEAD ea6cda0)

**Phase Goal:** /news and /news/[slug] match the Blog stages in rig identity, content binding, motion and size, text clearance, click ping and cards
**Verified:** 2026-11-18T10:05:00Z, branch chore/v22-milestone-closeout at ea6cda0 (PR #263)
**Status:** passed
**Re-verification:** Yes. The previous result was human_needed at b8ab49f, with 3 of 6 criteria verified. Every earlier human item is now closed, either by a recorded owner decision written into the ROADMAP SC text or by evidence at this HEAD.

### Evidence at this HEAD

| Source | Result | Run by | Relevance |
|---|---|---|---|
| `npx vitest run lib/news-stage.test.ts lib/rigs/news-stage-geometry.test.ts lib/rigs/news-rigs.test.ts app/news/news-pages.test.ts lib/rigs/paper-orders.test.ts` | 5/5 files, 179/179 tests passed at ea6cda0 | this verifier | SC1-SC5, SC6 cards and dark scenes |
| `npx eslint` on lib/rigs/states/{paper,wire}.ts, lib/rigs/{wire,paper,kit}.ts, lib/motion/live.ts, the 3 news test files | No issues, exit 0 at ea6cda0 | this verifier | SC6 lint on the news files changed after 54d1d8c |
| `tsc --noEmit`, `tsc -p convex/tsconfig.json`, full eslint | exit 0 at 54d1d8c; tsc exit 0 again at ea6cda0 | orchestrator | SC6 |
| vitest full suite | 4,705 passed at 54d1d8c. The only 6 failures are in scripts/build.test.ts, caused by local Node 24.18 being below engines ^24.22.1 (environment, not code). lib/rigs + lib/motion 613/613 at 069ba60 | orchestrator | SC6 |
| Playwright full e2e, 16 specs / 458 tests, keyless e2e build with fake Supabase | 450 passed at 54d1d8c; e2e/stage.spec.ts passed in full; the 8 failures were outside news or fixed below | orchestrator | SC5 ping and rapid clicks, SC6 render/cards/404/reduced motion/fallback, keyless build |
| `e2e/hero-clearance.spec.ts` + `e2e/mobile-fit.spec.ts` | 110/110 after a8e1739 + 069ba60 (hero) and 3ea93c1 (/tools 320x640) | orchestrator | SC3 hero DOM clearance (NST-03), mobile fit |
| `gsd-tools query verification.fingerprint` | `v3:sha256:e0653808…3c8e` over 44 files | this verifier | staleness guard |

The only news-rig change after the 54d1d8c full e2e run is a8e1739. It moves the hero camera look and distance in `lib/rigs/states/paper.ts:143-161` and `lib/rigs/states/wire.ts:66-74`. hero-clearance.spec and mobile-fit.spec exercise those hero states on the same pages and were re-run green. stage.spec's render, ping, reduced-motion, 404 and card tests do not depend on the hero camera numbers. ea6cda0 changes only lib/http and its tests.

### Success Criteria

| # | Criterion (ROADMAP, current text) | Status | Evidence |
|---|---|---|---|
| SC1 | /news/[slug] has its own rig (the Rotary Press, phase 63) distinct from every other rig; /news keeps its wire rig (the Newswire Ground Station) | ✓ VERIFIED | `lib/rigs/meta.ts:45` wire "Newswire Ground Station" and `:47` paper "Rotary Press", with no duplicate titles in rigMeta. Own builders `lib/rigs/paper.ts:201` and `lib/rigs/wire.ts:313` via `lib/rigs/registry.ts:37,39`. `app/news/news-pages.test.ts:38` "keeps the Newswire ground station" and `:50` "renders the Rotary Press" pass. Owner-approved redesign: `.planning/phases/aimee-63-content-rig-redesign/aimee-63-CONTEXT.md:17-23` (2026-11-16) |
| SC2 | Scene keys and labels like the blog: lead desk lit, per-desk counts, up to 16 section labels, plain-scene fallback | ✓ VERIFIED | `lib/news-stage.test.ts` plus `lib/rigs/news-rigs.test.ts:83` (every state poses built parts and anchored labels) and `:97-121` (the delivery stack fans s0..s15 monotonically). `news-stage-geometry.test.ts:381-405` (desk heroes and desk scenes differ from the plain scene). All pass |
| SC3 | Zero non-hero intrusion at 1280x800, 1366x768, 1440x900, 1920x1080; hero and 1024x768 at or under the blog reference | ✓ VERIFIED | `lib/rigs/news-stage-geometry.test.ts:467-513`: chapter, machine and hero-vs-reference tests for wire, paper and catalogue at every width ≥1280, and both pairs at 1024. `:565` hero copy against measured lines (`news-hero-copy.json`). All pass at HEAD. The DOM gate `e2e/hero-clearance.spec.ts:197-223` passed (110/110 with mobile-fit) |
| SC4 | Landing pair (LANDING_ORBIT {4,1} orbit, LANDING_BODY {16,0.96} body, BODY_SCALE removed), centred, no frac wrap, ≤45°/keyframe; book and library keep their values | ✓ VERIFIED | `lib/rigs/kit.ts:41-42` define the pair, and BODY_SCALE is absent. `wire.ts:359` orbit and `:382-500` bodies use the pair; `paper.ts:183` `paperTiming`. Tests `news-rigs.test.ts:131,143,162` (off +x, centred orbit, no wrap jump) and `news-stage-geometry.test.ts:420,432,444` (landing timing at full scale, ≤45° inside the ping reach). `:623` keeps book/library on ORBIT_MOVE/BODY_MOVE. All pass |
| SC5 | Ping on the plinth deck or stack base; other rigs as before; case-study pings on the floor (q1, q6) | ✓ VERIFIED (coincidental-reliance) | `wire.ts:313` and `paper.ts:201` set `surface`; every other createKit omits it, so the default is 0 (`kit.ts:264`, `engine.ts:76`). `news-rigs.test.ts:180` "lifts the ping only on the news rigs" and `news-stage-geometry.test.ts:633-643` (surface equals the measured deck top) pass. `live.ts:140` raycast plane, and `:210`/`:225` put rings and discs at `rig.surface`+0.03/+0.02 under an untransformed rig.root. `e2e/stage.spec.ts:72-90` (ping readout and rapid clicks on /news and the article) passed in the full run. See coincidental_reliance_items |
| SC6 | Product-card classes, only post and end dark, tsc/lint/vitest/e2e/keyless build pass | ✓ VERIFIED | `e2e/stage.spec.ts:134-139` (`a.product-card.news-card--lead`, compact `product-card--compact` next card) passed. `app/news/news-pages.test.ts:62` (dark only on post/end, draft copy) and `news-rigs.test.ts:190` (sources is the only blueprint) pass. Gates are listed in the evidence table above |

**Score:** 6/6 verified (0 present-but-behavior-unverified).

### Requirements Coverage

| Requirement | Status | Evidence |
|---|---|---|
| NST-01 | ✓ SATISFIED (superseded wording) | Rotary Press and Newswire Ground Station replace the Edition Stack and Newswire Tower (phase 63, owner-approved). REQUIREMENTS.md:82 still says "Edition Stack" / "Newswire Tower". That text belongs to the orchestrator; see the note below |
| NST-02 | ✓ SATISFIED | SC2 |
| NST-03 | ✓ SATISFIED | SC3. The 2026-11-07 catalogue clearance note (REQUIREMENTS.md:113) is now green: catalogue chapter and machine tests pass |
| NST-04 | ✓ SATISFIED (superseded constants) | SC4. REQUIREMENTS.md:112/:117 record the landing-pair supersession; :85 still names ORBIT_MOVE/BODY_MOVE/BODY_SCALE |
| NST-05 | ✓ SATISFIED | SC5 |
| NST-06 | ✓ SATISFIED | SC6 cards; `.news-chip` removed (prior record) |
| NST-07 | ✓ SATISFIED | `news-pages.test.ts:62`, `news-rigs.test.ts:190` |
| NST-08 | ✓ SATISFIED | Vitest guards pass at HEAD. Playwright stage, hero-clearance and layout gates passed (evidence table) |

### Prior human items: disposition

1. NST-04 / SC4 wording and "centred": closed. The ROADMAP SC4 text now names the landing pair (owner decision 2026-11-07). "Centred" means centred on the formation's own anchor (owner decision 2026-10-31), which `news-rigs.test.ts:131,143` asserts.
2. NST-05 case-study floor sign-off: closed. Owner decisions q1 and q6 (2026-11-01) are written into SC5. casestudy.ts:261 omits `surface`.
3. SC5 ping plane: closed by the deterministic chain in SC5, with an advisory hardening note.
4. SC6 e2e at HEAD: closed by the full run plus the re-runs above.
5. auth-phone.spec.ts:109 flake: moot. auth-phone passed in the 54d1d8c full run and is outside news scope.
6. Responsive audit owner decision 2 (`div.final__floor > span`): superseded by the phase-62 full-site visual audit (15 viewports, Chromium and WebKit, production build). It reports no paragraph boxes and fixes the tap targets.

### Anti-Patterns

None in the news files changed since b8ab49f (a8e1739, b5e1920, 069ba60, 3ea93c1). No TBD, FIXME or XXX markers, and the eslint run is clean.

### Notes for the orchestrator (outside this verifier's write scope)

- REQUIREMENTS.md:82 (NST-01) still says "Edition Stack" and "Newswire Tower". REQUIREMENTS.md:85 (NST-04) still names ORBIT_MOVE {6, 0.4}, BODY_MOVE {8, 0.5} and BODY_SCALE 0.72. The notes at :112 and :117 supersede that text, but you may want it reworded to match the ROADMAP SC1/SC4.
- No owner actions remain for phase 47. Nothing in docs/OWNER-ACTIONS-v2.2.md maps to this phase.

---

## History: verification at b8ab49f (2026-11-12)


**Phase Goal:** /news and /news/[slug] match the Blog stages in rig identity, content binding, motion and size, text clearance, click ping and cards
**Verified:** 2026-11-12T08:21:50Z
**Verified commit:** b8ab49f (branch chore/roadmap-depends-text-pr). Working tree clean for covered paths (only unrelated aimee-35 VERIFICATION.md is modified).
**Status:** human_needed
**Re-verification:** Yes. Prior record at a0104f6 (human_needed, 3 of 6). Re-derived from the current tree. Plans and summaries were not modified.

## Evidence Base at HEAD

| Source | Result at b8ab49f | Relevance |
|---|---|---|
| `npx vitest run lib/news-stage.test.ts lib/rigs/news-stage-geometry.test.ts lib/rigs/news-rigs.test.ts app/news/news-pages.test.ts` | 4 of 4 files, 115 of 115 tests passed | SC1, SC2, SC3 (non-hero geometry), SC4 timing and wrap, SC6 cards and dark scenes |
| `npx tsc --noEmit` | exit 0 | SC6 tsc gate (was not run at a0104f6) |
| Playwright e2e | not run by this pass | SC3 hero DOM clearance, SC5 ping, SC6 e2e gate |
| Lint, keyless build | not re-run by this pass | SC6 gates; preflight at a0104f6 passed, not re-proved at HEAD |

## Goal Achievement

### Observable Truths

| #   | Truth   | Status     | Evidence       |
| --- | ------- | ---------- | -------------- |
| 1   | SC1: /news/[slug] shows the Edition Stack, distinct from every other rig; /news keeps the Newswire Tower | ✓ VERIFIED | `lib/rigs/paper.ts` builds the Edition Stack; `lib/rigs/states/paper.ts:5` exports `PAPER`; `app/news/news-pages.test.ts` keeps the Newswire Tower on /news and renders the Edition Stack on the article; `lib/rigs/news-rigs.test.ts` covers the fan, monotonic through s15. Vitest pass at HEAD |
| 2   | SC2: both news pages bind content through scene keys and labels; lead desk lit; per-desk counts; section labels up to 16; unknown values fall back to the plain scene | ✓ VERIFIED | `lib/news-stage.test.ts` covers deskKey, deskScene fallback, deskCounts, index labels, labels capped at sectionCount 16, and SECTION_LABEL_MAX 48 (`lib/news-stage.ts:24`). Vitest pass at HEAD. The 48-character cap is a recorded decision, not a conflict with the 16-section rule |
| 3   | SC3: zero text intrusion for every non-hero news chapter at 1280x800, 1366x768, 1440x900 and 1920x1080; hero and 1024x768 at or under the blog reference | ✓ VERIFIED (non-hero geometry) | `lib/rigs/news-stage-geometry.test.ts` covers overlap at each width and the per-page intrusion tables. Vitest pass at HEAD. Hero DOM line-box clearance (`e2e/hero-clearance.spec.ts`) has no HEAD run; see Human Verification |
| 4   | SC4: every news formation uses the blog-family orbit at scale 1 for the hero and the body family for bodies; centred; no frac wrap; at most 45 degrees per keyframe; book and library keep their values | ? UNCERTAIN (owner) | Timing, wrap and turn limits: `news-stage-geometry.test.ts` passes. Constants: `lib/rigs/kit.ts:37-42` exports ORBIT_MOVE {6,0.4}, BODY_MOVE {8,0.5}, LANDING_ORBIT {4,1}, LANDING_BODY {16,0.96}. BODY_SCALE is absent. Wire and paper use LANDING_ORBIT/LANDING_BODY (`lib/rigs/wire.ts:107-149`, `lib/rigs/paper.ts:64-86`). Book and library keep ORBIT_MOVE/BODY_MOVE (`lib/rigs/book.ts:93-107`, `lib/rigs/library.ts:141-153`). REQUIREMENTS.md:112 records the 2026-11-07 owner decision that supersedes the old names. ROADMAP SC4 and the plan artifact line still name the superseded constants. Owner must confirm and amend; not a code defect |
| 5   | SC5: click ping draws on the visible surface for wire and paper; other rigs unchanged; case-study pings on the floor | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Presence and wiring: `lib/rigs/kit.ts:49, :259` opt-in `surface` (default 0); `lib/rigs/wire.ts:40` and `lib/rigs/paper.ts:10` pass the engine-scaled deck top; `lib/motion/live.ts:140, :210, :225` draw on `rig.surface`. Surface values asserted in `news-rigs.test.ts` and `news-stage-geometry.test.ts`. Case-study floor: `lib/rigs/casestudy.ts:24` passes no surface. Drawn plane height is not asserted by any test |
| 6   | SC6: cards carry product-card classes; only post and end are dark on the article; tsc, lint, vitest, Playwright e2e and keyless build pass | ? UNCERTAIN | Cards and dark scenes: `app/news/news-pages.test.ts` darkens only post and end (`lib/rigs/states/paper.ts` `dark: true` on post and end). `.news-chip` has no remaining references in app, components or lib. tsc passes (exit 0). vitest passes. Playwright e2e and lint/keyless build not re-run at HEAD |

**Score:** 3/6 truths verified (SC1, SC2, SC3), 1 behavior-unverified (SC5), 2 uncertain (SC4, SC6). No truth FAILED.

### Deferred Items

Items not yet met but explicitly addressed in later milestone phases.

| # | Item | Addressed In | Evidence |
|---|------|-------------|----------|
| 1 | Follow-ups out of scope in the plan (D-11): the live.ts raycast uses a stale InstancedMesh bounding sphere; library and book ping rings draw under their plinths; blog heroes cross their own titles at 1024-1440; UF-47-02 build:e2e writes fixtures into .next | Not in a later phase; recorded as out-of-scope follow-ups | `aimee-47-01-SUMMARY.md` "Follow-ups (D-11, out of scope)" |

### Advisory (New Scope, Unevidenced)

None.

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `lib/rigs/kit.ts` | ORBIT_MOVE, BODY_MOVE, BODY_SCALE, Rig.surface | ⚠️ PARTIAL | ORBIT_MOVE, BODY_MOVE, Rig.surface present. BODY_SCALE removed (superseded, see SC4). LANDING_ORBIT and LANDING_BODY added |
| `lib/rigs/paper.ts` + `lib/rigs/states/paper.ts` | Edition Stack and PAPER | ✓ VERIFIED | `PAPER` exported; rig built and wired |
| `lib/news-stage.ts` | Pure scene and label derivation | ✓ VERIFIED | Covered by `lib/news-stage.test.ts` |
| `lib/news-stage.test.ts`, `lib/rigs/news-stage-geometry.test.ts` | Derivation and overlap guards | ✓ VERIFIED | Pass at HEAD |
| `playwright.config.ts`, `e2e/news.spec.ts` | Run under `npm run test:e2e` | ⚠️ PARTIAL | `playwright.config.ts` present. The plan names `e2e/news.spec.ts`, which is not in the covered set; the suite uses `e2e/stage.spec.ts` and `e2e/hero-clearance.spec.ts`. Not run at HEAD |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| `lib/motion/spine.ts` | `lib/rigs/states/index.ts` | stateFor maps each Chapter scene | ✓ WIRED | Scene resolution tests pass |
| `lib/motion/live.ts` | `lib/rigs/kit.ts` | ping() reads Rig.surface | ✓ WIRED | `live.ts:140, :210, :225` |
| `app/news/[slug]/page.tsx` | `lib/rigs/states/paper.ts` | imports PAPER.sections | ✓ WIRED | Same pattern as blog's BOOK.sections |
| geometry test | `lib/motion/spine.ts`, `lib/engine/viewport.ts` | camera chain (fov 24, canvas 66% from 34%, drift 0-12) | ✓ WIRED | Test passes |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| `app/news/page.tsx` | lead story, desk counts | `lib/news.ts` content seam (NEWS_CONTENT_DIR) | Yes (covered by news-pages test) | ✓ FLOWING |
| `app/news/[slug]/page.tsx` | article sections, sources | `PAPER.sections` and content | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| News unit and geometry tests | `npx vitest run` (4 news files) | 115/115 passed | ✓ PASS |
| Type check | `npx tsc --noEmit` | exit 0 | ✓ PASS |

### Probe Execution

No probes declared for this phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ---------- | ----------- | ------ | -------- |
| NST-01 | aimee-47-01 | Edition Stack on article; Newswire Tower on index | ✓ SATISFIED | SC1 evidence |
| NST-02 | aimee-47-01 | Content binding through scene keys and labels | ✓ SATISFIED | SC2 evidence |
| NST-03 | aimee-47-01 | Zero text intrusion, non-hero chapters and hero clearance | ✓ SATISFIED (non-hero) / ? hero DOM | Geometry test passes; hero DOM clearance needs e2e run at HEAD |
| NST-04 | aimee-47-01 | Blog-family motion and size, centred | ? NEEDS HUMAN | Superseded constants per REQUIREMENTS.md:112; owner to confirm "centred" and amend SC4 |
| NST-05 | aimee-47-01 | Click ping on visible surface | ⚠️ NEEDS HUMAN | Behavior-unverified; wiring present |
| NST-06 | aimee-47-01 | Product-card news cards | ✓ SATISFIED | `news-pages.test.ts` and card classes |
| NST-07 | aimee-47-01 | Dark scenes match blog; draft copy in lib/content.ts | ✓ SATISFIED | `states/paper.ts` dark flags; content in `lib/content.ts` |
| NST-08 | aimee-47-01 | Guards: vitest and Playwright e2e | ⚠️ PARTIAL | Vitest guards pass; Playwright suite not run at HEAD |

**Orphaned requirements:** none. REQUIREMENTS.md maps NST-01..NST-08 to Phase 47, all declared in aimee-47-01-PLAN.md.

### Anti-Patterns Found

None blocking. `.news-chip` removed as planned.

### Human Verification Required

1. **NST-04 / SC4 — confirm supersession and "centred"**
   - Test: Compare ROADMAP SC4 and the plan artifact line with `lib/rigs/kit.ts` and REQUIREMENTS.md:112.
   - Expected: ROADMAP SC4 amended to LANDING_ORBIT and LANDING_BODY, or the owner records why the old constants stay. Owner decides whether formations are "centred".
   - Why human: Documented owner supersession; the text and code disagree; meaning of "centred" is a design call.

2. **NST-05 / SC5 — case-study floor sign-off**
   - Test: Confirm the ping rule for the case-study rig.
   - Expected: Owner signs off the q1 and q6 amendment (2026-11-01).
   - Why human: Owner decision.

3. **SC5 ping on the visible surface**
   - Test: Click the /news stage and /news/[slug] stage on desktop; watch the ring draw.
   - Expected: Rings draw on the wire plinth deck and the paper stack base; not on the floor or hidden below the plinth; rapid clicks keep the shared behaviour.
   - Why human: Drawn height is not asserted by any test.

4. **SC6 — run the e2e suite at HEAD**
   - Test: `npx playwright test e2e/stage.spec.ts e2e/hero-clearance.spec.ts` at b8ab49f, then the full suite.
   - Expected: All pass; record results against covered_digest `v3:sha256:6c2e64a8…`.
   - Why human: Not executed in this verifier pass. The only hero-clearance evidence is from e18d0aa (2026-11-04).

5. **SC6 e2e flake — auth-phone.spec.ts:109**
   - Test: Owner reviews the log evidence.
   - Expected: Owner accepts or rejects the flake classification.
   - Why human: Judgement; no root cause recorded.

6. **Responsive audit owner decision 2 (carried forward)**
   - Test: Review `/tmp/swc-audit/results-final*-a147187`.
   - Expected: Owner decides whether raw `div.final__floor > span` overshoot counts as a defect.
   - Why human: Owner decision not recorded.

### Gaps Summary

No code gaps found. No truth FAILED, no covered artifact is missing or stubbed, and no key link is broken. The status is `human_needed` because of owner decisions (SC4 wording and "centred", SC5 floor sign-off, flake acceptance), one behavior-unverified truth (SC5 ping plane height), and an e2e suite that has not been run at HEAD.

---

_Verified: 2026-11-12T08:21:50Z_
_Verifier: Claude (gsd-verifier)_
