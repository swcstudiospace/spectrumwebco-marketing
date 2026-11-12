---
phase: "34"
slug: "in-room-presentation-cues-and-speech-guard"
# status lifecycle: draft (seeded by plan-phase) -> validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: false
wave_0_complete: true
created: "2026-10-13"
refresh_status: coverage_audit_recorded_partial
refresh_task: Tphase34-evidence
refresh_correlation: ut-mvvqwxsa-84f89805
---

# Phase 34 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Source: `aimee-34-RESEARCH.md` `## Validation Architecture` and `aimee-34-CONTEXT.md` D-18. Task IDs are `34-<plan>-<task>` from `aimee-34-0{1..4}-PLAN.md`; threat refs come from `aimee-34-SECURITY.md`.
>
> **Current final refresh:** `Tphase34-evidence` claim 3 / `ut-mvvqwxsa-84f89805`, verification resume `34 --no-transition`; no summarized plan is replayed. Main's actual f56 application/unit/HTTP/browser proof is now recorded below. `status: validated` records this completed coverage classification of the existing strategy; **`nyquist_compliant: false` is the conservative current partial outcome**, not a failed test or an invented Manual-Only skip. Source-only original backstops, uncovered dynamic permutations and lifecycle/formal gates remain explicit. The historical green rows and measurements below are not a new audit date or fresh all-criteria pass.
>
> Evidence:
> - `/tmp/v34-validation-evidence.txt`: verbose vitest at cb7a15d, 7 files, 221/221 pass, 2.60 s.
> - Harness proofs from the green gate at 1b7e428 in `/tmp/v22-fin1/`:
>   - `cue.json`: 9/9 pass, errors 0;
>   - `speech.json`: 4/4 pass, errors 0;
>   - `keyboard.json`: 12/12 pass;
>   - `resize.json`: 11/11 steps pass;
>   - `results.json`: 72 cells, errors 0.
> - Static greps re-read in this pass (2026-10-13). The MingRoom render-site grep returns 0 lines at HEAD.
> - 51e3c3b touched only `scripts/tavus-pal.mjs`. Its suites passed after the fix (Main: 50/50 across tavus-drift, preflight, tavus-pal-script and env-example).
> - UI-review fixes: af264b9 (product: speech placeholder echo, share-end focus loss) and 06c54a9 (harness). Post-fix evidence:
>   - `/tmp/v34-validation-evidence-2.txt`: verbose vitest at 06c54a9, 7 files, 227/227 pass, 2.27 s; includes the new `speechParts echo drop (UI review fix 1)` suite.
>   - `/tmp/v22-h2/cue.json`: 9/9 pass, errors 0. `/tmp/v22-h2/speech.json`: 4/4 pass, errors 0.
>   - `/tmp/v22-fin2/`: full gate GREEN at af264b9's product code: tsc, lint, 1,283/1,283 tests (9.55 s), the Convex type-check, build, sweep 72, resize 11, keyboard 12.

---

## Current Baseline Versus Final Repair Validation

Main's parent-provided baseline at checkpoint `46c2519` records raw route typegen/tsc exit 0 and stripped-environment preflight exit 0: 193 Vitest files / 3149 tests passed in 29.94 s, meet/voice/phone dry-run tokens 4984/4977/1762, lint 0 errors with 2 existing warnings, Convex typecheck exit 0 and a keyless Next 16.4.3 build with 279 static pages. Browser `bg_743` later exited 0 after 455.42 s with cue 9/9, speech 4/4, keyboard 12/12, resize 11/11 and 72 sweep cells / fatalErrors 0, staged at `/tmp/swc-phase34-qa-Jb5SAX` with explicit `REPO_ROOT`; JSON/images are preserved per Main. Source: `local://ut-mvvqwxsa-84f89805-parent-evidence.json` plus the later direct browser completion report, which supersedes the artifact's earlier running status. No check was run by this writer.

This is genuine baseline proof, **not** a fresh `nyquist_compliant` assertion or proof for future MotionRuntime/BookingFlow/HTTP fixes. Plan-04's cross-phase gap-closure acceptance addendum and CONTEXT's exact cohort register bind the new audit repair behavior before dispatch; original phase-34 requirements stay FIX-02/03/04. Final validation needs actual focused repair tests, new EH-1/EH-3 browser failure/recovery evidence, affected phase-34 harness regressions, union preflight/types and current lifecycle-hook dispositions from Main. Named test-source inventory and harness execution remain distinct from the historical 21-path source digest. No post-repair result, date, fingerprint or live CALL/DEV acceptance is inferred; phase 35 refresh remains held.

## Final Claim 3 — All 19 Validation Rows Reconciled

Source of the completed trace is immutable `local://ut-mvvqwxsa-84f89805-phase34-coverage-input-r2.json` (`validation_19_row_trace`), SHA `83879b2968c0aa4138ba562ba4265ddb089b7149cc226cc0d04a22688349b1ae`. The current VERIFICATION final-claim section defines P1 full preflight/log, P2 local HTTP, P3 fresh f56 room result/JSON and P4 Main's actual 144-image inspection. This addendum supersedes earlier statements that every row awaits parent execution; it does not change original task IDs, requirements, acceptance or assertion strings.

| Original row | Existing task / requirement | Current classification and exact proof |
|--------------|-----------------------------|----------------------------------------|
| 1 | 34-01-01 / FIX-02 | Automated: P1 `lib/camera-deck.test.ts`, six StageDeck transition cases. |
| 2 | 34-01-02 / FIX-02 | Automated: P1 legacy negative/name-free parser; P3 `cue-legacy-ignored`. |
| 3 | 34-01-02 / FIX-02 | **Source-only static backstop:** current critical-path source inspection. No newly executed global grep/static gate is claimed. |
| 4 | 34-01-04, 34-04-01 / FIX-02 | Automated: slideView/sharedSlideLabel; P3 share-frame-open at 1440/390 and share-frame-stop. |
| 5 | 34-01-04, 34-04-03 / FIX-02 | Automated: P3 keyboard `chapter-while-sharing`, including retained pick/repick. |
| 6 | 34-01-01 / FIX-03 | Automated: P1 deckCue mapped/fallback/allowlist/missing-id and reportChapterPick no-auto cases. |
| 7 | 34-01-01 / FIX-03 | Automated: P1 every-chapter, three-route page/page_number clamp sweep. |
| 8 | 34-01-03 / FIX-03 | Automated: P1 parse/format roundtrip, malformed/duplicate/prototype/junk cases. |
| 9 | 34-01-03 / FIX-03 | Automated: P1 `convex/meetings.test.ts` 116 tests includes new/rejoin/adopted map and exact unset replies. |
| 10 | 34-03-01 / FIX-03 | Automated: P1 `lib/tavus-drift.test.ts` 35 tests, map states/order/FIELDS. |
| 11 | 34-03-02 / FIX-03 | **Mixed:** P1 env-example 3 tests plus source `.env.example:64` blank map and `scripts/convex-env.mjs:15` KEYS. Not a remote env write. |
| 12 | 34-04-02 / FIX-03 | Automated: P3 doc-open/clamp/unmapped/legacy/camera-error cue cells. |
| 13 | 34-04-02 / FIX-02, FIX-03 | Automated: P3 `cue-share-stop` mapped label, pressed chip, rescue and live face. |
| 14 | Existing UI-fix af264b9/06c54a9 / FIX-02 | Automated: P3 cue-share-stop focusTarget and keyboard 12; no new task ID invented. |
| 15 | 34-02-01, 34-02-02 / FIX-04 | Automated: P1 room-events 29 tests, held/clean/visitor/merge/straddle-pass/stream/invariant/overblock/cache. |
| 16 | Existing UI-fix af264b9 / FIX-04 | Automated: P1 five echo-drop cases and P3 blocked variant. |
| 17 | 34-02-03 / FIX-04 | **Source-only static backstop:** all three `SpeechText` choke points at `MingRoom.tsx:256,491,1702`. Not an additional post-call DOM scenario. |
| 18 | 34-04-03 / FIX-04 | Automated: P3 caption/log at 1440/390, held/clean/blocked/visitor. |
| 19 | 34-04-01..03 / FIX-02, FIX-03, FIX-04 | Automated: P3 resize 11/full sweep 72/keyboard 12 and P4 image inspection, with synthetic/live limitations. |

**Current row accounting:** 16 automated-covered, one mixed, two source-only; all 19 are accounted for, not 19 freshly green runtime rows. The 36-truth reconciliation additionally names paint-order, already-open-sheet/compact focus, held+interrupted, post-call rendering and producer-positive branches that remain source/backstop evidence. A suite pass is its actual assertions, not those additional permutations. Do not manufacture tests/latency, new manual requirements or “Manual Only” skip selections to turn this partial classification true.

Main's f56 full run is **196 files / 4027 tests PASS**, types/preflight/Convex types/normal keyless build exit 0 and lint 0 errors / 2 unchanged warnings. Relevant original PLAN commands identify seven suites: camera-deck 32, room-events 29, room-session 31, meetings 116, drift 35, env-example 3 and tavus-pal-script 2. Call-scene-ai 16 and preflight 5 are support, not an eighth/ninth invented original PLAN command. P2 HTTP 68 and P3 cue 9/speech 4/keyboard 12/resize 11/sweep 72 all pass with integer errors 0. No specialist rerun is needed merely to repeat identified P1 suites.

The 61-path proposal now includes the actual unit and harness source inventory absent from the historical 21-input digest; exact paths/reasons remain in the immutable input and any canonical owner-emitted binding in VERIFICATION. It is not 61 reviewed files or an all-4027-source fingerprint. Generated `.next`, harness bundles/PNGs/JSON and local proof artifacts are outputs, bound separately to f56, not covered source paths.

**Lifecycle disposition:** A01's explicit existing-artifact UI VIEW is `viewed_existing_closed`; UI-REVIEW stays untouched, historical scores are not refreshed. Current code/PR review is pending; SECURITY is draft with current T-34-SC open high/count 1; formal QA/runtime adapter and structured VEX authority remain unresolved. No new validate-phase agent, native QA PASS or phase approval is claimed by this docs coverage audit.

The existing three Manual-Only rows below remain unchanged: CALL-04's real track/cue payload and DEV-01..07's real-device/video/screen-reader/owner checks are unmet external acceptance. Wave 0 remains implemented, not a new Wave 0 execution. Keep phase 34 `gaps_found`, phase 35 HOLD and the existing deferred-human pause/re-entry rules; no phase completion, checkpoint auto-approval, live calls or allocation spend.


## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 5.0.3; projects `convex` (edge-runtime, `convex/**/*.test.ts`) and `node` (`lib/**/*.test.ts`, `app/**/*.test.ts`). No component test environment: behaviour lives in pure `lib` helpers. |
| **Config file** | `vitest.config.mts` |
| **Quick run command** | `npx vitest run lib/camera-deck.test.ts lib/room-events.test.ts` |
| **Full suite command** | `npm test` |
| **Browser proof** | Phase-28 harness `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/`: `node shell.mjs && node build.mjs`, then `QA_CUES=1 node run.mjs`, `QA_SPEECH=1 node run.mjs`, `QA_KEYBOARD=1 node run.mjs`, `QA_RESIZE=1 node run.mjs` (Google Chrome 153, global puppeteer-core) |
| **Estimated runtime** | Measured: phase suites 2.27 s (7 files, 227 tests, 06c54a9); full suite 9.55 s (1,283 tests, `/tmp/v22-fin2/test.log`) |

---

## Sampling Rate

- **After every task commit:** the quick run command for the files the task touched (`npx vitest run lib/camera-deck.test.ts lib/room-events.test.ts`, plus `convex/meetings.test.ts -t "chapter documents"`, `lib/tavus-drift.test.ts` or `lib/env-example.test.ts` when touched).
- **After every plan wave:** `npx tsc --noEmit -p .`, `npm run lint`, `npm test`.
- **Phase gate (before `/gsd:verify-work`):** the wave gates plus:
  - `npm run preflight` for the existing stripped-environment meet/outbound/phone dry runs, prompt budgets, lint, Convex types, full unit suite and keyless build; Main records each actual stage output (the helper stops at the first failure);
  - do not substitute a standalone inherited-credential `npm run build`: `scripts/build.mjs` may deploy when `CONVEX_DEPLOY_KEY` is present;
  - the two static greps below;
  - the harness `QA_CUES=1`, `QA_SPEECH=1`, `QA_KEYBOARD=1`, `QA_RESIZE=1` and the full sweep.
  
  Run preflight before creating harness `dist/`, `results/` and `shell.html` in its lint tree. Preserve existing user-generated artifacts; Main may stage a disposable harness outside that tree with `REPO_ROOT` pointing at the tested union tree. This writer deletes none.
- **Max feedback latency:** 2.27 s for the phase suites; 9.55 s for the full suite.

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 34-01-01 | 01 | 1 | FIX-02 | T-34-03 | Stage slots only clear on share end or hide. Shown = `cue ?? pick`. A share end clears the cue and keeps the pick. | unit | `lib/camera-deck.test.ts` > StageDeck transitions: "shows cue over pick and starts empty"; "sets pick and clears cue on a visitor pick, and changes nothing for an unknown slug"; "clears both slots on hide, returning the same object when already empty"; "sets cue without touching pick, and keeps identity when the cue resolves nothing"; "keeps the pick across a cue and a share ending"; "clears only the cue when a share ends, keeping identity when no cue is set" | ✅ | ✅ green |
| 34-01-02 | 01 | 1 | FIX-02 | T-34-01 | A tool call named `canvas_show_page` (slug or URL args) or `canvas_stop` changes nothing. Tool names are not carried. | unit | `lib/camera-deck.test.ts` > deckCue: "ignores canvas_show_page with slug or URL arguments and canvas_stop, leaving the same stage object". `lib/room-events.test.ts` > parseRoomMessage: "keeps a tool call's parsed arguments without carrying its name" | ✅ | ✅ green |
| 34-01-02 | 01 | 1 | FIX-02 | T-34-01 | No production code reads the legacy names | static | `grep -rn "canvas_show_page\|canvas_stop" lib components app convex scripts`: the only hit is `lib/camera-deck.test.ts:114` (the negative test) | ✅ | ✅ green |
| 34-01-04, 34-04-01 | 01, 04 | 1, 3 | FIX-02 | T-34-03 | Track start shows the slide as the frame zone with a live PiP. Track stop removes the frame and PiP, and the face stays live in the same session. | unit + browser | `lib/camera-deck.test.ts` > slideView: "reads loading and playable screen tracks as sharing, everything else as face-only". sharedSlideLabel: "names only the shared slide without a mapped cue"; "appends the chapter title only for a mapped cue". `cue.json`: `share-frame-open @ 1440x900` and `@ 390x844` (frameCount 1, chapterIframe false, label "The slide Ming is sharing", pipLive, presenting). `share-frame-stop @ 1440x900` (frameGone, presenting false). | ✅ | ✅ green |
| 34-01-04, 34-04-03 | 01, 04 | 1, 3 | FIX-02 | — | A visitor pick made while sharing returns when the share ends (phase 31 rule kept) | browser | `keyboard.json`: `chapter-while-sharing` (expect `chip-stays-then-hide-chapter`, pass) | ✅ | ✅ green |
| 34-01-01 | 01 | 1 | FIX-03 | T-34-01 | Matching and fallback: <br>• A mapped id opens its chapter. <br>• An unmapped id keeps the shown chapter, else the notes plan, else nothing. <br>• A mapped id outside the allowlist counts as unmapped. <br>• A cue without `document_id` does nothing. <br>• The tool name is ignored. | unit | `lib/camera-deck.test.ts` > deckCue: "resolves a mapped id to its chapter with mapped true, ignoring the tool name"; "keeps the shown chapter with mapped false when the id is unmapped"; "uses the plan loaded on the notes with mapped false when nothing is open yet"; "treats a mapped id pointing outside the allowlist as unmapped"; "resolves nothing without a non-empty string document_id". reportChapterPick: "never reports automatic tool cues, so a cue cannot steal the notes pick"; "leaves the notes on the server plan after a cue when the visitor never browsed" | ✅ | ✅ green |
| 34-01-01 | 01 | 1 | FIX-03 | T-34-01, T-34-03 | No cue resolves a page outside the chapter PDF (every chapter; mapped and fallback paths; `page` and `page_number`) | unit | `lib/camera-deck.test.ts` > deckCue: "reads the page from page then page_number and clamps it to the resolved chapter"; "never resolves a page outside the chapter's PDF on any cue path". chapterFrameTitle: "titles the clamped page, never a page the deck lacks" | ✅ | ✅ green |
| 34-01-03 | 01 | 1 | FIX-03 | T-34-02 | `parseChapterDocuments` / `formatChapterDocuments`: <br>• round trip; <br>• unknown slugs, bad ids, blanks and malformed pairs are skipped; <br>• the first duplicate wins; <br>• `__proto__` and `constructor` ids stay data on a null-prototype result; <br>• the parser never throws. | unit | `lib/camera-deck.test.ts` > parseChapterDocuments: "round-trips through the only writer of the format"; "skips unknown slugs, bad ids, blanks and malformed pairs, keeping the first duplicate"; "treats __proto__ and constructor ids as data on a null-prototype result and never throws" | ✅ | ✅ green |
| 34-01-03 | 01 | 1 | FIX-03 | T-34-04 | With the env set, `joinRoom` returns `chapterDocuments` on new, rejoin and adopted rooms. With it unset, the key is omitted. | convex | `convex/meetings.test.ts` > browser room: "returns chapterDocuments on the new, rejoin and adopted paths when the env map is set". The unset case is proven by exact `toEqual` without the key, with the env deleted in setup (`:165`): "opens a captioned room inside the window and leaves the scheduled summon with nothing to do" (new and rejoin, `:1567`, `:1588`), "rejoins the room the summon already opened instead of a second Ming" (`:1619`) and "adopts the timed-out room on the visitor path without creating again" (`:1800`). | ✅ | ✅ green |
| 34-03-01 | 03 | 2 | FIX-03 | T-34-08 | `--check` `chapter documents` row: <br>• ok when the env map equals the live map (compared as a map); <br>• drift when the maps differ; <br>• unknown when the env is absent or the live list is unreadable; <br>• skipped when neither side is present (voice profile). | unit | `lib/tavus-drift.test.ts` > diffPal: "reports chapter documents ok when the env map equals the live map"; "compares chapter documents as a map, not as a string"; "reports chapter documents unknown with the live value when the env is absent"; "reports chapter documents unknown when the live list could not be read"; "skips the chapter documents row when neither side is present" | ✅ | ✅ green |
| 34-03-02 | 03 | 2 | FIX-03 | T-34-09 | `TAVUS_CHAPTER_DOCUMENTS` is listed blank in `.env.example` (`:49`) and in `scripts/convex-env.mjs` (`:15`). | unit | `lib/env-example.test.ts` > env example coverage: "lists every code-read env name" (the name is read at `convex/room.ts:145`); "carries values only for the documented non-secret defaults" | ✅ | ✅ green |
| 34-04-02 | 04 | 3 | FIX-03 | T-34-03 | The iframe `src` comes only from an allowlisted slug and a clamped page. A legacy-named call opens nothing. | browser | `/tmp/v22-h2/cue.json` @ 1440x900 (the same values as the 1b7e428 run): <br>• `cue-doc-open`: src `/ming/presentations/member-dashboard.pdf#page=1`, focus kept; <br>• `cue-page-clamp`: title `Chapter deck: Video intake`, src `/ming/presentations/video-intake.pdf#page=1`; <br>• `cue-unmapped`: fallback `video-intake.pdf#page=1`; <br>• `cue-legacy-ignored`: noneOpened, kept; <br>• `camera-error-alert` unchanged. | ✅ | ✅ green |
| 34-04-02 | 04 | 3 | FIX-02, FIX-03 | T-34-03 | A mapped cue, then a share start, then a share stop leaves no chapter iframe, ends presenting and keeps the face live. The share label names the mapped chapter while sharing. | browser | `/tmp/v22-h2/cue.json`: `cue-share-stop @ 1440x900` (expect `mapped-label-pressed-chip-rescued-then-face-live-chapters-toggle`, pass; label "The slide Ming is sharing: Member dashboard", chipPressed, rescued, then presenting false, frameGone) | ✅ | ✅ green |
| UI-fix (af264b9, 06c54a9) | 04 (harness) | post-review | FIX-02 | T-34-03 | Share-end focus rescue: when the share ends with focus inside the closing frame, focus lands on the Chapters toggle instead of being lost | browser | `/tmp/v22-h2/cue.json`: `cue-share-stop @ 1440x900` (active "BUTTON:Hide", activeControls `room-panel-chapters-body`, focusTarget true, pass). `/tmp/v22-fin2/keyboard.json` 12/12, including `chapter-while-sharing` | ✅ | ✅ green |
| 34-02-01, 34-02-02 | 02 | 2 | FIX-04 | T-34-06 | Guard behaviour: <br>• No rendered non-held text matches `BANNED`. <br>• Sentences are held one at a time, and adjacent holds merge. <br>• A straddle check runs on the kept text. <br>• A streaming line flips to held exactly when the banned word arrives. <br>• Visitor lines stay verbatim. <br>• `HELD_SPEECH` is `BANNED`-clean. <br>• Results are cached per line without mutation. | unit | `lib/room-events.test.ts` > speechParts (all pass at 06c54a9): "holds one banned Ming sentence to the exact placeholder" (also asserts `BANNED.test(HELD_SPEECH)` is false); "renders a clean line as one part equal to its text"; "passes visitor lines through verbatim, including amounts and dates"; "merges adjacent held sentences and keeps clean ones separate"; "keeps separate parts when the kept text is clean (straddle check passes through)"; "flips a growing streaming line to held exactly when the banned word arrives"; "never leaves BANNED-matching text in a rendered non-held part (Finding 6 sweep)"; "holds the accepted over-block trio to one held part each"; "caches per line object without mutating it" | ✅ | ✅ green |
| UI-fix (af264b9) | 02 (product) | post-review | FIX-04 | T-34-05, T-34-06 | Echo drop: the placeholder is not shown next to a clean sentence that already says "Ove confirms that in writing.", so `SAY.blocked` renders once with no echo. The placeholder stays next to unrelated clean text and on a fully held line. | unit + browser | `lib/room-events.test.ts` > speechParts echo drop (UI review fix 1): "renders SAY.blocked as exactly one kept part, with no placeholder echo"; "drops the placeholder when the next sentence already says it"; "drops the placeholder when the previous sentence already says it"; "keeps the placeholder next to an unrelated clean sentence"; "keeps the placeholder on a fully held line". `/tmp/v22-h2/speech.json`: `blocked` probe renders only "Ove confirms that in writing." in the caption and the last log row (emCount 0) | ✅ | ✅ green |
| 34-02-03 | 02 | 2 | FIX-04 | T-34-05 | Every Ming render site goes through `SpeechText` | static | `grep -n "{line.text}\|{lastLine.text}" components/draft/MingRoom.tsx` returns 0 lines at HEAD (after af264b9) | ✅ | ✅ green |
| 34-04-03 | 04 | 3 | FIX-04 | T-34-05, T-34-11 | A spoken banned sentence never reaches the caption plate or the Live transcript log. The placeholder, rendered as `<em>`, and the clean sentence do. `SAY.blocked` shows without an echo. The visitor's "$50k" line shows verbatim. | browser | `/tmp/v22-h2/speech.json`: `speech-caption @ 1440x900`, `speech-log @ 1440x900`, `speech-caption @ 390x844`, `speech-log @ 390x844` (expect `held-hidden-placeholder-clean-blocked-dropped-visitor-verbatim`, all pass; held "(Ove confirms that in writing.)" heldExact with emCount 1; first "(Ove confirms that in writing.) Then we look at the first slice together."; visitor "Our budget is about $50k.") | ✅ | ✅ green |
| 34-04-01..03 | 04 | 3 | FIX-02, FIX-03, FIX-04 | T-34-10 | No layout regression from the stage and guard changes | browser | `/tmp/v22-fin2/`: `resize.json` 11/11 steps pass; `results.json` full sweep 72 cells, errors 0 | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Historical rows: 19; historical green: 19. Current final classification is **16 automated-covered / 1 mixed / 2 source-only**, with exact row reconciliation above; no claim of 19 fresh runtime rows. Existing echo-drop/share-end-focus UI-fix rows are retained.

Note on the straddle branch (D-14):
- The whole-line hold that fires when the joined kept text matches `BANNED` is defensive. The test "keeps separate parts when the kept text is clean (straddle check passes through)" documents that terminator-faithful fragments cannot assemble a `BANNED` match across a boundary.
- The observable FIX-04 rule (no banned text renders) is proven by the Finding 6 invariant sweep and by the `speech.json` cells. This is not a gap.

---

## Wave 0 Requirements

- [x] Harness `stubs/daily-js.ts`: `FakeCall.startSharing()` (`:235-238`, sets `shareOn` and emits `participant-updated` and `track-started`) and `window.__qaStartSharing` (`:19`, `:348-350`). Landed in 34-04-01 (93b0539).
- [x] Harness `stubs/convex-react.ts`: the `ok` join fixture carries `chapterDocuments` with `qa-doc-<slug>` ids for all six chapters (`:46`). Landed in 34-04-01.
- [x] Harness `run.mjs`: the three canvas-name cue cells are replaced by the `QA_CUES=1` cells (`:969-1190`), and the `QA_SPEECH=1` proof `speechCells` writes `speech.json` (`:1295-1385`, switch `:1581`). Landed in 34-04-01, 34-04-02 and 34-04-03.
- [x] Harness `README.md`: lists the new hooks and cells (`:188-211`, `:295-298`). Landed in 34-04-03.
- [x] No framework install needed: vitest 5.0.3, Chrome and puppeteer-core were already present.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Ming's real presentation `screenVideo` track opens and closes the frame on a live call | FIX-02 | Needs a live Tavus/Daily conversation. The harness synthesises the documented payload shapes only (T-34-10). | Phase 40 (CALL-04): present a chapter live, confirm the frame opens on track start and closes on stop. Record the observed payload in `lib/room-events.test.ts`. |
| A live presentation cue naming a real Tavus `document_id` opens the mapped chapter | FIX-03 | Needs real document ids. `TAVUS_CHAPTER_DOCUMENTS` must be set on Sydney Convex `loyal-scorpion-703` from the provisioning output first (phase 38, PROV-06). | Phase 40 (CALL-04): observe whether the presentation skill emits a `document_id` cue, and confirm the mapped chapter opens and the page stays inside its PDF. |
| Shared slide, chapter frame, held-speech placeholder and captions on real devices over real video | FIX-02, FIX-03, FIX-04 | Real iOS Safari, Android Chrome, laptop and screen reader. Glass legibility and the frame title are owner judgements. | Phase 41 (DEV-01 to DEV-07): run the QA script steps 1 to 3 in the same session as phase 40. |

---

## Historical Validation Sign-Off — Not a Current Nyquist Pass

- [x] All tasks have `<automated>` verify or Wave 0 dependencies (every task in plans 01 to 04 carries an `<automated>` verify)
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags (`vitest run`, `node run.mjs`)
- [x] Feedback latency measured: 2.27 s phase suites, 9.55 s full suite
- [x] `nyquist_compliant: true` set in frontmatter

**Historical strategy approval:** validated 2026-10-13. The old checked `nyquist_compliant: true` line above is historical only; current frontmatter is **false**, with f56 executed proof and explicit partial/source-backstop classification. No new human approval or validate-phase auditor identity is asserted.

## Exhaustive Boundary-Reader Validation Addendum — Revision 2

A03's `local://ut-mvvqwxsa-84f89805-boundary-contract-v2.json` and the latest CONTEXT canonical C00..C19 table/plan-04 acceptance supersede revision-1 representative-only tool validation. Main must exercise all twelve tools through the shared auth/body matrix and their paired route tests, not pace alone, plus explicit GenUI 256 KiB and Tavus webhook 1 MiB boundaries. Include valid header-independent JSON, exact/+1/lengthless/chunked/understated byte accounting, unread poisonous bodies on early auth refusal, source-specific malformed statuses and no downstream effects on overflow. GenUI's actual eight-by-4000-unit input and a synthetic 30-minute-shaped 6000-word multi-turn/multibyte webhook transcript above 32 KiB must preserve content, not be truncated to fit a generic cap.

Full F3 covers 23 affected readers; six already streamed-byte-bounded readers are explicitly excluded with their existing status/ordering contracts preserved. EH-2 additionally needs real Convex/route composition beyond the old lease deadline and claim fencing, not always-success mocks. Mapping readiness is not test execution, a new Nyquist result, final union pass or CLI fingerprint; all current lifecycle/review/browser/external/phase-35 holds remain.

## Callback Correlation Validation Contract — Interim Addendum 2

Task `Tcb31-provenance` actually depends on DONE `Tcb31-design`; `Tphase34-evidence` stays BLOCKED. Source: `local://ut-mvvqwxsa-84f89805-callback-amendment.json`, `EH2-CALLBACK-CORRELATION@1.0.0`, design-v2 addendum 2, plus actual A10 assessment/result. Exact source/test cohorts and behavioral acceptance are in the latest CONTEXT/plan-04 addenda: CB10 five → CB11 five → C11 four, one reserved owner/one stable fresh post-C05 tree, exclusive handbacks and no intermediate deploy.

Main's focused union must retain `convex/outbound.test.ts`, actual `convex/meetings.test.ts` voice-call-end/SMS regressions, `lib/outbound-call.test.ts`, outbound route tests, TwiML/xAI route tests and xAI fallback tests with C00/C05 bounded-input regressions. Required cases: terminal A→B and exact-two-hour A→B stale callback/cleanup isolation; same-attempt duplicate/reorder/concurrency monotonicity; genuine meeting-only legacy/SMS including expired unique-live completion; ambiguous multiattempt rejection; real canonical signed claim tamper; captured bound identity through every fallback/cleanup; real provider-stub/Convex composition proving no second invocation after unconfirmed acceptance beyond the old deadline. Universal-success claim mocks, source-string checks and argument-echo assertions are insufficient.

Preserve actual C05 64 KiB xAI/32 KiB TwiML signed raw bytes, signature/auth/ACK/XML order and C11 auth-first 8 KiB/native JSON/422 behavior. Existing fifth RuntimeConfig remains, claimId is the sixth helper argument; Twilio and xAI IDs are separate namespaces. Parent's 34 signed-route tests/types/lint at seed `6fd88a6` and 22 successful stored navigation requests establish prior seed evidence only. These are not new callback tests, a Nyquist sign-off or final union proof.

Both A10 MAJOR findings remain open. Header forwarding live is unverified; strict live two-hour admission is not lifetime exactly-once dialing/cancellation. No specialist checks run here, no fresh phase fingerprint/pass/date/security waiver, no phase-35 or external acceptance advancement.

## Runtime Guard / Stage Readiness Validation Addendum

Task `Tpolicy31-provenance`, correlation `ut-mvvqwxsa-84f89805`, records the actual A11 runtime inspection/parent portable proof and A06 stage diagnosis. Exact implementation write scope and acceptance are in latest CONTEXT/plan-04: Node five existing paths, stage two existing spec paths, ready parent base `0c67f7d` or later actual handoff. No tests/guards/browser/build/lint/formatter/smoke were executed by this writer.

Main must observe actual major-24/minimum-24.22.1 and bundled-Undici>=7.30.1 guard success/refusal without build/deploy in check-only mode; guard before CI npm ci/build deployment/preflight child work; engines/lock root agreement, retained production/preview behavior and pinned Omega/read-only-cache policy. The old CI Node24.22.1 cache hit and parent's portable24.22.2/bundle7.30.1 are authentic input evidence, not guard implementation or deployed patch proof. Vercel function/build versions are separately unknown; dev/start/direct build:e2e and function startup are outside this five-path guard claim.

For stage specs, exercise original scenarios with native intent and retained later scroll/valid satisfying orbit samples. Preserve existing 5000 ms scroll helper, ENGINE_TIMEOUT, 20-second per-share camera/pixel and 120-second test limits; all four shares/five distinct valid angles and original screenshot differences; literal HUD/DOM safety/opacity/reticle/layout and reduced-motion checks. Ping's original units-ok assertion/1250 ms stays unchanged; no empty/zero fallback, extra sleep or production motion edit substitutes for readiness. If ping persists, actual event/frame/writer timing must precede a separate production repair.

These are required future observations, not a new Nyquist approval/date/fingerprint/phase pass. Parent login SSR surface proof does not satisfy actual auth/device/SMS checks; keep CAPTCHA off, phase54/56 human gates and external/phase35 holds. Google title guidance remains advisory rather than a new global hard-60 test.

