---
phase: aimee-47-news-stage-parity
slug: news-stage-parity
status: validated
nyquist_compliant: false
wave_0_complete: true
created: "2026-10-18"
---

# Phase 47 — Nyquist validation (refreshed over the current tree)

**Refreshed:** 2026-11-26 over HEAD `448276c` (branch state as found; working tree dirty with unrelated wave edits, including uncommitted additions to `app/news/news-pages.test.ts` EC-43/EC-06 and `lib/rigs/news-stage-geometry.test.ts` root-identity guards — both counted in the run below). This supersedes the 2026-10-18 state-B reconstruction in the same file, which described the Edition Stack / Newswire Tower, `ORBIT_MOVE`/`BODY_MOVE`/`BODY_SCALE`, 102 files / 1541 tests and 28 e2e passes. Those numbers are historical and are **not** HEAD evidence.

`gsd-tools query verification.status` for this phase dir reports **stale** (moved files: `aimee-47-01-SUMMARY.md`, `app/news/news-pages.test.ts`, `lib/content.ts`, `lib/rigs/news-stage-geometry.test.ts`, `package.json`) — i.e. `aimee-47-VERIFICATION.md` at `ea6cda0` does not bind this tree. This refresh does not re-bind it; it re-derives the Nyquist map from the current sources and one fresh targeted run.

Verdict: **PARTIAL (`nyquist_compliant: false`)**. Every NST requirement has an automated behavioural core that was re-run green at HEAD (NST-01, 02, 03, 06, 07 fully; NST-04, 05, 08 partially), but three standing owner items are recorded below and **not** waived, and the Playwright leg is not proven at HEAD. A `true` claim would fabricate coverage.

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest ^5.1.1 (node project, `lib/**/*.test.ts`, `app/**/*.test.ts`); @playwright/test on bundled Chromium |
| **Config file** | `vitest.config.mts`, `playwright.config.ts` (port 3468, SwiftShader, webServer `npm run build:e2e` + `next start` with `NEWS_CONTENT_DIR`) |
| **Quick run command** | `npx vitest run lib/news-stage.test.ts lib/rigs/news-stage-geometry.test.ts lib/rigs/news-rigs.test.ts app/news/news-pages.test.ts` |
| **Full suite command** | `npm test` (`vitest run`) && `npm run test:e2e` (run `node scripts/build.mjs` after e2e; see UF-47-02) |
| **Estimated runtime** | Targeted vitest 76.3 s (observed this refresh); full vitest and e2e not re-run — orchestrator wave gates own them |

## Fresh gate evidence (this refresh, HEAD `448276c`)

- `npx vitest run lib/news-stage.test.ts lib/rigs/news-stage-geometry.test.ts lib/rigs/news-rigs.test.ts app/news/news-pages.test.ts` — **4 files, 181 tests, all passed** (76.32 s, vitest 5.1.1). Includes the uncommitted EC-43/EC-06 guards and the rig-root identity guard present in the working tree. Earlier records (179 tests at `ea6cda0`; 1541 at the 2026-10-18 tree) are stale counts, not reused.
- e2e (`npm run test:e2e`), tsc, lint, full vitest and the keyless build were **not** re-run in this refresh (the assignment permits targeted checks only; e2e rebuilds `.next` with fixtures). Prior e2e results at `54d1d8c` / `ea6cda0` (stage.spec in the 458-test full run; hero-clearance + mobile-fit 110/110) are cited as history, not HEAD proof. See OWNER-2.

## Requirement Verification Map (current tree)

| Req | Behaviour at HEAD | Automated test (re-run green unless noted) | Status |
|-----|-------------------|---------------------------------------------|--------|
| NST-01 | `/news/[slug]` renders the **Rotary Press** (`lib/rigs/meta.ts:47`), `/news` the **Newswire Ground Station** (`meta.ts:45`). Both titles are distinct from Dispatch Press (`meta.ts:49`) and Pop-up Book (`meta.ts:30`); `rigMeta` has no duplicate titles. The phase-63 redesign is owner-approved 2026-11-16 (cited in `aimee-47-VERIFICATION.md`). | `app/news/news-pages.test.ts` > "keeps the Newswire ground station…" (`data-rig="wire"`, `latest.tech`), > "renders the Rotary Press with the desk hero and one scene per section" (`data-rig="paper"`). `lib/rigs/news-rigs.test.ts` > "news stage wiring" > "%s states only pose built parts, show anchored labels and use defined formations" (wire, paper). | ✅ green for the superseded titles; ⚠️ documentation gap — `REQUIREMENTS.md:91` still says "Edition Stack" / "Newswire Tower". The text belongs to the orchestrator; this file does not edit it and does not claim the literal text is satisfied. |
| NST-02 | Scene keys/labels mirror the blog. Index: lead title, "N more stories", per-desk counts, `latest.<desk>`. Article: `hero.<desk>`, section labels to 16 scenes, photo/post/sources/FAQ labels. Rotary fan monotonic s0..s15. Unknown values fall back to the plain scene (`stateFor`). | `lib/news-stage.test.ts` (deskKey/deskScene/clampLabel/deskCounts/newsIndexLabels/newsArticleLabels incl. `SECTION_LABEL_MAX` and section-count cap); `lib/rigs/news-stage-geometry.test.ts` > "news stage states" (every scene key resolves; desk heroes/scenes differ from plain); `lib/rigs/news-rigs.test.ts` > "Rotary Press delivery stack" (fans further, never folds back; sheet stacking order). | ✅ green |
| NST-03 | Non-hero chapters keep clear of the text column at 1280x800, 1366x768, 1440x900, 1920x1080; hero and 1024x768 at or under the blog reference; hero units clear real copy lines incl. worst-wrap; labels stay on stage and off copy; mobile keeps stage-on-top. | `lib/rigs/news-stage-geometry.test.ts` > "news stage text overlap" / "hero copy" / "content stage frame" (wire, paper, catalogue pairs against library/book; re-run green). e2e `e2e/hero-clearance.spec.ts` and the layout/label-sweep gates in `e2e/stage.spec.ts` exist but were **not** re-run at HEAD (OWNER-2). | ✅ green (vitest leg); ⚠️ e2e leg historical only |
| NST-04 | **Superseded constants.** `lib/rigs/kit.ts:37-42` exports `ORBIT_MOVE` {6, 0.4} and `BODY_MOVE` {8, 0.5} (blog book/library family) **and** `LANDING_ORBIT` {4, 1} / `LANDING_BODY` {16, 0.96}; `BODY_SCALE` is **absent** (no user). News rigs use the landing pair: `wire.ts:359,382…` (`{ ...LANDING_ORBIT }` / `{ ...LANDING_BODY }`), `paper.ts:183` (`paperTiming`). Hero at scale 1, no `frac` wrap, ≤45° per keyframe, off the +x lean. | `lib/rigs/news-stage-geometry.test.ts` > "news stage motion family" ("orbits on the hero with the landing timing at full scale", "moves every body formation through a full landing cycle at full scale", "turns units at most 45 degrees per keyframe…"); `lib/rigs/news-rigs.test.ts` > "news motion family" (off +x, centred orbit, no wrap jump); "blog motion parity" keeps book/library on `ORBIT_MOVE`/`BODY_MOVE`. | ⚠️ human_needed — OWNER-1 ("centred"). Timing/scale/wrap/turn are proven; the word "centred" is an owner semantic (decision 2026-10-31: centred on the formation's own anchor) that no colocation test discharges, and `REQUIREMENTS.md:94` still names the old constants. Recorded, not waived. |
| NST-05 | Click ping via opt-in `Rig.surface` (default 0). `wire.ts:313` (`WIRE.deck * S`), `paper.ts:201` (`PAPER.base * S`); `lib/motion/live.ts` draws rings/disc/click-plane at `rig.surface`. Case-study rig omits `surface` (verified: no `surface` in `lib/rigs/casestudy.ts`) → floor ping. Every formation within ping reach. | `lib/rigs/news-rigs.test.ts` > "ping surface" > "lifts the ping only on the news rigs and leaves every other rig on the floor"; `lib/rigs/news-stage-geometry.test.ts` > "rig surfaces" (surface equals measured deck top; plus the uncommitted root-identity guard closing the coincidental-reliance note in the prior VERIFICATION). e2e `e2e/stage.spec.ts` > "ping" (click + rapid clicks on /news and the article) exists, not re-run at HEAD. | ⚠️ human_needed — OWNER-2 (floor surface + drawn ring height). Values and frame are proven; that rings visibly sit on the deck/base (not occluded) and that the case-study floor ping is accepted remain with the owner. Recorded, not waived. |
| NST-06 | News cards are product cards; archive/next-story compact; desk chips `.tag`; duplicated card CSS deleted. | e2e `e2e/stage.spec.ts` > "news cards link stories and share the pointer spotlight" (`a.product-card.news-card.news-card--lead`, `product-card--compact`, `--sx` on hover) — not re-run at HEAD. Source check this refresh: `components/news/NewsCard.tsx:29` carries `product-card post-card news-card`, `:42` chip is `span.tag`, and `app/news/news.css` contains no `.news-chip` / `.news-list` selectors. | ✅ green (source + historical e2e); press/cut-corner/arrow-nudge effects remain manual (shared `.product-card` CSS by construction) |
| NST-07 | Article dark scenes match the blog: only post and end dark, body light; sources stays blueprint; draft copy from `lib/content.ts`. | `app/news/news-pages.test.ts` > "darkens only the post and end chapters and shows the draft copy when an X draft exists" (real page render, mocked `getXDraft`); `lib/rigs/news-rigs.test.ts` > "article stage tone" > "keeps only the sources chapter on the blueprint stage". Source check: `lib/rigs/states/paper.ts` `dark: true` only at `post` (line 188) and `end` (line 217); `blueprint: true` only at `sources` (line 197). | ✅ green (caveat: draft proven with a mocked `getXDraft` — `content/x-posts/` has no fixture file) |
| NST-08 | Guards: vitest for derivation and geometry; Playwright for render, aria-hidden canvas, clean console, ping, rapid clicks, reduced motion, WebGL fallback, unknown-slug 404, cards, hero clearance, layout gates, label sweep, scramble sinks; tsc/lint/vitest/keyless build. | Vitest leg re-run green this refresh (181/181, incl. EC-06 unknown-slug `NEXT_NOT_FOUND` guard and EC-43 empty-wire guard in `app/news/news-pages.test.ts`). e2e suite (`e2e/stage.spec.ts`, `e2e/hero-clearance.spec.ts`, layout gates) present and passing historically; **not** proven at HEAD. tsc/lint/build: not re-run here. | ⚠️ gaps_found (e2e/build leg) — OWNER-2. The failure classification of the SC6 e2e flake is also an existing owner decision (see OWNER-3); this file records it without re-classifying. |

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 47-01-01 | 01 | 1 | NST-04, NST-05 | T-47-05 | Ping reuses the `live.ts` handler: no new listener, network or storage | unit + e2e | `npx vitest run lib/rigs/news-stage-geometry.test.ts lib/rigs/news-rigs.test.ts` | ✅ | ⚠️ human_needed (OWNER-1, OWNER-2; vitest leg green) |
| 47-01-02 | 01 | 1 | NST-02, NST-04, NST-05 | T-47-02 | Unknown scene keys fall back through `stateFor` | unit | `npx vitest run lib/rigs/news-stage-geometry.test.ts lib/rigs/news-rigs.test.ts` | ✅ | ✅ green |
| 47-01-03 | 01 | 1 | NST-01, NST-02, NST-07 | — | N/A | unit | `npx vitest run lib/rigs/news-rigs.test.ts lib/rigs/news-stage-geometry.test.ts app/news/news-pages.test.ts` | ✅ | ✅ green |
| 47-01-04 | 01 | 1 | NST-06 | — | N/A | e2e | e2e "news cards link stories and share the pointer spotlight" | ✅ | ✅ green (historical e2e + source check; e2e leg not re-run at HEAD) |
| 47-01-05 | 01 | 1 | NST-02, NST-07 | T-47-01, T-47-02, T-47-03 | Labels clamped (`clampLabel`, 48/72 caps, code-point safe); `deskKey` whitelists SI/Tech/Web3; `NEWS_CONTENT_DIR` env-only and documented | unit | `npx vitest run lib/news-stage.test.ts app/news/news-pages.test.ts lib/env-example.test.ts` | ✅ | ✅ green |
| 47-01-06 | 01 | 1 | NST-03 | — | N/A | unit + e2e | `npx vitest run lib/rigs/news-stage-geometry.test.ts` + `e2e/hero-clearance.spec.ts` | ✅ | ✅ green (vitest leg) / ⚠️ e2e leg historical |
| 47-01-07 | 01 | 1 | NST-08 | T-47-01, T-47-04, T-47-06 | Scramble tweens write `textContent`, so a `<Plugin>` heading renders literally and no `<plugin>` element is created; @playwright/test is dev-only | unit + e2e | `npm test` + `npm run test:e2e` | ✅ | ⚠️ gaps_found (e2e/build not proven at HEAD; OWNER-2, OWNER-3) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky / human_needed / gaps_found*

## Wave 0 Requirements

Existing infrastructure covers all phase requirements. Vitest and Playwright are configured. The gap tests use the existing node project and the `NEWS_CONTENT_DIR` fixture seam.

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Motion feel: hero orbit, body holds and Rotary fan transitions read as the landing/blog family, with no jerk, pop or wrap | NST-04 | Feel is perceptual. Tests bound timing, scale, yaw per keyframe, centroid and displacement, not how motion reads | Open `/news`, a news article and `/blog/bots-vs-agents` side by side at 1440x900. Scroll every chapter and compare orbit speed, body drift and transition easing |
| Ping rings and flash visibly sit on the wire plinth deck and the stack base, not under them | NST-05 | No test executes `live.ts` ping placement against rendered pixels. Unit tests prove `surface`, the frame and the reach; e2e (historical) proves ping fires and survives rapid clicks | Click empty stage area on `/news` and on an article at HEAD. Rings must spread across the deck/base top and must not be occluded |
| Case-study ping draws on the floor (owner decisions q1 and q6, 2026-11-01) | NST-05 | Owner sign-off, recorded in ROADMAP SC5 text. Code fact: `casestudy.ts` omits `surface` (default 0) | Owner confirms the floor ping; or the orchestrator records the acceptance. This file does not close it |
| Mobile (≤899px) keeps the shared stage-on-top layout with frosted chapter panels | NST-03 | The 390x844 e2e layout gate asserts label containment, not stage position | Review the layout-gate screenshots from a fresh `npm run test:e2e`, or open both pages at 390x844. The stage must sit above the chapters |
| The Rotary Press is distinct from every other rig, including the Dispatch Press and the book | NST-01 | Visual identity is not unit-testable; title distinctness is | Open an article, `/blog/bots-vs-agents`, and the Dispatch Press page. The Rotary Press must not share their silhouette or readout title |
| Press, cut-corner and arrow-nudge card effects | NST-06 | They come from shared `.product-card` CSS; class presence and the `--sx` spotlight are automated, the effects are not | Hover and press a lead, a default and a compact card on `/news`; compare with `/blog` |

## Standing owner items (recorded, not resolved by this file)

- **OWNER-1 — NST-04 "centred" (existing).** Requirement text (`REQUIREMENTS.md:94`) still names `BODY_MOVE` {8, 0.5} / `BODY_SCALE` 0.72, superseded 2026-11-07 by the landing pair (`LANDING_ORBIT` {4, 1}, `LANDING_BODY` {16, 0.96}; `BODY_SCALE` removed) and by the 2026-10-31 owner decision that formations are centred on their own anchor. Tests prove timing, scale-1, the off-+x guard and the orbit centre; they do not prove the semantic word "centred", and the ROADMAP/REQUIREMENTS wording lag is an orchestrator item. Reopening requires the owner to confirm the meaning or amend SC4.
- **OWNER-2 — NST-05 floor surface + SC6 e2e at HEAD (existing).** The case-study floor ping rests on owner decisions q1/q6 (2026-11-01). The broader SC6/NST-08 question — whether the Playwright suite passes on this tree — is unanswered at HEAD: this refresh ran targeted vitest only (181/181), and the verification fingerprint is stale. Reopening requires a fresh `npm run test:e2e` plus `node scripts/build.mjs` on a clean tree and re-binding of the verification digest.
- **OWNER-3 — SC6 e2e flake classification (existing).** Prior history records `auth-phone.spec.ts:109` as a flake whose classification the owner must accept or reject; the intervening `aimee-47-VERIFICATION.md` (2026-11-18) called the question moot because auth-phone passed in the `54d1d8c` full run and is out of news scope. This refresh does not re-classify it and does not treat the moot note as an owner sign-off — no owner flakes-acceptance is on record in this phase dir. Reopening requires the owner's accept/reject of the flake classification on fresh HEAD e2e evidence.

## Warnings

- **W-1 (NST-01/NST-04 wording lag):** `REQUIREMENTS.md:91,94` still name the Edition Stack / Newswire Tower and `BODY_SCALE` 0.72. Code, tests and the ROADMAP SC text use Rotary Press / Newswire Ground Station and the landing pair, with the supersession notes at `REQUIREMENTS.md:112,117`. The lag is documentary, not behavioural — but a literal reading of NST-01/NST-04 against the requirement text fails, and this file records that instead of rewording requirements (orchestrator-owned).
- **W-2 (NST-07 draft copy):** the draft chapter is proven with a mocked `getXDraft`, because `content/x-posts/` has no fixture file for the fixture slugs.
- **W-3 (prior overclaims corrected):** the 2026-10-18 file claimed `BODY_SCALE` present, the Edition Stack live and 28 e2e passes on the final tree. All three are false at HEAD (`BODY_SCALE` absent; Rotary Press live; e2e unproven). This refresh replaces those claims; the history is preserved in the prior `aimee-47-VERIFICATION.md` and the SUMMARY addendum, not contradicted silently.

## Security hold (unchanged, not re-audited)

`aimee-47-SECURITY.md` is SECURED (`threats_open: 0`, T-47-01..T-47-06 closed, UF-47-01 closed, UF-47-02 accepted low) and `aimee-47-REVIEW.md` is resolved (0 critical / 2 warnings / 2 info, all dispositioned 2026-10-18). This refresh is a Nyquist re-derivation and re-verifies neither; the scramble-sink regression (`e2e/stage.spec.ts` > "scramble sinks") and the `textContent` fix in shared motion code are cited, not re-proven here.

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none outstanding)
- [x] No watch-mode flags
- [x] Feedback latency 76.3 s for the targeted vitest set (over the 10 s single-file target driven by the geometry suite's camera-projection loops; full-suite and e2e gates remain orchestrator-owned)
- [ ] `nyquist_compliant: true` **withheld**: the automated behavioural cores are real (181/181 re-run at HEAD), but OWNER-1/2/3 remain open and the e2e/build leg is unproven at HEAD. `nyquist_compliant: false` records a partial, not a failure — no requirement's core is untested.

**Approval:** partial 2026-11-26 (refreshed over HEAD `448276c`; targeted vitest 4 files / 181 tests passed; e2e, tsc, lint and build not re-run; owner items OWNER-1/2/3 carried as recorded gaps)

## Refresh Audit 2026-11-26 (vs the 2026-10-18 audit)

| Metric | Count |
|--------|-------|
| Requirements re-derived (NST-01..08) | 8 |
| Automated core re-run green at HEAD | 5 (NST-01*, NST-02, NST-03 vitest leg, NST-06, NST-07) |
| Partial (core green, owner/e2e leg open) | 3 (NST-04 OWNER-1; NST-05 OWNER-2; NST-08 OWNER-2/OWNER-3) |
| Escalated as implementation bugs | 0 |
| Implementation files modified | 0 (this file only) |
