---
phase: aimee-47-news-stage-parity
verified: 2026-11-01T02:52:14Z
status: human_needed
score: "4 of 6 success criteria verified in code and logs; SC4 and SC5 (other-rig half) OPEN as owner items; HEAD e453dcc (code HEAD 28e19a9)"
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
covered_digest: "v3:sha256:abf36bbd1d494939119004a4f618f5453bf9251d5bce7bdc5f257e400b9fcf3f"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: "4 of 6 (refreshed at 72f0720, digest v3:sha256:f4d54ff7202da5c4b0d25ce5adf4696cc7d8cd5c6ead7a02c8b4e0930cfd022b)"
  gaps_closed: []
  gaps_remaining:
    - "SC4 / NST-04 wording: REQUIREMENTS.md:85 still reads centred and value-identical (owner item, GSD amendment)"
    - "SC5 other-rig half / NST-05: REQUIREMENTS.md:86 and ROADMAP.md:400 say other rigs are unchanged or ping as before; case-study ping is on the floor by owner decision (owner item, GSD amendment)"
    - "Phase 48 plan text 'from the deck' at aimee-48-01-PLAN.md:103 (GSD amendment item)"
  regressions: []
  notes: "Re-verified at HEAD e453dcc; code HEAD 28e19a9. Commits since f53af40 touching covered files: cd2424d, a0e7a01, 95377c6, 28e19a9. All are lib/content.ts hunks inside the tools export (new-file lines :1758 to :2061, all after :1708). The only other commit since f53af40 is e453dcc (README.md, not covered). No change to the news export (:1545-1670), the site export (:13-43, imported by lib/news.ts:5), app/news, components/news, the news formations, NewsCard, news.css, globals.css, lib/motion, e2e/hero-clearance.spec.ts or e2e/stage.spec.ts. Digest changed v3:sha256:f4d54ff7... to v3:sha256:abf36bbd..., caused by the single-line 28e19a9 edit in lib/content.ts (tools export). covered_files and covered_digest copied verbatim from the read-only verification.fingerprint output. Citation corrections from the prior record: the news export ends at :1670 (not :1707; :1671-1707 holds the Tool type and helper consts); e2e-30 log line references corrected (see SC3); SC4 hero orbit cites moved to the news rigs (wire.ts:102-103, paper.ts:59-60) from library.ts:139-140."
owner_decisions:
  - item: "NST-04 centred meaning"
    decision: "Owner accepted that centred means each formation is centred on its own anchor: wire desk formation (lib/rigs/wire.ts:128-134) and library feature centre (lib/rigs/library.ts:141-147). No code change."
    accepted_by: "Owner, relayed by Main"
    accepted_at: "2026-10-31T15:43:39Z"
  - item: "SC5 case-study ping (owner q1 and q6)"
    decision: "Owner q1 removed the case-study surface (ede0145), so the case-study ping stays on the floor (lib/rigs/casestudy.ts:22 has no surface argument). Owner q6 keeps the floor ping. No code change."
    accepted_by: "Owner, relayed by Main"
    accepted_at: "2026-11-01"
human_verification:
  - item: "NST-04 wording (owner item, OPEN)"
    reason: "Owner accepted the meaning, but REQUIREMENTS.md:85 still reads centred and value-identical. Criterion SC4 stays open until the wording is amended through GSD. Not marked passed."
  - item: "NST-05 other-rig half (owner item, OPEN)"
    reason: "REQUIREMENTS.md:86 says other rigs are unchanged and ROADMAP.md:400 says other rigs ping exactly as before. The case-study surface was removed by owner decision q1 (ede0145) and the floor ping kept by q6, so the literal wording is not met. Owner decision recorded; criterion stays open. Not marked passed."
open_items:
  - item: "REQUIREMENTS.md NST-04 wording (line 85)"
    reason: "Still reads centred and value-identical. Rewording is a GSD workflow amendment and has NOT been done in this pass."
  - item: "REQUIREMENTS.md NST-05 wording (line 86)"
    reason: "Other rigs are unchanged does not match the owner-decided case-study floor ping (q1, q6). GSD amendment needed. NOT edited here."
  - item: "Phase 48 'from the deck' text (.planning/phases/aimee-48-case-study-engine-stage/aimee-48-01-PLAN.md:103)"
    reason: "Says the click ping reaches every cube from the deck. Current code puts the case-study ping on the floor (lib/rigs/casestudy.ts:22; ede0145), per owner q1 and q6. GSD amendment item. NOT edited here; this phase's code is unchanged."
---

# Phase 47: News Stage Parity Verification Report

**Phase Goal:** /news and /news/[slug] match the Blog stages in rig identity, content binding, motion and size, text clearance, click ping and cards.
**Verified:** 2026-11-01T02:52:14Z
**Status:** human_needed (4 of 6 criteria verified; SC4 and SC5 other-rig half are owner items and stay OPEN)
**Re-verification:** Yes. Prior record (refreshed at 72f0720) re-checked at HEAD e453dcc (code HEAD 28e19a9).

Scope: read-only. No vitest, playwright, tsc, eslint, build or preflight was run in this pass. Evidence is code read at file:line, the covered-file git history since f53af40 and 6fa66c2, and the logs in /tmp/swc-orch named below.

## Goal Achievement

### Observable Truths (Roadmap Success Criteria)

| # | Criterion | Status | Evidence |
|---|-----------|--------|----------|
| 1 | /news/[slug] shows the Edition Stack, distinct from every other rig; /news keeps the Newswire Tower (NST-01) | ✓ VERIFIED | `app/news/[slug]/page.tsx:67` `rig="paper"`; `app/news/page.tsx:30` `rig="wire"`. `app/news/news-pages.test.ts:38` asserts `data-rig="wire"`, `:47` asserts `data-rig="paper"`. Labels: `lib/rigs/meta.ts:35` Newswire Tower, `:37` Edition Stack. The only change to `lib/rigs/meta.ts` since 6fa66c2 is the Swarm hive spec line, not these labels. |
| 2 | Scene-key and label binding mirrors the blog; unknown values fall back to plain scene (NST-02) | ✓ VERIFIED | `lib/news-stage.ts:17-20` `deskScene` returns `${base}.${key}` or the plain base; `lib/news-stage.ts:24` `SECTION_LABEL_MAX = 48`; `lib/news-stage.ts:75` labels up to `sectionCount` sections. `lib/rigs/states/paper.ts:4` `sections: 16`. `lib/news-stage.test.ts:57-66` covers the desk-scene fallback, `:154-160` the 16-section cap, `:162-169` the word-boundary label clamp. Vitest 196 files / 4032 tests passed at HEAD 28e19a9 in `/tmp/swc-orch/preflight-28e19a9.log:29-30`. |
| 3 | Zero text intrusion for non-hero chapters at four widths; hero and 1024x768 at or under blog reference (NST-03) | ✓ VERIFIED | Geometry: `lib/rigs/news-stage-geometry.test.ts:71-77` VIEWPORTS are 1920x1080, 1440x900, 1366x768, 1280x800, 1024x768; overlap suite `:270`, the non-hero zero-intrusion check at 1280 and wider `:277-289`, the 1024 reference check `:291-`. Passed in the 196-file vitest run at HEAD 28e19a9 (`preflight-28e19a9.log:29-30`). **Hero clearance (run):** `/tmp/swc-orch/e2e-hero-f53af40.log` (header `HEAD f53af40`, `overlaid: 0 files`) is a serial run of `e2e/hero-clearance.spec.ts`: 3 passed at `:199`, `:210`, `:222` (log lines 33-35), `playwright rc=0 secs=116`. The spec, the wire and paper rig code and the news content have no commit since f53af40 (path-restricted `git diff --quiet` is clean). Stage label sweep and mobile-fit for /news: `/tmp/swc-orch/e2e-30-working.log` (header `HEAD 6fa66c2`, `overlaid: 17 files`): label sweep news at 1280x800 and 1024x768 at lines 138-139, e2e-lead-story at lines 140-141; mobile-fit /news and /news/e2e-lead-story at 320x640 (lines 44-45) and 768x1024 (lines 104-105); 115 passed. Covered news code has no commit between 6fa66c2 and HEAD. |
| 4 | ORBIT_MOVE at scale 1 for hero, BODY_MOVE with BODY_SCALE for body, "centred", no frac wrap, at most 45 degrees per keyframe; book and library keep their values (NST-04) | ✓ VERIFIED IN CODE; OPEN (owner item) | Constants: `lib/rigs/kit.ts:36-38` (`ORBIT_MOVE {6, 0.4}`, `BODY_MOVE {8, 0.5}`, `BODY_SCALE 0.72`). News hero orbits: wire `lib/rigs/wire.ts:102-103` `ring(3.25, 2.3, 0.26)` with `ORBIT_MOVE` (used by `lib/rigs/states/wire.ts:18`); paper `lib/rigs/paper.ts:59-60` `ring(2.8, 1.7, 0.22)` with `ORBIT_MOVE` (used by `lib/rigs/states/paper.ts:39`, `:84`). Body formations with `BODY_MOVE` and `BODY_SCALE`: wire `:107-109, :115-117, :124-126, :132-134, :143-145`; paper `:66-68, :71-73, :81-83`. Wire desk formation, centred on its own anchor `[-2.4, boardY + rows[row], 0.86]` with radius 0.36: `lib/rigs/wire.ts:128-134`. Library feature formation, centred on its own feature point `c` (default `[0, 2.5, 2.4]`, `lib/rigs/library.ts:142`), scale 0.72 at `:145`, `BODY_MOVE` at `:147`. No `frac` import or call in `lib/rigs/wire.ts`, `lib/rigs/paper.ts` or `lib/rigs/library.ts` (grep; `frac` is only defined at `lib/rigs/kit.ts:392`). Per-keyframe turn limit tested at `lib/rigs/news-stage-geometry.test.ts:247`. Book and library values tested at `lib/rigs/news-stage-geometry.test.ts:306-315`. Owner accepted the centred meaning (see owner_decisions). Wording at `REQUIREMENTS.md:85` still needs a GSD amendment, so SC4 stays OPEN. Not marked passed. |
| 5 | Click ping on the plinth deck or stack base; other rigs ping as before (NST-05) | ✓ NEWS HALF VERIFIED; OTHER-RIG HALF OPEN (owner items q1, q6) | News half: `lib/rigs/kit.ts:45` `surface: number`; `kit.ts:257` `surface: options.surface ?? 0`; `lib/rigs/wire.ts:37` `surface: WIRE.deck` (0.56, `lib/rigs/states/wire.ts:11`); `lib/rigs/paper.ts:6` `surface: PAPER.base` (0.34, `lib/rigs/states/paper.ts:4`). The ping reads `rig.surface` at `lib/motion/live.ts:138, 199, 214`. Formations within ping reach: `lib/rigs/news-stage-geometry.test.ts:247-`. Surface assertions: `lib/rigs/news-stage-geometry.test.ts:317-324` (news rigs on decks, book, library and catalogue on floor 0). Other-rig half: `lib/rigs/casestudy.ts:22` is `createKit({ floor: 4.2, unitIdle: CASESTUDY_IDLE })` with no surface, so the ping stays on the floor; `lib/rigs/engine.ts:71` is `surface: 0`; `lib/rigs/news-rigs.test.ts:174-175` asserts only wire and paper have a surface greater than 0. The literal wording "other rigs ping as before" (`REQUIREMENTS.md:86`, `ROADMAP.md:400`) is not met for the case study, so this half stays OPEN per owner q1 and q6. Not marked passed. |
| 6 | Cards carry product-card classes; only post and end are dark on article; tsc, lint, vitest, e2e and keyless build pass (NST-06, NST-07, NST-08) | ✓ VERIFIED | `components/news/NewsCard.tsx:14-18` `cardClass` returns `product-card post-card news-card` (lead: `news-card--lead`; compact: `product-card--compact`). `app/news/news.css:10` holds `.news-card--lead`. Dark article scenes: `lib/rigs/states/paper.ts:59` (post) and `:83` (end), the only two `dark: true` flags in that table; `:67` sources is `blueprint: true`. Gates at HEAD 28e19a9: `/tmp/swc-orch/preflight-28e19a9.log` `ok lint` (line 15; 0 errors, one pre-existing warning at `lib/meetings-plan-sms.test.ts:1:64`, not a covered file), `ok typecheck:convex` (line 20), vitest 196 files / 4032 tests passed (lines 29-30), `ok test` (line 34), `CONVEX_DEPLOY_KEY not set: building Next.js only` (line 40) and `ok build` (line 229), `gated commit 28e19a9` (line 230). The preflight log has no exit-code line; exit 0 is as recorded by the orchestrator. `tsc`: `/tmp/swc-orch/tsc-28e19a9.log` `tsc_rc=0`. Playwright e2e: `/tmp/swc-orch/e2e-30-working.log` 115 passed (`:146`, card test `:125` passed first attempt) at HEAD 6fa66c2 plus 17 overlaid files; hero clearance 3 passed at f53af40. Neither run is at HEAD 28e19a9, but no covered news file has changed since those runs (see SC3). |

**Score:** 4 of 6 criteria verified. SC4 and SC5 (other-rig half) are open owner items.

### Deferred Items

None.

### Required Artifacts

| Artifact | Status | Details |
|----------|--------|---------|
| `lib/rigs/kit.ts` (constants, `surface` option and default 0) | ✓ VERIFIED | `kit.ts:36-38, 45, 257`. |
| `lib/rigs/wire.ts`, `lib/rigs/library.ts`, `lib/rigs/book.ts` | ✓ VERIFIED | Formations as cited under SC4. |
| `lib/rigs/paper.ts`, `lib/rigs/states/paper.ts` | ✓ VERIFIED | Edition Stack, surface `PAPER.base`, 16 sections, dark on post and end. |
| `lib/rigs/casestudy.ts` | ✓ VERIFIED | `:22` has no surface argument (ede0145). Case-study surface count is 0. |
| `lib/rigs/news-rigs.test.ts` | ✓ VERIFIED | `:170-178` ping-surface suite: only wire and paper have a surface. |
| `lib/rigs/casestudy-stage-contract.test.ts` | ✓ VERIFIED | `:178-183` "reaches every cube" checks bounding radius only; no deck surface pinned. |
| `components/news/NewsCard.tsx`, `app/news/news.css` | ✓ VERIFIED | Product-card classes. |
| `app/globals.css` | ✓ VERIFIED | Mobile rules inside `@media (max-width: 899px)` at `:2410`. |
| `lib/content.ts` | ✓ VERIFIED | `site` export `:13-43`, `news` export `:1545-1670`, both untouched since f53af40. Changes since then (cd2424d, a0e7a01, 95377c6, 28e19a9) are inside `tools` (starts `:1708`) at new-file lines `:1758, 1824, 1828, 1832, 1847, 1864, 2057, 2061` (`git diff -U0 f53af40 HEAD`). None is news copy. |
| `lib/rigs/meta.ts`, `lib/rigs/states/realm.ts` | ✓ VERIFIED | News labels `:35, :37` unchanged. |
| `e2e/hero-clearance.spec.ts` | ✓ VERIFIED | Unchanged since f53af40. Run at HEAD f53af40: 3 passed (`e2e-hero-f53af40.log:33-37`). |

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| `app/news/[slug]/page.tsx` | `lib/rigs/paper.ts` (Edition Stack) | `rig="paper"` at `:67` | ✓ WIRED |
| `app/news/page.tsx` | `lib/rigs/wire.ts` (Newswire Tower) | `rig="wire"` at `:30` | ✓ WIRED |
| `lib/news-stage.ts` | `lib/content.ts` `news` export | `import { news }` at `:2`; `news` is `:1545-1670`, untouched since f53af40 | ✓ WIRED |
| `lib/news.ts` | `lib/content.ts` `site` export | `import { site }` at `:5`; `site` is `:13-43`, untouched since f53af40 | ✓ WIRED |
| `lib/rigs/kit.ts` `surface` | `lib/motion/live.ts` ping | `rig.surface` at `live.ts:138, 199, 214` | ✓ WIRED |

### Anti-Patterns Found

None in the covered changes. No TODO, FIXME, TBD or XXX markers were checked in this pass beyond the cited lines.

## Advisory (not gaps)

1. **Flaky e2e test.** `/tmp/swc-orch/e2e-copy-rig-after.log:125` shows "news cards link stories and share the pointer spotlight" failing (✘) and passing on retry (`:128`). In `e2e-30-working.log:125` it passed on the first attempt.
2. **E2E baselines are not at HEAD.** `e2e-30-working.log` header reads "HEAD 6fa66c2, overlaid: 17 files". The overlay list is not recorded, so the overlay cannot be checked. Covered news code is unchanged from 6fa66c2 to HEAD (`git diff --stat 6fa66c2 HEAD` over the news paths shows only the Swarm hive spec line in `lib/rigs/meta.ts`), and no e2e commit exists in that range. The later `lib/content.ts` edits change Swarm, Substrate and Ultrathink copy that `mobile-fit` renders on /tools/* pages (`e2e/mobile-fit.spec.ts:13-15`); those routes were not re-run at HEAD.
3. **Preflight tree state.** `preflight-28e19a9.log` reads "note: tracked files are modified"; the modified files are GSD verification records under `.planning/`, not code.
4. **Evidence corrections carried forward.** `mobile-after-14px.log` does not exist in `/tmp/swc-orch`. `vitest-after-swarm15.log` predates the ede0145 fix and is not cited as post-fix. `tsc-30.log` is 0 bytes and is not cited.
5. **Open GSD amendments.** `REQUIREMENTS.md` NST-04 (line 85), NST-05 (line 86) and Phase 48's 'from the deck' plan text (`aimee-48-01-PLAN.md:103`) are listed under `open_items`. None is edited here.

## Human Verification

Three owner items remain OPEN; their reasons are in `human_verification`:
- SC4 / NST-04 wording: owner accepted the meaning; REQUIREMENTS.md:85 still needs a GSD amendment.
- SC5 other-rig half / NST-05: owner decisions q1 and q6 keep the case-study ping on the floor; the literal "other rigs ping as before" wording (REQUIREMENTS.md:86, ROADMAP.md:400) is not met.
- Phase 48 plan text "from the deck" (`aimee-48-01-PLAN.md:103`) needs a GSD amendment.

The hero-clearance run is evidenced by `/tmp/swc-orch/e2e-hero-f53af40.log`.

## Gaps Summary

No code gaps. SC1, SC2, SC3 and SC6 are verified in code and logs. SC4 and SC5 (other-rig half) are owner items and stay OPEN, with the reasons above. Phase 48's 'from the deck' text is a GSD amendment item, recorded open.

---

_Verified: 2026-11-01T02:52:14Z_
_Verifier: the agent (gsd-verifier)_
