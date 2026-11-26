---
phase: aimee-34-in-room-presentation-cues-and-speech-guard
reviewed: 2026-11-26T15:15:00Z
depth: deep
files_reviewed: 26
files_reviewed_list:
  - lib/camera-deck.ts
  - lib/camera-deck.test.ts
  - lib/room-events.ts
  - lib/room-events.test.ts
  - components/draft/OrbitPanels.tsx
  - convex/lib/room.ts
  - convex/room.ts
  - convex/meetings.test.ts
  - lib/room-session.ts
  - lib/room-session.test.ts
  - components/draft/MingRoom.tsx
  - lib/tavus-drift.ts
  - lib/tavus-drift.test.ts
  - scripts/tavus-pal.mjs
  - scripts/convex-env.mjs
  - .env.example
  - MEETINGS-SETUP.md
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/daily-js.ts
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/convex-react.ts
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/checks.mjs
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md
  - components/MotionRuntime.tsx
  - e2e/motion-recovery.spec.ts
  - components/booking/BookingFlow.tsx
  - e2e/booking-conflict.spec.ts
  - README.md
findings:
  critical: 0
  warning: 0
  info: 2
  total: 2
status: issues_found
---

# Phase 34: Code Review Report

**Reviewed:** 2026-11-26 (HEAD `c9628b8`, tree as-delivered with unrelated uncommitted work outside this scope untouched)
**Depth:** deep (per-file analysis plus cross-module tracing across the cue chain, the speech-guard choke point, and the provisioning/drift chain)
**Files Reviewed:** 26
**Status:** issues_found (0 HIGH, 0 MEDIUM, 2 LOW)

## Summary

Formal review gate for phase 34 (FIX-02/03/04) against plans `aimee-34-{01,02,03,04}-PLAN.md` and the `key-files` of each `aimee-34-*-SUMMARY.md`. This report covers **novel findings only**; C00..C19 mapping decisions recorded in the plans/requirements were not re-litigated, and the historical 2026-10-13 review (`WR-01`, `WR-02`, `IN-01`, `IN-02`) is accounted for below rather than repeated. Severity uses the reviewer-disposition contract (HIGH/MEDIUM/LOW); the frontmatter maps HIGH to `critical`, MEDIUM to `warning`, LOW to `info`.

Method: full reads of the small modules (`lib/camera-deck.ts`, `lib/room-events.ts`, `convex/lib/room.ts`, `lib/room-session.ts`, `lib/tavus-drift.ts`, `scripts/convex-env.mjs`, `components/MotionRuntime.tsx`, `components/booking/BookingFlow.tsx`), targeted full-context reads of `components/draft/MingRoom.tsx`, `convex/room.ts`, `scripts/tavus-pal.mjs`, the lens browser specs, and the QA harness cells/stubs; grep-verified absence claims (no `applyDeckCue`/`slugFromArgs`/`slugFromUrl` remnants outside the naming of the harness cell; legacy cue names exist only in the `cue-legacy-ignored` harness cell); two headless runtime probes (`tsx` against the real `camera-deck`/`convex/lib/room`/`room-events` modules) for edge hypotheses; and targeted unit-test execution (7 files, 268 tests, all passing — see Verification). No source file was modified and no full suite/build/lint was run.

What holds at HEAD:

- **FIX-02 stage.** `StageDeck` two-slot model, `cue ?? pick` precedence, `pickChapter` clearing the cue, `hideStage` clearing both slots, `cueStage` never touching the pick, `shareStarted`/`shareEnded` keyed solely on the `screenVideo` track via `slideView`, and same-object no-op identity are all present and test-pinned. The frame renders only from `chapter` (derived `shownChapter`) through `chapterSlug`-validated slugs, so no cue or env string reaches an iframe `src` (`/ming/presentations/${chapter.slug}.pdf#page=${chapter.page}`).
- **FIX-03 cues.** `deckCue` recognises only a non-empty trimmed string `document_id`, ignores the tool name, resolves through an own-property lookup, and clamps pages to the resolved chapter's own page count. `parseChapterDocuments` is null-prototype, allowlist-checked, first-occurrence-wins, never throws; a `__proto__` document id stays inert data (probe-confirmed). `joinRoom` attaches `chapterDocuments` on the new/rejoin/adopted paths and omits it when unset. The provisioning script prints the map only on the meet-profile apply path; dry-run (exits before `main`), check (exits in `checkDrift`), and outbound (explicit guard) paths stay silent, verified by entrypoint tracing.
- **FIX-04 speech guard.** All three reading surfaces (caption, stage transcript panel, page transcript) render Ming's lines through `SpeechText`/`speechParts`; visitor lines are verbatim by design. The hold invariant (concatenated kept text never matches `BANNED`) is enforced with the straddle fallback; `BANNED` is non-global so `.test` carries no `lastIndex` state; the echo-drop only removes placeholder parts adjacent to an "Ove confirms … in writing" neighbour, never a kept part. Probes confirmed decimal/shorthand edge behaviour matches the intended `BANNED` contract (the regex itself is out of scope per phase context and was not changed).
- **Lens identities (explicitly assigned):** lens2/EH-1, lens2/EH-3 and lens4/E5 repairs are all present at HEAD — detailed evidence below.
- **Prior review findings at HEAD:** `WR-01` (plain-`{}` live chapter map in `scripts/tavus-pal.mjs --check`) is fixed — the map now builds on `Object.create(null)` with an own-property duplicate guard (`scripts/tavus-pal.mjs:1367,1372`). `WR-02` (untracked harness artifacts breaking lint) no longer holds as stated: `dist/bundle.js` is now tracked and `eslint.config.mjs` explicitly ignores `.planning/**/qa-harness/dist/**`, so the bundle cannot break lint. `IN-01` (raw transcript in the genui POST body) remains true by design and outside FIX-04 scope. `IN-02` described a historical tree state; it is not a code defect.

No HIGH or MEDIUM finding was proven. Two LOW findings follow. Traced-and-refuted hypotheses (BookingFlow conflict refresh being skipped when an availability request is in flight — the `rejected` reducer nevertheless clears the slot on 409; `shareEnded` on a pre-track cue — the documented session-leave clear; decimal amounts such as "3.5 million" — outside the `BANNED` contract, which this phase deliberately did not widen) are not reported as findings.

## Lens repair verification (assigned identities)

### lens2/EH-1 — MotionRuntime + `e2e/motion-recovery.spec.ts` — REPAIR PRESENT

`components/MotionRuntime.tsx:22-34`: on load failure the module clears `loading` (`loading = null`) and the rejection handler performs **no** retry; live owners stay in `pending` and only a subsequent `run()` (a later navigation or remount) triggers a fresh `load()`. Successful module caching is untouched (`loaded` short-circuits in `run`). Cleanup ownership is correct (`stop?.()`, `pending.delete`, `live = false`). The browser spec exists and exercises both failure-then-recovery and slow-chunk live-owner scenarios against the real app and hashed chunk (`e2e/motion-recovery.spec.ts`). The spec files were verified statically; the Playwright specs themselves were not executed in this read-only review.

### lens2/EH-3 — BookingFlow + `e2e/booking-conflict.spec.ts` — REPAIR PRESENT

`components/booking/BookingFlow.tsx:145-165`: on `!res.ok`, a non-JSON/empty body still recovers — `readBookingResult(await res.json())` is wrapped in `try/catch`, the message falls back to the status default (409 → `booking.states.taken`), `updateInventory({ type: "rejected", reason, status: res.status })` always runs (the reducer clears the slot and sets `choose-time` on any 409), and a `busy`/`unavailable`/409 result triggers `void refresh()`. Stale/aborted/unmounted guards (`mountedRef`, `controller.signal.aborted`, `bookingRequestRef.current !== controller`) precede every mutation, preserving abort/unmount and focus semantics. The spec covers HTML, empty, and blank-message 409 bodies plus recovery (`e2e/booking-conflict.spec.ts`).

### lens4/E5 — `.env.example` + `README.md` — REPAIR PRESENT

`.env.example:2-3` states the template "is not every environment variable consumed by Next.js, CI or browser tests", dropping the exhaustive-scan promise. `NEXT_BUILD_CPUS` is a blank optional name whose comment documents the current default semantics (`.env.example:104-107`), mirrored in the README's "Build, browser and CI controls" table, which also identifies the browser-test controls (`E2E_PORT`, fake-Supabase ports, `AUTH_SETTINGS_REVALIDATE_SECONDS`, `NEWS_CONTENT_DIR`) and their consumers. Blank-only secret conventions are preserved.

## Critical Issues

None.

## Warnings

None.

## Info (LOW)

### NO-01: An invalid `page` argument shadows a valid `page_number` argument in `deckCue`

**File:** `lib/camera-deck.ts:125-131` (`args?.page ?? args?.page_number`)
**Issue:** `pageNumber(args?.page ?? args?.page_number, …)` selects the raw value by nullish coalescing only. If Tavus emits both fields and `page` is unparseable (e.g. `"abc"`), `pageNumber` returns 1 and the valid `page_number` is never consulted. Runtime probe against the real module: `deckCue({document_id:"d1", page:"abc", page_number:5}, {d1:"video-intake"}, null, null)` → `page: 1`, even though `page_number` alone resolves 5. The unit test at `lib/camera-deck.test.ts:144-156` covers each field in isolation but never both together. Impact is cosmetic (the frame shows page 1 instead of the requested page; clamping and the allowlist are unaffected), hence LOW.
**Fix:** Fall through when `page` is present but not a finite number, e.g. resolve the numeric candidate first and only then default to 1:

```ts
const pageArg = [args?.page, args?.page_number].find(
  (v) => (typeof v === "number" && Number.isFinite(v)) || (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))),
);
return { slug, page: pageNumber(pageArg, slug), mapped };
```

and add a both-fields regression case to `lib/camera-deck.test.ts`.

### NO-02: Plan-01's unit negative test for the retired cue names is absent at HEAD

**File:** `lib/camera-deck.test.ts` (no `canvas_show_page`/`canvas_stop` occurrence at HEAD; `grep` confirms the names survive only in the harness cell `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs:1320-1347`)
**Issue:** Plan 01 allowed the retired names in "one negative unit test in `lib/camera-deck.test.ts` and in the harness `cue-legacy-ignored` cell". At HEAD only the harness cell remains; the unit negative test is gone (the `deckCue` suite proves name-independence positively via ignoring-name cases, but no assertion pins that the two retired names open nothing at unit level). This is a plan-vs-HEAD acceptance drift, not a behaviour defect — the browser-level cell `cue-legacy-ignored` still proves the behaviour — hence LOW.
**Fix (either):** restore a one-line unit negative test (e.g. `deckCue({document_id: undefined, slug: "video-intake"}, {}, null, null)` plus a `canvas_show_page`-named arguments object asserting `undefined`), or amend the plan-01 acceptance grep to acknowledge harness-only coverage. Do not reintroduce the names into product code.

---

## Known open items (carried, not closed by this review)

Per phase context hard constraints, the following phase-34 open items remain open and are **not** closed, re-pinned, or narrowed by this report; several are targets of this same verification refresh:

- **T-34-SC (supply-chain threat):** 11 high / 4 low npm records with no in-range fix — owner decision pending.
- **Native QA approval:** owner gate; the harness proof here is stub-driven and offline.
- **Formal gates of this refresh:** this review itself plus the security, Nyquist and UI gates; the historical gates remain unexecuted until their own evidence lands.
- **SEC-OUTBOUND-01/02 (MAJOR):** A10 co-review open — source fixes do not close them. The 2026-11-18 addendum in the superseded review recorded code-level closure evidence on `bb70a9a`; the security gate's disposition is not this review's to mint.
- **Phase 38 operator work:** setting `TAVUS_CHAPTER_DOCUMENTS` on Sydney `loyal-scorpion-703` (documents in `MEETINGS-SETUP.md` show a read-back value; whether that was set by phase 38 or documented as expected output is an operator record, not a code finding of this review).

## Verification (this review only)

- `npx vitest run lib/camera-deck.test.ts lib/room-events.test.ts lib/room-session.test.ts lib/tavus-drift.test.ts lib/tavus-pal-script.test.ts lib/env-example.test.ts convex/meetings.test.ts` → **7 files, 268 tests passed** (read-only, targeted; no full suite, build, lint, or browser spec execution — the orchestrator's wave gates own those).
- Headless `tsx` probes against the real `lib/camera-deck.ts`, `convex/lib/room.ts`, `lib/room-events.ts` (page-precedence, `__proto__` id handling, sentence/hold edges, slot transitions) — results cited per finding; probe scratch lived under `/tmp` and was left outside the repo.
- Static absence greps: `applyDeckCue|slugFromArgs|slugFromUrl` clean repo-wide outside test/harness legacy-name mentions; `canvas_show_page` only in the harness negative cell; `data-line-id` and `SpeechText` call sites confirmed at all three FIX-04 surfaces.

---

_Reviewed: 2026-11-26_
_Reviewer: omp code-reviewer (gsd-code-review)_
_Depth: deep_
