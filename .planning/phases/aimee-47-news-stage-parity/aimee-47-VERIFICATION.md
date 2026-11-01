---
phase: aimee-47-news-stage-parity
verified: 2026-11-01T01:34:24Z
status: passed
score: "6/6 roadmap success criteria verified; SC3 hero-clearance clause verified by run log /tmp/swc-orch/e2e-hero-f53af40.log"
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
covered_digest: "v3:sha256:c48fd56bbc6fcd3f2fec74521f5d0a1761c7c59fa43a4e21cb44b60e6b0ef9b0"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: "5/6 (record at 3cfd21a; SC3 hero-clearance clause UNCERTAIN)"
  gaps_closed:
    - "SC3 hero-clearance clause (NST-03): /tmp/swc-orch/e2e-hero-f53af40.log is a serial Playwright run of e2e/hero-clearance.spec.ts at HEAD f53af40 (header: 'HEAD f53af40, overlaid: 0 files'). Result: 3 passed, 'playwright rc=0 secs=116'. Tests: wire hero units never cross /news copy (line 199); paper hero units never cross article copy (line 210); paper hero units never cross a worst-wrap article title (line 222)."
  gaps_remaining: []
  regressions: []
  notes: "Read-only record refresh at HEAD f53af40 (working tree clean for all covered files). Covered-digest regenerated with gsd_run query verification.fingerprint (read-only): v3:sha256:bef2beec... -> v3:sha256:c48fd56b.... The change follows f53af40, which edited one covered line in lib/content.ts (Swarm runtime copy). covered_files was copied verbatim from the command output. No test, build, lint or e2e was run in this pass."
human_verification_resolved:
  - item: "NST-04 centred meaning"
    decision: "Accept the current layout. Centred means each formation is centred on its own anchor: wire desk formation (lib/rigs/wire.ts:128-134) and library feature centre (lib/rigs/library.ts:141-147). No code change."
    accepted_by: "Owner, relayed by Main"
    accepted_at: "2026-10-31T15:43:39Z"
    requirement_wording: "REQUIREMENTS.md NST-04 (line 85) still reads centred and book and library use them, value-identical. Amending that wording is a GSD workflow item and has NOT been done here."
  - item: "NST-03 hero-clearance run (previously human item)"
    decision: "Run evidence supplied: /tmp/swc-orch/e2e-hero-f53af40.log, 3 passed, rc 0, at HEAD f53af40."
    accepted_by: "Verifier, from the log"
    accepted_at: "2026-11-01T01:34:24Z"
human_verification: []
---

# Phase 47: News Stage Parity Verification Report

**Phase Goal:** /news and /news/[slug] match the Blog stages in rig identity, content binding, motion and size, text clearance, click ping and cards.
**Verified:** 2026-11-01T01:34:24Z
**Status:** passed
**Re-verification:** Yes. Prior record (3cfd21a, human_needed) refreshed at HEAD f53af40. The hero-clearance run log now exists and passes.

Scope: read-only. No vitest, playwright, tsc, eslint, build or preflight was run in this pass. The covered-digest was regenerated with the read-only fingerprint command. Evidence is code read at file:line plus the logs in /tmp/swc-orch named below.

## Goal Achievement

### Observable Truths (Roadmap Success Criteria)

| # | Criterion | Status | Evidence |
|---|-----------|--------|----------|
| 1 | /news/[slug] shows the Edition Stack, distinct from every other rig; /news keeps the Newswire Tower (NST-01) | ✓ VERIFIED | `app/news/[slug]/page.tsx:67` `rig="paper"`; `app/news/page.tsx:30` `rig="wire"`. `app/news/news-pages.test.ts:38` asserts `data-rig="wire"`, `:47` asserts `data-rig="paper"`. Labels: `lib/rigs/meta.ts:35` Newswire Tower, `:37` Edition Stack. `git diff ede0145 HEAD` lists no change to `lib/rigs/paper.ts`, `lib/rigs/states/paper.ts`, `lib/rigs/wire.ts` or `lib/rigs/states/wire.ts`. |
| 2 | Scene-key and label binding mirrors the blog; unknown values fall back to plain scene (NST-02) | ✓ VERIFIED | `lib/news-stage.ts:17-20` `deskScene` returns `base.desk` or the plain base. `lib/news-stage.ts:24` `SECTION_LABEL_MAX = 48`. `lib/news-stage.ts:75` labels `sectionCount` sections. `lib/rigs/states/paper.ts:4` `sections: 16`. `lib/news-stage.test.ts:151-170` covers the 16-section cap and the label clamp. Vitest 196 files / 4032 tests passed in `/tmp/swc-orch/preflight-f53af40.log` (lines 29-30). |
| 3 | Zero text intrusion for non-hero chapters at four widths; hero and 1024x768 at or under blog reference (NST-03) | ✓ VERIFIED | Geometry: `lib/rigs/news-stage-geometry.test.ts:71-77` VIEWPORTS are 1920x1080, 1440x900, 1366x768, 1280x800, 1024x768; overlap suite at `:270`. Passed in the 196-file vitest run (`preflight-f53af40.log`). Stage label sweep at 1280x800 and 1024x768 passed in `/tmp/swc-orch/e2e-30-working.log` lines 138-139. Mobile fit for /news and /news/e2e-lead-story at 320 to 768 passed, lines 44-105. **Hero clearance (run):** `/tmp/swc-orch/e2e-hero-f53af40.log` is a serial run of `e2e/hero-clearance.spec.ts` (describe at lines 196-228) at HEAD f53af40. Result: 3 passed, `playwright rc=0 secs=116`: wire hero vs /news copy (:199), paper hero vs article copy (:210), paper hero vs worst-wrap article title (:222). The spec is unchanged since its last commit (clean in `git status`). |
| 4 | ORBIT_MOVE at scale 1 for hero, BODY_MOVE with BODY_SCALE for body, "centred", no frac wrap, at most 45 degrees per keyframe; book and library keep their values (NST-04) | ✓ VERIFIED (owner interpretation) | Constants: `lib/rigs/kit.ts:36-38` (`ORBIT_MOVE {6, 0.4}`, `BODY_MOVE {8, 0.5}`, `BODY_SCALE 0.72`). Hero orbit: `lib/rigs/library.ts:139-140` `ring(3.25, 2.45)` with `ORBIT_MOVE`. Wire desk formation, centred on its own anchor `[-2.4, boardY + rows[row], 0.86]` with radius 0.36: `lib/rigs/wire.ts:128-134`, `BODY_SCALE` at `:132`, `BODY_MOVE` at `:134`. Library feature formation, centred on its own feature point `c` (default `[0, 2.5, 2.4]`, `:142`): `lib/rigs/library.ts:141-147`, scale 0.72 at `:145`, `BODY_MOVE` at `:147`. No `frac` in `lib/rigs/wire.ts`, `library.ts`, `paper.ts` or the wire/paper state files (`frac` appears only in `lib/rigs/book.ts:98`, the blog book, unchanged). Guards: orbit scale 1 at `news-stage-geometry.test.ts:223-233`; body scale BODY_SCALE at `:235-245`; yaw at most 45 per keyframe at `:247-263`; book and library timings at `:306-315`. Owner accepted the layout on 2026-10-31. |
| 5 | Click ping on the plinth deck or stack base; other rigs ping as before (NST-05) | ✓ VERIFIED | News half: `lib/rigs/kit.ts:45` `surface: number`; `kit.ts:257` `surface: options.surface ?? 0`; `wire.ts:37` `surface: WIRE.deck` (0.56, `lib/rigs/states/wire.ts:11`); `paper.ts:6` `surface: PAPER.base` (0.34, `lib/rigs/states/paper.ts:4`). The ping reads `rig.surface` at `lib/motion/live.ts:138, 199, 214`. Other-rigs half: `lib/rigs/casestudy.ts:22` is `createKit({ floor: 4.2, unitIdle: CASESTUDY_IDLE })` with no surface, so it takes 0. `lib/rigs/engine.ts:71` is `surface: 0`. Commit `ede0145` (an ancestor of 6fa66c2) removed the case-study ping, per owner q1. Guards: `lib/rigs/news-rigs.test.ts:171-176` (only wire and paper lift the ping), `news-stage-geometry.test.ts:317-325` (rig surfaces), `lib/rigs/casestudy-stage-contract.test.ts:177` ("reaches every cube", no deck pin). E2E ping: `e2e/stage.spec.ts:85-100`, passed in `e2e-30-working.log` (ping at 116-117). |
| 6 | Cards carry product-card classes; only post and end are dark on article; tsc, lint, vitest, e2e and keyless build pass (NST-06, NST-07, NST-08) | ✓ VERIFIED | `components/news/NewsCard.tsx:14-18` returns `product-card post-card news-card` (with lead and compact variants). `app/news/news.css:10-18` holds `.news-card--lead`. Dark article scenes: `lib/rigs/states/paper.ts:59` (post) and `:83` (end), the only two `dark: true` flags. `:67` sources is `blueprint: true`. Gates at f53af40: `/tmp/swc-orch/preflight-f53af40.log` shows `ok lint` (one warning, in `lib/meetings-plan-sms.test.ts`, not a covered file), `ok typecheck:convex`, 196 files / 4032 tests passed (lines 29-30), `ok build`, `gated commit f53af40`. Its exit code is 0 per the run record; the log has no rc line. App tsc: `/tmp/swc-orch/ci-parity-7cf99ec.log` has `tsc rc=0`, `build rc=0`, `CI PARITY OK`. The later covered change at f53af40 is one copy line in `lib/content.ts` (Swarm runtime values), which touches no news surface. E2E: `e2e-30-working.log` 115 passed, including the news card test at line 125 with no retry. |

**Score:** 6 of 6 criteria verified.

### Deferred Items

None.

### Required Artifacts

| Artifact | Status | Details |
|----------|--------|---------|
| `lib/rigs/kit.ts` (constants, `surface` option and default 0) | ✓ VERIFIED | `kit.ts:36-38, 45, 257`. |
| `lib/rigs/wire.ts`, `lib/rigs/library.ts`, `lib/rigs/book.ts` | ✓ VERIFIED | Formations as cited under SC4. |
| `lib/rigs/paper.ts`, `lib/rigs/states/paper.ts` | ✓ VERIFIED | Edition Stack, surface `PAPER.base`, 16 sections, dark on post and end. |
| `lib/rigs/casestudy.ts` | ✓ VERIFIED | `:22` has no surface argument (ede0145). |
| `lib/rigs/news-rigs.test.ts` | ✓ VERIFIED | `:171-176` title and body agree: only wire and paper have a surface. |
| `lib/rigs/casestudy-stage-contract.test.ts` | ✓ VERIFIED | `:177` "reaches every cube" no longer pins a deck surface. |
| `components/news/NewsCard.tsx`, `app/news/news.css` | ✓ VERIFIED | Product-card classes. |
| `app/globals.css` | ✓ VERIFIED | Mobile rules inside `@media (max-width: 899px)` at `:2410`. |
| `lib/content.ts` | ✓ VERIFIED | Copy changes since 6fa66c2 touch products, tools and Swarm/Substrate copy only; none is news copy (diffed). |
| `lib/rigs/meta.ts`, `lib/rigs/states/realm.ts` | ✓ VERIFIED | Labels unchanged; the only change since 6fa66c2 is a comment. |
| `e2e/hero-clearance.spec.ts` | ✓ VERIFIED | Run at HEAD f53af40: 3 passed (`e2e-hero-f53af40.log`). |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `live.ts` `ping()` | `Rig.surface` | `live.ts:138, 199, 214` | WIRED | Plane and ring/disc y from `rig.surface`. |
| `kit.ts` `finish()` | `surface` option | `kit.ts:257` | WIRED | Defaults to 0. |
| `wire.ts` / `paper.ts` | `createKit` surface | `wire.ts:37`, `paper.ts:6` | WIRED | Deck and base surfaces. |
| `app/news/page.tsx` / `[slug]/page.tsx` | rig identity | `:30` wire, `:67` paper | WIRED | Pages render the rigs the tests assert (`news-pages.test.ts:38, 47`). |

### Data-Flow Trace (Level 4)

Not applicable to the changed inputs. News data still flows through `lib/news.ts` and the e2e fixtures, neither changed since ede0145.

### Behavioral Spot-Checks

Skipped in this pass (read-only). Behavioural evidence is the run logs named above: `e2e-hero-f53af40.log` (hero clearance, at HEAD), `e2e-30-working.log` (case-study, stage and mobile-fit), and `preflight-f53af40.log` (vitest and gates). `behavior_unverified: 0`.

### Probe Execution

No probes declared for this phase.

### Requirements Coverage

| Requirement | Status | Evidence |
|-------------|--------|----------|
| NST-01 | ✓ SATISFIED | SC1. |
| NST-02 | ✓ SATISFIED | SC2. |
| NST-03 | ✓ SATISFIED | SC3. Hero clearance run at f53af40 (`e2e-hero-f53af40.log`, 3 passed). |
| NST-04 | ✓ SATISFIED (owner interpretation) | SC4. Owner decision recorded in `human_verification_resolved`. REQUIREMENTS.md wording not amended (GSD workflow item). |
| NST-05 | ✓ SATISFIED | SC5. Case-study ping removed at ede0145 (owner q1). |
| NST-06 | ✓ SATISFIED | SC6. |
| NST-07 | ✓ SATISFIED | SC6. Only post and end are dark. |
| NST-08 | ✓ SATISFIED | Guards exist (`news-rigs.test.ts`, `news-stage-geometry.test.ts`, `news-stage.test.ts`, `e2e/stage.spec.ts`, `e2e/hero-clearance.spec.ts`). Gates: `preflight-f53af40.log`, `ci-parity-7cf99ec.log`, `e2e-30-working.log`, `e2e-hero-f53af40.log`. |

**Orphaned requirements:** none. REQUIREMENTS.md maps NST-01..NST-08 to Phase 47 only.

**Owner or operator items in phase 47:** none outstanding. The NST-04 interpretation was accepted by the owner.

## Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `lib/rigs/library.ts` | 145 | Literal `0.72` where `BODY_SCALE` exists | ℹ️ Info | Same value. Owner accepted the layout. Not a gap. |
| `lib/rigs/news-rigs.test.ts` | 122-132 | Centroid guard is one-sided (x < 0.4) | ℹ️ Info | Owner accepted the layout. Not a gap. |

No TODO, FIXME, TBD or XXX markers in the changed hunks.

## Advisory (not gaps)

1. **Flaky e2e test.** `e2e-copy-rig-after.log:125` showed "news cards link stories and share the pointer spotlight" failing once and passing on retry. In `e2e-30-working.log:125` it passed on the first attempt with no retry.
2. **Baseline of the stage/mobile-fit log.** `e2e-30-working.log` header reads "HEAD 6fa66c2, overlaid: 17 files", so it is not an exact run at f53af40. Covered-file changes since 6fa66c2 are copy or comment only: `lib/content.ts` (7cf99ec, 7a0f71c, 3c3ffd4, f53af40) and `lib/rigs/meta.ts` (7cf99ec, comment). None touches a news formation, NewsCard, news CSS, globals.css, or a news e2e spec, so the /news results still apply. The `lib/content.ts` edits do change Swarm, Substrate and product copy that `mobile-fit` renders on /tools/agent-swarm, /tools/agent-substrate and /products; those routes were measured before those copy edits and were not re-run at f53af40.
3. **Evidence corrections carried forward.** `mobile-after-14px.log` does not exist in `/tmp/swc-orch`. `vitest-after-swarm15.log` predates the ede0145 fix and is not cited as post-fix. `tsc-30.log` is 0 bytes and is not cited.
4. **App tsc at HEAD.** The only app-level `tsc` result is `ci-parity-7cf99ec.log`. The later covered change (f53af40) is one copy line, so the result should hold, but no tsc log exists at f53af40.
5. **REQUIREMENTS.md NST-04 wording** still says "centred" and "value-identical". The owner's interpretation is recorded here; the wording amendment is a GSD workflow item.

## Human Verification

None outstanding. The hero-clearance run that was previously routed to a human is now evidenced by `/tmp/swc-orch/e2e-hero-f53af40.log`.

## Gaps Summary

No gaps. All six success criteria are verified in code and logs. SC4 rests on the owner's accepted interpretation.

---

_Verified: 2026-11-01T01:34:24Z_
_Verifier: the agent (gsd-verifier)_
