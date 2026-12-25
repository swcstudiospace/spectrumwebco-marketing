# Greptile-R1 Room/Scene Fix Review (Phase 28)

Scope: the fixes for Greptile round-1 threads #1 (planId gating), #8 (resize drops
playback), #9 (new rows close content), #10 (compact agenda announces clock),
#11 (leaving loses focus), #13 (slots logging). Diff read:
`git diff a882ccc..HEAD` for `components/draft/MingRoom.tsx`,
`components/draft/CallAgenda.tsx`, `components/draft/CallVisuals.tsx`,
`lib/room-focus.ts`, `lib/ming-build-plan-scene.ts`,
`app/api/meetings/slots/route.ts` plus their tests. No files edited, nothing
built or run (orchestrator owns verification).

## Verdict

No BLOCKERs. Two HIGHs (both are the same failure mode Greptile explicitly
asked to check: **tests that do not actually pin the fix** — the ResourceBoard
preserve-open wiring and the MingRoom focus-effect wiring are verified by
reading only). Two MEDIUMs (a media-element leak on layout swap, and planId
gating that stops at choice/confirmations while the open question and draft
beats still cross plans). Three INFOs. Everything else in scope — PiP /
screen-share / voice attachment, call-restart risk, stale closures, join-scroll
interplay, agenda SSR/hydration, render-phase loop safety, slots PII, and all
repo invariants — is explicitly clean below.

## BLOCKER

No BLOCKER findings. Nothing in the changed code crashes, loses data, bypasses
SMS consent / quiet hours / budget, blocks or duplicates the owner recap,
breaks once-only claim-then-confirm semantics, or leaks a price / date / effort
/ team-size string to any surface.

## HIGH

### HIGH-01: The ResourceBoard preserve-open fix has no test that renders the component

**File:** `components/draft/CallVisuals.tsx:283-287`, `lib/call-visuals.test.ts:160-199`

**Issue:** Greptile thread #9 complained that adding a beat closes the open row.
The fix routes the render-phase update through `nextBoardOpen(open, items)`, and
the new tests assert only the pure helper (`nextBoardOpen("slice", rows)` stays
`"slice"`) plus `ResourceBoard`'s *initial* open via `renderToStaticMarkup`.
`renderToStaticMarkup` cannot re-render, so there is zero coverage of the actual
fixed behavior: mount with rows A+B and `open=B`, append beat C, assert B is
still `aria-expanded="true"`. Reverting `CallVisuals.tsx:285` to the old
`setOpen(items[0]?.id ?? null)` keeps every new test green while reintroducing
the exact bug Greptile flagged. Same gap for the reorder case (same id set, new
order must keep `open` — the `ids`-string comparison treats reorder as a change
and relies on the helper to stay stable; untested at component level).

**Fix:** Add a rerender-capable test (e.g. `@testing-library/react` `rerender`
or `react-test-renderer` `update`):

```tsx
// lib/call-visuals-board.test.tsx
import { render } from "@testing-library/react";
const rows = [
  { id: "plan", label: "Plan", detail: "The plan" },
  { id: "slice", label: "Slice", detail: "The slice" },
];
const { rerender, getByText } = render(
  <ResourceBoard items={rows} narrow={false} onAsk={null} initialOpenId="slice" />,
);
fireEvent.click(getByText("Slice")); // or assert aria-expanded directly
rerender(
  <ResourceBoard
    items={[...rows, { id: "beat", label: "Beat", detail: "A new beat" }]}
    narrow={false}
    onAsk={null}
  />,
);
expect(getByText("Slice").closest("button")?.getAttribute("aria-expanded")).toBe("true");
```

### HIGH-02: The restored focus paths are wired only by reading — no test mounts the effect

**File:** `components/draft/MingRoom.tsx:674-700`, `lib/room-focus.test.ts:1-16`

**Issue:** Greptile thread #11 asked for the idle/error focus paths. The new
`roomFocusTarget` mapper is exhaustively unit-tested (all six `RoomPhase`
values), but the actual fix lives in the `MingRoom` effect: `focusPending`
survives `opening`/`joining` (Cancel focused, flag kept), is consumed on
`joined`/`idle`/`error`, is preserved through `closing` (`"none"` returns
early *without* clearing the flag), and never steals focus or scrolls. None of
that is pinned: a regression that clears the flag on `cancel`, drops the
`closing` early-return, or calls `focus()` without `preventScroll` passes every
test. Rapid transitions (`opening→joining→joined`, `joining→error`,
`closing→idle`) are exactly the paths keyboard users hit and exactly the paths
with no coverage.

**Fix:** Add an effect-level test. The cheapest pin that survives without
mounting Daily: extract the effect body into a testable pure helper, e.g.

```ts
// lib/room-focus.ts
export function nextRoomFocus(params: {
  pending: boolean;
  target: RoomFocusTarget;
  focused: Element | null;
  inRoom: boolean;
}): { focus: "leave" | "cancel" | "action" | "none"; clearPending: boolean } {
  if (!params.pending || params.target === "none") return { focus: "none", clearPending: false };
  if (params.focused !== null && !params.inRoom) return { focus: "none", clearPending: true };
  if (params.target === "cancel") return { focus: "cancel", clearPending: false }; // keep pending for arrival
  return { focus: params.target, clearPending: true };
}
```

then assert: cancel keeps pending, closing keeps pending, idle-after-closing
consumes it, outside focus is never stolen. Alternatively a jsdom mount test
driving `phase` through `opening→joined→closing→idle` and asserting
`document.activeElement`.

## MEDIUM

### MEDIUM-01: Detached media elements keep their `srcObject` on layout swap and teardown

**File:** `components/draft/MingRoom.tsx:405-414` (callback refs),
`components/draft/MingRoom.tsx:643-645` (attach effect)

**Issue:** When the viewport crosses 640px (or pin/wide toggles) mid-call, the
old `<video>`/`<audio>` elements unmount and the ref callbacks fire with `null`,
which only swaps the state slot to `null`. Nothing ever clears the *detached*
element's `srcObject`, so each layout swap orphans up to three elements still
referencing live `MediaStream`s until GC collects the detached nodes — and the
attach effect's early return (`if (!session || !palId …) return;`) means a
pal-leave / session-teardown never detaches tracks from still-mounted elements
either; it relies entirely on unmount, which does not clear. This does not drop
audio today (the new elements reattach correctly), but it is a per-swap leak of
live-stream references and would be the first thing Greptile flags on a second
pass over "cleanup and leaks".

**Fix:** Clear on detach inside the ref callbacks (commit-time, not render):

```tsx
const setMainVideo = useCallback(
  (el: HTMLVideoElement | null) =>
    setMainVideoEl((prev) => {
      if (prev && prev !== el) prev.srcObject = null;
      return prev === el ? prev : el;
    }),
  [],
);
// same shape for setPipVideo / setVoice
```

### MEDIUM-02: planId gating stops at choice + confirmations; the open question and draft beats still cross plans

**File:** `lib/ming-build-plan-scene.ts:101-102` (open question),
`lib/ming-build-plan-scene.ts:114-125` (draftLines incl. `draft.planId`)

**Issue:** Greptile thread #1 ("Another plan looks confirmed") is fixed for
`shapeChoice` (`:95`) and `confirmed` (`:106-107`), but the same cross-plan
contamination remains one line down: `draft.openQuestion` from plan A is pushed
into plan B's `openQuestions`, every stored beat (`goal`, `constraints`,
`candidateArchitecture`, `firstSlice`, `observedOnScreen`) from plan A lands in
plan B's `draftLines`, and `draft.planId` itself (the literal string
`"video-intake"`) is pushed verbatim into plan B's `draftLines` (`:122`),
rendering the *other plan's id* inside this plan's PDF/whiteboard data. If beats
are intentionally cumulative across plans this is by design — but then the
design is undocumented, the asymmetry (choice gated, question not) looks
accidental, and a second Greptile round will re-flag it as a partial fix.

**Fix (either, explicitly):** Gate the question with the same predicate and
drop the id beat, or document cumulative beats:

```ts
const samePlan = draft?.planId === plan.id;
const openQuestions: string[] = [...plan.openQuestions];
if (draft && samePlan && present(draft.openQuestion)) openQuestions.push(draft.openQuestion);
// and remove draft.planId from the draftLines beat loop:
for (const beat of [draft.goal, draft.constraints, draft.candidateArchitecture, draft.firstSlice, draft.observedOnScreen]) {
```

If cumulative beats are intended, add a comment at `:114` stating that beats
(but never choice/confirmations) are plan-agnostic, plus a test asserting plan
B's scene still carries plan A's goal — otherwise the next reviewer reads the
gating as incomplete.

## INFO

### INFO-01: `attachTrack` replays `play()` even when the track is unchanged

**File:** `components/draft/MingRoom.tsx:245-250`, callers `:643-645`

The equality guard skips the `srcObject` assignment but `if (track) void
element.play()` runs on *every* effect invocation (track-gen bump, sharing
toggle, element swap). Calling `play()` on an already-playing element resolves
harmlessly, so this is not a playback bug — just a redundant promise per effect
run. Consider `if (current !== track && track) void element.play()…`… more
precisely, only play when the assignment happened:

```ts
if (current !== track) {
  element.srcObject = track ? new MediaStream([track]) : null;
  if (track) void element.play().catch(() => undefined);
}
```

### INFO-02: Non-`Error` throwables are logged verbatim in the slots route

**File:** `app/api/meetings/slots/route.ts:17`

`err instanceof Error ? err.message : err` logs message-only for `Error`s (good:
no visitor data — neither `bookingStatus` nor `openSlots` takes visitor input,
and the 503 body stays generic, correctly pinned by the new test), but a
non-`Error` thrown value is logged whole. Both Convex helpers throw `Error`s in
practice, so this is latent only. `String(err)` or a fixed `"unknown"` literal
closes it.

### INFO-03: Transient all-collapsed frame when the list and `open` empty together

**File:** `components/draft/CallVisuals.tsx:286-287`

When `seenIds === ids` but `open` is `null` with non-empty items (reachable for
one render after items transition empty→non-empty before the `seenIds` branch
fires — in practice the `seenIds !== ids` branch handles it first, so this is
nearly unreachable), the `else if` does not re-open the first row and the board
renders one fully-collapsed frame. Self-heals on the next update; no action
needed beyond noting it. If touched, change the branch to
`else if (open === null || !items.some(...)) setOpen(nextBoardOpen(open, items))`.

## Explicitly clean (no findings)

- **PiP / screen-share / voice audio:** `main = screenVideo|video`, `pip =
  video|null`, `voice = audio` (`:643-645`) — the two video elements never
  attach the same track, voice rides its own element, layout switches cannot
  drop her audio. No double attachment, no finding.
- **Call restart:** media elements are state (stable setters, equality bail,
  `useCallback` `[]`), the effect restarts nothing — Daily call object, session
  and `trackGen` wiring untouched. No finding.
- **Stale closures:** the attach effect lists every value it reads
  (`session, joined, palId, sharing, trackGen` + the three elements); the
  `actionRef` collision I went looking for does not exist (the bottom Cancel
  only mounts when `phase === "opening"` with no session; the header Cancel
  only mounts with a session — `actionRef` has exactly one owner at a time).
  Callback refs return `void` (state setter), so React 19 never mistakes them
  for cleanup functions. No finding.
- **Join scroll interplay:** the scroll effect is keyed on the `joined`
  boolean (`:705-711`) so mid-call resizes do not re-scroll; the focus effect
  uses `preventScroll: true` throughout and documents that the join effect owns
  page position. No race, no finding.
- **Focus helper correctness (read, not tested):** `roomFocusTarget` is
  exhaustive over all six `RoomPhase` values (`idle|opening|joining|joined|
  closing|error`); `cancel` keeps pending so arrival still focuses;
  `closing→none` preserves pending for the `idle`/`error` landing. Correct as
  written — the gap is tests (HIGH-02), not logic. No logic finding.
- **Compact agenda SSR/hydration + visual line:** `CallAgenda` is pure (no
  clock read); `agendaForRender` nulls `minutesLeft` pre-mount so server and
  first-client markup agree; the compact live region carries phase + count only
  with minutes as a separate plain `<p>` — matching the full variant's
  structure. The new test pins exactly this (region contains count/phase,
  excludes the clock; minutes still visible). No finding.
- **Render-phase state update (React 19):** the `seenIds !== ids` guard makes
  the `setSeenIds`/`setOpen` pair a convergent derived-state update (one extra
  render, no loop — `setOpen` with an unchanged id bails); reorder keeps `open`
  via the helper. No infinite-loop or rules violation. No finding.
- **Scene callers relying on old behavior:** audited all `buildPlanScene`
  callers — `genui/route.ts:89` (`plan.id` + card), `plan.pdf/route.ts:32`
  (`planId` + draft), `mailers.tsx:147` (`visitor.planId` + draft),
  `CallWhiteboard.tsx:119` (catalogue-only fallback, no draft — unchanged).
  None relied on cross-plan inheritance; unmatched/`planId`-less drafts now
  honestly mark nothing. `lib/build-plan-pdf.test.ts` fixture edits only add
  the matching `planId` (compatibility, behavior-preserving). No finding.
- **Slots PII:** Error path logs the reason string only; neither helper takes
  visitor input; 503 body is the generic booking copy. No finding (INFO-02
  covers the latent non-`Error` branch).
- **Accessibility:** compact agenda keeps exactly one `aria-live` (test-pinned);
  focus falls back to the `statusRef` message when the action button is missing
  or disabled; PiP/screen-reader labels untouched. No regression, no finding.
- **Invariants:** no price/date/effort/team-size surface touched; no AI free
  text path touched; token regex untouched; SMS consent / STOP / quiet-hours /
  2-text budget untouched; owner recap untouched; claim-then-confirm untouched;
  `lib/room-focus.ts` is side-effect-free on import; no dependency added. No
  findings in any invariant category.

## Test-pin assessment (do the new tests fail without the fix?)

- `lib/ming-build-plan-scene.test.ts` (mismatch + absent-`planId` cases): **yes**
  — old code marks the choice and shows confirmations without a `planId` match.
  (The edited `picked`/`invalid` cases pass with or without the fix; the two
  new cases are the pins.)
- `lib/call-agenda-view.test.ts` (compact region excludes clock): **yes** — old
  compact markup puts minutes inside the live region.
- `app/api/meetings/slots/route.test.ts` (server-side cause + generic 503):
  **yes** — `toHaveBeenCalledTimes(1)` fails without the `console.error`.
- `lib/call-visuals.test.ts` (`nextBoardOpen`): **helper-only yes** — fails if
  the helper regresses, stays green if the component wiring regresses
  (HIGH-01).
- `lib/room-focus.test.ts`: **mapper-only** — pins the six-phase mapping, not
  the effect's pending semantics (HIGH-02).
- `lib/build-plan-pdf.test.ts` (`planId` fixture additions): **no** — behavior
  preserving under both old and new code; compatibility edits, not pins.
