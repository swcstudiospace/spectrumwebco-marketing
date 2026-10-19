---
phase: "34"
slug: "in-room-presentation-cues-and-speech-guard"
# status lifecycle: draft (seeded by plan-phase) -> validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-13"
---

# Phase 34 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Source: `aimee-34-RESEARCH.md` `## Validation Architecture` and `aimee-34-CONTEXT.md` D-18. Task IDs are `34-<plan>-<task>` from `aimee-34-0{1..4}-PLAN.md`; threat refs come from `aimee-34-SECURITY.md`.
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
  - `npm run build`;
  - `node scripts/tavus-pal.mjs --dry-run` and `node scripts/tavus-pal.mjs --dry-run --outbound` (prompt estimates unchanged, both under 5,000);
  - the two static greps below;
  - the harness `QA_CUES=1`, `QA_SPEECH=1`, `QA_KEYBOARD=1`, `QA_RESIZE=1` and the full sweep.
  
  Delete harness `dist/`, `results/` and `shell.html` before lint.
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

Rows: 19. Green: 19. Pending: 0. Gaps: none. Two rows cover the UI-review fixes in af264b9 and 06c54a9: the echo drop and the share-end focus rescue.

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

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies (every task in plans 01 to 04 carries an `<automated>` verify)
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags (`vitest run`, `node run.mjs`)
- [x] Feedback latency measured: 2.27 s phase suites, 9.55 s full suite
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated 2026-10-13
