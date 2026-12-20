---
phase: 23-reactive-genui-whiteboard-and-branded-call-stage
reviewed: 2026-10-11T00:00:00Z
depth: standard
files_reviewed:
  - lib/call-scene-ai.ts
  - lib/call-scene.ts
  - app/api/meetings/genui/route.ts
  - components/draft/CallWhiteboard.tsx
  - components/draft/CallVisuals.tsx
  - components/draft/MingRoom.tsx
findings:
  blocker: 0
  high: 4
  info: 4
  total: 8
status: issues_found
---

# Phase 23 Review: Reactive GenUI Whiteboard and Branded Call Stage

**Scope:** enums-only AI scene focus (`lib/call-scene-ai.ts` + `lib/call-scene.ts` focus carriers), genui route scene-model attach, new `CallWhiteboard`, token-branded `BrandFrame`/`GenDeck`/`ResourceBoard`, `MingRoom` mount. Commits since `ad49817` filtered to the phase surface (`19619e0`, `0ceb069`, `f3dcbc7`, `ce947a5`, `45fac5e`).
**Lens (per assignment):** free-text leakage to screen, fallback on every failure mode, a11y + 390px/1440px overlap, hook/effect + stale-response correctness, SSR/hydration safety, plus repo invariants (no price/date/effort/team-size, empty `CASE_STUDIES`, no import-time side effects, `^[a-f0-9]{32}$` tokens, consent untouched — consent is out of scope for this phase, no consent paths touched).

## Verdict

No blockers. The enums-only contract holds end to end, every failure mode I can construct falls back to the catalogue scene, and the room layout keeps video/PiP/call-bar/transcript uncovered on both width paths. Four HIGH items below are real but non-shipping-blocking: one half-wired selection path, one stale-state path, one misleading diagram visual, one mobile hydration mismatch. Four INFO notes are polish.

### Categories with explicitly no findings

- **Model/transcript free text reaching the screen: NO FINDINGS.** `refineCallScene` output schema (`lib/call-scene-ai.ts`) is `order` (slide-kind enum array), `liveQuestion` (int), `focus` (plan/pattern/alternative/nodes/checklist/chapter enums only; `z.never()` when an allowlist is empty). `applyFocus` re-validates every value against per-request allowlists derived from the attached scene model and drops unknowns while keeping the rest. Transcript lines are prompt-only, 6-line/200-char capped, BANNED-excluded, and never echoed into any slide — `applyEmphasis` only reorders catalogue slides and re-points `live` at a catalogue question. The `Transcript` panel rendering `line.text` is the required live-transcript feature, not model output. Grep confirms no `$`-amount/price/date/ISO-date literals in any phase file.
- **Fallback on every failure mode: NO FINDINGS.** Missing `AI_GATEWAY_API_KEY` → catalogue; `generateText` throw / zod parse failure on hallucinated ids / 4000ms timeout race → `catch` → catalogue; `sceneIsSafe` rejection → catalogue (both in `applyFocus` and the route guard); `request.json()` throw → 400; Convex throw → `card = null` → catalogue scene; unknown plan → catalogue + no model; banned card → `buildPlanScene` returns null → route attaches nothing and the client still renders the catalogue deck; empty slides from fetch → `MingRoom` discards (`next.slides.length === 0` guard). BANNED is `new RegExp(..., "i")` (no `g` flag), so repeated `.test` calls are stateless — no lastIndex flakiness.
- **Mobile overlap at 390px / 1440px: NO FINDINGS.** `BrandFrame` (`maxWidth 46%`, top-left, `pointer-events: none`) and floating `GenDeck` (`min(220px, 42%)`, `maxHeight 46%`, `overflow auto`) are absolutely positioned inside the media-canvas container only; PiP is bottom-right — no corner collisions. `CallWhiteboard`, stacked `GenDeck` (narrow), `ResourceBoard`, and panels are all normal flow; narrow path is a single column (video → deck → whiteboard → board → panels → transcript). Narrow touch targets are 44px (`touch()` in whiteboard, `navBtn(narrow, …)` in visuals, call bar already 44px).
- **Hook/effect + stale-response handling in MingRoom: NO FINDINGS.** The genui fetch effect debounces 900ms, keys in-flight replies with `mine !== sceneReq.current`, aborts on cleanup, re-checks `controller.joined(call)`, validates `next.slides`, and stamps remote scenes per session (`remote.session === session && remote.stamp === sceneStamp`), so late replies for older plans/sessions are dropped. `lines` is component state (identity changes only on Daily transcript events), not a per-render allocation — no effect storm. All `useState` calls in `CallWhiteboard`/`GenDeck`/`ResourceBoard` precede their early returns — no conditional-hook violation.
- **Repo invariants: NO FINDINGS.** `CASE_STUDIES` untouched and empty; token check `^[a-f0-9]{32}$` preserved; no Tavus/Daily/Convex/email/SMS imports in `CallWhiteboard` (React + scene model + BANNED + theme tokens only); no import-time side effects; `emails/theme.ts` and `lib/content.ts` read-only.

## HIGH issues

### HIGH-01: Focus selection is stored but only `nodes` is ever rendered

**File:** `lib/call-scene-ai.ts:20-48`, consumed only at `components/draft/CallWhiteboard.tsx:111`
**Issue:** `applyFocus` carefully validates six fields (`plan`, `pattern`, `alternative`, `nodes`, `checklist`, `chapter`), and `deckSignature` (`components/draft/CallVisuals.tsx:148`) stringifies `focus` so the deck resets — but no component reads `focus.plan`, `focus.pattern`, `focus.alternative`, `focus.checklist`, or `focus.chapter` for rendering. The whiteboard consumes only `focus.nodes` (the "On the call" marker). The model can "select among allowlisted scene elements" all day and the visitor sees nothing change except a deck index reset and node badges. This is a half-wired data path: either dead weight shipped as done, or the visible transform the brief demanded is missing.
**Fix:** Either consume the selection (e.g. order whiteboard nodes by `focus.nodes` — already done — plus surface `focus.pattern`/`focus.alternative` as the highlighted shape/pattern in `GenDeck`/`CallWhiteboard`), or narrow the schema to what is rendered (`nodes` only) and drop the unconsumed fields:
```ts
// option A — render what the model picked:
const focusAlt = scene.focus?.alternative;
// in the shapes slide body: emphasize the focused alternative alongside `chosen`
```

### HIGH-02: Whiteboard pin/selection state goes stale when the scene changes

**File:** `components/draft/CallWhiteboard.tsx:104-109`
**Issue:** `selectedId` and `pinnedIds` initialise once from `initialSelectedId`/`initialPinnedIds` filtered against the *first* render's nodes, and are never re-validated when `scene` changes (plan switch, new beats, new draft). A pinned id from plan A lingers in state after plan B lands: it renders nothing (the `ordered` derivation filters against current nodes, so no crash and no wrong label), but the stale ids accumulate, and switching back to plan A silently resurrects old pins the visitor may have forgotten. `selectedId` is benign (falls back to the placeholder via `?? null`), but `pinnedIds` is user-visible state that no longer reflects what is on screen.
**Fix:**
```tsx
useEffect(() => {
  setPinnedIds((current) => current.filter((id) => nodes.some((node) => node.id === id)));
  setSelectedId((current) => (current && nodes.some((node) => node.id === current) ? current : null));
}, [model]);
```
or derive both from props with a key on the section (`key={scene.planId}`) if remount-on-plan-change is acceptable.

### HIGH-03: SVG edge lines connect invisible coordinates — the diagram has no node glyphs

**File:** `components/draft/CallWhiteboard.tsx:120-150`
**Issue:** `whiteboardPoints` computes layout coordinates and edges render as `<line>` elements between them, but nodes themselves render as HTML `<button>`s in a separate flex column/row — there is nothing drawn at the line endpoints inside the SVG. Sighted visitors see abstract floating lines whose endpoints correspond to no visible mark, while the buttons they actually tap sit elsewhere. The visual therefore implies node-to-node connections that cannot be traced on screen; the screen-reader path (hidden edge-text list) is the only complete representation. For a component whose purpose is an *architecture diagram*, lines detached from their nodes are misleading, not decorative.
**Fix:** Draw a glyph per node at its layout point inside the SVG (e.g. `<circle>`/`<rect>` + `<text>` label, `aria-hidden` since the buttons are the operable targets), so each line visibly terminates at its two nodes:
```tsx
{ordered.map((node) => {
  const p = pointFor(node.id);
  return (
    <g key={node.id} aria-hidden="true">
      <circle cx={p.x} cy={p.y} r={10} fill={colors.violet600} />
      <text x={p.x} y={p.y + 26} textAnchor="middle" fontSize={10} fill={colors.ink}>{node.label}</text>
    </g>
  );
})}
```

### HIGH-04: Mobile first paint hydrates the wrong layout (SSR wide → client narrow)

**File:** `components/draft/MingRoom.tsx:91-99` (pattern), extended by this phase at `components/draft/CallWhiteboard.tsx:16-32` and `components/draft/CallVisuals.tsx:165-171`
**Issue:** `useNarrow` defaults to `false`, so the server always emits the wide tree (floating `GenDeck` over the media canvas, `data-layout="side"` whiteboard, desktop paddings). On a 390px viewport the client flips to narrow after hydration: floating deck unmounts, stacked deck + `data-layout="stacked"` whiteboard mount, touch sizes change. That is a hydration content mismatch on every mobile load (React warning + visible re-layout shift of the call stage), and this phase widens the blast radius by adding more narrow-dependent markup (whiteboard layout points, deck frame mode). Pre-existing pattern, but the phase's own 390px requirement now depends on the post-hydration tree, not the served one.
**Fix:** Render the width-dependent regions only after mount (two-pass: `const [mounted, setMounted] = useState(false)` + `useEffect(() => setMounted(true), [])`, render the narrow-sensitive subtrees when mounted), or move the narrow switch to CSS (`@media` classes) instead of JS branching for layout-affecting props. At minimum add `suppressHydrationWarning` on the layout-switching containers with a comment documenting the accepted shift.

## INFO notes

### IN-01: `ResourceBoard` initial open item never follows scene changes

**File:** `components/draft/CallVisuals.tsx:214`
**Issue:** `useState(items[0]?.id ?? null)` snapshots the first item id at mount; when the scene (and therefore `items`) changes, `open` can point at an id that no longer exists, leaving every row collapsed until the visitor taps. Harmless, mildly confusing after a plan switch.
**Fix:** Track items identity: `const [open, setOpen] = useState<string | null>(items[0]?.id ?? null); if (open && !items.some((i) => i.id === open)) setOpen(items[0]?.id ?? null);` (render-phase adjustment, same pattern `GenDeck` already uses) or reset via `useEffect` on the item-id list.

### IN-02: `aria-pressed` on single-select node buttons overstates toggle semantics

**File:** `components/draft/CallWhiteboard.tsx:164`
**Issue:** Node buttons are single-select with no deselect (clicking the selected node keeps it selected), but `aria-pressed` announces a toggle button. Screen-reader users expect a second press to un-press. The pin buttons (line 179) use `aria-pressed` correctly since they genuinely toggle.
**Fix:** Use `aria-current="true"` (or `aria-selected` inside a `role="listbox"`/`radiogroup`) on the selected node button instead of `aria-pressed`.

### IN-03: Visually-hidden edge list relies on legacy `clip` without positioning

**File:** `components/draft/CallWhiteboard.tsx:205`
**Issue:** The 1px hidden `<ul>` uses `position: absolute` (good) with `clip: rect(0 0 0 0)` — the deprecated `clip` property; without `position` it would still take space, and some AT/browsers prefer the `clip-path: inset(50%)` sr-only idiom. Works today, fragile idiom.
**Fix:** Add `clipPath: "inset(50%)"` alongside `clip`, or adopt the standard sr-only style block.

### IN-04: `sceneModel` ships full draft text to the browser though only nodes/edges render

**File:** `app/api/meetings/genui/route.ts:52-53`, `components/draft/CallWhiteboard.tsx:95`
**Issue:** The route attaches the whole `BuildPlanScene` (including `draftLines`, `confirmations`, `openQuestions`) to the JSON response, but the whiteboard reads only `title`/`nodes`/`edges`. Raw draft beats already surface via catalogue slides where designed to; the extra arrays expand the client-visible surface for no rendering purpose. Related: the whiteboard's client fallback `buildPlanScene(scene.planId)` (no draft) can resurrect a model the route deliberately omitted for a banned card — currently harmless (flow steps are static catalogue text and `visibleModel` re-filters), but the two code paths disagree on what "omitted" means.
**Fix:** Project the scene model to `{ title, nodes, edges, patterns }` before attaching in the route, and pass the draft through (or explicitly document the catalogue-only fallback) in the whiteboard fallback so both paths share one omission semantic.

---

_Reviewer: Review23 (gsd-code-reviewer)_
_Depth: standard — full read of all six phase files plus BANNED/scene-model/room-effect context; no build/test/lint run (orchestrator-owned)._
