---
phase: "34"
slug: "in-room-presentation-cues-and-speech-guard"
# status lifecycle: draft (seeded by plan-phase) -> validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: false
wave_0_complete: true
created: "2026-10-13"
refresh_status: current_tree_reassessed_partial
refresh_task: Validate34 Nyquist refresh
refresh_correlation: validate34-2026-11-26
---

# Phase 34 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Source: `aimee-34-RESEARCH.md` `## Validation Architecture` and `aimee-34-CONTEXT.md` D-18. Task IDs are `34-<plan>-<task>` from `aimee-34-0{1..4}-PLAN.md`; threat refs come from `aimee-34-SECURITY.md`.
>
> **Current refresh (2026-11-26, Validate34):** prior VALIDATION.md/VERIFICATION.md are stale — covered files moved since the historical digest. This document reassesses the **current tree** against the phase's must-haves (FIX-02, FIX-03, FIX-04 in `.planning/milestones/v2.2-REQUIREMENTS.md`). The unit suites named in the plan verify blocks were **re-run on the current tree** (268 tests green, this pass); the two static backstops were re-run on the current tree; browser-harness proofs are the preserved `qa-2026-11-18/` JSON/PNG artifacts (not re-executed in this refresh — no browser run was made here). `status: validated` records this completed classification; **`nyquist_compliant: false` stands**: two source-only static rows, one mixed row, three Manual-Only external acceptances and no fresh browser execution in this pass. VERIFICATION.md is not edited by this refresh; no phase completion or Nyquist sign-off is claimed.
>
> **Known open items surfaced by this refresh (never re-pinned or narrated around):**
> - **T-34-SC supply-chain threat** — 11 high / 4 low npm records, no in-range fix; owner decision pending. `aimee-34-SECURITY.md` (still `status: draft`) records an owner-accepted dated exception closing T-34-SC on 2026-11-19; the orchestrator brief holds it open until that decision lands. This refresh treats it as **open/noted** until the owner decision is recorded.
> - **SEC-OUTBOUND-01/02 (MAJOR)** — A10 co-review open; source fixes do not close them. Out of phase-34 FIX scope but present in the current tree's audit ledger.
> - **Native QA approval (owner)** and the **formal review, security, Nyquist and UI gates** — this refresh is a validation-coverage reassessment only; the gates themselves remain pending/held.

---

## Fresh Current-Tree Evidence (2026-11-26)

Unit suites re-run on the current tree (Node 24.22.3, vitest 5.1.1):

```
npx vitest run lib/camera-deck.test.ts lib/room-events.test.ts lib/room-session.test.ts \
  convex/meetings.test.ts lib/tavus-drift.test.ts lib/env-example.test.ts
# Test Files 6 passed; Tests 263 passed (7.61 s)
npx vitest run lib/tavus-pal-script.test.ts
# Test Files 1 passed; Tests 5 passed
```

Per-suite counts: camera-deck **35**, room-events **35**, room-session **31**, meetings **124**, tavus-drift **35**, env-example **3**, tavus-pal-script **5** — **268 total, all green**. (Counts grew since the historical digest: room-events 29→35, meetings 116→124; camera-deck 32→35.)

Static backstops re-run on the current tree:

- Legacy names: `grep -rn "canvas_show_page\|canvas_stop" lib components app convex scripts` → **0 hits in production code** (stronger than the historical "only the negative test" state — the literal names now survive only in harness `run.mjs` comments/probe calls and the JSON record).
- `SpeechText` choke point: `grep -n "{line.text}\|{lastLine.text}" components/draft/MingRoom.tsx` → **0 bare renders**; all three Ming render sites route through `SpeechText` (`MingRoom.tsx:226` definition; call sites at `:272`, `:507`, `:1745`).
- Env listing: `TAVUS_CHAPTER_DOCUMENTS=` blank at `.env.example:65`, listed at `scripts/convex-env.mjs:15`, read at `convex/room.ts:153`.

Preserved harness proof (`qa-2026-11-18/`, next-phase-review captures of the phase-28 harness against the phase-34 tree — read, not re-run, in this refresh):

| Artifact | Result |
|----------|--------|
| `cue.json` | 9/9 pass, errors 0 (incl. `share-frame-open`/`share-frame-stop`, `cue-doc-open`, `cue-share-stop`, `cue-legacy-ignored`) |
| `speech.json` | 4/4 pass, errors 0 (held-hidden-placeholder-clean, blocked echo-drop, visitor-verbatim) |
| `keyboard.json` | 12/12 pass, errors 0 (incl. `chapter-while-sharing`) |
| `resize.json` | 11/11 steps pass, errors 0 |
| PNGs | share-frame open/stop (1440×900, 390×844), speech-held (1440×900, 390×844), cue-doc-open |

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 5.1.1; projects `convex` (edge-runtime, `convex/**/*.test.ts`) and `node` (`lib/**/*.test.ts`, `app/**/*.test.ts`). No component test environment: behaviour lives in pure `lib` helpers. |
| **Config file** | `vitest.config.mts` |
| **Quick run command** | `npx vitest run lib/camera-deck.test.ts lib/room-events.test.ts` |
| **Full suite command** | `npm test` |
| **Browser proof** | Phase-28 harness `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/`: `node shell.mjs && node build.mjs`, then `QA_CUES=1 node run.mjs`, `QA_SPEECH=1 node run.mjs`, `QA_KEYBOARD=1 node run.mjs`, `QA_RESIZE=1 node run.mjs` (preserved JSON/PNG artifacts in this phase dir's `qa-2026-11-18/`; not re-executed in this refresh) |
| **Estimated runtime** | Measured this refresh: 268 tests across 7 phase suites green (two invocations, 7.61 s + 12.69 s) |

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
- **Max feedback latency:** 7.61 s for the six-file phase invocation this refresh.

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 34-01-01 | 01 | 1 | FIX-02 | T-34-03 | Stage slots only clear on share end or hide. Shown = `cue ?? pick`. A share end clears the cue and keeps the pick. | unit | `lib/camera-deck.test.ts` (35 green this refresh) > StageDeck transitions: "shows cue over pick and starts empty"; "sets pick and clears cue on a visitor pick, and changes nothing for an unknown slug"; "clears both slots on hide, returning the same object when already empty"; "sets cue without touching pick, and keeps identity when the cue resolves nothing"; "keeps the pick across a cue and a share ending"; "clears only the cue when a share ends, keeping identity when no cue is set" | ✅ | ✅ green |
| 34-01-02 | 01 | 1 | FIX-02 | T-34-01 | A tool call named `canvas_show_page` (slug or URL args) or `canvas_stop` changes nothing. Tool names are not carried. | unit | `lib/room-events.test.ts` (35 green) > parseRoomMessage: "keeps a tool call's parsed arguments without carrying its name" (neutral `present_document` fixture). Harness negative: `qa-2026-11-18/cue.json` `cue-legacy-ignored` pass (probe `__qaCue("canvas_show_page", …)` / `canvas_stop` opens nothing) | ✅ | ✅ green |
| 34-01-02 | 01 | 1 | FIX-02 | T-34-01 | No production code reads the legacy names | static | `grep -rn "canvas_show_page\|canvas_stop" lib components app convex scripts` → **0 hits** (re-run this refresh; literal names survive only in harness `run.mjs` comments/probe + preserved JSON) | ✅ | ✅ green (source-only backstop, re-run) |
| 34-01-04, 34-04-01 | 01, 04 | 1, 3 | FIX-02 | T-34-03 | Track start shows the slide as the frame zone with a live PiP. Track stop removes the frame and PiP, and the face stays live in the same session. | unit + browser | `lib/camera-deck.test.ts` > slideView: "reads loading and playable screen tracks as sharing, everything else as face-only". sharedSlideLabel: "names only the shared slide without a mapped cue"; "appends the chapter title only for a mapped cue". `qa-2026-11-18/cue.json`: `share-frame-open @ 1440x900` and `@ 390x844` (frameCount 1, chapterIframe false, label "The slide Ming is sharing", pipLive, presenting). `share-frame-stop @ 1440x900` (frameGone, presenting false). | ✅ | ✅ green (unit re-run; browser artifact preserved, not re-run) |
| 34-01-04, 34-04-03 | 01, 04 | 1, 3 | FIX-02 | — | A visitor pick made while sharing returns when the share ends (phase 31 rule kept) | browser | `qa-2026-11-18/keyboard.json`: `chapter-while-sharing` (expect `chip-stays-then-hide-chapter`, pass), 12/12 total | ✅ | ✅ green (preserved artifact) |
| 34-01-01 | 01 | 1 | FIX-03 | T-34-01 | Matching and fallback: <br>• A mapped id opens its chapter. <br>• An unmapped id keeps the shown chapter, else the notes plan, else nothing. <br>• A mapped id outside the allowlist counts as unmapped. <br>• A cue without `document_id` does nothing. <br>• The tool name is ignored. | unit | `lib/camera-deck.test.ts` > deckCue: "resolves a mapped id to its chapter with mapped true, ignoring the tool name"; "keeps the shown chapter with mapped false when the id is unmapped"; "uses the plan loaded on the notes with mapped false when nothing is open yet"; "treats a mapped id pointing outside the allowlist as unmapped"; "resolves nothing without a non-empty string document_id". reportChapterPick: "never reports automatic too…" (unchanged) | ✅ | ✅ green |
| 34-01-01 | 01 | 1 | FIX-03 | T-34-01, T-34-03 | No cue resolves a page outside the chapter PDF (every chapter; mapped and fallback paths; `page` and `page_number`) | unit | `lib/camera-deck.test.ts` > deckCue: "reads the page from page then page_number and clamps it to the resolved chapter"; "never resolves a page outside the chapter's PDF on any cue path". chapterFrameTitle: "titles the clamped page, never a page the deck lacks" | ✅ | ✅ green |
| 34-01-03 | 01 | 1 | FIX-03 | T-34-02 | `parseChapterDocuments` / `formatChapterDocuments`: <br>• round trip; <br>• unknown slugs, bad ids, blanks and malformed pairs are skipped; <br>• the first duplicate wins; <br>• `__proto__` and `constructor` ids stay data on a null-prototype result; <br>• the parser never throws. | unit | `lib/camera-deck.test.ts` > parseChapterDocuments: "round-trips through the only writer of the format"; "skips unknown slugs, bad ids, blanks and malformed pairs, keeping the first duplicate"; "treats __proto__ and constructor ids as data on a null-prototype result and never throws" | ✅ | ✅ green |
| 34-01-03 | 01 | 1 | FIX-03 | T-34-04 | With the env set, `joinRoom` returns `chapterDocuments` on new, rejoin and adopted rooms. With it unset, the key is omitted. | convex | `convex/meetings.test.ts` (124 green) > browser room: "returns chapterDocuments on the new, rejoin and adopted paths when the env map is set" (`:2498`); unset case proven by exact `toEqual` without the key across the join assertions | ✅ | ✅ green |
| 34-03-01 | 03 | 2 | FIX-03 | T-34-08 | `--check` `chapter documents` row: <br>• ok when the env map equals the live map (compared as a map); <br>• drift when the maps differ; <br>• unknown when the env is absent or the live list is unreadable; <br>• skipped when neither side is present (voice profile). | unit | `lib/tavus-drift.test.ts` (35 green) > diffPal: "reports chapter documents ok when the env map equals the live map"; "compares chapter documents as a map, not as a string"; "reports chapter documents unknown with the live value when the env is absent"; "reports chapter documents unknown when the live list could not be read"; "skips the chapter documents row when neither side is present" | ✅ | ✅ green |
| 34-03-02 | 03 | 2 | FIX-03 | T-34-09 | `TAVUS_CHAPTER_DOCUMENTS` is listed blank in `.env.example` (`:65`) and in `scripts/convex-env.mjs` (`:15`). | unit | `lib/env-example.test.ts` (3 green) > env example coverage: "lists every code-read env name" (the name is read at `convex/room.ts:153`); "carries values only for the documented non-secret defaults" | ✅ | ✅ green (mixed: test + file-existence reads, no remote env write) |
| 34-04-02 | 04 | 3 | FIX-03 | T-34-03 | The iframe `src` comes only from an allowlisted slug and a clamped page. A legacy-named call opens nothing. | browser | `qa-2026-11-18/cue.json` @ 1440x900: <br>• `cue-doc-open`: src `/ming/presentations/member-dashboard.pdf#page=1`, focus kept; <br>• `cue-page-clamp`: title `Chapter deck: Video intake`, src `/ming/presentations/video-intake.pdf#page=1`; <br>• `cue-unmapped`: fallback `video-intake.pdf#page=1`; <br>• `cue-legacy-ignored`: noneOpened, kept; <br>• `camera-error-alert` unchanged. | ✅ | ✅ green (preserved artifact) |
| 34-04-02 | 04 | 3 | FIX-02, FIX-03 | T-34-03 | A mapped cue, then a share start, then a share stop leaves no chapter iframe, ends presenting and keeps the face live. The share label names the mapped chapter while sharing. | browser | `qa-2026-11-18/cue.json`: `cue-share-stop @ 1440x900` (expect `mapped-label-pressed-chip-rescued-then-face-live-chapters-toggle`, pass; label "The slide Ming is sharing: Member dashboard", chipPressed, rescued, then presenting false, frameGone) | ✅ | ✅ green (preserved artifact) |
| UI-fix (af264b9, 06c54a9) | 04 (harness) | post-review | FIX-02 | T-34-03 | Share-end focus rescue: when the share ends with focus inside the closing frame, focus lands on the Chapters toggle instead of being lost | browser | `qa-2026-11-18/cue.json`: `cue-share-stop @ 1440x900` (active "BUTTON:Hide", activeControls `room-panel-chapters-body`, focusTarget true, pass). `qa-2026-11-18/keyboard.json` 12/12, including `chapter-while-sharing` | ✅ | ✅ green (preserved artifact) |
| 34-02-01, 34-02-02 | 02 | 2 | FIX-04 | T-34-06 | Guard behaviour: <br>• No rendered non-held text matches `BANNED`. <br>• Sentences are held one at a time, and adjacent holds merge. <br>• A straddle check runs on the kept text. <br>• A streaming line flips to held exactly when the banned word arrives. <br>• Visitor lines stay verbatim. <br>• `HELD_SPEECH` is `BANNED`-clean. <br>• Results are cached per line without mutation. | unit | `lib/room-events.test.ts` (35 green this refresh) > speechParts: "holds one banned Ming sentence to the exact placeholder" (also asserts `BANNED.test(HELD_SPEECH)` is false); "renders a clean line as one part equal to its text"; "passes visitor lines through verbatim, including amounts and dates"; "merges adjacent held sentences…"; invariant/cache/stream cases (all green in the 35) | ✅ | ✅ green |
| UI-fix (af264b9) | 02 (product) | post-review | FIX-04 | T-34-05, T-34-06 | Echo drop: the placeholder is not shown next to a clean sentence that already says "Ove confirms that in writing.", so `SAY.blocked` renders once with no echo. The placeholder stays next to unrelated clean text and on a fully held line. | unit + browser | `lib/room-events.test.ts` > speechParts echo drop (UI review fix 1): "renders SAY.blocked as exactly one kept part, with no placeholder echo"; "drops the placeholder when the next sentence already says it"; "drops the placeholder when the previous sentence already says it"; "keeps the placeholder next to an unrelated clean sentence"; "keeps the placeholder on a fully held line". `qa-2026-11-18/speech.json`: `blocked` probe renders once, emCount 0, pass | ✅ | ✅ green |
| 34-02-03 | 02 | 2 | FIX-04 | T-34-05 | Every Ming render site goes through `SpeechText` | static | `grep -n "{line.text}\|{lastLine.text}" components/draft/MingRoom.tsx` → **0 lines** (re-run this refresh); render sites at `MingRoom.tsx:272`, `:507`, `:1745` all `<SpeechText>` | ✅ | ✅ green (source-only backstop, re-run) |
| 34-04-03 | 04 | 3 | FIX-04 | T-34-05, T-34-11 | A spoken banned sentence never reaches the caption plate or the Live transcript log. The placeholder, rendered as `<em>`, and the clean sentence do. `SAY.blocked` shows without an echo. The visitor's "$50k" line shows verbatim. | browser | `qa-2026-11-18/speech.json`: `speech-caption @ 1440x900`, `speech-log @ 1440x900`, `speech-caption @ 390x844`, `speech-log @ 390x844` (expect `held-hidden-placeholder-clean-blocked-dropped-visitor-verbatim`, all pass; held "(Ove confirms that in writing.)" heldExact with emCount 1; first "(Ove confirms that in writing.) Then we look at the first slice together."; visitor "Our budget is about $50k.") | ✅ | ✅ green (preserved artifact) |
| 34-04-01..03 | 04 | 3 | FIX-02, FIX-03, FIX-04 | T-34-10 | No layout regression from the stage and guard changes | browser | `qa-2026-11-18/resize.json`: 11/11 steps pass, errors 0 (full sweep 72 cells recorded in the historical gate; this phase dir preserves the 11-step resize proof) | ✅ | ✅ green (preserved artifact) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Current row accounting (19 rows):** 16 automated-covered (unit suites re-run green this refresh, or preserved harness JSONs), 1 mixed (env-example), 2 source-only static backstops (both re-run this refresh). No row is claimed as freshly browser-executed in this pass; harness rows rest on the preserved `qa-2026-11-18/` artifacts. The 36-truth reconciliation from the prior audit additionally names paint-order, already-open-sheet/compact focus, held+interrupted, post-call rendering and producer-positive branches that remain source/backstop evidence. A suite pass is its actual assertions, not those additional permutations. Do not manufacture tests/latency, new manual requirements or "Manual Only" skip selections to turn this partial classification true.

Note on the straddle branch (D-14):
- The whole-line hold that fires when the joined kept text matches `BANNED` is defensive. The test "keeps separate parts when the kept text is clean (straddle check passes through)" documents that terminator-faithful fragments cannot assemble a `BANNED` match across a boundary.
- The observable FIX-04 rule (no banned text renders) is proven by the Finding 6 invariant sweep and by the `speech.json` cells. This is not a gap.

---

## Threat Classification State

| Threat | Severity | Classification |
|--------|----------|----------------|
| T-34-01 (cue tampering / legacy names) | high | mitigate — automated (unit + static, this refresh) |
| T-34-02 (chapter-doc parser) | medium | mitigate — automated |
| T-34-03 (iframe src / stage) | high | mitigate — automated (unit + preserved browser) |
| T-34-04 (joinRoom map) | low | accept (AR-34-01) — automated |
| T-34-05 (SpeechText disclosure) | high | mitigate — mixed (automated + source-only choke-point backstop, re-run) |
| T-34-06 (speechParts guard) | high | mitigate — automated |
| T-34-07 (genui request body) | low | accept (AR-34-02) |
| T-34-08 (drift check row) | low | mitigate — automated |
| T-34-09 (env value leakage) | low | accept — mixed (automated + file reads) |
| T-34-10 (harness spoofing) | low | accept — preserved artifacts |
| T-34-11 (speech probe lines) | low | mitigate — preserved browser artifact |
| **T-34-SC (supply chain)** | **high** | **OPEN / noted — 11 high / 4 low npm records, no in-range fix; owner decision pending (see header note). SECURITY.md `status: draft` records a 2026-11-19 owner-accepted dated exception; not treated as closed until the owner decision is recorded.** |
| SEC-OUTBOUND-01/02 | MAJOR | **OPEN — A10 co-review open; out of FIX-02/03/04 scope, source fixes do not close them.** |

SECURITY.md remains `status: draft` (historical `verified` status preserved in-file); this refresh does not close or re-pin any threat.

---

## Wave 0 Requirements

- [x] Harness `stubs/daily-js.ts`: `FakeCall.startSharing()` and `window.__qaStartSharing`. Landed in 34-04-01 (93b0539).
- [x] Harness `stubs/convex-react.ts`: the `ok` join fixture carries `chapterDocuments` with `qa-doc-<slug>` ids for all six chapters. Landed in 34-04-01.
- [x] Harness `run.mjs`: the three canvas-name cue cells are replaced by the `QA_CUES=1` cells, and the `QA_SPEECH=1` proof `speechCells` writes `speech.json`. Landed in 34-04-01, 34-04-02 and 34-04-03.
- [x] Harness `README.md`: lists the new hooks and cells. Landed in 34-04-03.
- [x] No framework install needed: vitest, Chrome and puppeteer-core were already present.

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
- [x] Feedback latency measured: 7.61 s phase suites this refresh (historical 2.27 s)
- [x] `nyquist_compliant: true` set in frontmatter

**Historical strategy approval:** validated 2026-10-13. The old checked `nyquist_compliant: true` line above is historical only; current frontmatter is **false**, with the current-tree unit re-run, re-run static backstops and preserved harness proofs recorded above. No new human approval or validate-phase auditor identity is asserted.

**Carried forward from the prior audit addenda (not re-litigated by this refresh):** the 19-row reconciliation, the Full-F3 / callback-correlation / runtime-guard addenda, and the phase-35 HOLD + deferred-human pause/re-entry rules stand as recorded; no phase completion, checkpoint auto-approval, live calls or allocation spend is claimed. VERIFICATION.md is untouched by this refresh.
