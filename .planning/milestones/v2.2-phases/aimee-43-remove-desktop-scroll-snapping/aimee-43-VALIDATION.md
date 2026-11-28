---
phase: aimee-43-remove-desktop-scroll-snapping
slug: remove-desktop-scroll-snapping
status: validated
nyquist_compliant: false
wave_0_complete: true
created: "2026-11-26"
---

# Phase 43 — Nyquist validation

Fresh validation reconstructed from `aimee-43-01-PLAN.md`, `aimee-43-01-SUMMARY.md`, `aimee-43-VERIFICATION.md`, `aimee-43-UAT.md` and a re-run of the plan's guard commands against the **current tree** (HEAD `c9628b8`). No product code was changed by this validation, and no test file was added: phase decision D-08 (CONTEXT) deliberately ships no new permanent test, because the repo has no DOM test environment (vitest projects are `edge-runtime` and `node`, `vitest.config.mts:10-28`) and a source-text test is not a behaviour test. That decision is the root of the gaps below — it is recorded, not silently waived.

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (node project, `lib/**/*.test.ts`, `app/**/*.test.ts`); @playwright/test e2e on bundled Chromium |
| **Config file** | `vitest.config.mts` (projects: `convex` edge-runtime, `node`); `playwright.config.ts` |
| **Quick run command** | `npx vitest run lib/motion/snap.test.ts` (the only motion test surviving this phase) |
| **Full suite command** | `npx vitest run` / `npm run preflight` (orchestrator-run; NOT run by this validation) |
| **Estimated runtime** | vitest about 9 s; preflight includes lint, tests and the production build |
| **Behavioural scroll harness** | None in the repo. The wheel probe in the SUMMARY was a one-off orchestrator-run CDP session, not a runnable test file |

## Guard evidence (re-run on the current tree by this validation, HEAD `c9628b8`)

| Guard (from plan Task 1 / Task 2) | Result |
|---|---|
| `test ! -e lib/motion/sticky.ts && test ! -e lib/motion/detent.ts && test ! -e lib/motion/detent.test.ts` | ✅ all three absent |
| `test -e lib/motion/snap.ts && test -e lib/motion/snap.test.ts` | ✅ both present |
| `grep -rnE "setupSticky\|motion/sticky\|motion/detent\|createDetent\|mergeStops\|measureStops" lib app components scripts` | ✅ no output, exit 1 |
| `grep -rnE "addEventListener\(\s*['\"]wheel['\"]\|onWheel" lib app components scripts` | ✅ no output, exit 1 |
| `grep -rnE "passive:\s*false" lib app components scripts` | ✅ no output, exit 1 |
| `grep -rn "scroll-snap" app components lib` | ✅ no output, exit 1 |
| `grep -n "scroll-padding-top" app/globals.css` | ✅ `app/globals.css:40: scroll-padding-top: calc(var(--header-h) + 24px);` |
| `lib/motion/index.ts` `local` array (`index.ts:157-165`) | ✅ four entries (reveals, spine, hud, FAQ), disposed via `local.forEach` at `index.ts:176`; no `setupSticky` import or entry |
| `verification.status` query on the phase dir | `passed` (VERIFICATION refresh; this validation does not re-assert that verdict) |

The two surviving `"wheel"` strings are array-indirect, passive-only registrations that neither call `preventDefault` nor move scroll: `INTENT` in `lib/motion/index.ts:17` (registered at `index.ts:61` with `{ passive: true }`, releases the load-time top pin) and `WAKE` in `lib/motion/idle.ts:3` (registered at `idle.ts:62` with `{ passive: true, capture: true }`, wakes the animation engine). The remaining `preventDefault` calls in `lib/motion` are click/keydown/submit handlers (`faq.ts:191`, `faq.ts:215`, `forms.ts:30`, `contact.ts:26`), none on wheel. The only `scrollTo` in `index.ts` is `pinTop`'s load-time top reset (`index.ts:39`) and the same-page anchor reset (`index.ts:81`).

## Requirement Verification Map

| Req | Behaviour | Automated test | Status |
|-----|-----------|----------------|--------|
| SCR-01 | Mouse-wheel and trackpad scrolling on a desktop is native on every page that mounts the spine: no page script cancels a wheel event, no text block catches or holds the page, nothing glides or springs after input; a flick ends where native scrolling would put it. | None. `lib/motion/detent.test.ts` pinned only the removed engine and was deleted with it (D-05/D-08). The e2e specs that use `page.mouse.wheel` (`e2e/stage.spec.ts:335`, `e2e/case-study-stage.spec.ts:179`) use wheel only as an input driver for stage scenes; neither asserts non-cancellation or landing position. Runtime evidence is the one-off orchestrator probe recorded in the SUMMARY (40-event flick totalling 1,578px ends at 1,578 with 0 of 40 cancelled on `/`, `/services`, `/about`; nudges end at 1,000; reverse at 500; 0 distinct wheel `preventDefault` callers) plus the owner UAT pass ("Gone: it scrolls freely", 2026-10-14). | ❌ gap — no automated coverage of the behavioural core (see Gaps) |
| SCR-02 | The scroll-snapping engine is removed completely: `setupSticky`, stop measurement, the detent engine and the tests that pin only them. No dead import, listener or constant remains. `lib/motion/snap.ts` and its test stay. | Plan Task 1 shell guards (re-run above, all green) plus `lib/motion/snap.test.ts` (`snapToDevicePixel`, 7 cases) proves the survivor is intact and behaviourally unchanged. | ✅ green (guards are automated shell commands, not a test file; the survivor has a real unit test) |
| SCR-03 | Every other scroll behaviour is unchanged (keyboard, scrollbar and touch scrolling, reduced motion, anchor and hash links under the fixed header, load-time top pin, FAQ pin, spine scroll-scrubbed timeline and reveals, room scroll-into-view); tests, lint, build and `npm run preflight` pass. | None per behaviour. `pinTop`, the FAQ pin, the spine timeline and reveals have no unit or e2e pins for their scroll behaviour (e2e comments at `e2e/stage.spec.ts:318`, `e2e/listing.spec.ts:70`, `e2e/mobile-fit.spec.ts:40` note `pinTop` as a confounder, not an assertion). Evidence rests on (a) the plan's `git status` scope guard (only the three deletions and `index.ts` changed), (b) the SUMMARY's recorded other-input checks on the changed build (PageDown 710px per press, ArrowDown 40px, Home to 0, `scrollTo(2345)` held, End at true bottom, header anchor offset 88px), and (c) the orchestrator-run gates and VERIFICATION refresh. This validation did not rerun `npm test`, `npm run lint`, `npm run build` or `npm run preflight` — the wave gates own those. | ❌ gap — no automated coverage of the unchanged behaviours (see Gaps) |

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 43-01-01 | 01 | 1 | SCR-02 | T-43-01 | Wrong-file deletion fails the task: `snap.ts`/`snap.test.ts` survival is asserted by an automated command | smoke (shell guards) | `test ! -e lib/motion/sticky.ts && test ! -e lib/motion/detent.ts && test ! -e lib/motion/detent.test.ts` + `test -e lib/motion/snap.ts && test -e lib/motion/snap.test.ts` + engine-reference grep | ✅ | ✅ green |
| 43-01-01 | 01 | 1 | SCR-02 | T-43-03 | Dependency/lockfile drift fails the task: `git diff --stat -- package.json package-lock.json` must print nothing | smoke (shell guard) | as named; recorded empty in the SUMMARY (not re-run here — lockfiles are outside this validation's targeted checks) | ✅ | ✅ green (recorded) |
| 43-01-01 | 01 | 1 | SCR-03 | T-43-04 | Out-of-scope edits fail the task: `git status --porcelain -- lib app components scripts` must list only the three deletions and `index.ts` | smoke (shell guard) | as named; recorded conforming in the SUMMARY | ✅ | ✅ green (recorded) |
| 43-01-02 | 01 | 1 | SCR-01 | T-43-02 | A surviving cancelling listener fails the task: direct wheel registration, `onWheel`, or any `passive: false` listener prints a line | smoke (shell guards) | direct-wheel grep + `passive: false` grep + `scroll-snap` grep (re-run above, all exit 1) | ✅ | ✅ green |
| 43-01-02 | 01 | 1 | SCR-03, SCR-01 | — | N/A | smoke (shell guard) | `grep -n "scroll-padding-top" app/globals.css` (re-run above, line 40) | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

The orchestrator-only verification block of the plan (D-09 rebuild and real-browser wheel probe, repo gates, owner scroll-feel validation) is not an executor task and is not mapped here as an automated command: its result is recorded in `aimee-43-01-SUMMARY.md` and `aimee-43-VERIFICATION.md`, and the owner item is closed by `aimee-43-UAT.md` (`pass`, 2026-10-14).

## Wave 0 Requirements

No Wave 0 test was added. Existing infrastructure (vitest node project, Playwright e2e) cannot exercise the SCR-01 behavioural core: there is no DOM test environment in which `initPage` runs, and no e2e harness that mounts a spine page, sends a wheel flick and asserts landing position and non-cancellation. The gap tests that would close this need a new browser-side scroll harness (see Gaps); none exists today.

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Desktop scroll feel: the page moves freely and stops where the scroll stops, with no pull onto text blocks | SCR-01 | Feel is perceptual. The recorded probe proves distance and non-cancellation on Linux Chrome 153 only; it cannot judge feel, and Safari, Firefox, Edge, real trackpad inertia, 200% zoom and touch were not exercised (SUMMARY D-10 limits) | Closed by the owner UAT pass on production (2026-10-14, "Gone: it scrolls freely"). Re-open only if a wheel hijack is reintroduced |
| Real trackpad inertia and fine-pointer behaviour on non-Chrome engines | SCR-01 | No automated test and no recorded probe on Safari, Firefox or Edge | On a real desktop, scroll a few pages by trackpad and wheel on each of `/`, `/services`, `/about`; the page must move freely, stop where the scroll stops, and never hold on a text block |

## Gaps

1. **SCR-01 — no automated test pins native wheel scrolling (BLOCKER for `nyquist_compliant`).** Nothing in the repo fails if a `wheel` handler with `preventDefault` is reintroduced: the static guards are plan-time shell commands, not a runnable test suite, and the one-off probe is recorded prose, not an executable check. A regression would pass `npm test`, lint and build. Closing this needs a browser-side scroll harness (a Playwright spec that mounts a spine page, sends a wheel flick, and asserts landing position and zero cancelled wheel events) — explicitly deferred by D-08/CONTEXT ("a permanent browser regression harness … not needed for a removal; revisit only if wheel hijacking is reintroduced"). Recorded as an open gap, not waived: the requirement's behavioural core has no automated coverage.
2. **SCR-03 — no automated test pins the unchanged scroll behaviours.** `pinTop`, the FAQ pin, the spine scroll-scrubbed timeline, reveals, keyboard/scrollbar/touch scrolling, reduced motion and anchor/hash navigation under the fixed header have no behaviour tests; their preservation rests on the scope guard (files untouched) and the SUMMARY's recorded other-input checks. A future edit to those files could change scroll behaviour with no test failing.
3. **SCR-03 — gate evidence is recorded, not re-run.** `npm test`, `npm run lint`, `npm run build` and `npm run preflight` results are taken from the SUMMARY (preflight exit 0; 82 files / 1,323 tests) and the VERIFICATION refresh. This validation deliberately did not run the full suites (wave gates own them) and does not re-assert those results as its own.

`nyquist_compliant` is false because the behavioural cores of SCR-01 and SCR-03 have no automated coverage. SCR-02 is fully covered by automated guards plus the survivor's unit test.

## Warnings

- **W-1 (SCR-01, environment):** the recorded probe ran on Linux Chrome 153 only, with headless Chrome's missing fine pointer shimmed by an init script (SUMMARY). The `any-pointer: fine` gate is the repo's definition of desktop, so the shim is faithful, but Safari, Firefox, Edge, real trackpad inertia and touch remain unverified by any automated or recorded run — covered only by the owner UAT on real desktop hardware.
- **W-2 (SCR-02, guard fragility):** the engine-reference and wheel guards are grep-based and would miss an obfuscated or framework-mediated wheel hijack (for example a scroll library's internal listener). They are adequate for a deletion phase; they are not a general regression net (see Gap 1).
- **W-3 (VERIFICATION digest):** `aimee-43-VERIFICATION.md` carries a historical `covered_digest` from before later tree movement. This validation re-ran the guards on the current HEAD (`c9628b8`) instead of relying on that digest; the `verification.status` query on the phase dir still returns `passed`, which this validation reports without re-asserting.

## Validation Sign-Off

- [x] All tasks have `<automated>` verify blocks or recorded guard evidence
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none outstanding; the missing scroll harness is recorded as a Gap, not a Wave 0 item)
- [x] No watch-mode flags anywhere in the mapped commands
- [x] `nyquist_compliant: false` set in frontmatter, honestly: SCR-02 is covered; SCR-01 and SCR-03 behavioural cores are not
- [x] No product code changed; no test file added or modified by this validation

**Approval:** not approved as Nyquist-compliant. SCR-02 verified green on the current tree; SCR-01 and SCR-03 remain gaps pending a browser-side scroll harness (Gap 1) and per-behaviour pins (Gap 2).

## Validation Audit 2026-11-26

| Metric | Count |
|--------|-------|
| Gaps found | 3 (SCR-01 no automated pin; SCR-03 no per-behaviour pins; SCR-03 gate evidence recorded, not re-run) |
| Resolved (automated) | 1 (SCR-02: all plan guards re-run green on HEAD `c9628b8`, survivor unit test intact) |
| Escalated | 1 (Gap 1: browser-side scroll harness — BLOCKER for `nyquist_compliant`) |
| Skipped | 0 |
