# 27-04 Summary: Call agenda in the room and "You confirmed" row on the live card

**Plan:** 27-04 (OVL-04, OVL-01 display slices) — ROADMAP Phase 27 criterion 4 in full plus the "You confirmed" row of criterion 1 (the tool route and mutation caller belong to 27-01; this plan only displays the stored `confirmed` string).

## What changed

- **Pure agenda builder** (`lib/call-agenda.ts`): `buildCallAgenda({ draft, endsAt, now })` derives `answered`/`total`/`next` from the existing `checklistProgress(draft)` (no reimplemented beat mapping), `minutesLeft` via ceiling rounding (null without `endsAt`), and `phase` (`over` past `endsAt`, `wrap` within `DISCOVERY_MINUTES.wrap` minutes of the end, else `discovery`). Returns null only when both inputs are missing, so 0-of-8 is meaningful data. No I/O, no Date calls, no AI.
- **Presentational card** (`components/draft/CallAgenda.tsx`): client component, no fetching/timers/intervals. Renders null without data; otherwise a normal-flow section (never absolute/fixed) with brand tokens (white card, line border, violet600 eyebrow, ink/inkSoft), a real `progressbar` (`aria-valuemin/max/now`, labelled "N of 8 questions covered"), a phase line (Discovery / Wrap-up and playback / Call time over), the next question when present, and a minutes line only when known ("About 14 minutes left", singular "About 1 minute left"). Exactly one polite atomic live region carries the count sentence only; the minutes line sits outside it, so count changes announce and the clock never does. `data-layout` stacked/side mirrors CallWhiteboard.
- **Room wiring** (`components/draft/MingRoom.tsx`): new optional `card?: DiscoveryInput` prop (import type only, no runtime cycle; `CardData` is a superset and stays assignable). `MingRoomOwner` computes the agenda per render from `card` + `info.endsAt` + the existing 20 s `useNow` — no new hook, no new interval. `CallAgenda` renders first in the existing aside before `ResourceBoard`, so wide shows it side-by-side and narrow stacks it below the stage, always in normal flow. Transcript, call bar, ChapterStage, GenDeck, whiteboard, resource board and orbit panels untouched.
- **Live card** (`components/draft/LiveCompanionDraft.tsx`): `confirmed?: string` added to `CardData` (matches `DraftCard.confirmed` in `convex/lib/draft.ts`, written by 27-01; never written here) and `{ key: "confirmed", label: "You confirmed" }` appended to `ROWS` after the open question. The existing flatMap renders only non-empty strings, so the row shows only when a confirmation is stored and lifts the quiet empty state on its own. `LiveSubscriber` passes `card={card}` to the existing `MingRoom` element; `OfflineDraft` still renders room null.

## Files

- Created: `lib/call-agenda.ts`, `lib/call-agenda.test.ts`, `components/draft/CallAgenda.tsx`, `lib/call-agenda-view.test.ts`
- Modified: `components/draft/MingRoom.tsx` (+10), `components/draft/LiveCompanionDraft.tsx` (+3/−1 net)

## Test evidence

- `npm test -- 'lib/call-agenda.test.ts'`: 8/8 pass (counts/next passthrough, whitespace beats, discovery without endsAt, wrap at exactly the 8-minute boundary vs discovery just above, over just past endsAt, ceiling rounding 14.2→15, 0-of-8 with endsAt only, null when both missing).
- `npm test -- 'lib/call-agenda-view.test.ts'`: 8/8 pass (progressbar semantics, next-question + discovery copy, wrap copy + done state without "Next:", minutes line only when known + singular, single polite live region holding the count and excluding minutes, no seconds/ticking/absolute content, brand token hexes + stacked/side markers, empty markup for null).
- `npm test`: 64 files, 832 tests, all pass.
- `npm run lint`: 0 errors; 5 warnings, all in files owned by others (`app/api/meetings/genui/route.test.ts`, `convex/_generated/*`).
- `npx tsc --noEmit --incremental false`: clean (run per the checker correction in place of the Task 2 markup-test verify, since the markup test file is created in Task 4).
- Greps: `buildCallAgenda` defined once; `role="progressbar"` + `aria-live="polite"` in CallAgenda; `CallAgenda` rendered inside the aside with no new `setInterval` (only the pre-existing `useNow` one); `confirmed` in `CardData` and `ROWS`; new copy/fixtures BANNED-clean (no price/date/effort/team-size strings).
- No `npm run build` (orchestrator runs it once). No Tavus conversation, live email/SMS, provider write, or deployment.

## Deviations

- One self-inflicted edit slip in Task 4: inserting `card={card}` into the `MingRoom` element temporarily duplicated the `room=` prop and dropped `card`/`isLive` on `LiveContent`. Repaired immediately in the same task before testing; final diff verified correct and type-checks. No plan-scope impact.
- Checker correction applied: Task 2 verify is `npx tsc --noEmit --incremental false`; markup-test run kept in Task 4; full `npm test` at the end.

## Commits

- `99a631a` feat(27-04): pure buildCallAgenda plus unit tests
- `442a878` feat(27-04): presentational CallAgenda component
- `7c63774` feat(27-04): room receives card and shows agenda in both layouts
- `2ee7763` feat(27-04): confirmed card row, card to room, agenda view tests

All messages end with `Refs SPE-10237`. Only plan-owned files staged (`git add <explicit paths>`); sibling dirty files (`convex/lib/draft.ts`, `lib/email.ts`, `scripts/tavus-pal.mjs`) and `.planning/STATE.md`, `ROADMAP.md`, `state.json` left untouched. Nothing pushed.

## Review fixes (27-REVIEW-CD: B1, M2, M3)

- **B1 (BLOCKER, fixed):** `CallAgenda` rendered "About -1/0 minutes left" beside
  "Call time over" past `endsAt`. The builder is untouched per the plan contract
  (negative `minutesLeft` stays valid data); the component now suppresses the
  minutes line unless `minutesLeft` is positive and `phase !== "over"`.
- **M2 (fixed):** the minutes label is now hydration-safe. New pure helper
  `agendaForRender(agenda, mounted)` in `lib/call-agenda.ts` nulls only
  `minutesLeft` before mount; `MingRoomOwner` passes a `mounted` flag from
  `useSyncExternalStore(() => () => {}, () => true, () => false)` (server
  snapshot false, so SSR and first client render agree; the 20 s tick keeps it
  fresh after). First attempt used `useState(false)` + `useEffect`, which tripped
  the cascading-render lint error — switched to the store pattern the review
  also allowed. Count/phase render immediately; only the clock text waits.
- **M3 (fixed):** new exported `visibleCardRows(card)` in
  `LiveCompanionDraft.tsx` trims before the presence check, so a whitespace-only
  `confirmed` (or beat) renders no row; `LiveContent` uses it, `quiet` logic
  unchanged. M1, M2-owner and I1-I10 items are 27-03's or no-action notes.
- **Tests:** `agendaForRender` unit tests (passthrough when mounted, minutes-only
  holdback before mount, null stays null); view-test boundary block (exactly at
  `endsAt` → wrap with no minutes line; one minute past → "Call time over" with
  no minutes text; 8:00 remaining → wrap + "About 8 minutes left"; 8:01
  remaining → discovery + "About 9 minutes left"); new `lib/card-rows.test.ts`
  (confirmation only when stored, whitespace values ignored, real rows intact).
  One test-authoring slip along the way: a `not.toContain("-1")` assertion
  collided with `-16px` in the card shadow — removed (minutes-text absence
  already proves the fix); an import edit briefly dropped the checklist import
  — restored before running.
- **Evidence:** targeted 3 files 25/25 pass; `npm test` 65 files 844/844 pass;
  `npm run lint` 0 errors (4 warnings, all in `convex/_generated`, not mine);
  `npx tsc --noEmit --incremental false` clean; no `npm run build`.
- **Commit:** `e38ff97` fix(27-04) (7 files, explicit `git add`, `Refs SPE-10237`).
  Only owned files touched; nothing pushed.
