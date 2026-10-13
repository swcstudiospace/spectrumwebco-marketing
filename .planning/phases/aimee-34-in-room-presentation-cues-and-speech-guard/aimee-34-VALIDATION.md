---
phase: "34"
slug: "in-room-presentation-cues-and-speech-guard"
# status lifecycle: draft (seeded by plan-phase) -> validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-10-13"
---

# Phase 34 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Source: `aimee-34-RESEARCH.md` `## Validation Architecture` and `aimee-34-CONTEXT.md` D-18 and Specifics. Task IDs are assigned by the planner.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 5.0.3; projects `convex` (edge-runtime, `convex/**/*.test.ts`) and `node` (`lib/**/*.test.ts`, `app/**/*.test.ts`). No component test environment: behaviour lives in pure `lib` helpers. |
| **Config file** | `vitest.config.mts` |
| **Quick run command** | `npx vitest run lib/camera-deck.test.ts lib/room-events.test.ts` |
| **Full suite command** | `npm test` |
| **Browser proof** | Phase-28 harness `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/`: `node shell.mjs && node build.mjs`, then `QA_CUES=1 node run.mjs`, `QA_SPEECH=1 node run.mjs`, `QA_KEYBOARD=1 node run.mjs`, `QA_RESIZE=1 node run.mjs` (Google Chrome 153, global puppeteer-core) |
| **Estimated runtime** | Not measured in research; record on the first Wave 0 run |

---

## Sampling Rate

- **After every task commit:** the quick run command for the files the task touched (`npx vitest run lib/camera-deck.test.ts lib/room-events.test.ts`, plus `convex/meetings.test.ts -t "chapter documents"`, `lib/tavus-drift.test.ts` or `lib/env-example.test.ts` when touched).
- **After every plan wave:** `npx tsc --noEmit -p .`, `npm run lint`, `npm test`.
- **Phase gate (before `/gsd:verify-work`):** the wave gates plus `npm run build`, `node scripts/tavus-pal.mjs --dry-run` and `node scripts/tavus-pal.mjs --dry-run --outbound` (prompt estimates unchanged, both under 5,000), the two static greps below, then the harness `QA_CUES=1`, `QA_SPEECH=1`, `QA_KEYBOARD=1`, `QA_RESIZE=1` and the full sweep. Delete harness `dist/`, `results/` and `shell.html` before lint.
- **Max feedback latency:** quick run per task; full suite per wave (seconds not measured in research).

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| TBD | TBD | TBD | FIX-02 | — | N/A | unit | `npx vitest run lib/camera-deck.test.ts` (share end clears the cue slot and keeps the pick; shown = `cue ?? pick`; sharing wins the stage) | yes (extend) | pending |
| TBD | TBD | TBD | FIX-02 | Tampering (spoofed app-message) | A tool call named `canvas_show_page` (slug or URL args) or `canvas_stop` changes nothing | unit | `npx vitest run lib/camera-deck.test.ts` | yes (rewrite) | pending |
| TBD | TBD | TBD | FIX-02 | — | N/A | static | `grep -rn "canvas_show_page\|canvas_stop" lib components app convex scripts --include=*.ts --include=*.tsx --include=*.mjs` lists only the negative test in `lib/camera-deck.test.ts` | — | pending |
| TBD | TBD | TBD | FIX-02 | — | N/A | browser | `QA_CUES=1 node run.mjs` cells `share-frame-open` (1440x900, 390x844: shared slide carries `data-zone="frame"`, PiP live) and `share-frame-stop` (no frame, no PiP, face live, same session) | no (W0 hook `__qaStartSharing`) | pending |
| TBD | TBD | TBD | FIX-02 | — | N/A | browser | `QA_KEYBOARD=1 node run.mjs` cell `chapter-while-sharing` (visitor pick returns when the share ends) | yes (unchanged) | pending |
| TBD | TBD | TBD | FIX-03 | Tampering (prototype-key id) | Mapped id opens its chapter; unmapped id keeps the shown chapter, else the notes plan, else nothing; no `document_id` does nothing; own-property lookup | unit | `npx vitest run lib/camera-deck.test.ts` | yes (rewrite) | pending |
| TBD | TBD | TBD | FIX-03 | Tampering (arbitrary iframe URL) | No cue resolves a page outside the chapter PDF: sweep over every chapter, mapped and both fallback paths, `page` and `page_number` | unit | `npx vitest run lib/camera-deck.test.ts` | yes (rewrite of `:88-110`) | pending |
| TBD | TBD | TBD | FIX-03 | Tampering (prototype-key id) | `parseChapterDocuments` / `formatChapterDocuments`: round trip, valid pairs, unknown slugs, bad ids, duplicates (first wins), blanks, `__proto__` and `constructor` ids; null-prototype result; never throws | unit | `npx vitest run lib/camera-deck.test.ts` (imports `@/convex/lib/room`) | no (new cases) | pending |
| TBD | TBD | TBD | FIX-03 | — | N/A | convex | `npx vitest run convex/meetings.test.ts -t "chapter documents"` (`joinRoom` returns `chapterDocuments` on new, rejoin and adopted rooms when the env is set; omits it when unset) | yes (new case) | pending |
| TBD | TBD | TBD | FIX-03 | — | N/A | unit | `npx vitest run lib/tavus-drift.test.ts` (`chapter documents` row: unknown when env absent, ok when equal, drift when different; meet only) | yes (extend) | pending |
| TBD | TBD | TBD | FIX-03 | — | N/A | unit | `npx vitest run lib/env-example.test.ts` (`TAVUS_CHAPTER_DOCUMENTS` listed in `.env.example`) | yes (unchanged) | pending |
| TBD | TBD | TBD | FIX-03 | Tampering (arbitrary iframe URL) | iframe `src` built only from an allowlisted slug and clamped page | browser | `QA_CUES=1 node run.mjs` cells `cue-doc-open` (`qa-doc-member-dashboard` gives `/ming/presentations/member-dashboard.pdf#page=1`), `cue-page-clamp` (`qa-doc-video-intake` page 7 gives title `Chapter deck: Video intake`, src ending `#page=1`), `cue-unmapped` (live-plan `video-intake`), `cue-share-stop` (cue, share start, share stop leaves no iframe, face live), `cue-legacy-ignored` (`canvas_show_page` opens nothing; `canvas_stop` keeps an open chapter) | no (W0 fixture map) | pending |
| TBD | TBD | TBD | FIX-04 | Information disclosure (banned commitment shown) | No rendered non-held text matches `BANNED` (invariant sweep over the Finding 6 probe phrases); sentence-level hold; adjacent holds merge; straddle holds the line; streaming growth; visitor lines verbatim; `HELD_SPEECH` is `BANNED`-clean; tool calls parse without a name | unit | `npx vitest run lib/room-events.test.ts` | yes (extend) | pending |
| TBD | TBD | TBD | FIX-04 | Information disclosure | Every Ming render site goes through the guard | static | `grep -n "{line.text}\|{lastLine.text}" components/draft/MingRoom.tsx` returns nothing | — | pending |
| TBD | TBD | TBD | FIX-04 | Information disclosure | A spoken banned sentence never appears in the caption plate or the Live transcript log; the clean sentence and "(Ove confirms that in writing.)" do; the visitor's "$50k" line shows verbatim | browser | `QA_SPEECH=1 node run.mjs` cells `speech-caption`, `speech-log` (1440x900, 390x844; `__qaSpeak("The first slice takes about two weeks. Then Ove confirms the plan in writing.", "pal")` and `__qaSpeak("Our budget is about $50k.", "visitor")`) | no (new proof `speech.json`) | pending |
| TBD | TBD | TBD | FIX-02, FIX-03, FIX-04 | — | N/A | browser | `QA_RESIZE=1 node run.mjs` and the full harness sweep (`camera-error-alert` unchanged) | yes | pending |

*Status: pending · green · red · flaky*

---

## Wave 0 Requirements

- [ ] Harness `stubs/daily-js.ts`: `FakeCall.startSharing()` (flips a `shareOn` flag so `participants()` reports `screenVideo: playable` with the slide track, then emits `participant-updated` and `track-started`) and `window.__qaStartSharing` — needed by `share-frame-open`, `share-frame-stop`, `cue-share-stop` (FIX-02, FIX-03).
- [ ] Harness `stubs/convex-react.ts`: the `ok` join fixture carries `chapterDocuments` for the six chapters with ids `qa-doc-<slug>` — needed by the `cue-*` cells (FIX-03).
- [ ] Harness `run.mjs`: replace the three canvas-name cue cells with the `QA_CUES=1` cells above; add the `QA_SPEECH=1` proof writing `speech.json` (FIX-02, FIX-03, FIX-04).
- [ ] Harness `README.md`: list the new hooks and cells.
- [ ] No framework install: vitest 5.0.3, Chrome and puppeteer-core are present.

---

## Manual-Only Verifications

All phase behaviors have automated verification (unit, convex, static grep and the phase-28 browser harness, which synthesises the documented Tavus payload shapes).

Out of this phase: confirming the real presentation payload and the `screenVideo` start and stop on a live Tavus call is CALL-04 (phase 40), which also records any observed presentation app-message in `lib/room-events.test.ts`. Setting `TAVUS_CHAPTER_DOCUMENTS` in Sydney Convex is phase 38 operator work.

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency recorded and within the per-task quick-run budget
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
