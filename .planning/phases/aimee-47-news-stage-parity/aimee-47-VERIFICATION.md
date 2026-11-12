---
phase: aimee-47-news-stage-parity
verified: 2026-11-12T08:21:50Z
status: human_needed
score: "3 of 6 success criteria verified in code at HEAD b8ab49f (SC1, SC2, SC3). SC4 is UNCERTAIN (owner decision superseded the wording); SC5 is PRESENT_BEHAVIOR_UNVERIFIED; SC6 is UNCERTAIN (tsc and vitest pass; e2e suite not re-run at HEAD). No truth FAILED, no artifact missing, no key link broken."
verified_commit: b8ab49f
branch: chore/roadmap-depends-text-pr
covered_files:
  - .planning/phases/aimee-47-news-stage-parity/aimee-47-01-PLAN.md
  - .planning/phases/aimee-47-news-stage-parity/aimee-47-01-SUMMARY.md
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
covered_digest: "v3:sha256:6c2e64a8028128c5c07aca85651fd4ec4b4b9a79dcd3429683072ab923c9f931"
behavior_unverified: 1
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: "3 of 6 success criteria pass in code at HEAD a0104f6"
  previous_digest: "v3:sha256:f3a5a5533bc79ae958557567f5bb67a9c7357d637dce7e1d726325e0f5a1f180"
  gaps_closed:
    - "tsc --noEmit now passes at HEAD (exit 0); previously not run at HEAD"
  gaps_remaining: []
  regressions: []
behavior_unverified_items:
  - truth: "SC5: the click ping draws on rig.surface for wire and paper"
    test: "Click the /news stage and the /news/[slug] stage on a desktop viewport, then watch the ring draw"
    expected: "Rings draw on the wire plinth deck top and the paper stack base; rapid clicks keep the shared behaviour"
    why_human: "Presence and wiring pass (lib/motion/live.ts:140, :210, :225 use rig.surface; wire.ts:40 and paper.ts:10 set surface). Tests assert only surface values, not the drawn plane height."
human_verification:
  - test: "NST-04 / SC4: owner confirms the LANDING constants supersede the ROADMAP SC4 wording, and what 'centred' means"
    expected: "ROADMAP SC4 is amended to name LANDING_ORBIT {4,1} and LANDING_BODY {16,0.96} (or the owner records why ORBIT_MOVE/BODY_MOVE/BODY_SCALE must still be used). Owner decides whether 'centred' is met by the current formations."
    why_human: "lib/rigs/kit.ts exports ORBIT_MOVE, BODY_MOVE, LANDING_ORBIT, LANDING_BODY; BODY_SCALE is absent. wire.ts and paper.ts use the LANDING pair, not ORBIT_MOVE/BODY_MOVE. REQUIREMENTS.md:112 and :117 record that the 2026-11-07 owner decision supersedes the NST-04 names. The ROADMAP SC4 text and the plan artifact line still name the old constants. This is a documented supersession, not a code defect, but the text disagrees with the code and only the owner can close it."
  - test: "NST-05 / SC5: owner confirms the case-study floor ping and the 'other rigs exactly as before' wording"
    expected: "Owner records sign-off. Current facts: lib/rigs/casestudy.ts:24 calls createKit without surface, so surface is 0 (lib/rigs/kit.ts:259) and the ping stays on the floor (lib/motion/live.ts:140)."
    why_human: "The SC5 wording was amended to owner decisions q1 and q6 (2026-11-01). The owner's own sign-off on that amendment is needed."
  - test: "SC5 ping on the visible surface: a human sees the rings on the wire plinth deck and the paper stack base"
    expected: "Clicking the /news stage and /news/[slug] stage draws the ping rings on the visible deck or stack base, not on the floor and not hidden below the plinth. Rapid clicks keep the shared behaviour."
    why_human: "Behaviour-unverified. No test asserts the drawn plane height. The e2e ping test asserts readout text only (e2e/stage.spec.ts:73)."
  - test: "SC6: run the Playwright suite at HEAD b8ab49f and record the result against covered_digest 6c2e64a8..."
    expected: "npx playwright test e2e/stage.spec.ts e2e/hero-clearance.spec.ts (and the full suite for the flake question) passes at HEAD. The 2026-11-04 orchestrator note cites e18d0aa for these two specs, which is not HEAD."
    why_human: "The e2e suite was not executed by this verifier pass (scope: regenerate the report, no build or server run). Without a HEAD run, the render, ping, and hero-clearance gates have only pre-merge or older-commit evidence."
  - test: "SC6 e2e flake: owner accepts or rejects the classification of auth-phone.spec.ts:109 as an intermittent flake"
    expected: "Owner records acceptance or rejection. Evidence: /tmp/swc-orch/e2e-a147187-final.log:104 and :418 (383 passed, 1 failed); /tmp/swc-orch/e2e-auth-phone-soonkey-rerun.log (2 of 2 passed). No root cause is recorded."
    why_human: "Classifying a failing test as flake is a judgement. It is outside the news scope but blocks the SC6 'e2e passes' claim."
  - test: "Responsive audit owner decision 2 (carried forward, outside SC1 to SC6)"
    expected: "Owner decides whether raw div.final__floor > span overshoot, clipped by ancestors with visible overshoot 0 in every run, counts as a defect. Evidence: /tmp/swc-audit/results-final*-a147187."
    why_human: "Owner decision not recorded. Kept open, as in the prior record."
---

# Phase 47: News Stage Parity Verification Report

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
