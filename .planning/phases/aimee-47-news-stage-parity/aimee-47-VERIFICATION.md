---
phase: aimee-47-news-stage-parity
verified: 2026-10-31T11:53:32Z
status: human_needed
score: 5/6 roadmap success criteria verified (SC4 "centred" needs an owner decision)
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
  - lib/rigs/engine.ts
  - lib/rigs/kit.ts
  - lib/rigs/library.ts
  - lib/rigs/meta.ts
  - lib/rigs/news-rigs.test.ts
  - lib/rigs/news-stage-geometry.test.ts
  - lib/rigs/paper.ts
  - lib/rigs/states/paper.ts
  - lib/rigs/states/wire.ts
  - lib/rigs/wire.ts
  - package.json
  - playwright.config.ts
covered_digest: "v3:sha256:9ed2d4230cfd2255d388afd9a804626bf56d3d9c05d634bb7067fba988bdf801"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 8/8
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  notes: "covered_digest changed from v3:sha256:480cbbb9... to v3:sha256:9ed2d423..., so the covered inputs differ from the 2026-10-18 pass. Every criterion was re-checked against the current tree at HEAD dea6f92 (no covered file is modified in git status). The 2026-10-18 pass did not raise the 'centred' reading of NST-04, which is now raised as a human decision."
human_verification:
  - test: "Decide what NST-04 'centred' means for body formations, then check lib/rigs/wire.ts:128-133 (wire:desks) against that meaning. Its orbit centre is x = -2.4 (rig-local), anchored to the desk tabs at x = -2.12."
    expected: "Owner records one of: (a) 'centred' means blog-family formations, anchored to a part where the blog does so (library:feature, lib/rigs/library.ts:141-145, feature centroid about 2.33 per VALIDATION W-1). Then NST-04 is VERIFIED and the status becomes passed. (b) 'centred' is literal (centroid |x| near 0 for every body formation). Then the status becomes gaps_found, and the exact fix is to re-centre wire:desks at x = 0 or re-anchor the desk tabs, retune the desks camera in lib/rigs/states/wire.ts, and re-run lib/rigs/news-stage-geometry.test.ts and e2e/hero-clearance.spec.ts."
    why_human: "The criterion wording ('centred') and the implemented guard (centroid.x < 0.4, lib/rigs/news-rigs.test.ts:122-132) disagree. Whether an anchored formation counts as centred is a design decision, not something the code can answer."
notes_for_other_phases:
  - "Phase 48 (case study engine): lib/rigs/casestudy.ts:22 sets surface: CASESTUDY.deck (introduced by commit 914669a). lib/rigs/news-rigs.test.ts:171-177 asserts casestudy surface > 0 under the title 'lifts the ping only on the news rigs and leaves every other rig on the floor'. The title is wrong for casestudy, and the Phase 47 criterion 'other rigs ping exactly as before' is not a Phase 47 change. Phase 48 should own the casestudy ping decision."
  - "Owner-live feel checks (VALIDATION.md manual table: hero orbit, fan and desk-tab lift on /news and an article; motion feel) are not gates of this Code phase. Per the assignment they belong to owner-live phases 39, 40 and 41."
  - "Plan drift (info): aimee-47-01-PLAN.md lists e2e/news.spec.ts as an artifact. That file does not exist. The NST-08 specs are e2e/stage.spec.ts and e2e/hero-clearance.spec.ts. No code change needed."
---

# Phase 47: News Stage Parity Verification Report

**Phase Goal:** /news and /news/[slug] match the Blog stages in rig identity, content binding, motion and size, text clearance, click ping and cards
**Verified:** 2026-10-31T11:53:32Z
**Status:** human_needed
**Re-verification:** Yes. Previous report 2026-10-18 passed 8/8. Re-checked against HEAD dea6f92, with the covered digest now different.

## Evidence Sources

- Unit tests: `local://ut-mvvqwxsa-84f89805-post-review-preflight.log`. Vitest reports 196 files and 4032 tests passed (lines 1455-1456). Phase-relevant files: `lib/rigs/news-rigs.test.ts` 17 tests (line 215), `lib/rigs/news-stage-geometry.test.ts` 46 tests (line 834), `app/news/news-pages.test.ts` 5 tests (line 1235), `lib/news-stage.test.ts` 23 tests (line 1412), `lib/news.test.ts` 12 tests (line 1342). Gates: frontend tsc passed (line 4), lint "ok lint" with 0 errors and 2 warnings in unrelated `/tmp` copies (line 26), convex typecheck ok (line 31), test ok (line 1460), build ok (line 1656), `SWC_PREFLIGHT_PASS` (line 1658).
- E2E: `local://ut-mvvqwxsa-84f89805-e2e-full-run-summary.json`. The failure list has 5 entries, all in auth specs (auth-oauth.spec.ts:328, auth-phone.spec.ts:95 and :192, auth-sweep.spec.ts:436 and :465). The summary states: "All other specs in the suite passed in this run, including e2e/stage.spec.ts, e2e/case-study-stage.spec.ts, e2e/case-study-layout.spec.ts, e2e/mobile-fit.spec.ts, e2e/hero-clearance.spec.ts". Caveat: the summary also says individual pass lines for those specs were elided from the stored output. So their passes are inferred from the failure list being complete, not read line by line. The isolated rerun (stage and case-study targeted tests, "pings, scramble sinks, scrolling camera") is recorded as 4 of 4 passed, without naming the four tests.
- On-disk corroboration (2026-10-31 11:14-11:46 UTC, a later run than the summary): `test-results/e2e/screens/` has `news-{390,1024,1280,1440,1920}-{top,ch3}.png` and the same five sizes for `e2e-lead-story`. The screenshot is written after the layout assertion, so the `-ch3` files show the screens test passed for both pages at all five widths. `test-results/e2e/.last-run.json` lists 5 failed test IDs. Their folders are the auth specs only. No failure folder exists for stage, hero-clearance, or case-study specs.
- Code: read directly at the files and lines cited below.

## Goal Achievement

### Observable Truths (ROADMAP Phase 47 success criteria)

| #   | Truth | Status | Evidence |
| --- | ----- | ------ | -------- |
| 1 | /news/[slug] shows the Edition Stack, distinct from every other rig; /news keeps the Newswire Tower | ✓ VERIFIED | `app/news/[slug]/page.tsx:67` `SpinePage rig="paper"`; `app/news/page.tsx:30` `rig="wire"`. `lib/rigs/meta.ts:36` title "Edition Stack" and `:34` "Newswire Tower" (both unique in the table). `lib/rigs/paper.ts` builds 8 sheets, 3 desk tabs, photo, post and clips. `app/news/news-pages.test.ts:36-41` asserts `data-rig="wire"` on /news and `data-rig="paper"` on the article. Distinctness from other rigs is structural (separate builder and states, unique titles). No test compares shapes. |
| 2 | Both news pages bind content through scene keys and labels: lead desk lit, per-desk counts, section labels up to 16, fallback to plain scene | ✓ VERIFIED | `lib/news-stage.ts:17-20` `deskScene` falls back to the base scene. `:38-42` `deskCounts`. `:44-63` index labels (board, uplink, ticker, desk counts). `:65-81` article labels, `slice(0, sectionCount)`, `app/news/[slug]/page.tsx:60` passes `PAPER.sections` (16). `app/news/page.tsx:45` `deskScene("latest", lead.item.category)`, `[slug]/page.tsx:56` `deskScene("hero", ...)`. Tests: `lib/news-stage.test.ts` 115-194 (16-section cap, desk counts, fallback). `news-pages.test.ts:36-41` asserts `latest.tech` lit. `news-rigs.test.ts:88-102` fan monotonic. |
| 3 | Zero text intrusion for every non-hero news chapter at 1280x800, 1366x768, 1440x900, 1920x1080. Hero and 1024x768 at or under the blog reference | ✓ VERIFIED | `lib/rigs/news-stage-geometry.test.ts:277-282` (zero offenders, 4 widths) and `:284-288` (hero ≤ blog hero reference), `:291-303` (1024 chapters and hero ≤ reference). In preflight, the file passed 46/46 (line 834). Hero real line boxes (1024-1920, 70-character worst-wrap title "Interoperability frameworks standardise cross-chain messaging protocol", `e2e/hero-clearance.spec.ts:23`) are proven by the real DOM in `e2e/hero-clearance.spec.ts:196-232`. That spec is not in the failure list, so it passed (inferred, see Evidence Sources). Label containment: `e2e/stage.spec.ts:324-381` screens at 5 widths and label sweep at 1280/1024. Mobile stage-on-top: `news-390-*.png` present. |
| 4 | Every formation uses ORBIT_MOVE at scale 1 (hero) or BODY_MOVE with BODY_SCALE (body), centred, no frac wrap, at most 45° per keyframe. Book and library keep their values | ⚠️ PRESENT, "centred" UNCERTAIN (human decision) | Hero: `news-stage-geometry.test.ts:223-233` (ORBIT_MOVE, scale 1); `news-rigs.test.ts:134-150` (hero centroid |x|,|z| < 0.05). Body: `geometry:235-245` (BODY_MOVE, BODY_SCALE 0.72); `:247-266` (≤45°/keyframe, within ping reach). No frac wrap: `news-rigs.test.ts:152-166` (jump ≤ 1 per keyframe). Constants: `lib/rigs/kit.ts:36-38`. Book and library: `geometry:306-315` (value-identical), `book.ts:93-107`, `library.ts:140-152`. Centring of body formations is NOT tested literally. `news-rigs.test.ts:122-132` only bounds the centroid to x < 0.4 ("off the +x side"). `lib/rigs/wire.ts:128-133` `wire:desks` has its centroid at x = -2.4 by design (anchored to the desk tabs). The blog precedent is `library:feature` (`library.ts:141-145`, anchored off-centre). VALIDATION W-1 records this as "resolved by design". See the human item. |
| 5 | Click on either news stage shows the ping on the plinth deck or the stack base. Other rigs ping as before | ✓ VERIFIED | `lib/motion/live.ts:138` floor plane at `-rig.surface`; `:191-200` ping disc at `rig.surface + 0.03` and reach `floorRadius * 1.25` (`:194`). `lib/rigs/wire.ts:37` `surface: WIRE.deck`; `lib/rigs/paper.ts:6` `surface: PAPER.base`. `lib/rigs/engine.ts:71` `surface: 0`. `news-stage-geometry.test.ts:317-324` (wire, paper set; book, library, catalogue 0). Every formation within reach: `:247-260`. E2E: `e2e/stage.spec.ts:83-102` ping and 6 rapid clicks on `/news` and `LEAD`. Not in the failure list. See the note on casestudy below. |
| 6 | Product-card classes on news cards; only post and end dark on the article; tsc, lint, vitest, e2e and keyless build pass | ✓ VERIFIED | Cards: `components/news/NewsCard.tsx:14-18` (`product-card post-card news-card`, `--lead`, `--compact`); `:33` desk chip `.tag`. Compact for archive (`app/news/page.tsx:77`) and next-story (`[slug]/page.tsx:267`). `app/news/news.css` has no base `.news-card` block and no `.news-chip` (grep: 0 hits). E2E: `e2e/stage.spec.ts:145-154`. Dark: `lib/rigs/states/paper.ts:59` (post dark), `:83` (end dark), `:67` (sources blueprint). `news-pages.test.ts:56-66` (only post and end chapters dark in rendered HTML). Draft copy: `lib/content.ts:1660-1661`. Gates: preflight lines 4, 26, 1460, 1656 (see Evidence Sources). |

**Score:** 5/6 truths verified. SC4 is UNCERTAIN on the word "centred" (WARNING, human decision). No truth FAILED.

### NST requirement coverage

| Req | Status | Evidence |
| --- | ------ | -------- |
| NST-01 | ✓ SATISFIED | SC1 row above |
| NST-02 | ✓ SATISFIED | SC2 row above |
| NST-03 | ✓ SATISFIED | SC3 row above (e2e inferred, see Evidence Sources) |
| NST-04 | ? NEEDS HUMAN | Constants, hero centring, scale, wrap and yaw verified. Body centring is a one-sided bound (see human item) |
| NST-05 | ✓ SATISFIED | SC5 row above |
| NST-06 | ✓ SATISFIED | SC6 row above |
| NST-07 | ✓ SATISFIED | SC6 row above (dark set, blueprint, draft copy) |
| NST-08 | ✓ SATISFIED | All listed guards exist and passed: vitest files (line refs above), `e2e/stage.spec.ts` (render, aria-hidden canvas `:73-81`, ping `:83-102`, reduced motion `:104-116`, WebGL fallback `:118-138`, 404 `:140-143`, cards `:145-154`, screens 5 widths and label sweep `:324-381`, scramble sink `:383-424`), `e2e/hero-clearance.spec.ts`. Playwright uses bundled Chromium (`playwright.config.ts`). |

### Key Link Verification (checked manually; `verify.key-links` returned 0 links for this PLAN's frontmatter format)

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| `lib/motion/spine.ts` | `lib/rigs/states/index.ts` | `stateFor` per chapter scene (`spine.ts:195`) | ✓ WIRED | |
| `lib/motion/live.ts` ping | `Rig.surface` (`lib/rigs/kit.ts:45,257`) | `rig.surface` (`live.ts:138,199,214`) | ✓ WIRED | |
| `app/news/[slug]/page.tsx` | `PAPER.sections` | import `states/paper` (`page.tsx:21`, used `:55,60`) | ✓ WIRED | Same pattern as blog `BOOK.sections` (`app/blog/[slug]/page.tsx:45`) |
| geometry test | spine camera chain | `cameraFor` mirrors spine and viewport (`geometry:112-129`) | ✓ WIRED | |

### Artifacts

| Artifact | Status | Details |
| -------- | ------ | ------- |
| `lib/rigs/kit.ts` (ORBIT_MOVE, BODY_MOVE, BODY_SCALE, Rig.surface) | ✓ VERIFIED | `kit.ts:36-38`, `:45`, `:77`, `:257` |
| `lib/rigs/paper.ts` and `lib/rigs/states/paper.ts` (PAPER) | ✓ VERIFIED | `paper.ts:5-88`; `states/paper.ts:4` |
| `lib/news-stage.ts` (pure derivation) | ✓ VERIFIED | `news-stage.ts:1-81`, no React |
| `lib/news-stage.test.ts`, `lib/rigs/news-stage-geometry.test.ts` | ✓ VERIFIED | Preflight 23 and 46 pass |
| `e2e/news.spec.ts` (named in PLAN artifacts) | ⚠️ PLAN DRIFT (info) | File does not exist. The NST-08 specs are `e2e/stage.spec.ts` and `e2e/hero-clearance.spec.ts` |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| `app/news/page.tsx` labels | `labels` | `newsIndexLabels` from `getNews()` items | Yes | ✓ FLOWING |
| `app/news/[slug]/page.tsx` labels | `labels` | `newsArticleLabels` from `getNewsItem(slug)` sections and sources | Yes | ✓ FLOWING |
| Stage scene keys | `scene` | `deskScene` from `item.category`, `s{k}` from section index | Yes | ✓ FLOWING |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| `lib/rigs/news-rigs.test.ts` | 171-177 | Test title "leaves every other rig on the floor" contradicts its assertion that casestudy surface > 0 | ℹ️ Info | Naming only. Carried to Phase 48 (see notes) |
| `lib/rigs/news-rigs.test.ts` | 122-132 | "centred" guard is one-sided (centroid x < 0.4) | ⚠️ Warning | Basis of the human item for SC4 |

No TODO, FIXME, placeholder or `console.log` markers in the phase files (preflight lint: zero errors).

### Behavioral Spot-Checks

Not run. The assignment forbade running vitest, playwright, tsc, lint or build. Behavior is taken from the preflight log and the e2e summary, as cited above. `behavior_unverified: 0`: the ping, rapid-click, reduced-motion, WebGL, label and screen behaviours each have a named e2e spec that is not in the failure list.

## Human Verification Required

### 1. NST-04 "centred": which meaning is intended?

**Test:** Owner decides whether "centred" means blog-family formations (anchored to a part, like `library:feature`) or literal centring (centroid near x = 0). Then looks at `lib/rigs/wire.ts:128-133` (`wire:desks`, centroid x = -2.4).
**Expected:** (a) Blog-family reading: record it. NST-04 becomes VERIFIED and the status becomes `passed`. (b) Literal reading: status becomes `gaps_found`. Exact fix: re-centre `wire:desks` at x = 0, or re-anchor the desk tabs and re-tune the desks camera in `lib/rigs/states/wire.ts`. Then re-run `lib/rigs/news-stage-geometry.test.ts` and `e2e/hero-clearance.spec.ts`. Tighten `news-rigs.test.ts:122-132` to a per-formation centring bound.
**Why human:** The roadmap wording and the implemented guard disagree. Whether an anchored formation counts as "centred" is a design decision.

## Gaps Summary

No code gap was found. Every NST requirement has code and test evidence, and the unit-test and e2e results cited above show no failure. The status is `human_needed` rather than `passed` for one reason only: the word "centred" in SC4 and NST-04 is not literally tested (see item 1). The previous `passed` did not raise it.

Previous five e2e failures are not in this phase. The three stage specs cited by the earlier verifier are not in the failure list of the full run (summary: "the failure list is complete"). The isolated rerun passed 4 of 4 (unitemised). On-disk artifacts show no stage failure.

---

_Verified: 2026-10-31T11:53:32Z_
_Verifier: the agent (gsd-verifier)_
