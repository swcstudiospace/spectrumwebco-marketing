---
phase: aimee-41-real-device-and-glass-sign-off
slug: real-device-and-glass-sign-off
status: gaps_found
nyquist_compliant: false
wave_0_complete: true
created: "2026-11-26"
refresh_task: Validate41 Nyquist validation
refresh_correlation: validate41-2026-11-26
---

# Phase 41 — Nyquist validation

Coverage audit of plans `aimee-41-01`, `aimee-41-02`, `aimee-41-03` `must_haves`
(DEV-01..DEV-07, `.planning/REQUIREMENTS.md` lines 232–238; DEV-01/02 close
v2.1 phases 23 and 28, DEV-03 closes v2.1-28 + v2.0-31, DEV-04 closes H3 +
v2.0-31, DEV-05 closes v2.0-31, DEV-06 closes H4 + GFX-01..03, DEV-07 closes
v2.0-33 P33-6) against behavioral tests on the **current tree**. There was no
prior `aimee-41-VALIDATION.md`; this is the first.
`node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.status
".planning/milestones/v2.2-phases/aimee-41-real-device-and-glass-sign-off"`
returns `gaps_found` (matching `aimee-41-VERIFICATION.md` 2026-10-31, score
0/5) and `nyquist_compliant` stays `false`: the hermetic leg is freshly green
at HEAD, but every live leg is owner manual-only (real devices, real Tavus
video, screen reader, 0.70 sign-off) and none has a run. Historical signal
(the 2026-11-21 Unit 3C hermetic results in `aimee-41-SUMMARY.md`) is adopted
as cited evidence, **not** inherited as a re-verified result; the hermetic spec
was re-executed here (see below). Live-leg verdicts are **not invented**: all
seven `aimee-41-RESULTS.md` rows still read `pending` at HEAD.

Fresh current-tree evidence (this validation):

- `npx playwright test e2e/room-hermetic.spec.ts` → **26/26 passed, exit 0**
  (2.1 m). Enumerated with `--list` (26 tests in 1 file) before the run.
  Groups: glass tint readability (3), stage/call-bar geometry across
  320/360/390/414/768/1024/1280/1440/1920px (18), offline meeting shells at
  390×844 and 1440×900 (4), fake-harness liveness (1).
- Source re-read at HEAD: `GLASS_TINT = "rgba(15,10,31,0.70)"` and
  `GLASS_BLUR = "blur(16px) saturate(140%)"` (`components/draft/glass.ts:19-20`),
  `GLASS_CONTROL_H_NARROW = 44` and `GLASS_TOPBAR_H_NARROW = 44`
  (`components/draft/glass.ts:53,57`), `background: GLASS_TINT` plus
  `backdropFilter`/`WebkitBackdropFilter` both bound to `GLASS_BLUR`
  (`components/draft/glass.ts:73-75`).
- Scaffold/runbook grep counts at HEAD: `grep -c '^| DEV-0'` on
  `aimee-41-RESULTS.md` → **7**; `grep -c -i 'iOS Safari|Android Chrome|laptop'`
  on `aimee-41-RUNBOOK.md` → **7** (≥3 required by plan 01 Task 2);
  `grep -c '0.70|devicePixelRatio 3|VoiceOver|gaps'` on `aimee-41-RUNBOOK.md`
  → **1** (plan 02 Task 1 requires ≥4 — the DEV-04..DEV-07 runbook sections
  and gaps list are absent; plan 02 has not run).
- `aimee-41-RESULTS.md` rows DEV-01..DEV-07 all `pending` with empty device /
  OS / browser / evidence columns (verified by grep at HEAD).
- Not re-run here: full `npm run test:e2e` (SUMMARY records a 3600 s tool
  timeout on the full suite at Unit 3C; the targeted spec above is the
  phase-41 hermetic command), `npm run audit:mobile` (SUMMARY cites exit 0
  with 0 undersized of 54 checked; not re-run — local prod-server gate), and
  every live leg (owner + phase-40 live session).

Phase shape: the executor runs no device, call, email or text action and
starts no Tavus conversation (plans 01/02/03 hard boundaries). The automated
verification is the hermetic Playwright spec against the fake harness
(`e2e/support/fake-supabase.mjs`, Convex offline, mocked integrations only);
the live verification is the `aimee-41-RUNBOOK.md` owner pass inside phase
40's live session, recorded in `aimee-41-RESULTS.md`. A tint or layout change
request is filed as a gap/change request and handled through its own phase,
never implemented here. The 0.70 value stays unless the owner records a change
request (owner decision 2026-10-12).

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | @playwright/test on bundled Chromium; fake Supabase + Convex offline via `playwright.config.ts` / `e2e/support/env.mjs` |
| **Config file** | `playwright.config.ts` |
| **Quick run command** | `npx playwright test e2e/room-hermetic.spec.ts --list` (enumeration, ~5 s) |
| **Full phase command** | `npx playwright test e2e/room-hermetic.spec.ts` (26 tests, ~2.1 m measured) |
| **Full suite** | `npm run test:e2e` (larger suite; orchestrator wave gate owns it) |
| **Live oracle (owner-run)** | `aimee-41-RUNBOOK.md` inside phase 40's live session → `aimee-41-RESULTS.md` one row per DEV id |
| **Estimated runtime** | 2.1 m for the hermetic spec (26 tests) |

## Requirement Verification Map

| Req | Behaviour | Automated test | Status |
|-----|-----------|----------------|--------|
| DEV-01 | Real iPhone iOS Safari joins (email + text links); pinned stage, reachable call bar, no sideways scroll, ≥44px targets, Agenda sheet over lower video. | **Hermetic vector GREEN (re-run 26/26):** `e2e/room-hermetic.spec.ts` narrow-44px floor (`GLASS_CONTROL_H_NARROW`/`GLASS_TOPBAR_H_NARROW`/glassControl/stageDensity all exactly 44) + pure `stageLayout` across 320–1920px (zones inside stage, columns clear of face band, call bar below face-safe line). **Live leg HUMAN_NEEDED:** owner iPhone pass per RUNBOOK §1. | ⚠️ hermetic green; live leg not run; row `pending` |
| DEV-02 | Same joins/checks on real Android Chrome. | **Hermetic vector GREEN (same spec run):** 44px floor + stage geometry + offline shells at 390×844. **Live leg HUMAN_NEEDED:** owner Android pass per RUNBOOK §2. | ⚠️ hermetic green; live leg not run; row `pending` |
| DEV-03 | Laptop columns clear of middle face band; caption in bottom strip over real video. | **Hermetic vector GREEN (same spec run):** `stageLayout` across 768–1920px (columns clear of band at 0.30W−12 / 0.70W+12, caption at/below face-safe line). **Live leg HUMAN_NEEDED:** owner laptop pass per RUNBOOK §3. | ⚠️ hermetic green; live leg not run; row `pending` |
| DEV-04 | Every overlay/caption readable through 0.70 tint over real Tavus video (busy frames, backdrop-filter iOS Safari + Android Chrome). | **Hermetic vector GREEN (re-run):** `GLASS_TINT` pinned `rgba(15,10,31,0.70)` + both blur prefixes + `GLASS_TEXT`/`GLASS_TEXT_SECONDARY` ≥4.5:1 composited over worst-case pure-white frame (text-shadow never counted). **Live leg HUMAN_NEEDED:** glass over real video incl. busy frames; RUNBOOK DEV-04 section not yet appended (grep count 1 < 4). | ⚠️ hermetic green; live leg not run; row `pending` |
| DEV-05 | Owner signs off 0.70 after first real call, or records change request. | None automated — **owner-only by definition** (binding human decision; phase 40 call + RUNBOOK sign-off section both pending). | ❌ human-needed; row `pending` |
| DEV-06 | 3D stage sharp on real DPR-3 phone through zoom/screen moves. | None automated — **owner-only** (needs real devicePixelRatio-3 phone; headless Chrome cannot prove). | ❌ human-needed; row `pending` |
| DEV-07 | VoiceOver/TalkBack announces "Chapter deck: How we build, page 6" on cue past overview-deck end. | None automated — **owner-only** (needs real screen reader on live call; RUNBOOK § not yet appended). | ❌ human-needed; row `pending` |

OVA/DEBT closures: DEV-04 + DEV-05 close the v2.0 phase-31 human_needed legs
(glass legibility over real video + owner transparency sign-off); DEV-07 closes
v2.0 phase-33 P33-6 (screen-reader announcement); DEV-01/02/03 close the v2.1
phases-23/28 device legs. None is claimed closed here — the hermetic asserts
pin only the offline vector of each; the live observation remains owner-run.

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 41-01-01 | 01 | 1 | DEV-01..DEV-07 (scaffold) | T-41-01 | Seven pending rows; env-var/id names only, no secrets/PII/transcripts | gate | `grep -c '^| DEV-0' .planning/milestones/v2.2-phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RESULTS.md` → 7 | ✅ | ✅ green |
| 41-01-02 | 01 | 1 | DEV-01, DEV-02, DEV-03 (runbook) | T-41-01 | Runbook sections name device/browser/action/observation/evidence; automation-proved quotes only | gate | `grep -c -i -e 'iOS Safari' -e 'Android Chrome' -e 'laptop' .planning/milestones/v2.2-phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RUNBOOK.md` → 7 (≥3) | ✅ | ✅ green |
| 41-01-03 | 01 | 1 | DEV-01, DEV-02 | T-41-02 | Executor performs no join/call/email/text; owner-only pass | manual | — (owner RUNBOOK §1–2; rows still `pending`) | ✅ | ⬜ pending (owner) |
| 41-02-01 | 02 | 2 | DEV-04..DEV-07 (runbook) | T-41-04 | Appended sections name 0.70/busy-frame/backdrop-filter/DPR-3/VoiceOver + gaps list; no PII | gate | `grep -c -e '0\.70' -e 'devicePixelRatio 3' -e 'VoiceOver' -e 'gaps' .planning/milestones/v2.2-phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RUNBOOK.md` → 1 (needs ≥4) | ❌ (absent) | ❌ red (plan 02 unrun) |
| 41-02-02 | 02 | 2 | DEV-03, DEV-04, DEV-05 | T-41-05 | Executor performs no device/call/email/text; glass 0.70 sign-off owner-only | manual | — (owner laptop/glass/sign-off; rows still `pending`) | ✅ | ⬜ pending (owner) |
| 41-02-03 | 02 | 2 | DEV-06, DEV-07 | T-41-05 | DPR-3/reader checks owner-only | manual | — (owner sharpness/reader; rows still `pending`) | ✅ | ⬜ pending (owner) |
| 41-03-01 | 03 | 3 | DEV-01, DEV-02, DEV-03, DEV-04 (hermetic) | T-41-06 | Spec reads constants only; mocked integrations; 0.70 pinned not changed; no provider write | e2e | `npx playwright test e2e/room-hermetic.spec.ts` | ✅ | ✅ green (26/26, exit 0, 2.1 m) |
| 41-03-02 | 03 | 3 | DEV-01..DEV-04 (hermetic gates) | — | Local-only prod server `:3120`; no deployment target | e2e | `npx playwright test e2e/room-hermetic.spec.ts` (targeted); `npm run audit:mobile` cited from SUMMARY, not re-run | ✅ | ✅ green (targeted re-run; audit cited) |
| 41-03-03 | 03 | 3 | DEV-01..DEV-07 | T-41-06 | Executor performs no device/call/email/text; phase stays not complete until owner fills RESULTS | manual | — (owner device pass; seven rows `pending`) | ✅ | ⬜ pending (owner) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Row accounting (9 rows): 4 green (plan-01 scaffold + runbook gates, plan-03
hermetic spec + targeted gate), 1 red (plan-02 runbook appendix absent),
4 pending-manual (all owner legs). No failing hermetic test, no missing spec
file, and no broken key link on the offline side: (1) `GLASS_TINT` 0.70 →
`glassSurface` background + both `backdropFilter` prefixes → WCAG-AA asserts;
(2) `GLASS_CONTROL_H_NARROW`/`GLASS_TOPBAR_H_NARROW` = 44 → narrow density
floor asserts; (3) pure `stageLayout` (320–1920px) → zone/corner checks;
(4) joined `MingRoom` stage never mounts offline (Convex offline, no Daily
session), so the joined DOM and EC-40 unsupported-browser fallback DOM stay
blocked and are asserted nowhere. The `npm run test:e2e` full-suite 3600 s
timeout (Unit 3C) is recorded, not claimed green; the targeted spec is the
phase-41 hermetic command.

## Wave 0 Requirements

Existing infrastructure covers the hermetic legs; no new test file was
created by this validation (the spec predates it and was re-executed):

- [x] `e2e/room-hermetic.spec.ts` — 26 hermetic asserts against the fake harness (phase 41 Unit 3C)
- [x] `components/draft/glass.ts` — `GLASS_TINT`, `GLASS_BLUR`, narrow-44 constants read by the spec
- [x] `aimee-41-RESULTS.md` — seven pending DEV rows (scaffold present, live verdicts absent)
- [x] `aimee-41-RUNBOOK.md` — DEV-01..DEV-03 sections present; DEV-04..DEV-07 + gaps list absent (plan 02)
- [x] No framework install; no new dependency (no `package.json` change in any phase-41 plan)

## Manual-Only Verifications

| Behaviour | Requirement | Why Manual | Test Instructions |
|-----------|-------------|------------|-------------------|
| Real iPhone iOS Safari: join from emailed link + text link; pinned stage, reachable call bar, no sideways scroll, ≥44px, Agenda sheet over lower video | DEV-01 | Real device + real Tavus video; headless Chrome cannot prove | Owner RUNBOOK §1 inside phase 40's live session (after phase 39 confirmed number); record verdict + exact device/OS/browser versions + outside-repo evidence ref in `aimee-41-RESULTS.md` DEV-01 |
| Real Android Chrome: same joins/checks | DEV-02 | Same as DEV-01 | Owner RUNBOOK §2; record DEV-02 row |
| Laptop: columns clear of middle face band, caption bottom strip over real video | DEV-03 | Real desktop over real video | Owner RUNBOOK §3; record DEV-03 row |
| Glass over real Tavus video: every overlay/caption readable through 0.70 incl. busy frames, backdrop-filter on both phone browsers | DEV-04 | Busy-frame readability + real backdrop-filter need real video; RUNBOOK section pending (plan 02 Task 1) | Append RUNBOOK DEV-04 section (plan 02), then owner pass on both phones; record DEV-04 |
| Owner sign-off on 0.70 or change request after first real call (0.70 stands otherwise) | DEV-05 | Binding owner judgement | Owner records `pass` (sign-off) or `change request` (filed to RUNBOOK gaps list, own phase); 0.70 `rgba(15,10,31,0.70)` at HEAD is the pinned value, not a verdict |
| DPR-3 sharpness through real zoom/screen moves | DEV-06 | Needs real devicePixelRatio-3 phone | Owner on real DPR-3 phone; record DEV-06 with device/OS/browser versions |
| VoiceOver/TalkBack: "Chapter deck: How we build, page 6" on cue past overview-deck end | DEV-07 | Needs real screen reader on live call | Owner enables VoiceOver/TalkBack, cues page past deck end, records announcement + reader name in DEV-07 |

## Warnings

- **W-1 (plan 02 unrun):** `aimee-41-RUNBOOK.md` has no DEV-04..DEV-07 sections
  or gaps list (keyword count 1 vs required ≥4). Plan 02 Task 1 must append
  them before the owner can grade glass/sign-off/sharpness/screen-reader.
  Until then DEV-04..DEV-07 have no runbook section and every live leg stays
  owner-blocked, exactly as `aimee-41-SUMMARY.md` records.
- **W-2 (full suite timeout, not green):** Unit 3C recorded `npm run test:e2e`
  timing out at 3600 s (exit non-zero, no failure observed in the new spec).
  Only the targeted `npx playwright test e2e/room-hermetic.spec.ts` (26/26,
  2.1 m at HEAD — this validation) counts as the phase-41 hermetic command;
  the full suite stays the orchestrator wave gate's call.
- **W-3 (stale verification):** `verification.status` is `gaps_found` and
  `aimee-41-VERIFICATION.md` (2026-10-31, 0/5) predates the hermetic leg. The
  hermetic asserts are freshly green but they score 0/5 on the ROADMAP live
  criteria by design; a verifier re-run at HEAD is still needed and will
  remain `gaps_found` until the owner fills all seven RESULTS rows.

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies (plans 01–03; the four owner checkpoints are `checkpoint:human-verify` and correctly manual-only)
- [x] Sampling continuity: no 3 consecutive tasks without automated verify (each plan carries a grep/spec gate)
- [x] Wave 0 covers all MISSING references (none missing; spec predates the phase)
- [x] No watch-mode flags (`npx playwright test`, no `--watch`)
- [x] Feedback latency measured: ~5 s enumerate, 2.1 m full hermetic spec (26/26 green)
- [ ] `nyquist_compliant: true` — intentionally NOT set: all seven live legs are owner manual-only and unrun, so the phase is validated-partial

**Approval:** validated-partial 2026-11-26 — hermetic leg green at HEAD
(26/26, exit 0: stage/call-bar layout, 0.70 glass readability vs the fake
harness, 44px floor, offline shells); live legs human-needed (real
iPhone/Android joins, laptop glass over real Tavus video, DPR-3 sharpness,
screen-reader cue, 0.70 sign-off) with all seven RESULTS rows `pending`; plan
02 runbook appendix red (keyword count 1 < 4). No live verdict invented; no
implementation file modified. `nyquist_compliant: false` until the owner
device pass fills `aimee-41-RESULTS.md` inside phase 40's live session.
