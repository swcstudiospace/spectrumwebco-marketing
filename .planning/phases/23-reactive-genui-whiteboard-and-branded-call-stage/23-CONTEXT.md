# Phase 23: Reactive GenUI Whiteboard and Branded Call Stage - Context

**Gathered:** 2026-10-11
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss)

<domain>
## Phase Boundary

The embedded room shows a branded stage and a floating deck that transforms with the call, an interactive architecture whiteboard built from the Phase 22 scene model, and Vercel AI SDK scene selection that reacts to the live transcript; it works on desktop and mobile without covering Ming or the call controls. Reads the Phase 22 scene model only (`lib/ming-build-plan-scene.ts` unless the Phase 22 plan files name another module — check `.planning/phases/22-meeting-link-contract-and-build-plan-scene-model/` first). No changes to convex/, lib/mailers.tsx, emails/, or docs (Phases 22/24/26 own them). No Tavus conversation, booking submission, live email/SMS, provider write or deployment in any task; browser smoke is optional and must not require a Tavus call.
</domain>

<decisions>
## Implementation Decisions

### Fixed contracts (do not change names)

- AI selection: `lib/call-scene-ai.ts` `refineCallScene(scene, lines)` keeps its signature and keeps using `generateText` + `Output.object` from `ai` 7.0.137 with `gateway(GENUI_MODEL || "openai/gpt-4.1-mini")`. The schema stays enums-only: the existing `Emphasis` (`order: SCENE_KINDS enum array`, `liveQuestion: int -1..12`) plus one optional `focus` object naming allowlisted scene elements only (plan id enum of the five BUILD_PLANS ids, pattern ids from the scene model, `alternative: "a" | "b" | null`, node ids as strings filtered to ids present in the scene, checklist index int, chapter slug enum from `lib/camera-deck`). The model writes no free text that reaches the screen.
- Fallback: any failure, 4000ms timeout, missing `AI_GATEWAY_API_KEY`, or refined scene failing `sceneIsSafe` returns the deterministic catalogue scene unchanged. Transcript lines tripping BANNED never enter the prompt (existing 6-line / 200-char caps stay).
- Route: `app/api/meetings/genui/route.ts` POST keeps the 32-hex token check, `draft:publicCard` load with null-on-error, requested-plan-first resolution, 8-line transcript cap, and the `sceneIsSafe(refined) ? refined : scene` guard. It additionally forwards the scene-model selection (plan/pattern/alternative/nodes/checklist/chapter) so the whiteboard and deck render from the same scene object.
- Whiteboard: new `components/draft/CallWhiteboard.tsx` renders the scene-model architecture diagram as accessible SVG (one `<button>` per node, never raw SVG text nodes as the only target), `tap a node -> its role`, `pin an item`, `ask Ming about it` through the existing `AskMing` channel (`onAsk("Can we look at <label>?")`). No freehand drawing and no free text entry stored on the card. `components/draft/MingRoom.tsx` mounts it in both the narrow (stacked, non-floating) and wide (alongside the stage, never over the video) paths; `ResourceBoard` stays as the expandable-rows companion.
- Brand tokens: `BrandFrame` and the deck read `site.brand`, `site.tagline`, `site.location` from `lib/content.ts` and `colors` / `fonts` / `brand.logo` from `emails/theme.ts` (read-only; Phase 23 does not edit either file). The case-study slide renders only when `caseStudyForPlan` returns a consented, BANNED-clean row; the empty `CASE_STUDIES` catalogue renders nothing (asserted, not assumed).
- Layout: `useNarrow` (`(max-width: 640px)`) keeps driving the narrow/wide switch, so 390px takes the stacked path and 1440px the floating path. Floating overlays keep `maxWidth 46%` (BrandFrame) / `min(220px, 42%)` with `maxHeight 46%` (GenDeck) over the media canvas only; panels and whiteboard stay in normal flow beside/below the video and never cover the call bar or transcript. Narrow touch targets keep `minHeight 44`.

### Claude's Discretion

Exact `focus` field shape (flat vs nested) provided every value stays an enum/index into scene data; whether pin state is local `useState` or lifted to MingRoom; deck transform triggers beyond beats/plan/checklist progress (e.g. chapter cue); test structure (mirror `lib/call-scene-ai.test.ts` and `app/api/meetings/genui/route.test.ts` mock patterns).
</decisions>

<code_context>
## Existing Code Insights

- `lib/call-scene.ts`: `SCENE_KINDS`, `CallScene`/`SceneSlide`/`BoardItem` types, `buildCallScene` (catalogue scene from plan + beats + chapter + consented study), `applyEmphasis` (reorder + live question, BANNED-guarded, returns input on no-op), `sceneIsSafe`/`sceneStrings` over BANNED from `convex/lib/draft.ts`.
- `lib/call-scene-ai.ts`: `Emphasis` zod schema (`order`, `liveQuestion`), gateway model, untrusted-transcript instructions, 4000ms `Promise.race` timeout, catch-all fallback to `scene`.
- `app/api/meetings/genui/route.ts` + `route.test.ts`: token guard, Convex null-on-error, plan resolution, banned-model-scene drop; tests mock `@/lib/convex/server` and `@/lib/call-scene-ai`.
- `components/draft/MingRoom.tsx`: `useNarrow`, `AskMing`/`ShowChapter` types, `ChapterStage`, orbit flex layout (stage column + aside panels, stacked on narrow), GenDeck floating only when `scene && !narrow`, `ResourceBoard` in the aside, 900ms-debounced `/api/meetings/genui` fetch with stamp guard.
- `components/draft/CallVisuals.tsx`: `BrandFrame` (absolute top-left, pointer-events none), `GenDeck` (signature-reset index, Prev/Next + Ask-this), `ResourceBoard` (expandable rows + Ask-Ming), `navBtn(narrow, disabled)` 44px pattern.
- `components/draft/OrbitPanels.tsx`: plan/chapter panels from `lookupPlan`, normal-flow aside, never overlaying video.
- `lib/case-studies.ts`: `CASE_STUDIES` is empty; `caseStudyForPlan` returns null for unconsented, unknown-plan or BANNED-tripping rows.
- Test runner: `vitest.config.mts` includes only `convex/**/*.test.ts`, `lib/**/*.test.ts`, `app/**/*.test.ts` — component tests MUST live in `lib/` or `app/` as `.test.ts` files (`.test.tsx` is not matched). No testing-library/jsdom installed: assert static markup via `react-dom/server` `renderToStaticMarkup` plus pure-helper unit tests. Never add a test dependency for this phase.
- AGENTS.md: this Next.js has breaking changes — read `node_modules/next/dist/docs` before route/page work.
</code_context>
<specifics>
## Specific Ideas

- The whiteboard node positions come from a pure helper kept import-light (no Daily, no Convex) so a `lib/*.test.ts` file can import the component and the helper under the node environment.
</specifics>

<deferred>
## Deferred Ideas

- Freehand drawing or free text entry on the whiteboard (explicitly out: brief item 8 is an interactive resource surface, not shared drawing).
- Browser-based smoke beyond static markup (optional; must not require a Tavus call).
</deferred>
