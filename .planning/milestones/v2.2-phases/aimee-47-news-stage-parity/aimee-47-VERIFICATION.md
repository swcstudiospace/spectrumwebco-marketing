---
phase: aimee-47-news-stage-parity
verified: 2026-11-26T00:00:00Z
status: human_needed
score: "3 of 6 success criteria verified in code at HEAD 9214d5d (SC1, SC2, SC3); SC4, SC5, SC6 present and wired but not closed — 3 behavior-unverified, 0 gaps, human items remain (NST-04 'centred', NST-05 floor, SC6 e2e flake)."
verified_commit: 9214d5d
branch: main
covered_files:
  - .planning/milestones/v2.2-phases/aimee-47-news-stage-parity/aimee-47-01-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-47-news-stage-parity/aimee-47-01-SUMMARY.md
  - app/globals.css
  - app/news/[slug]/page.tsx
  - app/news/news-pages.test.ts
  - app/news/news.css
  - app/news/page.tsx
  - components/news/NewsCard.tsx
  - components/news/NewsCompactCard.tsx
  - components/news/NewsFeed.tsx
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
  - lib/news.test.ts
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
covered_digest: "v3:sha256:01d2bef6b16cab57498986fad7c3a9567c3ff7f18bb507650e93a0b32179d6cf"
behavior_unverified: 3
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: "3 of 6 success criteria verified at HEAD 448276c"
  previous_digest: "v3:sha256:7723db2fecf14a44dbd4ecd6a89a7c21532c01d7a3ed277d5dfe19df9ceaf25e"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
behavior_unverified_items:
  - truth: "SC4: every news formation is centred on its own anchor"
    test: "Owner looks at /news and /news/[slug] stages and confirms formations are centred"
    expected: "Owner accepts formations as centred (or records a fix)"
    why_human: "No test asserts centring — lib/rigs/news-stage-geometry.test.ts asserts timing, scale, 45° turn and overlap only; 'centred' is a visual judgement"
  - truth: "SC5: the click ping draws on the visible surface (wire plinth deck / paper stack base); case-study rig pings on the floor (owner decisions q1 and q6, 2026-11-01) and other rigs are unchanged"
    test: "Click the /news stage and /news/[slug] stage on desktop; watch ring placement. Confirm case-study floor ping"
    expected: "Rings draw on the wire plinth deck and paper stack base, not the floor or below the plinth; rapid clicks keep the shared behaviour"
    why_human: "Drawn plane height is not asserted by any test — lib/rigs/news-stage-geometry.test.ts proves surface == measured deck top and identity root transforms, but no test observes ring rendering"
  - truth: "SC6: tsc, lint, vitest, the Playwright e2e suite and the keyless build pass; Playwright auth-phone flake classification"
    test: "Run the full gate order at HEAD and record e2e results; owner reviews the auth-phone.spec.ts:109 flake classification"
    expected: "Gates pass at HEAD; owner accepts or rejects the flake classification"
    why_human: "Full gate order deliberately not executed in this pass (assignment forbids full suites; orchestrator wave gate owns them); flake classification is an owner decision (record, don't decide)"
human_verification:
  - test: "Owner visual check of /news and /news/[slug] stages (NST-04 / SC4 — 'centred')"
    expected: "Formations read as centred on their own anchors, or a fix is recorded"
    why_human: "No test asserts centring; visual judgement"
  - test: "Click the /news and /news/[slug] stages on desktop; confirm case-study floor ping (NST-05 / SC5)"
    expected: "Rings draw on the wire plinth deck and paper stack base; case-study ping on the floor per q1/q6 (2026-11-01)"
    why_human: "Drawn plane height unobserved by any test; case-study floor is an owner sign-off"
  - test: "Full gate order at HEAD 9214d5d (tsc, lint, vitest, Playwright e2e, keyless build) + auth-phone.spec.ts:109 flake classification (SC6)"
    expected: "Gates pass; owner accepts or rejects the flake classification"
    why_human: "Not executed this pass by assignment; flake classification is an owner decision"
audit_acknowledged:
  milestone: v2.3
  at: 2026-12-20
  status: human_needed
---

# Phase 47: News Stage Parity Verification Report

**Phase Goal:** /news and /news/[slug] match the Blog stages in rig identity, content binding, motion and size, text clearance, click ping and cards.
**Verified:** 2026-11-26T00:00:00Z at HEAD `9214d5d` (includes fix commit `ebd9a9a`).
**Status:** human_needed
**Re-verification:** Yes — prior verdict at 448276c (status human_needed, 3/6). This pass re-checks the fix commit and the drift since.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: /news/[slug] renders the Rotary Press rig, /news the Newswire Ground Station; no other rig shares shape or readout title | ✓ VERIFIED | `lib/rigs/meta.ts` rig identities; `app/news/[slug]/page.tsx` rig=paper, `app/news/page.tsx` rig=wire; `lib/rigs/paper.ts` (folded sheets, masthead, photo frame, post tile, source clips) + `lib/rigs/wire.ts` (dish/uplink) unchanged since prior pass |
| 2 | SC2: every C5 scene key resolves, section labels cover up to 16 sections, unknown values fall back to plain scene; >16 sections no longer silently collapse onto s15 from real content | ✓ VERIFIED | Fix `ebd9a9a`: `lib/news.ts:114-117` — `if (rest.length > PAPER.sections)` warns naming slug (`News story "<slug>": N sections exceed the 16 Rotary Press states…`); `lib/news.ts:137` — `sections: rest.slice(0, PAPER.sections)…`; `lib/rigs/states/paper.ts:14` `PAPER.sections=16`. `app/news/[slug]/page.tsx:55` `scene()` clamp + `:62` `sectionCount: PAPER.sections` remain as defense-in-depth but are now unreachable from real content (item.sections ≤16 at parse). New guard `lib/news.test.ts:151-167` passes (18/18 in file, run this pass — see Spot-Checks). Derivation `lib/news-stage.ts:75` unchanged |
| 3 | SC3: no non-hero chapter intrudes into the text column at 1280×800/1366×768/1440×900/1920×1080; hero and 1024×768 never exceed blog reference | ✓ VERIFIED | Geometry suite evidence from prior pass stands (files unchanged except news.ts/test/PLAN since 448276c — see Drift); `lib/rigs/news-stage-geometry.test.ts` timing/scale/45°/overlap assertions untouched. DOM e2e clearance gates are SC6 human items, not re-run here |
| 4 | SC4: hero orbit is ring() at scale 1 with LANDING_ORBIT, every body formation uses LANDING_BODY, is centred, no frac wrap, turns ≤45°/keyframe | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | `lib/rigs/kit.ts:41-42` LANDING_ORBIT/LANDING_BODY; `lib/rigs/wire.ts:23,359,382,406-500` and `lib/rigs/paper.ts:183` LANDING usage unchanged. No test asserts "centred" (geometry suite asserts timing/scale/45°/overlap only) — visual judgement, carried forward |
| 5 | SC5: click ping draws on rig.surface for wire and paper; case-study rig pings on the floor (q1/q6 2026-11-01); other rigs unchanged | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Wiring verified: `lib/rigs/kit.ts:49,264` opt-in surface (default 0); `lib/rigs/wire.ts:313` surface=WIRE.deck; `lib/rigs/paper.ts:201` surface=PAPER.base; `lib/motion/live.ts:140,210,225` rings/disc at rig.surface. Deck-top + identity-root proof stands from prior pass. Drawn height unobserved; case-study floor is owner sign-off (mandated) |
| 6 | SC6: news cards carry product-card classes, only post and end are dark, tsc/lint/vitest/e2e/keyless build pass; auth-phone flake classification | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Cards/dark verified: `components/news/NewsCard.tsx:29` product-card classes, `:42` `.tag` chip, zero `.news-chip` refs; `lib/rigs/states/paper.ts:187-188,216-217` dark only on post/end, `:196-197` sources blueprint; `lib/content.ts` news/draft copy untouched since prior. Gate verdict (tsc/lint/e2e/build) not executed this pass per assignment; auth-phone.spec.ts:109 flake classification is an owner decision (mandated, record-don't-decide) |

**Score:** 3/6 truths verified (3 present, behavior-unverified)

### Required Artifacts

All prior covered artifacts re-checked at HEAD `9214d5d`. Fix artifacts: `lib/news.ts` (parse cap + warn, +7/-1) and `lib/news.test.ts` (new cap guard, +22) both substantive and wired — `parseStory` is the sole producer of `NewsItem.sections` consumed by `app/news/[slug]/page.tsx:151` (ArticleBeats) and `lib/news-stage.ts:75` (labels). No stubs, no orphaned artifacts, no TBD/FIXME debt markers in phase files.

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| lib/news.ts:137 | lib/rigs/states/paper.ts PAPER.sections=16 | `rest.slice(0, PAPER.sections)` at parse | ✓ WIRED | New in `ebd9a9a`; warn at :114-117 names slug + counts. Test `lib/news.test.ts:160-165` pins length, last title, single warn containing slug and total count |
| lib/motion/spine.ts | lib/rigs/states/index.ts stateFor | stateFor(rigName, scene) | ✓ WIRED | Unchanged; wire + paper state tables registered |
| lib/motion/live.ts:140,210,225 | lib/rigs/kit.ts Rig.surface | rig.surface plane | ✓ WIRED | Unchanged; wire/paper deck tops, default 0 for other rigs |
| app/news/[slug]/page.tsx:55,62 | lib/rigs/states/paper.ts PAPER.sections=16 | scene cap + sectionCount | ✓ WIRED | Defense-in-depth retained; unreachable from real content post-fix. Unknown slug: dynamicParams=false + notFound() → test asserts NEXT_NOT_FOUND |

### Data-Flow Trace (Level 4)

Article section labels flow lib/news.ts item.sections (now parse-capped ≤16) → newsArticleLabels (lib/news-stage.ts:75) → SpinePage labels → stage data-text (clamped 48). Index lead/counts flow items → newsIndexLabels → labels. No hardcoded fallbacks on these paths. NewsFeed filter state (client, URL-driven) only affects the index listing, not stage parity truths.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| >16 sections capped at parse with named warn | `node ./node_modules/.bin/vitest run lib/news.test.ts` | 1 file, 18 tests, all passed (~2.35s) | ✓ PASS |

### Probe Execution

No phase-declared or conventional `scripts/*/tests/probe-*.sh` probes. Skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| NST-01 | aimee-47-01 | Rotary Press + Newswire Ground Station rig identity | ✓ SATISFIED | meta.ts identities; pages rig=wire/paper; paper.ts/wire.ts unchanged |
| NST-02 | aimee-47-01 | Scene keys + labels, ≤16 sections, fallback | ✓ SATISFIED | news-stage.ts:75; spine stateFor; lib/news.ts:114-137 parse cap + warn; lib/news.test.ts:151-167 guard passes |
| NST-03 | aimee-47-01 | Zero non-hero intrusion; hero/1024 ≤ blog ref | ✓ SATISFIED* | Geometry evidence stands (files untouched by fix); DOM e2e gates are SC6 human items |
| NST-04 | aimee-47-01 | LANDING pair, centred, ≤45°/keyframe | ⚠️ PRESENT | kit.ts:41-42 + wire/paper LANDING usage pass; "centred" owner visual (mandated) |
| NST-05 | aimee-47-01 | Ping on deck/base; casestudy floor (q1/q6) | ⚠️ PRESENT | live.ts wiring + deckTop proof; drawn height + floor sign-off human |
| NST-06 | aimee-47-01 | Product-card news cards; .tag; .news-chip gone | ✓ SATISFIED | NewsCard.tsx:29,42; zero .news-chip refs |
| NST-07 | aimee-47-01 | Only post/end dark; sources blueprint; draft from content.ts | ✓ SATISFIED | states/paper.ts:187,196,216; content.ts news block untouched |
| NST-08 | aimee-47-01 | Vitest + Playwright guards; tsc/lint/vitest/build pass | ⚠️ PRESENT | lib/news.test.ts guard passes this pass; tsc/lint/e2e/build not run (assignment forbids full suites); flake classification owner decision |

### Anti-Patterns Found

None blocking. Paper/wire `frac()` calls are internal loop parameterization (webLoop/belt), not formation-position frac wrapping — geometry suite's full-cycle assertion covers the formation-turn concern. The `console.warn` in lib/news.ts:117 is intentional loudness (naming the story), not a stub.

### Drift Since Prior Verification (448276c → 9214d5d)

- `ebd9a9a` (the fix under re-verification): lib/news.ts +7/-1 (parse cap + warn), lib/news.test.ts +22 (cap guard), PLAN.md amended to HEAD names (doc-only). No rig/motion/card changes.
- `9214d5d` (phase 49 fix, after ebd9a9a): lib/case-study-reading.ts, lib/product-case-studies.ts + tests only — outside phase 47 scope, touches no news rig, stage, card, or content-binding file. Reviewed by name; no phase-47 truth affected.

nding file. Reviewed by name; no phase-47 truth affected.
- Working tree: numerous unrelated .planning modifications (git status) — covered_files fingerprint covers the phase-47 files above at HEAD; none of the dirty planning files are phase-47 artifacts.
- The fix strengthens SC2 (parse-time cap replaces silent scene-collapse from real content) but adds no visual or e2e evidence, so SC4/SC5/SC6 remain behavior-unverified exactly as before. No regression in any verified truth.

### Human Verification Required

Same items as prior verdict, unchanged by the fix:
1. **NST-04 / SC4 — "centred" (owner visual)** — no test asserts centring.
2. **NST-05 / SC5 — case-study floor surface (owner visual)** — q1/q6 recorded in code, drawn placement needs eyes.
3. **SC6 — e2e suite at HEAD** — not executed this pass (assignment forbids full suites); orchestrator wave gates own it.
4. **SC6 — e2e flake classification, auth-phone.spec.ts:109 (owner decision)** — recorded, not decided, per assignment.

### Gaps Summary

No FAILED truths, no missing/stubbed artifacts, no broken key links. The fix commit closes the silent-collapse path for SC2 at the source (parse cap + loud warn + pinned test), which is the only behavioral change since the prior verdict. Status stays `human_needed` because SC4 (centred), SC5 (floor surface), and SC6 (e2e verdict + flake classification) close on owner-visual or execution items that no grep can decide — the fix adds no evidence on any of the three.

---
_Verified: 2026-11-26T00:00:00Z_
_Verifier: Claude (gsd-verifier)_
