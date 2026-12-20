---
phase: aimee-33-v2-0-debt-closure
plan: 02
subsystem: room-deck-harness
tags: [genui, deck-clamp, qa-harness, vitest, ming-room]
requires:
  - phase: aimee-33-v2-0-debt-closure
    provides: Locked D-06, D-07, D-08, D-09, D-10, D-16, D-18 decisions and pattern analogs
provides:
  - Scene-keyed genui throttle, in-flight set and scene cache plus the pure acceptGenuiScene predicate
  - Per-chapter deck page counts with slug-first clamping and PDF Count cross-check
  - QA_CUES harness proof driving production cue and Daily-error paths
affects: [aimee-33 wave-1 sibling plans on disjoint files, phase-28 harness QA_CUES consumers]
actuals:
  tokens: 0
  tasks: 3
  commits: 0
tech-stack:
  added: []
  patterns: [scene-identity cache key, pure accept predicate, slug-first page clamp, stub-synthesized production events]
key-files:
  created: [lib/ming-plans-docs.test.ts]
  modified: [app/api/meetings/genui/route.ts, app/api/meetings/genui/route.test.ts, lib/call-scene.ts, lib/call-scene.test.ts, components/draft/MingRoom.tsx, docs/ming/27-call-visuals.md, lib/camera-deck.ts, lib/camera-deck.test.ts, lib/ming-decks.test.ts, docs/ming/07-sample-build-plans.md, components/draft/OrbitPanels.tsx, qa-harness/stubs/daily-js.ts, qa-harness/run.mjs, qa-harness/README.md, scripts/render-emails.tsx]
key-decisions:
  - "Scene cache key is `${token}|${planId ?? \"-\"}|${knownChapter(chapter) ?? \"-\"}` derived right after plan resolution and used at every throttle, in-flight and cache call site"
  - "acceptGenuiScene accepts null or equal response plans and rejects different plans including non-null responses to null requests; MingRoom calls it in the existing stale-reply reject condition"
  - "CAMERA_CHAPTERS carries pages (how-we-build 6, every plan deck 1) in a static Record lookup; pageNumber clamps to the resolved slug and MAX_PAGE 30 stays only for unknown slugs"
  - "QA_CUES proof keeps the 1440x900 cue-frame-open page for cue-frame-stop, starts every other cell fresh, and never crashes: each cell records per-scenario results to cue.json"
requirements-completed: [DEBT-02, DEBT-10, DEBT-12, DEBT-14, DEBT-15, DEBT-16, DEBT-17]
status: complete
---

# Phase 33 Plan 02: Room, Deck and Harness Summary

Scene-keyed genui caching with a mismatched-response guard, per-deck page clamps, dead-wrapper removal, a harness proof driving cues and Daily errors, a room-only sample plan line, and a real-post email fixture.

## Task 1: Scene-keyed genui cache with accept predicate

- `app/api/meetings/genui/route.ts`: derives `key` from token, resolved plan id and `knownChapter`-normalised chapter right after plan resolution, and uses it at every `genuiLastCall`, `genuiInFlight` and `genuiScenes` call site. Header comments reworded from per-token to per-scene. Eviction cap, TTL and same-key replay behaviour unchanged.
- `lib/call-scene.ts`: new exported `acceptGenuiScene(requestedPlanId, responsePlanId)` pure predicate (accept null or equal, reject different including non-null-to-null).
- `lib/call-scene.test.ts`: new `acceptGenuiScene` case covering all four truth-table rows plus the no-plan-request mismatch.
- `app/api/meetings/genui/route.test.ts`: new plan-switch and chapter-switch cases inside the throttle, each expecting a second model call for the new scene and never the previous plan's scene.
- `components/draft/MingRoom.tsx`: the existing stale-reply reject condition now also requires `acceptGenuiScene(activePlanId, next.planId)`.
- `docs/ming/27-call-visuals.md`: throttle sentence names the scene key (token, plan and chapter) and the 200-scene bound.

## Task 2: Deck page clamps with PDF cross-check and venue guard

- `lib/camera-deck.ts`: `CAMERA_CHAPTERS` entries gain `pages` (`how-we-build` 6, each plan 1) with a static `Record<string, number>` slug-to-pages lookup. `pageNumber(value, slug)` clamps to the chapter count with `MAX_PAGE` 30 only for unknown slugs. `applyDeckCue` resolves the named/fallback slug before computing the page.
- `lib/camera-deck.test.ts`: over-range pages on 1-page decks expect 1 (`member-dashboard` page 2, `video-intake` page 3, `rag-assistant` page 2, `consented-voice` 400 and `page_number` 2); `how-we-build` 400 and 7 expect 6; new case asserts every chapter carries its real page count.
- `lib/ming-decks.test.ts`: new `it.each(PDFS)` asserting each PDF's single `/Count` equals its `CAMERA_CHAPTERS` pages; stale "single-page" wording in the file comment dropped.
- `docs/ming/07-sample-build-plans.md`: video-intake Constraints line now reads "one booking form, one room, one agent, one recap inbox" with the rest unchanged; the calendar open question stays.
- `lib/ming-plans-docs.test.ts` (new): pins doc 07's video-intake first slice to `BUILD_PLANS["video-intake"].firstSlice` (conjunction/punctuation normalised) and asserts the Constraints line matches the room-only venue with no `calendar` claim.
## Task 3: Dead wrapper removal, ChapterStage rewords, cue harness and email fixture

- `components/draft/OrbitPanels.tsx`: deleted only the `OrbitPanels` wrapper function; `OrbitPanelsProps` stays for `PlanPanel`. Comment reworded to name the chapter frame in MingRoom.
- `qa-harness/stubs/daily-js.ts`: `FakeCall.cue(name, args)` emits a `conversation.tool_call` app-message in the production payload shape; `FakeCall.dailyError(kind)` emits `camera-error` with `{ errorMsg: { videoOk: false, audioOk: true } }` and `nonfatal-video` with a `video-*` nonfatal type; `window.__qaCue` / `window.__qaDailyError` hooks added beside `__qaSpeak` with matching `Window` declarations.
- `qa-harness/run.mjs`: ChapterStage comment reworded; new `cueCells()` proof with `cue-frame-open` at 1440x900 and 390x844 (frame present, PiP live, `video-intake.pdf#page=1` src), `cue-frame-stop` continuing the open page (frame/PiP gone, main video live via `mediaPass` with no presenting), `cue-page-clamp` (exact `Chapter deck: Video intake` title, `#page=1` src), and `camera-error-alert` (`[data-zone="alert"]` with `alertFit.inSlot`). Every cell records per-scenario records, screenshots and never crashes; writes `cue.json`. `QA_CUES` dispatch added alongside the other single-run proofs.
- `qa-harness/README.md`: ChapterStage line reworded; `QA_CUES=1` run line, `cue-*.png`/`cue.json` evidence entries, and the synthesized-events honest-limits bullet added.
- `scripts/render-emails.tsx`: newsletter preview item now uses the real `content/blog/bots-vs-agents.md` post (title, own description as summary, `/blog/bots-vs-agents` URL) with no brand AI.

## Review fixes (WR-02: cache bound defeats under scene keying)

- `GENUI_SCENE_CACHE_MAX` raised from 200 to 2000: one meeting can address dozens of scene keys (plan × chapter plus the null halves, on the order of seventy), so 2000 holds roughly 28 meetings' full key spaces per serverless instance. Reasoning stated in the cap comment.
- Each map now evicts its own oldest key via `boundSceneMap`: the throttle map on model-call entry, the scene map on scene write. Previously the scene map shared the throttle map's eviction, so failed calls (throttle stamp, no cached scene) let it grow without bound. The private `genuiRememberToken` helper is gone; both call sites use `boundSceneMap` directly.
- The in-flight set is intentionally unbounded-by-eviction (comment at declaration): entries live only for the concurrent model call and are removed in the `finally`, so evicting a live key would wrongly admit a second model call for the same scene.
- New route tests: "never grows either map past the cap after many failed-then-successful keys" (cap+1 failing keys stamp with zero scenes, then cap+1 successes past the interval keep both maps within the cap via the `genuiSceneCacheSizesForTest` seam) and "keeps a recently used key while older ones go" (newest key replays its model scene with no new call; oldest key re-runs the model). `docs/ming/27-call-visuals.md` bound reworded to 2000 scenes.
- Greptile P2 on the same doc line: the earlier reword had written the read tool's display "…" into the file, truncating the paragraph. Restored the base ending verbatim ("The model may also name allowlisted scene elements…" through "…is thrown away.") keeping the per-scene/2000-scene wording; verified zero "…" remain and line 21 matches base plus the two wording changes.

## UI review fixes (22/24, no blockers)

- Camera-error capture now uses `fullPage: true` (same as the QA_ALERT cell), so the alert slot and call bar below the 900 px fold are captured instead of only the viewport.
- `, page N` title deduplicated: new exported pure `chapterFrameTitle(slug, page)` in `lib/camera-deck.ts` carries the one rule (suffix only when N > 1); both MingRoom frames call it with byte-identical rendered strings. New `chapterFrameTitle` unit tests: page-1 plan deck has no suffix, how-we-build page 6 reads "…, page 6", and out-of-range cues title the clamped last page (video-intake 7 → plain title, how-we-build 400 → page 6).
- Every cue pass now requires zero page errors: `cue-frame-open` and `cue-page-clamp` add `pageErrors.length === 0`; `cue-frame-stop` gets its own `stopPageErrors` listener (the open record is frozen with a copy at push time, so stop errors are never booked to `cue-frame-open`); `camera-error-alert` requires all recorded `alertFit` checks (`present`, `withinStage`, `noHOverflow`, `heightOk`, `inSlot`) plus zero page errors. All five cells and their names are unchanged.

## Nyquist audit fix (DEBT-17 gap: only the lead fixture item was real)

- `scripts/render-emails.tsx` NewsletterIssue preview now uses only real site content: item 2 is the real KanbanOS product (seo title "KanbanOS: Agentic SDLC Platform" with its catalogue description, `/products/kanbanos`); item 3 is the real `content/blog/what-is-a-dapp.md` post (frontmatter title with its own description, `/blog/what-is-a-dapp`); the issue title follows the lead post and the intro is a factual one-liner naming the three real items. No brand AI, no price/date/effort/team-size, no invented clients; the meeting fixture is untouched.

## Integration re-trace fix (W-A: shape/beat staleness inside the throttle)

- The scene cache now stores an input signature alongside each scene (`plan|shape|chapter|callSceneCardSignature(card)`), reusing the existing card-beats signature the room stamp already uses. The D-06 key stays token|plan|chapter with its bounds; the signature gates the replay instead of widening the key space. A throttled request replays only on signature equality, otherwise answers the fresh deterministic scene for the current card with no model call; unthrottled requests refresh as before.
- New route tests: a shape pick inside the window returns the catalogue scene with the new shape marked (`[false, true]`) and zero extra model calls; a new goal beat inside the window returns the catalogue scene carrying the new goal; the identical-card replay is covered by the existing "replays the cached model scene while throttled" test. `docs/ming/27-call-visuals.md` cache sentence now states the signature-match rule (raw-read verified, no "…").

## Deviations

- `PAGES` lookup implemented as `Record<string, number>` via `Object.fromEntries` instead of the `Map` in the PATTERNS analog, per the project `ts-set-map` rule (static string-keyed tables use `Record`). Same lookup semantics.
- The `lib/ming-decks.test.ts` "hand-built single-page PDF" comment was corrected to drop "single-page" since `how-we-build.pdf` has 6 pages; required for the new cross-check to read consistently.
- A duplicated `call-scene.test.ts` import line introduced mid-edit was removed; a mangled `QA_CUES`/`QA_PROBE` dispatch block from an auto-repaired patch boundary was rewritten and verified. No behavioural impact.

## Verify (orchestrator runs)

- `npx vitest run app/api/meetings/genui/route.test.ts lib/call-scene.test.ts`
- `npx vitest run lib/camera-deck.test.ts lib/ming-decks.test.ts lib/ming-plans-docs.test.ts`
- `test -z "$(grep -r ChapterStage components/draft/OrbitPanels.tsx .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md)" && test -z "$(grep -rn "OrbitPanels(" components app lib --include='*.tsx' --include='*.ts' | grep -v OrbitPanelsProps)" && grep -q bots-vs-agents scripts/render-emails.tsx && test -z "$(grep -n "production AI" scripts/render-emails.tsx)" && (cd .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness && node build.mjs)`
- Harness proof: `QA_CUES=1 node qa-harness/run.mjs` from the qa-harness directory with `QA_OUT` set, expecting `cue.json` with no failing scenario.
- Then the standard gates: `npx tsc --noEmit -p .`, `npm run lint`, full suite, build.

## Notes for the orchestrator

- No commits were made (per wave contract); all edits are unstaged in the working tree.
- No live provider calls, no new dependencies, no test/lint/build runs by the executor.
- `CAMERA_CHAPTERS` gains a required `pages` field: any other consumer constructing chapter literals would fail `tsc`; grep showed only `lib/camera-deck.ts` builds them (via `BUILD_PLANS` map) and tests read them.
- The `cue-frame-stop` cell depends on the 1440x900 `cue-frame-open` page staying alive; if the open cell fails, the stop cell is skipped (openPage null) and only the open failure is recorded.
