---
phase: aimee-34-in-room-presentation-cues-and-speech-guard
reviewed: 2026-10-13T06:00:00Z
depth: deep
files_reviewed: 22
files_reviewed_list:
  - components/draft/MingRoom.tsx
  - components/draft/OrbitPanels.tsx
  - convex/lib/room.ts
  - convex/meetings.test.ts
  - convex/room.ts
  - lib/camera-deck.test.ts
  - lib/camera-deck.ts
  - lib/room-events.test.ts
  - lib/room-events.ts
  - lib/room-session.test.ts
  - lib/room-session.ts
  - .env.example
  - MEETINGS-SETUP.md
  - lib/tavus-drift.test.ts
  - lib/tavus-drift.ts
  - scripts/convex-env.mjs
  - scripts/tavus-pal.mjs
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/checks.mjs
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/convex-react.ts
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/daily-js.ts
findings:
  critical: 0
  warning: 2
  info: 2
  total: 4
status: issues_found
---

# Phase 34: Code Review Report

**Reviewed:** 2026-10-13
**Depth:** deep
**Files Reviewed:** 22 (phase diffs `6a8a0d7^..6a8a0d7`, `da06166^..da06166`, `a0000ea^..a0000ea`, plus the uncommitted plan-04 harness diff under `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/`; the three `aimee-34-*-SUMMARY.md` planning files in the commits are excluded as non-source)
**Status:** issues_found (0 CRITICAL, 2 WARNING, 2 INFO)

**Scope:** FIX-02 stage cutover, FIX-03 `document_id` cues, FIX-04 speech guard, `TAVUS_CHAPTER_DOCUMENTS` provisioning, and the plan-04 QA harness — read in full with cross-module tracing (`parseChapterDocuments` → `joinRoom` → `BrowserRoom` → `deckCue` → `cueStage`/`shareEnded` → frame `src`; `applyRoomMessage` → `TranscriptLine` identity → `speechCache` → `SpeechText` × 3; `formatChapterDocuments` → script print → `--check` row → docs). Cross-referenced but out of count: `lib/call-scene.ts`, `app/api/meetings/genui/route.ts`, `convex/lib/draft.ts` (`BANNED`), `app/ming/presentations/[slug]/`.

## Summary

Reviewed against the six assignment dimensions. Verified clean (no findings) in five:

**FIX-02, stage.** `applyDeckCue` is gone with zero remnants — grepped `applyDeckCue|DeckDecision|slugFromArgs|slugFromUrl` across `lib components convex scripts app`: no hits (the only `canvas_show_page`/`canvas_stop` strings left are the intentional legacy-ignored test and harness cell proving those names are no-ops). The `screenVideo` track is the sole share signal; the two-slot `StageDeck` (`cue ?? pick`) keeps the cue apart from the visitor pick; `pickChapter` clears the cue, `cueStage` never touches the pick, `hideStage` clears both, `shareEnded` clears only the cue. `sharedSlideLabel` appends the title only when `cue?.mapped === true`. No stage Hide chapter renders while sharing — both the regular frame (`frameShown`, `:1225`) and the compact floating button (`compactFrameShown`, `:1226`) require `!sharing`, and the Chapters-panel Hide button that remains during a share is spec-compliant (UI-SPEC: "the Chapters sheet holds the only one"). Focus rescue on share start and the layout-effect cue clear on share end match the spec rows; the `[chapter, deck]` / `[deck]` memo deps are redundant-but-harmless (identity-preserving no-op returns mean no extra effect fires beyond real transitions, and every early-return guard was traced). The cue path never sets `manualRef`/`frameFocusPending` and never calls `setOpenTab`, so a cue clearing back to a pick correctly does not report.

**FIX-03, document_id cues.** `parseChapterDocuments` trims, splits on commas then the first `=`, allowlists slugs against a null-prototype set, validates ids against `/^[A-Za-z0-9_-]{1,64}$/`, first-occurrence-wins on both axes, builds on `Object.create(null)`, and never throws (junk inputs return `{}`; pinned by test). All three `joinRoom` ok paths (rejoin, adopted, new) spread `chapterDocuments` only when the map is non-empty, so the six pre-existing exact assertions stay exact (`beforeEach` deletes the env var). `deckCue` resolves only through an own-property map lookup re-validated by `chapterSlug`, ignores the tool name and all slug/URL/name arguments, falls through shown → notes plan → `undefined`, and clamps the page (`page`, then `page_number`) to the resolved chapter's own PDF. No untrusted value can reach a frame: both iframes build `src` solely from the allowlisted `chapter.slug` plus the clamped integer page (`MingRoom.tsx:1476,1486`), and the PDF route rejects traversal (tested). `CHAPTER_SLUGS` and the script's `CHAPTERS` are both `["how-we-build", ...PLAN_IDS]` — same source, can't drift.

**FIX-04, speech guard — cache staleness checked carefully, clean.** `applyRoomMessage` never mutates a `TranscriptLine` in place: streaming growth (`next[at] = { ...current, ... }`), utterance close, and appends all allocate fresh objects, and `cap()` preserves retained identities (verified `lib/room-events.ts:168-203`; zero `.text =` writes anywhere in `components`/`lib`). A growing line therefore always presents a new `WeakMap` identity, so the per-line cache cannot serve stale parts and a banned sentence appended mid-stream recomputes — the unit test "flips a growing streaming line to held exactly when the banned word arrives" proves the transition. Sentence splitting (`/[.!?]+(?=\s|$)/`, lookahead-only, per-call regex) is fail-safe in both directions: over-splits (abbreviations) test each fragment, under-splits are impossible for `BANNED` content since no alternative contains sentence punctuation, and the kept-join straddle hold covers the widening-guard invariant. `BANNED` carries only the `i` flag, so `.test` has no `lastIndex` state. Adjacent holds merge, visitor lines pass verbatim, all three render sites (Transcript, TranscriptPanel, caption) go through the single `SpeechText` choke point as text nodes plus `<em>` — no `dangerouslySetInnerHTML`/`innerHTML` anywhere. Other Ming-word surfaces: the generative overlay, board, and "What we heard" slide all render `sceneStrings` gated by `sceneIsSafe` (model refinements fall back to the deterministic scene and cache only if safe); the live question copy is static; caption labels/suffixes are static. The one unguarded flow is the outbound genui request body (IN-01).

**Provisioning.** Dry-run prints `TAVUS_CHAPTER_DOCUMENTS=<map>` plus the `Next:` convex-env line on the meet profile only, when pairs exist. `--check` compares as a map (`sameChapterMap`, order-insensitive) and is silent for the voice profile (expectation omitted, live `null` → row skipped). `scripts/convex-env.mjs` and `.env.example` (blank) agree with the scanned literal forms (`process.env.NAME` in `convex/room.ts`, `env("NAME")` in the script — both match the `env-example` scan). MEETINGS-SETUP rows match the code (create print → set → check → cutover, Sydney deployment target, not-set-yet status row).

**Tests.** Behavioural throughout: pure-function assertions, convex-test action round trips, stub-hook browser proofs with real Daily payload shapes (`conversation.tool_call` with JSON-string args, `conversation.utterance` per inference id). Exact-equality appears only on locked contract strings (slide labels, placeholder, iframe `src`), which the UI-SPEC requires. No source-text scans (the named `tavus-pal-script.test.ts` script-scan guards belong to another phase and were not touched by these commits).

The 4 findings below are 2 WARNING and 2 INFO — no ship-blocking defect was found.

## Warnings

### WR-01: `--check` builds its live chapter map on a plain `{}` while the room parser uses null-prototype

**File:** `scripts/tavus-pal.mjs:1334-1344`
**Issue:** `checkDrift` accumulates `chapterMap = {}` and writes `chapterMap[id] = name`. For the (Tavus-generated, so practically impossible) id `__proto__`, the assignment hits the prototype setter instead of creating an own property: the entry vanishes from `Object.entries`/`Object.keys`, so `showChapterMap` renders without it and `sameChapterMap` ignores it — `--check` could report `ok` against a live map it never actually compared. The room-side parser (`convex/lib/room.ts`) does this correctly on `Object.create(null)` with a `hasOwnProperty` read; the drift side claims parity ("the live map comes from the ready tagged chapter documents only") but is one prototype away from it. `constructor` as an id is harmless (own property, enumerated); only `__proto__` is special.
**Fix:** Build the live map the way the parser does:
```js
const chapterMap = Object.create(null);
```

### WR-02: Untracked harness artifacts (`dist/`, `results/`, `shell.html`) sit in the working tree and break lint

**File:** `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/dist/`, `results/`, `shell.html` (untracked, `git status`)
**Issue:** The phase CONTEXT and MEETINGS-SETUP both require these generated files deleted before lint ("they break lint"). They exist right now — presumably from the plan-04 proof runs that produced the cue/speech counts. Any `npm run lint` / preflight gate run from this tree will trip on them. This is hygiene, not a code defect, but it blocks the gates the orchestrator owns.
**Fix:** `rm -rf .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/dist .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/results .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/shell.html` before lint (do not commit them).

## Info

### IN-01: Raw Ming transcript (including banned words) leaves the page in the genui POST body; only the gated response renders

**File:** `components/draft/MingRoom.tsx:1088`, `app/api/meetings/genui/route.ts:145-160`
**Issue:** Every 900 ms the client POSTs the last 8 final lines as `{ who, text }` with Ming's words unguarded — banned sentences included. Nothing on the page renders this body (it is model context, not display), and everything that does render from the response is gated: `sceneIsSafe(refined) ? refined : scene` with cache-only-if-safe, and the deterministic fallback is itself `cleanBeat`/`BANNED`-gated at build. So the display invariant holds; the unguarded flow is transport to the model, by design (the model needs the real transcript to order the scene). Outside FIX-04's transcript-and-captions scope, reported per the assignment.
**Fix (optional):** None required. If a future policy wants the model blind to banned words too, strip `ming` lines failing a `BANNED` pre-check from `finals` before fetch — but that changes scene quality, so treat as a product decision, not a fix.

### IN-02: Working tree holds out-of-scope uncommitted work that was not reviewed

**Files:** `MEETINGS-SETUP.md`, `lib/tavus-pal-script.test.ts`, `package.json`, `lib/preflight.ts`, `scripts/preflight.mjs` (uncommitted/modified or untracked; preflight gate, next phase)
**Issue:** Beyond the plan-04 harness diff, the tree contains an in-progress preflight gate (including a `tavus-pal-script.test.ts` edit that tightens the prompt budget from `<= 5000` to `< 5000` via new `./preflight` helpers). None of it interacts with phase-34 code paths (no prompt, cue, stage, or guard overlap), and it was excluded from this review's file scope — flagging only so no consumer mistakes the tree state for the reviewed commits.
**Fix:** No action for phase 34. Review the preflight work under its own phase.

---

_Reviewed: 2026-10-13_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: deep_
_Scope: phase-34 diffs `6a8a0d7`, `da06166`, `a0000ea` (each `<c>^..<c>`, inter-phase commits excluded) plus the uncommitted plan-04 harness diff_
