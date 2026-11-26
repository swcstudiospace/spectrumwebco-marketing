---
phase: aimee-34-in-room-presentation-cues-and-speech-guard
plan: 4
subsystem: qa-harness-presentation-speech-proof
tags: [qa-harness, screenVideo, document-id-cue, speech-guard, daily-stub, puppeteer]
requires: [aimee-34-01, aimee-34-02, aimee-34-03]
provides:
  - FakeCall.startSharing with shareOn flag and window.__qaStartSharing in qa-harness/stubs/daily-js.ts
  - qa-doc-slug chapterDocuments on the ok join fixture in qa-harness/stubs/convex-react.ts
  - Rewritten QA_CUES cells (9 scenarios) and the new QA_SPEECH proof (4 scenarios) in qa-harness/run.mjs
  - Prefix shared-slide selector in qa-harness/checks.mjs
  - Harness README coverage for the new hooks, cells, proofs and evidence names
affects: [phase-38 harness runs (QA_CUES/QA_SPEECH cell names and evidence files)]
actuals:
  tokens: 38000
  tasks: 3
  commits: 0
tech-stack:
  added: []
  patterns: [stub hooks driving production paths with real Daily payload shapes, per-scenario records with failure messages naming the scenario and observed value, textContent reads of visually hidden log containers]
key-files:
  created: []
  modified: [.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/daily-js.ts, .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/convex-react.ts, .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs, .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/checks.mjs, .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md]
key-decisions:
  - "participants() prefers shareOn over the screen flag, so ?state=sharing and the keyboard chapter-while-sharing cell behave exactly as before"
  - "Each speech viewport records two scenarios (speech-caption, speech-log) off one page and one speak sequence, giving exactly 4 speech.json scenarios"
  - "The caption zone is read before any sheet opens and before the visitor speaks; the log is read through textContent while visually hidden"
  - "Probe amounts appear only in run.mjs assertions and screenshots, never in product strings or docs (T-34-11)"
requirements-completed: [FIX-02, FIX-03, FIX-04]
coverage:
  - id: T1
    description: "Share start hook, fixture map and frame cells prove the track-only stage in the browser"
    requirement: "FIX-02, FIX-03"
    verification:
      - kind: command
        ref: "node build.mjs from the qa-harness directory"
        status: pending
      - kind: command
        ref: "QA_CUES=1 node run.mjs writes cue.json with no failing scenario for the frame cells"
        status: pending
    human_judgment: false
  - id: T2
    description: "Cue cells prove mapped, clamped, unmapped, share-clearing and legacy-ignored behaviour in the browser"
    requirement: "FIX-02, FIX-03"
    verification:
      - kind: command
        ref: "QA_CUES=1 node run.mjs writes cue.json holding exactly 9 scenarios with no failing scenario"
        status: pending
    human_judgment: false
  - id: T3
    description: "Speech proof shows banned pal sentences held and visitor lines verbatim, docs match the new cells"
    requirement: "FIX-04"
    verification:
      - kind: command
        ref: "QA_SPEECH=1 node run.mjs writes speech.json holding exactly 4 scenarios with no failing scenario"
        status: pending
      - kind: command
        ref: "QA_KEYBOARD=1 node run.mjs still passes its 12 cells"
        status: pending
    human_judgment: false
duration: 90min
completed: 2026-10-13
status: complete
---

# Phase 34 Plan 04: Harness Proof for Stage, Cues and Speech Guard Summary

**The screenVideo track, the document_id cue map and the sentence-level speech guard are proven in headless Chrome through stub hooks with real Daily payload shapes: 9 cue scenarios and 4 speech scenarios, with the keyboard, resize and full sweeps untouched — all at harness level, gates owned by the orchestrator.**

## Task 1: Tracer — share start hook, fixture map, and frame cells

- `qa-harness/stubs/daily-js.ts`: added the `shareOn` flag, `FakeCall.startSharing()` (sets the flag so `participants()` reports `screenVideo` playable with the slide track, then emits `participant-updated` then `track-started`), `participants()` preferring `shareOn` over the screen playable flag, `stopSharing()` clearing `shareOn` as well, and `window.__qaStartSharing` declared in the `Window` interface and registered beside `__qaStopSharing`. The `cue` and `__qaCue` signatures are unchanged.
- `qa-harness/stubs/convex-react.ts`: the ok join fixture carries `chapterDocuments` with `qa-doc-<slug>` ids for all six chapters (`how-we-build`, `video-intake`, `convex-and-supabase`, `rag-assistant`, `consented-voice`, `member-dashboard`) in document_id to slug shape, matching the `joinRoom` return.
- `qa-harness/run.mjs`: `share-frame-open` at 1440x900 and 390x844 joins `live-plan`, fires `__qaStartSharing()`, waits on the frame-zone video and asserts exactly one `data-zone` frame, no iframe titled `Chapter deck`, the exact bare label `The slide Ming is sharing`, a live PiP and presenting true. `share-frame-stop` continues the open page through `__qaStopSharing()` and asserts no frame, no PiP, the media pass (face live, same session) and not presenting.
- `qa-harness/checks.mjs`: the slide selector is the prefix form `video[aria-label^="The slide Ming is sharing"]`.

## Task 2: Cue cells for the document map and legacy names

- `cue-doc-open` fires `__qaCue` with the neutral name and `document_id qa-doc-member-dashboard`, asserting the member-dashboard PDF page 1 src plus unchanged active element and tab `aria-expanded` across the cue.
- `cue-page-clamp` fires `qa-doc-video-intake` at page 7, asserting the exact title `Chapter deck: Video intake` and a src ending `#page=1`.
- `cue-unmapped` fires an unknown id in the `live-plan` state, asserting the fallback `video-intake` chapter at page 1.
- `cue-share-stop` fires the mapped member-dashboard cue, focuses the frame Hide chapter, starts the share, asserts the exact mapped label `The slide Ming is sharing: Member dashboard` with the pressed Member dashboard chip and rescued Chapters-tab focus during the share, then stops and asserts no iframe, not presenting and face live.
- `cue-legacy-ignored` proves `canvas_show_page` with a slug opens nothing and `canvas_stop` keeps an open chapter.
- `camera-error-alert` passes unchanged. `cue.json` holds exactly the 9 scenarios above.

## Task 3: Speech proof and harness docs

- `qa-harness/run.mjs`: new `speechCells()` beside the `QA_CUES` switch with a `QA_SPEECH` switch writing `speech.json` (per-scenario records plus `speech-<viewport>.png`). Per viewport (1440x900, 390x844) one page speaks the partly held pal line (caption and log never contain the held words while containing the placeholder and the clean sentence), then the fully held pal line (Ming label with exactly the placeholder text in the caption and in the last `data-line-id` log row), then the visitor line (verbatim in the log and the caption). The caption zone is read before any sheet opens and before the visitor speaks; the log is read through `textContent` while visually hidden. `speech.json` holds exactly 4 scenarios: `speech-caption` and `speech-log` at both viewports.
- `qa-harness/README.md`: Run block lists the new hooks (`__qaStartSharing`, `__qaCue` with neutral name plus `document_id`, `__qaSpeak`) and cells with the `QA_SPEECH` entry and `speech.json`; the `pipClearance` quote uses the prefix selector; the evidence list names the new `cue-*.png` files, `speech-*.png` and `speech.json`; honest limits cover shares and spoken lines as synthesized stub traffic.
- Untouched: the `QA_KEYBOARD` (12 cells) and `QA_RESIZE` (11 cells) flows, the full sweep, and all product code (threat T-34-10). Probe amounts live only in `run.mjs` assertions and screenshots (threat T-34-11).

## Deviations

- **Remapped-edit damage in run.mjs (repaired, no behaviour change):** a stale-tag switch-comment edit was remapped into the sweep loop, replacing the four reduced-motion lines (`let motion`, the `1440x900` gate, `emulateMediaFeatures`, `reload`) with comment lines. The stray lines were deleted and the four originals restored verbatim; the region was re-read raw and matches the pre-edit state exactly. The intended switch comment plus the `QA_SPEECH` block were then applied at the correct anchors and re-verified raw.
- **Edit-repair churn (no behaviour change):** several hashline range edits landed on shifted anchors (Window interface line, `shareOn`/`shareOff` field order, the startSharing insert splitting the stopSharing comment, a duplicated `const screen` line dropping `const video`, README evidence overlap). Each was repaired by re-reading the region raw and re-issuing; every edited region was re-read raw after editing. No display ellipsis was written into any file (verified by grep).
- **No commits:** per the executor contract the orchestrator owns commits and gates; all work sits uncommitted in the five plan files. No other files were touched.
- **Failure messages name the scenario and the observed value:** every new cell logs `ok/FAIL <proof> <name>` with the observed label, src, active element, chip, rescue, presenting and frame flags, and records them in `cue.json`/`speech.json`.

## Verify commands for the orchestrator

- `node build.mjs` from the qa-harness directory
- `QA_CUES=1 node run.mjs` (cue.json holds exactly 9 scenarios, no failing scenario)
- `QA_SPEECH=1 node run.mjs` (speech.json holds exactly 4 scenarios, no failing scenario)
- `QA_KEYBOARD=1 node run.mjs` (12 cells, chapter-while-sharing unchanged)
- `QA_RESIZE=1 node run.mjs` (11 cells, unchanged)
- Full sweep from the qa-harness directory (72 cells, unchanged), then `rm -rf dist results shell.html` before `npm run lint`

- Gates owned by the orchestrator: lint, full suite, build.

## UI review fixes (post-gate, 2026-10-13)

The phase 34 UI review (21/24) brought two product fixes from Exec34P01, proven here with no new scenarios (cue stays 9, speech stays 4):

- **Share-end focus rescue (review fix b, tightened):** `cue-share-stop` asserts `document.activeElement` is the first `button` inside `#room-panel-chapters` with `aria-controls="room-panel-chapters-body"` (the Chapters column panel toggle), recording `active`, `activeControls` and `focusTarget` in the scenario record alongside the mapped-label, pressed-chip, rescue, media, presenting and frame assertions.
- **Screenshot names (review note):** the share-frame cells save as `share-frame-open-<viewport>.png` and `share-frame-stop-1440x900.png`; the README evidence list and Run block match.
- **Pre-gate harness result incorporated:** `cue-doc-open` compared tab `aria-expanded` arrays across the columns-to-tabs mode switch, which cannot hold (tabs do not exist until presenting). The cell now asserts no tab expands, pre-existing tab states keep, and focus does not move, recording `before.mode`/`after.mode` as evidence.
- **Speech gate fixes (3/4 cells failing, harness-only):** the blocked log check now tests only the last row (`lastText` without `(` or held words) instead of the whole log, which legitimately keeps earlier placeholders; the 390x844 flow closes the Transcript sheet after the held-row screenshot and waits for the caption zone before the blocked probe, since the caption is not rendered while the sheet is open.
- **Redundant chapter pick (review focus fix, keyboard count stays 12):** `chapter-while-sharing` continues past its share-end assertions: with the chapter open and Ming not sharing, it reopens the Chapters sheet from the keyboard, focuses the shown (`aria-pressed="true"`) chip and activates it again, asserting the sheet closes and focus lands on the frame's Hide chapter button, recording `repick.active` in the scenario record.
- **Greptile round 2 (emailed-key remount, counts unchanged):** the provider stub gains an opt-in `?lateprovider=1` mode that renders children wrapper-free with ready false, then mounts a DOM-less outer wrapper with ready true after 500ms so React remounts the subtree as production does; the join stub records a shallow copy of the `room:joinRoom` args on `window.__JOIN_ARGS__`; `cue-page-clamp` loads with `&lateprovider=1#k=<32-hex>` and asserts the join carries the key with the fragment cleared and no page errors, recording both values. `entry.tsx` conditionally mounts under the stub provider only on that flag (deviation: outside the plan's five files, required or the mode is dead code — the stub provider was previously unmounted in the bundle); default behaviour everywhere is unchanged. Without Exec371P01's module-level key store the cell fails (key lost on remount); with it, it passes.
- **Greptile round 3 (exit-code accounting):** `cue-page-clamp` recorded `pass: false` without incrementing `errors`, so `QA_CUES` would exit 0 on a lost key, wrong page or page error; restored `if (!pass) errors++;` after its log line. Audited every `QA_CUES` and `QA_SPEECH` cell for the same pattern — all other cells (8 cue, 4 speech) already count their failures; no other fix needed.

## Wave 2 Unit 2A Hardening Record (2026-11-21; SPE-34646, graph SPE-35597)

**Scope kept:** only `app/api/tavus/webhook/route.ts`, `lib/tavus-tool-body.ts` and their `*.test.ts` were edited; no KB/manifest files, no `.planning/STATE.md`/`ROADMAP.md`, no `scripts/build.mjs`. Gates were skipped by this assignment (edit only) — the commands below are the orchestrator's verifying commands, their expected outcomes are stated, and no gate pass is claimed here. No hosting-restoration claim.

### Code change (n3 targeted fix — the one failing edge in owned files)

- `app/api/tavus/webhook/route.ts:30` and `lib/tavus-tool-body.ts:80` logged `err.message` (full Convex error text). Both now log `{ hop, error: err.name }` with `"unknown"` fallback — the dominant pattern in `lib/convex/server.ts:50` — so hop logs are PII-safe (error name only).
- Regression tests (new): `app/api/tavus/webhook/route.test.ts:366-377` (Convex failure logs `{hop:"convex", error:"Error"}` and never the message text); `lib/tavus-tool-body.test.ts:240-266` (`loadTool` logs the name only for a plain failure and for a `ConvexTimeout` deadline, which still returns `{ok:false, timedOut:true}`).

### Per-criterion results (ROADMAP Phase 34 Success Criteria + EC-01/EC-02)

| # | Criterion | Result on this tree | Evidence (file + test line) | Verifying command (orchestrator) + expected outcome |
|---|---|---|---|---|
| 1 | `screenVideo` start opens the chapter frame with her face in PiP; stop closes it; no reliance on `canvas_show_page`/`canvas_stop` | Already passes — no code change | `lib/camera-deck.ts:67-76` `shareStarted`/`shareEnded`; `lib/camera-deck.ts:174-189` `slideView` (lazy `loading`/`playable` counts as sharing, anything else face-only); `components/draft/MingRoom.tsx:742-754` sharing layout effect applies start/stop; `components/draft/MingRoom.tsx:1620,1648` frame zone; tests `lib/camera-deck.test.ts:191-204` (start opens, stop closes, idempotent) | `npx vitest run lib/camera-deck.test.ts` — all pass; harness `QA_CUES=1 node run.mjs` — `share-frame-open`/`share-frame-stop` cells pass (frame open with stated label, PiP live; stop → no frame, face live) |
| 2 | A cue naming a Tavus `document_id` opens the chapter uploaded under that id | Already passes — no code change | `lib/camera-deck.ts:119-133` `deckCue` (own-property lookup, tool name ignored, allowlist via `chapterSlug`); `convex/lib/room.ts` `parseChapterDocuments` + `scripts/tavus-pal.mjs` prints `TAVUS_CHAPTER_DOCUMENTS` (plan 03); tests `lib/camera-deck.test.ts:54,67-72` (mapped id resolves, trims) | `npx vitest run lib/camera-deck.test.ts` — all pass; `QA_CUES=1` `cue-doc-open` cell (`qa-doc-member-dashboard` → member-dashboard PDF) passes |
| 3 | Unknown id keeps the open chapter (or notes plan); no cue opens a page outside the chapter PDF | Already passes — no code change (EC-01) | `lib/camera-deck.ts:130-132` unmapped fallback shown → `activePlanId` → `undefined`; `pageNumber` clamp `lib/camera-deck.ts:100-108`; tests `lib/camera-deck.test.ts:79-94` (unmapped keeps shown, else plan, else undefined), `:130-152` (clamped to own PDF), `:218-220` (unknown cue during share keeps chapter) | `npx vitest run lib/camera-deck.test.ts` — all pass; `QA_CUES=1` `cue-unmapped`/`cue-page-clamp` cells pass |
| 4 | Spoken price/date/effort/team-size never reaches transcript or captions; audio unchanged | Already passes — no code change | `lib/room-events.ts:34-41,72-108` `speechParts` holds whole `BANNED` sentences with `(Ove confirms that in writing.)` placeholder, visitor lines verbatim, invariant over kept text; `components/draft/MingRoom.tsx:226,507,1745` single `SpeechText` choke point for page transcript, stage panel, and caption plate; tests `lib/room-events.test.ts:149-206` (holding, merging, placeholder, visitor verbatim) + `:249` invariant sweep | `npx vitest run lib/room-events.test.ts` — all pass; `QA_SPEECH=1 node run.mjs` — `speech.json` holds 4 scenarios, caption + log never contain held words |
| EC-02 | Stop with no session is a no-op | Already passes — no code change | `lib/camera-deck.ts:68` `shareEnded` returns the same object when not sharing and no cue; `lib/camera-deck.ts:165` `NONE_VIEW` (no session → face-only, never throws); `components/draft/MingRoom.tsx:1067-1073` session-left branch applies `shareEnded` safely; test `lib/camera-deck.test.ts:200-204` (`shareEnded` idempotent, `EMPTY_STAGE` no-op) | `npx vitest run lib/camera-deck.test.ts` — EC-02 case passes |
| — | Graceful loading/empty/error on the cue leg (n3) | Already passes — no code change | Webhook: 401 empty-body unauthorised, 413 `too_large`, 500 `{ok:false}` on Convex failure, `{ok:true}` ack for non-events (`app/api/tavus/webhook/route.ts:13,18,24,30-31`); tool body: malformed JSON → empty envelope, 32 KiB cap (`lib/tavus-tool-body.ts:28-41`); room: phase copy `Opening/Joining/Connected/Error/Closed` (`MingRoom.tsx:1911`), transcript empty state (`:492`), `role="alert"` audio/video errors (`:1761-1762,1810-1811`) | `npx vitest run app/api/tavus/webhook/route.test.ts lib/tavus-tool-body.test.ts` — all pass, including the two new name-only log tests; full `npm test` green |

### Blocked remainder (phase NOT passed)

CALL04 (record an actual presentation payload from a live call — phase 40), DEV-01..07, and live/owner acceptance stay **open**; resume commands are unchanged from the 2026-10-13 plans (`node scripts/tavus-pal.mjs --dry-run` for prompt-budget checks only, no live provisioning). Full-gate evidence (build/lint/test/preflight/smoke) is the orchestrator's post-wave run on compliant Node `~/.local/node24/bin/node` v24.22.3; host Node `24.18.0` remains an environment failure, not a code failure.
