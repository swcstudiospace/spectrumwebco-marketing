---
phase: aimee-47-news-stage-parity
verified: 2026-11-04T21:27:03Z
status: human_needed
score: "3 of 6 success criteria pass in code at HEAD 69d2a54 (SC1, SC2, SC3). SC4, SC5 and SC6 are code-verified in part and each carries an owner item: NST-04 centred meaning (SC4), NST-05 case-study floor and SC5 conflict (SC5), SC6 e2e flake classification (SC6). No code gap."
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
  - lib/own-url.ts
  - lib/own-url.test.ts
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
  - lib/rigs/states/realm.ts
  - lib/rigs/states/paper.ts
  - lib/rigs/states/wire.ts
  - lib/rigs/wire.ts
  - package.json
  - playwright.config.ts
covered_digest: "v3:sha256:c8a7c96461a1091107b6a7e07799a9dca20148e32260a6afa64871a83fefd3f3"
behavior_unverified: 1
overrides_applied: 0
re_verification:
  previous_status: human_needed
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
  - item: "SC6 e2e flake auth-phone.spec.ts:109 (owner)"
    reason: "See human_verification."
  - item: "Responsive audit owner decision 2"
    reason: "See human_verification."
---

> Orchestrator note (2026-11-04). The full Playwright run at e18d0aa passed `e2e/stage.spec.ts` (33 tests) and `e2e/hero-clearance.spec.ts` (3 tests). That is the DOM hero-clearance evidence this record lacked (previously only at a147187). The SC4 "centred" decision, the SC5 floor surface and the SC6 flake classification remain owner items. Status unchanged.

# Phase 47: News Stage Parity Verification Report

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

## Not Re-executed (per method)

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

No code gap.

Verification gaps (not code):
- The e2e gate, tsc, lint and build were not re-executed at HEAD 69d2a54 under this method. The e2e evidence predates the `e2eEnv` harness change in `playwright.config.ts` and `e2e/support/env.mjs`.
- The hero DOM line-box clause (NST-03) has passing evidence only at a147187.

Fix the owner or orchestrator must make: run the phase 47 e2e gate (`e2e/stage.spec.ts`, `e2e/hero-clearance.spec.ts`), tsc, lint and the keyless build once at HEAD 69d2a54, and record them against this digest.

## Behavioural Coverage

`behavior_unverified: 1`. The ping draws on the surface plane (SC5): the tests assert `rig.surface` values only, and the e2e ping test asserts readout text only. Nothing asserts the drawn plane height.

## Carried Forward (not re-derived)

- Prior-record evidence logs (/tmp/swc-orch, /tmp/swc-audit) are cited as prior runs only.
- Phase 48 plan `aimee-48-01-PLAN.md:103` "from the deck" is superseded by the owner's SC5 decision; the historical plan is not edited here.
- The responsive audit owner decision 2 remains open (see human_verification).

## Cleanup

Worktree removal and dependency cleanup are recorded in the return to the orchestrator.
