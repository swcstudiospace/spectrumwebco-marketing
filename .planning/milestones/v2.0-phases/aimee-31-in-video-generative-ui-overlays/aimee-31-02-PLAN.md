---
phase: 31
plan: 2
type: execute
wave: 2
depends_on:
  - aimee-31-01
files_modified:
  - components/draft/CallVisuals.tsx
  - components/draft/OrbitPanels.tsx
  - components/draft/CallAgenda.tsx
  - components/draft/CallWhiteboard.tsx
  - lib/call-visuals.test.ts
autonomous: true
requirements:
  - OVL-02
  - OVL-06
---

<objective>
Restyle the four panel components for frosted glass against the plan-01 token module, with the prop changes the UI-SPEC mandates. Runs parallel with plan 03 (MingRoom), which owns the stage, zones and sheets.

Purpose: Panels become translucent HUD surfaces with AA contrast and keep every toggle name, live region and empty state.
Output: Restyled CallVisuals, OrbitPanels, CallAgenda, CallWhiteboard and updated lib/call-visuals.test.ts.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-CONTEXT.md
@.planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-UI-SPEC.md
@components/draft/glass.ts
@lib/stage-float.ts
@components/draft/CallVisuals.tsx
@components/draft/OrbitPanels.tsx
@components/draft/CallAgenda.tsx
@components/draft/CallWhiteboard.tsx
@lib/call-visuals.test.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: CallVisuals glass restyle and prop changes</name>
  <files>components/draft/CallVisuals.tsx</files>
  <read_first>UI-SPEC Room component map rows for BrandFrame, GenDeck, ResourceBoard; Typography rules; Copywriting rows for identity label, Deck name, Plan empty line, Board empty line; components/draft/glass.ts exports</read_first>
  <action>Restyle CallVisuals.tsx on the glass tokens: BrandFrame loses its floating prop and in-flow variant and becomes the top-left identity plate (brand.logo 22x24 alt empty plus the name label from the AGENT constant rendered as AGENT middle-dot SI Solutions Architect, uppercase by CSS, wrapping to at most two lines within min(320, zoneW); the Spectrum Web Co wordmark and the Software Engineering Collective tagline leave the stage). GenDeck loses its floatingWidth prop, absolute variant and white scroll-cue gradient; it renders as a plain glass panel with section aria-label Call deck, no self-scrolling body and no floating-only tabIndex/role/aria-label wrapper attributes; its section keeps the slide title, counter and Previous/Next/Ask-this controls with glass pill styling. ResourceBoard becomes the On the board glass panel (nested rows with border only, chosen-shape 2px #c3aefc border). Replace the opaque panel style rgba(255,255,255,0.96) everywhere in this file with glass surfaces; drop fonts.sans/fonts.display references on the stage (fontFamily inherit); apply the three-size two-weight typography moves (Label 11/600, Body 13/400, Control 13/600, Heading 16/600 for the plan title, badge restyle for the 9px Chosen chip). Update the Plan empty-state line to Nothing on stage yet. Pick a chapter in Chapters and its shapes show here; keep the On stage now and no-Chosen-badge partial lines restyled. Keep deckSignature, nextBoardOpen and the GenUI scene contract untouched; no model free text reaches the screen; BANNED coverage unchanged.</action>
  <acceptance_criteria>BrandFrame has no floating prop and shows only mark plus name label; GenDeck has no floatingWidth prop and aria-label Call deck; no opaque white card remains; typography uses only 11/13/16 with weights 400/600.</acceptance_criteria>
  <verify>
    <automated>npx vitest run lib/call-visuals.test.ts</automated>
    <fails_when>Vitest fails because task 3 test updates are not yet applied; after task 3 it must pass.</fails_when>
  </verify>
  <done>CallVisuals panels are glass; removed props have no remaining call sites in this file.</done>
</task>

<task type="auto">
  <name>Task 2: OrbitPanels, CallAgenda and CallWhiteboard glass restyle</name>
  <files>components/draft/OrbitPanels.tsx, components/draft/CallAgenda.tsx, components/draft/CallWhiteboard.tsx</files>
  <read_first>UI-SPEC Room component map rows for PanelShell/BrandPanel/PlanPanel, CallAgenda, CallWhiteboard; Zones panel order and columns default open state; Copywriting panel headings and empty-state lines; Accessibility live-region rules</read_first>
  <action>Restyle the three files on the glass tokens: PanelShell becomes the shared glass panel header for every column panel with Show/Hide toggles keeping names, aria-expanded and aria-controls, plus a keepMounted option that keeps a collapsed body holding a live region mounted with visually-hidden instead of unmounting (used only for the Agenda; every other collapsed body unmounts as today). BrandPanel becomes About Spectrum Web Co and PlanPanel becomes Build plan shapes with Heading 16/600 titles and Control 13/600 shape titles. CallAgenda renders the glass agenda panel, deletes the compact variant and its pinned-stage call site contract (plan 03 removes the usage), keeps the polite count line outside any unmount path, and keeps the not-available empty line. CallWhiteboard always uses the stacked narrow layout path inside columns and sheets, recolors ink for glass (node circles keep #7137ea fill with a 1px #c3aefc stroke, edges #c3aefc, labels 11/600 white with no fontFamily attribute, role line Control 13/600), keeps the whiteboard detail line Pick a step above to see what it does on the call, and keeps the BANNED visibleModel filter untouched. Drop light-page colors and fonts.sans/fonts.display on the stage in all three files; keep all copy from lib/content.ts and lib/ming-plans.ts with nothing invented.</action>
  <acceptance_criteria>PanelShell has keepMounted and glass header; compact agenda variant deleted; whiteboard always stacked with glass ink; live count line survives collapse; BANNED filter intact.</acceptance_criteria>
  <verify>
    <automated>npx tsc --noEmit -p .</automated>
    <fails_when>TypeScript reports removed-prop usage (floating, floatingWidth, compact) or type errors in the three files.</fails_when>
  </verify>
  <done>Panels are glass with behavior parity; plan 03 consumes keepMounted and the heading strings.</done>
</task>

<task type="auto">
  <name>Task 3: Update component tests to the new contract</name>
  <files>lib/call-visuals.test.ts</files>
  <read_first>UI-SPEC Room component map (removed props and aria-label change); lib/call-visuals.test.ts current BrandFrame/GenDeck/ResourceBoard cases</read_first>
  <action>Update lib/call-visuals.test.ts for the contract breaks only: remove or rewrite the BrandFrame floating-flow cases, the GenDeck floating-width and pinned-control cases, and any assertion on the Deck beside aria-label prefix (now section aria-label Call deck, which the harness selector change in plan 04 follows); keep deckSignature, slide-body, focused-alternative, case-slide, nextBoardOpen and ResourceBoard open-row coverage where the contract is unchanged. Delete tests that only pin removed implementation details or old wording; add no source-text tests and no new unit tests here (geometry vectors live in plan 01).</action>
  <acceptance_criteria>No test references floating, floatingWidth, compact or Deck beside; all remaining tests assert unchanged behavior.</acceptance_criteria>
  <verify>
    <automated>npx vitest run lib/call-visuals.test.ts</automated>
    <fails_when>Any test fails on the new props or aria-label, or a removed-prop reference remains.</fails_when>
  </verify>
  <done>Component tests match the glass contract; the harness proves the pixels in plan 04.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Transcript/caption/beat text → glass panels | Visitor and model speech rendered as text nodes only, never as HTML |
| Chapter iframe src → stage | Allowlisted /ming/presentations slug.pdf from CAMERA_CHAPTERS only |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-31-01 | Tampering | npm installs | high | mitigate | No new dependency in this plan |
| T-31-03 | Cross-site scripting | Transcript, caption, beat and board text | high | mitigate | Text-only rendering; no dangerouslySetInnerHTML; BANNED guard on canvas text untouched |
| T-31-04 | Tampering | Chapter iframe src | medium | mitigate | src built from allowlisted CAMERA_CHAPTERS slugs only; no new network calls |
</threat_model>

<verification>
npx vitest run lib/call-visuals.test.ts passes; npx tsc --noEmit -p . passes; grep for floatingWidth, brandFrameFits and compact in components/draft and lib returns no hits outside plan-03 files.
</verification>

<success_criteria>
All four panel components render glass surfaces with AA token colors; removed props have no call sites in these files; toggle names, live regions and empty states keep working.
</success_criteria>

<output>
Create `.planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-02-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- components/draft/CallVisuals.tsx (restyled): identity plate, deck panel, board panel; floatingWidth and BrandFrame floating props removed.
- components/draft/OrbitPanels.tsx (restyled): glass PanelShell with keepMounted; About and Build plan shapes headings.
- components/draft/CallAgenda.tsx (restyled): glass agenda; compact variant deleted.
- components/draft/CallWhiteboard.tsx (restyled): always stacked, glass ink.
- lib/call-visuals.test.ts (updated): contract-break fixes only.
- Interface consumed downstream: GenDeck props (scene, narrow, onAsk); BrandFrame prop-less; PanelShell keepMounted; panel heading strings and empty-state copy from the UI-SPEC Copywriting table.

## must_haves

truths:
  - Overlay surfaces are translucent tint with blur and hairline border; no opaque card remains on the stage.
  - White and lilac text on glass meets AA on dark and bright frames via the plan-01 tint, never via text-shadow alone.
  - Toggles keep names, aria-expanded and aria-controls; the agenda polite count line keeps announcing while collapsed.
  - Deck, Plan, Board and Agenda panels each render a visible empty-state line instead of nothing.
  - Transcript lines render as text only with speaker labels; interim and interrupted suffixes kept.
artifacts:
  - Four restyled panel components exist with glass surfaces and 11/13/16 typography.
  - lib/call-visuals.test.ts references no removed prop or old aria-label.
key_links:
  - keepMounted Agenda body to plan-03 sheet hidden rules.
  - Call deck aria-label to plan-04 harness selector update.
