# Phase 34: In-Room Presentation Cues and Speech Guard - Pattern Map

**Mapped:** 2026-10-13
**Files analyzed:** 26 (new or modified)
**Analogs found:** 26 / 26 (each file's own current code, or a sibling in the same layer, is the analog; nothing needs a pattern from outside the repo)

Every analog path below is git-tracked (`git ls-files` checked for all of them, harness files included). Nothing is a mirror path. Line numbers are as read on `gsd/live-launch` on 2026-10-13. Verify them again before editing, because a wave may already have moved them.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `lib/camera-deck.ts` | utility (pure reducer) | transform / event-driven | own `openChapter`/`reportChapterPick`/`slideView` (`:36-39`, `:94-97`, `:121-136`); `lib/room-focus.ts` `nextRoomFocus` | exact |
| `lib/camera-deck.test.ts` | test | transform | own `:88-110` page sweep, `:138-181` `slideView` suite | exact |
| `lib/room-events.ts` | utility (parser + display guard) | transform | own `parseRoomMessage` `:66-94`; `cleanBeat` `convex/lib/draft.ts:130-135`; `lib/call-scene.ts:2` (client `BANNED` import) | exact |
| `lib/room-events.test.ts` | test | transform | own `:54-67`, `:124-131` | exact |
| `lib/room-session.ts` | model (type) | request-response | own `BrowserRoom` `:1` | exact |
| `lib/room-session.test.ts` | test (fixture only) | — | own `:13` | exact |
| `convex/lib/room.ts` | utility (pure rules, shared Convex/page) | transform | own `roomAccess` `:25-33`, `JoinResult` `:42-44`; `cleanBeat` for never-throw parsing | exact |
| `convex/room.ts` | controller (Convex action) | request-response | own `joinRoom` `:139-208`, env read `:174` | exact |
| `convex/meetings.test.ts` | test (convex-test) | request-response | own `describe("browser room")` `:1507-1540`, adopted `:1739-1757`, env setup `:153-166` | exact |
| `components/draft/MingRoom.tsx` | component (client) | event-driven | own chapter state `:637-648`, `showChapter`/report/hide `:767-792`, `appMessage` `:932-942`, `sharingRef` `:663-665`, three render sites `:226`, `:454`, `:1492` | exact |
| `components/draft/OrbitPanels.tsx` | component (comment only) | — | own `:21-25` | exact |
| `lib/tavus-drift.ts` | utility (pure diff) | transform | own `default_face_id` row `:251-253`, `set("documents")` `:280`, `unknown`/`compare` `:90-97` | exact |
| `lib/tavus-drift.test.ts` | test | transform | own `FIELDS` `:114-145`, all-ok `:160-165`, all-unknown `:180-218` | exact |
| `scripts/tavus-pal.mjs` | config / operator script | batch / file-I/O (HTTP) | own `upsertPresentations` `:1073-1086`, skip branch `:1186-1191`, output `:1240-1257`, `checkDrift` `:1260-1370`, `tsImport` loader `:4-14` | exact |
| `scripts/convex-env.mjs` | config | batch | own `KEYS` `:4-15` | exact |
| `.env.example` | config | — | own Tavus block `:38-49` | exact |
| `MEETINGS-SETUP.md` | docs | — | own `TAVUS_PAL_ID` lines `:72-77`, `:87`, `:95`, `:103`, `:141`, `:161-168` | exact |
| `lib/env-example.test.ts` | test (must pass unchanged) | — | itself | n/a |
| `lib/tavus-pal-script.test.ts` | test (must pass unchanged) | — | itself (`:66-84` dry-run budget) | n/a |
| `qa-harness/stubs/daily-js.ts` | test stub | event-driven | own `stopSharing` `:233-241`, `participants()` `:300-310`, hooks `:333-354` | exact |
| `qa-harness/stubs/convex-react.ts` | test stub | request-response | own join fixture `:37-49` | exact |
| `qa-harness/run.mjs` (QA_CUES rewrite) | test runner | event-driven | own `cueCells` `:969-1114` | exact |
| `qa-harness/run.mjs` (new QA_SPEECH) | test runner | event-driven | `cueCells` structure plus `transcript-follows` log reads `:700-770`; switch block `:1303-1308` | role-match |
| `qa-harness/checks.mjs` | test check | transform | own `pipClearance` slide selector `:395` | exact |
| `qa-harness/README.md` | docs | — | own Run block `:127-195`, evidence `:260-279`, check list `:225-226` | exact |

`qa-harness/` means `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/`.

`checks.mjs`, `OrbitPanels.tsx` and `lib/room-session.test.ts` are not in CONTEXT's file list, but the cutover breaks or orphans them. See Gotchas G1 to G3.

---

## Pattern Assignments

### `lib/camera-deck.ts` (pure reducer, transform)

**Analog:** the file itself. Keep its style: module-level allowlist sets, small exported pure functions, a comment block above each one, no React and no call object.

**Existing primitives to reuse** (do not hand-roll):

```ts
// :10-12
const SLUGS = new Set(CAMERA_CHAPTERS.map((chapter) => chapter.slug));
const PAGES: Record<string, number> = Object.fromEntries(CAMERA_CHAPTERS.map((chapter) => [chapter.slug, chapter.pages]));
const MAX_PAGE = 30;

// :19-23  allowlist gate: every slug that can reach an iframe src passes here
export function chapterSlug(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const slug = value.trim().toLowerCase().replace(/\.pdf$/i, "");
  return SLUGS.has(slug) ? slug : null;
}

// :36-39  visitor pick entry point
export function openChapter(slug: string): CameraDeck | null {
  const safe = chapterSlug(slug);
  return safe ? { slug: safe, page: 1 } : null;
}

// :41-49  page clamp, already per chapter; keep it private, deckCue calls it
function pageNumber(value: unknown, slug: string | null): number { ... }
```

**Code to delete (clean cutover, D-02):** `DeckDecision` (`:16-17`, its only consumer is `applyDeckCue`), `slugFromUrl` (`:51-55`), `slugFromArgs` (`:57-70`), and the comment plus `applyDeckCue` (`:71-89`). The current fallback chain at `:84-88` is the shape `deckCue` keeps, minus the name gate and the named-slug branch:

```ts
// :81-88 (current; the part to keep is the fallback chain + clamp)
  const tool = name.trim().toLowerCase();
  if (tool === "canvas_stop") return null;
  if (tool !== "canvas_show_page") return undefined;
  const named = slugFromArgs(args);
  if (named) return { slug: named, page: pageNumber(args?.page ?? args?.page_number, named) };
  const fallback = chapterSlug(current?.slug) ?? chapterSlug(activePlanId);
  if (!fallback) return undefined;
  return { slug: fallback, page: pageNumber(args?.page ?? args?.page_number, fallback) };
```

**Stage helpers (D-03):** model the pure transition functions on `lib/room-focus.ts:22-32` (a typed params object in, a decision out, no side effects) and on `reportChapterPick` (`:94-97`). Suggested shape (CONTEXT leaves names to the planner):

```ts
export type StageDeck = { pick: CameraDeck | null; cue: CameraDeck | null };
export const EMPTY_STAGE: StageDeck = { pick: null, cue: null };
export const shownChapter = (deck: StageDeck) => deck.cue ?? deck.pick;
export function pickChapter(deck: StageDeck, slug: string): StageDeck   // openChapter; unknown slug returns deck unchanged (same object)
export function hideStage(): StageDeck                                   // both slots null
export function cueStage(deck: StageDeck, cue: CameraDeck | undefined): StageDeck // undefined returns same object; never touches pick
export function shareEnded(deck: StageDeck): StageDeck                   // cue null only; return same object when cue already null
```

Return the same object when nothing changes. React bails out of a `setState` whose updater returns the previous value, and the `[chapter]` effects in MingRoom (`:781-785`, `:818-824`) then do not re-fire.

**`deckCue` (D-09):** follow the RESEARCH sketch, but look the id up with `Object.prototype.hasOwnProperty.call(documents, id)` instead of `Object.hasOwn`. `tsconfig.json` targets ES2017 with `lib: esnext`, so `Object.hasOwn` type-checks, but it needs Safari 15.4+. That is the same old-Safari concern that rules out lookbehind (RESEARCH A3).

**Comment rewrite:** replace `:71-74`, and refresh the `:98-104` block, whose last line says "nothing here changes the deck contract".

---

### `lib/camera-deck.test.ts` (test)

**Analog:** the file itself. Keep the exhaustive sweep at `:88-110` and rebuild its `routes` table on `deckCue`:

```ts
// :88-110 (current shape to keep)
    const asked: unknown[] = [undefined, null, "", "abc", Number.NaN, Number.POSITIVE_INFINITY, -1, 0, 0.5, 1, 1.9, 2, 5, 6, 6.5, 7, 30, 31, 400, "2", "7", "1e3"];
    for (const chapter of CAMERA_CHAPTERS) {
      const routes: [Record<string, unknown>, { slug: string; page: number } | null, string | null][] = [ ... ];
      for (const [args, current, activePlanId] of routes) {
        for (const page of asked) {
          for (const key of ["page", "page_number"]) {
            const deck = applyDeckCue("canvas_show_page", { ...args, [key]: page }, current, activePlanId);
            expect(deck?.slug, `${chapter.slug} ${key}=${String(page)}`).toBe(chapter.slug);
            ...
```

The new routes are: mapped (`documents = { [id]: chapter.slug }`, nothing shown), unmapped with the chapter shown, and unmapped with the chapter as `activePlanId`.

- The title-clamp test at `:33-40` also calls `applyDeckCue`. Move it to `deckCue` with a mapped id.
- The only legal home for the literal names `canvas_show_page`/`canvas_stop` is one negative test here (D-02). With no `document_id`, those calls go through `deckCue` and `cueStage` and must return the same `StageDeck` object.
- `parseChapterDocuments`/`formatChapterDocuments` cases go here as well, importing `@/convex/lib/room` (the `node` project already resolves `@/convex/...`; `lib/call-scene.ts:2` does the same).
- Keep the `reportChapterPick` (`:112-136`) and `slideView` (`:138-181`) suites unchanged.

---

### `lib/room-events.ts` (parser + speech guard, transform)

**Analog for the tool-call change:** `:71-75`. Drop `name` from the variant, keep the non-empty-name gate:

```ts
// :27 (type) and :71-75 (current)
  | { kind: "tool_call"; name: string; arguments: Record<string, unknown> | null }
  if (event === "conversation.tool_call") {
    const name = str(props.name);
    // The transcript ignores tool calls. The arguments stay so the notes page can open the chapter she started.
    return name ? { kind: "tool_call", name, arguments: toolArguments(props.arguments) } : OTHER;
  }
```

**Analog for the guard:**
- `cleanBeat` in `convex/lib/draft.ts:130-135` (normalise, then `BANNED.test`);
- the client-side import in `lib/call-scene.ts:2`: `import { BANNED, cleanBeat } from "@/convex/lib/draft";`.

`BANNED` (`convex/lib/draft.ts:25-37`) is a non-global `"i"` RegExp, so `.test` is stateless. Never build a `g` copy of it: a `g` regex carries `lastIndex` state between `.test` calls.

```ts
// convex/lib/draft.ts:26-37
export const BANNED = new RegExp(
  [
    "\\$",
    "\\b(?:price|rate|cost|week|dollars?|aud|usd|bucks|ballpark)\\b",
    ...
  ].join("|"),
  "i",
);
// :80
  blocked: "I can't put a price or a date on the card. Ove confirms that in writing.",
```

**Cache:** a module-level `WeakMap<TranscriptLine, SpeechPart[]>`. `applyRoomMessage` (`:100-123`) replaces only the changed line object (`next[at] = { ...current, text: ... }`), so cached entries for unchanged lines stay valid, and nothing in the file mutates a line.

**Header comment** (`:1-2`, "Pure and dependency-free"): after the `BANNED` import the file is still pure but no longer dependency-free. Update the sentence.

---

### `lib/room-events.test.ts` (test)

**Analog:** the file itself.
- `:54-67` (`"keeps a tool call's name and its parsed arguments"`) and `:128` both use `canvas_show_page`/`canvas_stop` and assert `name` in the result. Rewrite them with a neutral fixture name (for example `present_document`) and drop `name` from the expected objects.
- New guard tests follow the `describe`/`it` style here. The fixture builders `streaming(...)`/`utterance(...)`/`feed(...)` (`:5-18`) are what you need for the streaming-growth case: feed growing streaming events, then call `speechParts` on each resulting line.

---

### `lib/room-session.ts` / `lib/room-session.test.ts` (type + fixture)

```ts
// lib/room-session.ts:1 (current)
export type BrowserRoom = { url: string; name: string; conversationId: string };
// lib/room-session.test.ts:13 (current fixture; breaks tsc once the field is required)
const room: BrowserRoom = { url: "https://isolated.invalid/room", name: "Visitor", conversationId: "conversation-A" };
```

D-08 makes `chapterDocuments: Readonly<Record<string, string>>` required on `BrowserRoom`. The fixture at `:13` needs `chapterDocuments: {}`. The spreads at `:107` and `:128` inherit it.

---

### `convex/lib/room.ts` (pure rules)

**Analog:** the file itself. The header comment at `:1-2` says "Pure and dependency-free so the Convex claim and the page button apply the same rules". Importing `PLAN_IDS` from `./draft` keeps it pure (`draft.ts:1` imports only a type). Adjust the wording.

```ts
// :42-44 (current)
export type JoinResult =
  | { ok: true; url: string; name: string; conversationId: string }
  | { ok: false; reason: JoinFailure; opensAt?: number };
```

- Add `chapterDocuments?: Record<string, string>` to the ok branch.
- For the never-throw parser, copy the defensive style of `toolArguments` (`lib/room-events.ts:41-50`) and `slideView` (`lib/camera-deck.ts:121-136`): typed guards, skip what does not fit, no exceptions.
- Use `Object.create(null)` for the result (D-07). Convex serializes null-prototype objects: `isSimpleObject` in `node_modules/convex/dist/esm/common/index.js:42-45` accepts `prototype === null`.

---

### `convex/room.ts` (Convex action, request-response)

**Analog:** the three ok returns and the existing env read.

```ts
// :145
    if (claim.state === "open") return { ok: true, url: claim.url, name: claim.name, conversationId: claim.conversationId };
// :166
        return { ok: true, url: found.url, name: firstName(meeting.name), conversationId: found.id };
// :174  env-read pattern
    const base = (process.env.SITE_URL || meeting.siteUrl).replace(/\/$/, "");
// :206
    return { ok: true, url: conversation.url, name: firstName(meeting.name), conversationId: conversation.id };
```

- Parse once at the top of the handler (`:141`). Then spread `...(Object.keys(map).length ? { chapterDocuments: map } : {})` into each of the three returns. The conditional spread is the same idiom as `:144` (`...(claim.opensAt ? { opensAt: claim.opensAt } : {})`).
- Import `parseChapterDocuments` next to `roomAccess` in the existing `./lib/room` import (`:5`).

---

### `convex/meetings.test.ts` (convex-test)

**Analog:** `describe("browser room")` at `:1507`.
- New room: `:1517`. Rejoin: `:1538`, the same test after a refresh. Adopted uncertain room: `:1739-1757` (needs `tavusHangs = 1`, then `roomList = [...]`, then `vi.setSystemTime(Date.now() + 91_000)`).
- Env setup lives in the top-level `beforeEach` (`:153-166`):

```ts
  process.env.TAVUS_PAL_ID = "pal_1";
  delete process.env.SITE_URL;
  delete process.env.TAVUS_OUTBOUND_PAL_ID;
```

Add `delete process.env.TAVUS_CHAPTER_DOCUMENTS;` there so the six existing `toEqual({ ok: true, url, name, conversationId })` assertions (`:1517, :1538, :1569, :1603, :1698, :1819`) stay exact and the new test cannot leak. Set the variable inside the new test only, following the in-test `process.env.TAVUS_OUTBOUND_PAL_ID = "pal_voice"` style at `:1064`. The ref type at `:70-74` (`{ ok: boolean; url?: string; ... }`) does not need `chapterDocuments`, because `toEqual` is untyped on the expected side.

---

### `components/draft/MingRoom.tsx` (client component, event-driven)

**Analog:** the file itself. Every change replaces an existing site. Do not add parallel state.

**State (D-04).**
- `:637` becomes `useState<StageDeck>(EMPTY_STAGE)`, then `const chapter = shownChapter(deck)`.
- Every reader of `chapter` keeps reading it: `presenting` `:648`, `sceneStamp`/`localScene` `:669-670`, `regularFrameShown` `:698`, frame-focus layout effect `:799-816`, hide-focus effect `:818-824`, genui fetch `:1029`/`:1039`, attach effect `:1071-1074`, `frameShown`/`compactFrameShown` `:1161-1162`, `ChaptersPanel` `:1198`, `PlanPanel` `:1224`, frames `:1371-1420`.
- Import line `:18`: drop `applyDeckCue` and add the new helpers. Line `:7` already imports from `@/convex/lib/room`.

**Visitor pick, report, hide (keep the contract):**

```ts
// :767-779
  const showChapter = useCallback<ShowChapter>((slug) => {
    const next = openChapter(slug);
    if (next) {
      manualRef.current = true;
      frameFocusPending.current = true;
      if (!sharingRef.current) setOpenTab(null);
      setChapter(next);
    }
  }, []);
// :781-785
  useEffect(() => {
    const slug = reportChapterPick(manualRef.current ? "manual" : "cue", chapter?.slug ?? null);
    manualRef.current = false;
    if (slug) onChapterRef.current(slug);
  }, [chapter]);
// :789-792
  const hideChapter = useCallback(() => {
    hideFocusPending.current = chapter?.slug ?? null;
    setChapter(null);
  }, [chapter]);
```

Keep `showChapter` with `[]` deps (it is registered through `onShowChapter` at `:870-879`). Use `openChapter` for the early unknown-slug return, then call `setDeck((d) => pickChapter(d, slug))`.

**Cue path (D-09):**

```ts
// :932-942 (current)
        const appMessage = (event: DailyEventObjectAppMessage | undefined) => {
          if (!current()) return;
          setLines((previous) => current() ? applyAppMessage(previous, event) : previous);
          const message = parseRoomMessage(event?.data);
          if (message.kind !== "tool_call") return;
          setChapter((open) => {
            if (!current()) return open;
            const next = applyDeckCue(message.name, message.arguments, open, activePlanRef.current);
            return next === undefined ? open : next;
          });
        };
```

Read the map the way `syncView` (`:924-931`) reads the session: `controller.state.session?.chapterDocuments ?? {}`. Then compute `setDeck((d) => current() ? cueStage(d, deckCue(message.arguments, docs, shownChapter(d), activePlanRef.current)) : d)`.

**Share end (D-04).** Mirror the `sharingRef` layout effect at `:663-665`:

```ts
  const sharingRef = useRef(false);
  useIsoLayoutEffect(() => {
    sharingRef.current = sharing;
  }, [sharing]);
```

Use `useIsoLayoutEffect` (`:152`), not `useEffect`, for the true-to-false `shareEnded` transition. A passive effect lets one frame paint with the cue iframe showing and the main video blanked (`:1071`: `sharing ? screen : chapter ? null : face`) before the cue clears (G6). One previous-value ref in the existing effect is enough. Do not add a second mirror ref.

**Session leaving (D-04).** The not-joined branch of `changed()` (`:910-915`, next to `onShowChapterRef.current(null)` at `:914`) adds `setDeck((d) => (d.cue ? { ...d, cue: null } : d))` (or `shareEnded`).

**Join mapping (D-08):**

```ts
// :892 (current)
        return { url: result.url, name: result.name, conversationId: result.conversationId };
```

Add `chapterDocuments: result.chapterDocuments ?? {}`.

**Shared slide as frame (D-05):**

```ts
// :1312-1321 (current)
            <video
              ref={setMainVideo}
              autoPlay
              playsInline
              aria-hidden={presenting && !sharing ? true : undefined}
              aria-label={presenting && !sharing ? undefined : sharing ? "The slide Ming is sharing" : `Video of ${AGENT}`}
              style={sharing && layout?.frame ? { ...frame rect..., zIndex: 1 } : { ...inset 0... }}
            />
```

- Add `data-zone={sharing ? "frame" : undefined}`.
- Make the label `` `The slide ${AGENT} is sharing` `` plus `` `: ${chapterTitle(deck.cue.slug)}` `` when a cue is set. `AGENT` is `"Ming"` (`convex/lib/site.ts:4`), so the base string is unchanged.
- The `data-zone` and the label suffix both affect `checks.mjs` (G1).

**Speech render choke point (D-16).** The three sites to replace:

```tsx
// :225-229  page Transcript (light surface; secondary #7c7094)
            <span style={{ fontSize: 14, lineHeight: 1.45, color: line.final ? "#1a0f33" : "#665880" }}>
              {line.text}
              {line.final ? "" : " …"}
              {line.interrupted ? <em style={{ color: "#7c7094" }}> (interrupted)</em> : null}
            </span>
// :453-457  TranscriptPanel (glass; GLASS_TEXT_SECONDARY)
        {line.text}
        {line.final ? "" : " …"}
        {line.interrupted ? <em style={{ color: GLASS_TEXT_SECONDARY }}> (interrupted)</em> : null}
// :1491-1495  caption plate (glass)
                        <span>
                          {lastLine.text}
                          {lastLine.final ? "" : " …"}
                          {lastLine.interrupted ? <em style={{ color: GLASS_TEXT_SECONDARY }}> (interrupted)</em> : null}
                        </span>
```

- Copy the small file-local component style of `Notice` (`:189-192`): a function component taking `{ line, heldColor }` that renders the `speechParts(line)` fragments as React text nodes, never HTML (per the `:392` comment), with a space between parts.
- Only `{line.text}`/`{lastLine.text}` is replaced. The ` …` and `(interrupted)` siblings stay where they are.
- Keep the speaker labels (`:221-223`, `:449-451`, `:1487-1489`) and the `key`/`data-line-id` attributes unchanged (D-15: ids and scroll anchors unchanged).
- The `lines` state (`:609`) and the genui body (`:1029`) stay raw.

**Stale comment:** `:754-757` names `applyDeckCue`. Rewrite it for the cue slot.

---

### `components/draft/OrbitPanels.tsx` (comment only)

```ts
// :21-25
// Orbit panels on the stage. Pure functions of the same two feeds as the
// chapter frame in MingRoom (no AI SDK): `chapterSlug` carries the room
// (applyDeckCue/openChapter in MingRoom) and `planId`/`shapeChoice` carry the
```

The phase's static grep only covers the canvas names, but a clean cutover means no comment may name the deleted `applyDeckCue`. Replace it with the new cue helper's name.

---

### `lib/tavus-drift.ts` + `lib/tavus-drift.test.ts` (pure diff)

**Analog for the optional expectation:** the `default_face_id` row (`:251-253`):

```ts
    expected.defaultFaceId
      ? text("default_face_id", expected.defaultFaceId, pal.default_face_id)
      : unknown("default_face_id", "(unset)", "not compared: TAVUS_FACE_ID is not set"),
```

The new row follows it: unknown with `"not compared: TAVUS_CHAPTER_DOCUMENTS is not set"` plus the live value, when the expectation is absent. When `liveChapterDocuments === null` it is `unknown(field, ...)`; otherwise `compare(...)`. For the live rendering, format the live map through `formatChapterDocuments`, so the printed value is exactly what the operator would paste.

- **Import style for script-loaded libs:** `scripts/tavus-pal.mjs` loads `lib/tavus-drift.ts` through `tsImport` (`:4-14`). Libraries loaded that way use relative imports (`lib/content.ts:1`: `import { AGENT } from "../convex/lib/site";`). If `diffPal` parses the expected string, import `../convex/lib/room` relatively, not `@/convex/lib/room`.
- **Types:** `PalExpectation` `:16-40` gains `chapterDocuments?: string`. `PalLive` `:42-59` gains `liveChapterDocuments: Record<string, string> | null`.
- **Test fixtures that must change** (G4):
  - `live()` at `:83-109` needs `liveChapterDocuments`;
  - `FIELDS` at `:114-145` is an exact ordered list;
  - `"reports every field ok"` at `:160-165` asserts every row is `ok`, so the default `expected` needs a `chapterDocuments` string that matches the fixture's live map;
  - the all-null test at `:180-218` lists the exact unknown fields.

---

### `scripts/tavus-pal.mjs` (operator script)

**Loader (`:4-14`).** Add `load("../convex/lib/room.ts")` to the `Promise.all` and destructure `formatChapterDocuments` (and `parseChapterDocuments` if the script parses). Optionally derive `CHAPTERS` (`:699`, `["how-we-build", ...PLAN_IDS]`) from `CHAPTER_SLUGS` so the list has one source.

**Pairs instead of bare ids:**

```js
// :1073-1086 (current)
async function upsertPresentations() {
  try {
    const existing = await listTaggedDocuments();
    const ids = [];
    for (const name of CHAPTERS) {
      const id = await upsertPresentationDoc(name, existing);
      if (id) ids.push(id);
    }
    return ids;
  } catch (err) { ... return []; }
}
// :1186-1191 (current)
  let presentationIds = [];
  if (!skipDocuments) presentationIds = await upsertPresentations();
  else {
    const tagged = await listTaggedDocuments();
    presentationIds = CHAPTERS.map((name) => tagged.find((doc) => doc.document_name === name)?.document_id).filter(Boolean);
  }
```

Every downstream use takes ids: `:1192-1194` (merge into `documentIds`), `attachCapabilities(id, presentationIds)` `:1231` → `expectedSkills(presentationIds).length` `:1091`, `document_ids: presentationIds` `:1100`, the `Presentations:` line `:1251`. Derive `presentationIds = pairs.map((p) => p.id)` once, so none of these change.

**Output (D-11).** Analog `:1251-1257`:

```js
  console.log(presentationIds.length ? `Presentations: ${presentationIds.join(", ")}` : "Presentation: not attached");
  console.log(`System prompt: about ${Math.round(systemPrompt.length / 4)} tokens.`);
  if (!current) {
    const idVar = outbound ? "TAVUS_OUTBOUND_PAL_ID" : "TAVUS_PAL_ID";
    console.log(`Next: npx convex env set --prod ${idVar} ${id}`);
```

Print the two new lines beside `Presentations:`, outside the `if (!current)` block (every meet run, D-11), gated on `!outbound && pairs.length`. `--dry-run` exits at `:925` and `--check` exits inside `checkDrift` (`:1365`), so `main()` is already the provisioning-only path.

**`--check` row.** `checkDrift` (`:1260-1370`) already calls `listTaggedDocuments()` once at `:1316-1326` and keeps only names:

```js
    liveReadyDocumentNames = (await listTaggedDocuments())
      .filter((doc) => doc.status === "ready")
      .map((doc) => doc.document_name)
      .filter((name) => typeof name === "string");
```

Keep the filtered ready-docs array, derive both `liveReadyDocumentNames` and the chapter `{ id: slug }` map from it, and do not add a second list call. Add the expectation the way `defaultFaceId` is added at `:1335`: `...(env("TAVUS_CHAPTER_DOCUMENTS") && !outbound ? { chapterDocuments: env("TAVUS_CHAPTER_DOCUMENTS") } : {})`. The `env("NAME")` literal form is what `lib/env-example.test.ts:37` scans (G7).

---

### `scripts/convex-env.mjs`, `.env.example`, `MEETINGS-SETUP.md`

- `scripts/convex-env.mjs:4-15`: add `"TAVUS_CHAPTER_DOCUMENTS"` after `"TAVUS_MEMORY"`. Empty values are skipped by `:31-34` (`skip  KEY (not set)`).
- `.env.example:38-49`: add a blank `TAVUS_CHAPTER_DOCUMENTS=` in the Tavus block. It must stay blank: `lib/env-example.test.ts:80-87` allows values only for three names.
- `MEETINGS-SETUP.md`:
  - the `Next:` code block `:74-77` (add the second `Next:` line);
  - the Convex-keep paragraph `:87`;
  - the Sydney cutover step `:95` (`npx convex env set --prod --deployment loyal-scorpion-703 ...`);
  - the production ids `:103`;
  - the joinRoom return shape `:141` ("It returns `{ ok: true, url, name, conversationId }`": add the optional `chapterDocuments`);
  - the Convex env list `:161-168`;
  - the slides note `:116-117` (`TAVUS_SLIDES_TRIGGER`) is the natural place for one sentence on the screen-track signal and the id map.

---

### `qa-harness/stubs/daily-js.ts` (stub, event-driven)

**Analog:** `stopSharing` and `participants()`:

```ts
// :215  private shareOff = false;
// :233-241
  stopSharing(): void {
    this.shareOff = true;
    this.emit("participant-updated", { participant: { session_id: "ming" } });
    this.emit("track-stopped", { participant: { session_id: "ming" } });
  }
// :300-310
  participants(): Record<string, unknown> {
    const { face, slide } = canvases();
    const screen = !this.shareOff && window.__QA__?.screen === "playable" ? "playable" : "off";
    ...
    const screenVideo: TrackSlot = { state: screen, track: screen === "playable" ? capture(slide) : null };
```

- `startSharing()` sets `shareOn = true` and emits `participant-updated` then `track-started`.
- `participants()` becomes `this.shareOn || (!this.shareOff && QA.screen === "playable")`.
- `stopSharing()` must also clear `shareOn` (G8).

**Hook registration analog** (`:333-335`):

```ts
window.__qaStopSharing = () => {
  for (const call of liveCalls) call.stopSharing();
};
```

Add `__qaStartSharing` the same way, and declare it in the `Window` interface (`:13-23`). `cue(name, args)` at `:252-260` and `__qaCue(name, args)` at `:345-347` can keep their signature. The new cells pass a neutral name with `{ document_id, page }`, and only `cue-legacy-ignored` passes the old names.

---

### `qa-harness/stubs/convex-react.ts` (stub)

```ts
// :46
      return { ok: true, url: "https://qa.invalid/room", name: "QA Visitor", conversationId: "qa-conv-1" };
```

Add `chapterDocuments: { "qa-doc-how-we-build": "how-we-build", "qa-doc-video-intake": "video-intake", ... }` with all six slugs, in `id -> slug` order (the `parseChapterDocuments` output shape, which is what `joinRoom` returns).

---

### `qa-harness/run.mjs` — QA_CUES rewrite

**Analog:** `cueCells` (`:969-1114`). Keep the following.

The `recordScenarioError` helper (`:977-983`).

The fresh page per cell:

```js
    const page = await browser.newPage();
    try {
      await emulate(page, vp);
      const pageErrors = [];
      page.on("pageerror", (err) => pageErrors.push(`pageerror: ${String(err).slice(0, 200)}`));
      await page.goto(urlFor("live-plan"), { waitUntil: "networkidle0", timeout: 30000 });
      await driveState(page, "live-plan");
```

The continued-page pattern for a stop cell, with its own `pageerror` listener (`:1024-1052`, `cue-frame-stop` continuing `openPage`). `share-frame-stop` continues the `share-frame-open` 1440x900 page the same way.

The media and presenting reads:

```js
      const m = await mediaState(openPage);
      const presenting = await openPage.evaluate(() => document.querySelector("[data-room-stage]")?.getAttribute("data-presenting") === "true");
      const frameGone = await openPage.evaluate(() => document.querySelector('[data-zone="frame"]') == null && document.querySelector('[data-zone="pip"]') == null);
      const pass = mediaPass(m) && !presenting && frameGone && stopPageErrors.length === 0;
```

- The clamp cell at `:1053-1083` keeps its exact assertions (`st.title === "Chapter deck: Video intake"`, `src.endsWith("#page=1")`). Only the trigger changes, to `__qaCue("present_document", { document_id: "qa-doc-video-intake", page: 7 })`.
- `camera-error-alert` (`:1084-1111`) stays unchanged.
- The output stays `cue.json` (`:1113`).

The waits are `waitForFunction(() => document.querySelector('iframe[title^="Chapter deck:"]') != null)`. For `share-frame-open`, wait on `video[data-zone="frame"]` instead, because no iframe exists while sharing (`frameShown` requires `!sharing`, `:1161`).

### `qa-harness/run.mjs` — new QA_SPEECH proof

**Analog:** the `cueCells` skeleton for the per-scenario records and `writeFileSync(process.env.QA_OUT || join(resultsDir, "speech.json"), JSON.stringify({ errors, scenarios }, null, 2))`. Speak through the hook as in `:716`/`:738`:

```js
await page.evaluate(() => window.__qaSpeak?.("Scrolled-up note: this line must not pull the log down.", "pal"));
await page.waitForFunction(() => {
  const log = document.querySelector('#room-panel-transcript [role="log"]');
  return log != null && /Scrolled-up note/.test(log.textContent || "");
}, { timeout: 15000 });
```

Add the switch beside `:1303-1308`:

```js
if (process.env.QA_CUES) {
  await cueCells();
  await browser.close();
  server.close();
  process.exit(errors === 0 ? 0 : 1);
}
```

Read the caption from `[data-zone="caption"]` before opening any sheet (G9).

---

### `qa-harness/checks.mjs` (check)

```js
// :395
  const slideEl = document.querySelector('video[aria-label="The slide Ming is sharing"]');
```

This is an exact-match selector. Once D-05 appends `: <chapter title>`, a labelled slide stops matching and `pipClearance.slide` passes without checking anything. Change it to the prefix form `video[aria-label^="The slide Ming is sharing"]` and update `README.md:225-226`, which quotes it.

---

### `qa-harness/README.md` (docs)

Update the following:
- the `QA_CUES=1` Run entry `:186-194`;
- the evidence list `:276-279` (`cue-frame-*` files become the new cell names);
- a new `QA_SPEECH=1` entry (writes `speech.json`) beside it;
- the hooks list next to `__qaStopSharing` (`:155`) and `__qaSpeak` (`:172`), adding `__qaStartSharing`;
- the selector quote at `:226`.

---

## Shared Patterns

### Allowlist before any iframe `src`
**Source:** `lib/camera-deck.ts:19-23` (`chapterSlug`), `:41-49` (`pageNumber`), MingRoom `:1393`/`:1403` (`` src={`/ming/presentations/${chapter.slug}.pdf#page=${chapter.page}`} ``).
**Apply to:** `deckCue`, `pickChapter`, the client handling of `session.chapterDocuments` (re-validate every slug with `chapterSlug`, per D-08), and `parseChapterDocuments` (slug must be in `CHAPTER_SLUGS`).

### Banned-content guard
**Source:** `BANNED` and `cleanBeat`, `convex/lib/draft.ts:25-37,130-135`. Client import pattern from `lib/call-scene.ts:2`. Server transcript filter at `lib/call-scene-ai.ts:72` (`if (!who || !text || BANNED.test(text)) continue;`).
**Apply to:** `speechParts` only. `BANNED` itself is unchanged (CONTEXT Deferred).

### Never-throw parsing of untrusted input
**Source:** `toolArguments` (`lib/room-events.ts:41-50`), `slideView` (`lib/camera-deck.ts:121-136`), `isRecord`/`str` helpers (`lib/room-events.ts:36-38`).
**Apply to:** `parseChapterDocuments`, `deckCue`, `speechParts`.

### Optional result field kept out of exact equality
**Source:** `convex/room.ts:144` `...(claim.opensAt ? { opensAt: claim.opensAt } : {})`; drift `:251-253` optional `defaultFaceId`; script `:1335` `...(faceId ? { defaultFaceId: faceId } : {})`.
**Apply to:** `chapterDocuments` on `JoinResult` and `chapterDocuments` on `PalExpectation`.

### Operator-set config printed by the script
**Source:** `scripts/tavus-pal.mjs:1241` (`TAVUS_PAL_ID=${id}`) and `:1255` (`Next: npx convex env set --prod ${idVar} ${id}`); docs `MEETINGS-SETUP.md:74-77,95`.
**Apply to:** `TAVUS_CHAPTER_DOCUMENTS=<value>` plus its `Next:` line.

### Harness drives production paths only
**Source:** `stubs/daily-js.ts` hooks `:333-354`. Every hook emits a real Daily event shape; product code is never edited for QA (README).
**Apply to:** `__qaStartSharing`, the new cue and speech cells.

### Same-commit mirrors via layout effect
**Source:** MingRoom `:656-658` (`modeRef`), `:663-665` (`sharingRef`), `useIsoLayoutEffect` `:152`.
**Apply to:** the share-end transition.

## No Analog Found

None. The only new behaviour without a direct twin is sentence splitting in `speechParts`. Its building blocks (`BANNED`, normalisation as in `cleanBeat`) exist. Follow RESEARCH "Sentence-level speech guard": boundary `/[.!?]+(?=\s|$)/g`, lookahead only, `matchAll` or a manual `exec` loop on a local regex (never on `BANNED`).

## Planner Gotchas

- **G1, `checks.mjs:395` exact label match.** D-05's suffix breaks `video[aria-label="The slide Ming is sharing"]`, and `pipClearance.slide` then passes silently. Switch it to `^=`. Separately, the new `data-zone="frame"` on the main video makes `zoneRect("frame")` (`checks.mjs:392`) return the slide rect while sharing. That is intended (PiP must clear it, and the band check already exempts `frame` while presenting, `:164`), but the full-sweep `sharing` state is the first time a `frame` zone exists without an iframe. Run the full sweep, not only `QA_CUES`.
- **G2, stale `applyDeckCue` references outside the file list.** `components/draft/OrbitPanels.tsx:23` and `MingRoom.tsx:756` name the deleted function in comments. The phase grep (`canvas_show_page|canvas_stop`) will not catch them; add `applyDeckCue|slugFromArgs|DeckDecision` to the static check.
- **G3, `lib/room-session.test.ts:13`.** A required `chapterDocuments` on `BrowserRoom` fails `tsc` here. Add `chapterDocuments: {}`.
- **G4, drift test is exact.**
  - `FIELDS` (`lib/tavus-drift.test.ts:114-145`) is an ordered list.
  - The all-ok test (`:160-165`) requires every row `ok`.
  - The all-null test (`:180-218`) lists the exact unknown fields.
  - The new row's position in `diffPal` (`:247-282`) fixes where it goes in all three lists.
  - "Meet only" has no existing mechanism in `diffPal`: no row is profile-conditional today. Pick one and test it: either the script omits the expectation and passes `liveChapterDocuments: null` for `--outbound`, or the row is skipped for outbound. Do not leave the outbound check printing a meaningless unknown row by accident.
- **G5, `room-events.test.ts` also names the canvas tools.** `:55-64` and `:128` use `canvas_show_page`/`canvas_stop`. D-02 allows the names only in one negative test in `lib/camera-deck.test.ts` (plus the harness `cue-legacy-ignored` cell), so these must switch to a neutral name.
- **G6, share-end must clear before paint.** If the true-to-false `sharing` transition clears `cue` in a passive `useEffect`, one frame paints the cue iframe, and the attach effect (`:1071`) blanks the main video for that frame. Use `useIsoLayoutEffect` (pattern `:663-665`). `cue-share-stop` would also see a transient iframe if it polls early.
- **G7, env-example scan.** `lib/env-example.test.ts:34-40` scans `process.env.NAME`, `env.NAME` and `env("NAME")` in `lib app components emails convex scripts`. The new name is read in `convex/room.ts` and in the script, so `.env.example` must list it blank. A dynamic read (for example `process.env[key]`) would slip past the scan; keep it literal.
- **G8, stub share flags.** `stopSharing` sets `shareOff = true` permanently (`daily-js.ts:233-237`). `startSharing` needs its own `shareOn` flag that wins in `participants()`, and `stopSharing` must clear it, or `cue-share-stop` (start, then stop) never reports `off`. Each `participants()` call captures a fresh slide track (`:305`). That is existing behaviour and `attachTrack` tolerates it, but do not assert track identity.
- **G9, caption vs sheet in QA_SPEECH.**
  - The caption plate is hidden while a sheet is open or the alert shows (`captionSlot`, `MingRoom.tsx:1158`), and while presenting (`layout.caption` null).
  - At 390x844 (tabs mode), read `[data-zone="caption"]` textContent before opening the Transcript tab. `#room-panel-transcript [role="log"]` textContent is readable even while that container is `visually-hidden`.
  - The caption shows only the last line, so read it between the pal speak and the visitor speak.
  - `live-plan` URLs add `&transcript=1` (`run.mjs:97`), so the log already holds four fixture lines.
- **G10, existing harness copy must stay `BANNED`-clean.** QA_KEYBOARD speaks "Follow-up note N: the draft keeps the first release narrow and Ove confirms it in writing." (`run.mjs:716,797`), and the stub fixture turns are at `daily-js.ts:181-191`. They contain no banned term today. With the guard on, any future fixture containing "week", "rate", "cost" or "$" would render the placeholder and break the transcript-follow text matches.
- **G11, `BANNED` is non-global; keep it that way.** Splitting must use a separate local regex. Calling `.test` on a `g` regex built from `BANNED.source` would carry `lastIndex` across calls and miss matches.
- **G12, `__proto__` through Convex.** The null-prototype map serializes fine (`convex/dist/esm/common/index.js:42-45`). On the client, though, `jsonToConvex` rebuilds objects with `out[k] = ...` (`convex/dist/esm/values/value.js:174-176`), so a `__proto__` key is dropped or treated as a prototype set, not kept as an own key. Client lookups must be own-property only (`hasOwnProperty.call`), and the unit tests should call `deckCue` with plain objects, which is the shape the client actually receives.
- **G13, script dry-run stays offline.** `lib/tavus-pal-script.test.ts:66-84` runs `--dry-run --skip-documents` with every `TAVUS_*` var deleted and checks the token budget. The added `load("../convex/lib/room.ts")` must import cleanly under `tsImport`: `convex/lib/room.ts` will pull `./draft`, which only imports a type from `./recap`.
- **G14, `upsertPresentations` id consumers.** Five sites take bare ids (`:1091`, `:1100`, `:1192-1194`, `:1231`, `:1251`). Derive `presentationIds` from the pairs once instead of editing each site. `upsertPresentationDoc` returns `null` on failure (`:1069`); drop those before pairing so `formatChapterDocuments` never sees a null id.
- **G15, report effect identity.** `reportChapterPick` fires from `useEffect(..., [chapter])` with `manualRef` (`:781-785`). After the switch, `chapter` is derived (`cue ?? pick`). A cue clearing back to a still-set pick changes `chapter` with `manualRef` false, so it correctly does not report. That depends on the helpers returning the same object for no-op transitions; otherwise the hide-focus effect (`:818-824`) also re-runs needlessly.
- **G16, `MingRoom.tsx` has two owners.** Stage wiring (D-04, D-05, D-08) and speech rendering (D-16) both touch it, and `lib/room-events.ts` is shared by D-02 and D-14. Sequence those plans, or give each file one owner per wave (CONTEXT Claude's Discretion).

## Metadata

**Analog search scope:** `lib/`, `convex/`, `convex/lib/`, `components/draft/`, `scripts/`, `.env.example`, `MEETINGS-SETUP.md`, `node_modules/convex/dist/esm` (serialization rules only), and the phase-28 `qa-harness/` (`run.mjs`, `checks.mjs`, `entry.tsx`, `stubs/`, `README.md`).
**Files scanned:** 27
**Pattern extraction date:** 2026-10-13
