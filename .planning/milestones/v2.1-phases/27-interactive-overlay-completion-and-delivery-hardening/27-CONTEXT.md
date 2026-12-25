# Phase 27: Interactive Overlay Completion and Delivery Hardening - Context

**Gathered:** 2026-10-11
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss), decisions taken from the user's answers and repository evidence

<domain>
## Phase Boundary

Close the gaps an audit of phases 22-26 found between what was built and what the call needs to be live-ready: a visitor's confirmation must reach the draft card and the Build Plan PDF, the AI scene selection must actually run in production and must not be callable for a token that is not a meeting, the attendee's Build Plan email must copy Ove, the room must show the call agenda, and Ming's prompt must know the overlays and fit Tavus's token guidance. No new product surface beyond that. No Tavus conversation, preview, Daily join, booking submission, live email or SMS, provider write, provisioning, recrawl or deployment in any task (every send is mocked; the orchestrator runs the integrated build).

</domain>

<decisions>
## Implementation Decisions

### User decisions (2026-10-11)

- Build Plan PDF review: auto-send to the attendee and blind-copy Ove. No hold-for-approval flow.
- Case studies: stay dark until Ove supplies approved, consented stories. Nothing in this phase adds, invents or substitutes one. `CASE_STUDIES` in `lib/case-studies.ts` stays an empty list.

### Audit findings that define the work (verified in the repository)

1. `confirmed` and `checklistProgress` exist on the Convex draft (schema, `PUBLIC_KEYS`, `readbackSay`, scene model, PDF), and `convex/draft.ts` exports `confirmCard` and `noteChecklist`, but no route or PAL tool calls either, so the PDF "What you confirmed" section is always empty in production. `checklistProgress` the stored string is not needed: the PDF and room derive progress from the stored beats through `checklistProgress()` in `lib/discovery-checklist.ts`. Only `confirmCard` gets a caller. `LiveCompanionDraft.tsx` `CardData` and `ROWS` do not show a confirmation either.
2. `refineCallScene` in `lib/call-scene-ai.ts` returns the catalogue scene unless `AI_GATEWAY_API_KEY` is set. Production (Vercel project `spectrum-web-co`) has no such variable, but its OIDC is enabled (checked through the Vercel API on 2026-10-11: `oidcTokenConfig.enabled: true`), and the Vercel AI Gateway authenticates through OIDC on a Vercel runtime without a key. So the AI scene selection never runs live today.
3. `app/api/meetings/genui/route.ts` builds a scene and calls `refineCallScene` for any 32-hex token, including one that is not a meeting (`draft:publicCard` returns `null` for an unknown token and an object, possibly empty, for a real meeting). Once the model runs live that is an unauthenticated cost path, so the model must only run for a real meeting and at a bounded rate.
4. `lib/email.ts` `sendEmail` has no `bcc`, and `mailBuildPlanPdf` in `lib/mailers.tsx` is the one function behind both the automatic post-call send (`sendAttendeePdf` in `lib/meetings.ts`) and the in-call `plan-pdf` kind (`app/api/tavus/tools/send-resource/route.ts`).
5. The room shows no checklist progress and no time left. `roomInfo` already carries `endsAt` (`convex/lib/room.ts` `RoomInfo`), `lib/discovery-checklist.ts` has `checklistProgress()` and `DISCOVERY_MINUTES` (22 questions, 8 wrap), and `components/draft/MingRoom.tsx` already has `useNow` and a `narrow` hook.
6. Ming's prompt is about 5,170 tokens (`node scripts/tavus-pal.mjs --dry-run` prints it) against the 5,000 Tavus guidance the roadmap criteria cite, and it says nothing about the whiteboard, floating deck or agenda the visitor sees beside her.

### File ownership (disjoint; four plans run in parallel in one wave)

- 27-01 owns: scripts/tavus-pal.mjs, app/api/tavus/tools/confirm-draft/route.ts (+ route.test.ts), app/api/tavus/tools/auth.test.ts, lib/tavus-drift.test.ts, convex/lib/draft.ts (SAY lines only).
- 27-02 owns: lib/call-scene-ai.ts, lib/call-scene-ai.test.ts, app/api/meetings/genui/route.ts, app/api/meetings/genui/route.test.ts.
- 27-03 owns: lib/email.ts, lib/email.test.ts, lib/mailers.tsx, and the test files that exercise the mailer (new or existing under lib/).
- 27-04 owns: components/draft/LiveCompanionDraft.tsx, components/draft/MingRoom.tsx, a new components/draft/CallAgenda.tsx, a new lib/call-agenda.ts and its tests.

Stay inside your files. If you need a change in another plan's file, say so in your SUMMARY instead of editing it.

### Fixed contracts

- Tool name `swc_confirm_draft`, route path `confirm-draft`, one string parameter `text` (the visitor's agreement in a short sentence of their words, no price, date, effort or team size). The route reads `readToolBody`, requires `authorised(request)`, calls the existing Convex mutation `draft:confirmCard` with `{ secret, conversationId, text }` through `loadTool`, and answers with a `say` line from `SAY` (add `SAY.confirmed`; reuse `SAY.missing`, `SAY.empty`, `SAY.blocked`). The mutation already runs `cleanBeat`.
- `sendEmail` in `lib/email.ts` gains an optional `bcc: string[]`, sent to Resend as `bcc` only when non-empty. `mailBuildPlanPdf` passes `bcc: [ownerEmail()]` and skips it when the owner address equals the recipient (case-insensitive). Only the Build Plan PDF email blind-copies; chapter deck, overview, card link and recap emails are unchanged. Idempotency keys and the once-only claim logic are unchanged.
- `refineCallScene` runs when `AI_GATEWAY_API_KEY` is set or `process.env.VERCEL === "1"` (export the predicate so tests can pin it). Any failure still returns the catalogue scene.
- The genui route calls the model only when `draft:publicCard` returned a card object for the token and the per-token minimum interval has passed; otherwise it returns the deterministic catalogue scene with no model call. A throttled request returns the last model scene it produced for that token within a short window when it has one, so the deck does not flicker between two orderings; otherwise the deterministic scene. The in-memory cache is bounded and best effort (serverless instances are separate), and holds only scene objects that already passed `sceneIsSafe`.
- Agenda: a pure `lib/call-agenda.ts` (`buildCallAgenda`) over `checklistProgress` and `DISCOVERY_MINUTES` plus `endsAt` and `now`; a presentational `CallAgenda` component with no data fetching; `MingRoom` receives the card as an optional prop from `LiveCompanionDraft` and the room info it already reads. Show N of 8 covered, a phase label (discovery, or wrap-up and playback in the last eight minutes) and about how many minutes are left when `endsAt` is known; no ticking seconds; polite live-region semantics that announce a change in the count, not the clock.
- Prompt budget: after this phase `node scripts/tavus-pal.mjs --dry-run` and `--dry-run --outbound` exit 0 and report at most 5,000 tokens. Trim redundant prompt text (never a hard rule, guardrail or tool contract), list each removed or shortened line in the SUMMARY, and keep every guardrail and objective as is.

### Invariants for every task

- Never a price, date, effort or team size on any surface (`BANNED` in convex/lib/draft.ts).
- The AI model writes no free text that reaches the screen. Case studies stay empty.
- Tokens are validated as `^[a-f0-9]{32}$`. Consent (stored opt-in, STOP, quiet hours, per-call budget) is never bypassed.
- Next.js here has breaking changes: read `node_modules/next/dist/docs` before route or page work (AGENTS.md).
- A local `npm run build` does not bundle Convex functions; if any file under convex/ changes, also run the esbuild browser-platform bundle check on it (from the repo root: `npx esbuild convex/lib/draft.ts --bundle --platform=browser --outfile=/dev/null`, ignoring only unresolved `./_generated/*` imports).
- Vitest and ESLint do not type-check: run `npx tsc --noEmit --incremental false` for your changed files' types (do not run `npm run build` concurrently; the orchestrator runs it once at the end). Vitest only picks up lib/**, app/**, convex/** `*.test.ts` files (see vitest.config.mts); component tests in this repo are `lib/*.test.ts` files that use `renderToStaticMarkup`.

</decisions>

<code_context>
## Existing Code Insights

- Tool pattern: `midCallTool({ name, description, properties, required, path, body })` entries in `meetingTools` in scripts/tavus-pal.mjs (about lines 705-842); route pattern `app/api/tavus/tools/capture-beat/route.ts`; helpers in `lib/tavus-tool-body.ts` (`authorised`, `readToolBody`, `toolText`, `loadTool`, `speak`, `toolSecret`, `unauthorised`); all routes covered by `app/api/tavus/tools/auth.test.ts`; tool names pinned by `TOOL_NAMES` in `lib/tavus-drift.test.ts`.
- Convex: `confirmCard` and `noteChecklist` in `convex/draft.ts`; `SAY` and `readbackSay` in `convex/lib/draft.ts`.
- AI: `lib/call-scene-ai.ts` (`refineCallScene`, `generateText` with `Output.object`, 4 s timeout, `applyFocus`, `GENUI_MODEL` override); route `app/api/meetings/genui/route.ts` (token regex, `convexCall("query","draft:publicCard")`, `lookupPlan`, `buildCallScene`, `sceneIsSafe`); `MingRoom.tsx` debounces the call by 900 ms and ignores stale replies by stamp.
- Email: `lib/email.ts` `sendEmail({ to, subject, react, replyTo, headers, attachments, idempotencyKey })` posts to Resend; `ownerEmail()` is exported there.
- Room: `MingRoomOwner` in components/draft/MingRoom.tsx reads `info` (`RoomInfo`), has `now`, `narrow`, the stage column and the aside (`ResourceBoard`, `CallWhiteboard`, `OrbitPanels`); `LiveCompanionDraft.tsx` owns the Convex card subscription and renders `MingRoom`.
- Tests: `convexTest(schema, modules)` for Convex; `vi.mock` of `@/lib/convex/server` for routes.

</code_context>

<specifics>
## Specific Ideas

- `SAY.confirmed`: "I've noted that you confirmed it. It's a draft, not agreed scope. Ove confirms it in writing."
- Prompt Tools line for the tool: after the read-back, when the visitor agrees, call swc_confirm_draft once with their agreement in a short sentence; if they correct a line, use swc_capture_beat instead and read back again.
- Prompt Overlays line (one short paragraph): beside your video the visitor sees a whiteboard with the draft diagram, a floating deck and a call agenda; you may point to them once a build plan lookup has loaded a plan, never claim something is on screen before it is, and never read a URL aloud.
- Agenda copy examples: "3 of 8 questions covered", "About 14 minutes left", "Wrap-up and playback".

</specifics>

<deferred>
## Deferred Ideas

- Hold-for-Ove approval flow for the Build Plan PDF (the user chose auto-send with a blind copy).
- Showcasing Spectrum Web Co's own products as case-study slides (the user chose dark until stories arrive).
- A stored `checklistProgress` writer or tool (progress is derived from beats; the stored string stays unused).
- Voice-channel Build Plan PDF, scheduled reminder texts, a partner-origin iframe embed.

</deferred>
